import { and, eq, isNotNull, ne, sql } from "drizzle-orm";
import { db } from "../../db";
import {
  customers,
  orders,
  plans,
  tenants,
  users,
  walletTransactions,
} from "../../db/schema";
import { resolveEffectiveMealPrice } from "../../lib/pricing";
import type { MealType } from "../menus/menus.types";
import type {
  AppliedWastageItem,
  MissingOrderRow,
  WastageEntryInput,
} from "./wastage.types";

export const wastageRepo = {
  async findTenantTimezone(tenantId: string): Promise<string> {
    const [row] = await db
      .select({ timezone: tenants.timezone })
      .from(tenants)
      .where(eq(tenants.id, tenantId))
      .limit(1);
    return row?.timezone ?? "Asia/Kolkata";
  },

  async findMissingForDate(
    tenantId: string,
    date: string,
    mealType: MealType,
  ): Promise<MissingOrderRow[]> {
    const subscribed = await db
      .select({
        customerId: customers.id,
        userId: users.id,
        name: users.name,
        email: users.email,
        planName: plans.name,
      })
      .from(customers)
      .innerJoin(users, eq(customers.userId, users.id))
      .innerJoin(plans, eq(customers.planId, plans.id))
      .where(
        and(eq(customers.tenantId, tenantId), isNotNull(customers.planId)),
      );

    const activeOrders = await db
      .select({ customerId: orders.customerId })
      .from(orders)
      .where(
        and(
          eq(orders.tenantId, tenantId),
          eq(orders.date, date),
          eq(orders.type, mealType),
          ne(orders.status, "CANCELLED"),
        ),
      );

    const orderedSet = new Set(activeOrders.map((o) => o.customerId));
    return subscribed
      .filter((c) => !orderedSet.has(c.customerId))
      .map((c) => ({ ...c, type: mealType, date }));
  },

  applyChargesAtomic(
    tenantId: string,
    actorUserId: string,
    entries: WastageEntryInput[],
  ): Promise<AppliedWastageItem[]> {
    return db.transaction(async (tx) => {
      const results: AppliedWastageItem[] = [];

      for (const entry of entries) {
        const [cust] = await tx
          .select({
            customerId: customers.id,
            breakfastPrice: plans.breakfastPrice,
            lunchPrice: plans.lunchPrice,
            dinnerPrice: plans.dinnerPrice,
          })
          .from(customers)
          .leftJoin(plans, eq(customers.planId, plans.id))
          .where(
            and(
              eq(customers.tenantId, tenantId),
              eq(customers.id, entry.customerId),
            ),
          )
          .limit(1);

        if (!cust) continue;

        const charge = await resolveEffectiveMealPrice(
          tx,
          tenantId,
          entry.type,
          cust,
        );

        const [updated] = await tx
          .update(customers)
          .set({
            wallet: sql`${customers.wallet} - ${charge.toFixed(2)}::numeric`,
          })
          .where(
            and(
              eq(customers.tenantId, tenantId),
              eq(customers.id, cust.customerId),
            ),
          )
          .returning({ wallet: customers.wallet });

        const balanceAfter = updated?.wallet ?? "0.00";
        await tx.insert(walletTransactions).values({
          tenantId,
          customerId: cust.customerId,
          orderId: null,
          kind: "WASTAGE_CHARGE",
          amount: (-charge).toFixed(2),
          balanceAfter,
          note: `Meal wastage (${entry.type} on ${entry.date})`,
          createdBy: actorUserId,
        });

        results.push({
          customerId: cust.customerId,
          totalAmt: charge.toFixed(2),
          balanceAfter,
        });
      }

      return results;
    });
  },
};
