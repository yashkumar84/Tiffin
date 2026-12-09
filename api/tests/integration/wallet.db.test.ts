import { afterAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "../../src/db";
import { customers, plans, tenants, users } from "../../src/db/schema";
import { billingService } from "../../src/modules/billing/billing.service";
import { iamRepo } from "../../src/modules/iam/iam.repo";
import { ordersService } from "../../src/modules/orders/orders.service";
import { plansService } from "../../src/modules/plans/plans.service";
import { wastageService } from "../../src/modules/wastage/wastage.service";

describe("Wallet end-to-end PostgreSQL ledger", () => {
  let createdUserId: string | null = null;
  let createdPlanId: string | null = null;

  afterAll(async () => {
    if (createdUserId) {
      await db.delete(users).where(eq(users.id, createdUserId));
    }
    if (createdPlanId) {
      await db.delete(plans).where(eq(plans.id, createdPlanId));
    }
  });

  it("debits exact plan prices (₹75 Lunch, ₹85 Dinner) and records wallet_transactions", async () => {
    const [tenant] = await db
      .select()
      .from(tenants)
      .where(eq(tenants.slug, "annapurna-kitchen"))
      .limit(1);

    if (!tenant) throw new Error("Seeded tenant annapurna-kitchen not found");

    const [provider] = await db
      .select()
      .from(users)
      .where(eq(users.email, "owner@annapurna.local"))
      .limit(1);

    const customPlan = await plansService.create(tenant.id, {
      name: `Custom Test Plan ${Date.now()}`,
      monthlyPrice: 4000,
      breakfastPrice: 50,
      lunchPrice: 75,
      dinnerPrice: 85,
      isDefault: false,
    });
    createdPlanId = customPlan.id;

    const created = await iamRepo.createUser({
      tenantId: tenant.id,
      name: "Wallet Test Student",
      email: `wallet-test-${Date.now()}@annapurna.local`,
      passwordHash: await Bun.password.hash("password123"),
      role: "CUSTOMER",
      planId: customPlan.id,
    });
    createdUserId = created.id;

    const [cust] = await db
      .select()
      .from(customers)
      .where(eq(customers.userId, created.id))
      .limit(1);

    // 1. Top up ₹500
    const topUp = await billingService.addAmount(
      tenant.id,
      provider.id,
      cust.id,
      500,
      "Test cash top-up",
    );
    expect(topUp.wallet).toBe("500.00");

    // 2. Mark Lunch attendance (₹75 plan price -> ₹425.00)
    await ordersService.markAttendance(tenant.id, provider.id, {
      customerId: cust.id,
      date: "2026-12-09",
      type: "LUNCH",
    });

    // 3. Apply Dinner wastage charge (₹85 plan price -> ₹340.00)
    const wastage = await wastageService.applyCharges(tenant.id, provider.id, [
      { customerId: cust.id, type: "DINNER", date: "2026-12-09" },
    ]);
    expect(wastage[0]?.balanceAfter).toBe("340.00");

    // 4. Verify final wallet & 3 ledger entries
    const [finalCust] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, cust.id))
      .limit(1);
    expect(finalCust.wallet).toBe("340.00");

    const history = await billingService.getCustomerHistory(tenant.id, cust.id);
    expect(history.length).toBe(3);
  });
});
