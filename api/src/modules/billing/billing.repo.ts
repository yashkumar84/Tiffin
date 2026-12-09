import { and, count, desc, eq, gte, lt, lte, ne, sql } from "drizzle-orm";
import { db } from "../../db";
import {
  customers,
  orders,
  plans,
  tenants,
  users,
  walletTransactions,
} from "../../db/schema";
import type {
  AddWalletAmountResult,
  ProviderAnalyticsResult,
  RegisterCustomerRow,
  WalletTxItem,
} from "./billing.types";

export const billingRepo = {
  async findTenantTimezone(tenantId: string): Promise<string> {
    const [row] = await db
      .select({ timezone: tenants.timezone })
      .from(tenants)
      .where(eq(tenants.id, tenantId))
      .limit(1);
    return row?.timezone ?? "Asia/Kolkata";
  },

  async findCustomerEmailInfo(tenantId: string, customerId: string) {
    const [row] = await db
      .select({
        email: users.email,
        customerName: users.name,
        kitchenName: tenants.name,
        tenantSlug: tenants.slug,
      })
      .from(customers)
      .innerJoin(users, eq(customers.userId, users.id))
      .innerJoin(tenants, eq(customers.tenantId, tenants.id))
      .where(
        and(eq(customers.tenantId, tenantId), eq(customers.id, customerId)),
      )
      .limit(1);
    return row ?? null;
  },

  addWalletAmountAtomic(
    tenantId: string,
    actorUserId: string,
    customerId: string,
    amount: number,
    note?: string,
  ): Promise<AddWalletAmountResult | null> {
    return db.transaction(async (tx) => {
      const [updated] = await tx
        .update(customers)
        .set({
          wallet: sql`${customers.wallet} + ${amount.toFixed(2)}::numeric`,
        })
        .where(
          and(eq(customers.tenantId, tenantId), eq(customers.id, customerId)),
        )
        .returning({ id: customers.id, wallet: customers.wallet });

      if (!updated) return null;

      if (Number(updated.wallet) >= 0) {
        await tx
          .update(orders)
          .set({ paid: true })
          .where(
            and(
              eq(orders.tenantId, tenantId),
              eq(orders.customerId, customerId),
              eq(orders.status, "DELIVERED"),
              eq(orders.paid, false),
            ),
          );
      }

      const [transaction] = await tx
        .insert(walletTransactions)
        .values({
          tenantId,
          customerId,
          orderId: null,
          kind: "TOP_UP",
          amount: amount.toFixed(2),
          balanceAfter: updated.wallet,
          note: note?.trim() || "Wallet top-up",
          createdBy: actorUserId,
        })
        .returning();

      return {
        customerId: updated.id,
        wallet: updated.wallet,
        transaction,
      };
    });
  },

  listWalletHistory(
    tenantId: string,
    customerId: string,
  ): Promise<WalletTxItem[]> {
    return db
      .select()
      .from(walletTransactions)
      .where(
        and(
          eq(walletTransactions.tenantId, tenantId),
          eq(walletTransactions.customerId, customerId),
        ),
      )
      .orderBy(desc(walletTransactions.createdAt))
      .limit(50);
  },

  async findCustomerIdByUserId(
    tenantId: string,
    userId: string,
  ): Promise<string | null> {
    const [row] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(
        and(eq(customers.tenantId, tenantId), eq(customers.userId, userId)),
      )
      .limit(1);
    return row?.id ?? null;
  },

  listOrdersByCustomerDateRange(
    tenantId: string,
    customerId: string,
    startDate: string,
    endDate: string,
  ) {
    return db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.tenantId, tenantId),
          eq(orders.customerId, customerId),
          gte(orders.date, startDate),
          lte(orders.date, endDate),
        ),
      )
      .orderBy(desc(orders.date));
  },

  async getAnalytics(
    tenantId: string,
    today: string,
  ): Promise<ProviderAnalyticsResult> {
    const monthStart = `${today.slice(0, 7)}-01`;
    const todayDate = new Date(`${today}T00:00:00Z`);
    const sevenDaysAgo = new Date(todayDate);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
    const sevenDaysStart = sevenDaysAgo.toISOString().slice(0, 10);

    const [todayTotalRow, todayActiveRow, pendingRow, salesRow, recentRows] =
      await Promise.all([
        db
          .select({ total: count() })
          .from(orders)
          .where(and(eq(orders.tenantId, tenantId), eq(orders.date, today))),
        db
          .select({ total: count() })
          .from(orders)
          .where(
            and(
              eq(orders.tenantId, tenantId),
              eq(orders.date, today),
              ne(orders.status, "CANCELLED"),
            ),
          ),
        db
          .select({
            total: sql<string>`COALESCE(SUM(ABS(${customers.wallet})), 0)`,
          })
          .from(customers)
          .where(
            and(eq(customers.tenantId, tenantId), lt(customers.wallet, "0.00")),
          ),
        db
          .select({
            total: sql<string>`COALESCE(SUM(${orders.totalAmt}), 0)`,
          })
          .from(orders)
          .where(
            and(
              eq(orders.tenantId, tenantId),
              eq(orders.status, "DELIVERED"),
              gte(orders.date, monthStart),
            ),
          ),
        db
          .select({
            date: orders.date,
            status: orders.status,
            totalAmt: orders.totalAmt,
          })
          .from(orders)
          .where(
            and(
              eq(orders.tenantId, tenantId),
              gte(orders.date, sevenDaysStart),
            ),
          ),
      ]);

    const dayCounts = new Map<string, number>();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setUTCDate(d.getUTCDate() + i);
      dayCounts.set(d.toISOString().slice(0, 10), 0);
    }
    for (const r of recentRows) {
      if (r.status !== "CANCELLED" && dayCounts.has(r.date)) {
        dayCounts.set(r.date, (dayCounts.get(r.date) ?? 0) + 1);
      }
    }

    const ordersLast7Days = Array.from(dayCounts.entries()).map(
      ([iso, ordersCount]) => ({
        day: new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: "UTC",
        }),
        orders: ordersCount,
      }),
    );

    const currentMonthLabel = new Date(`${today}T00:00:00Z`).toLocaleDateString(
      "en-US",
      { month: "short", timeZone: "UTC" },
    );

    return {
      ordersToday: Number(todayTotalRow[0]?.total ?? 0),
      activeAttendanceToday: Number(todayActiveRow[0]?.total ?? 0),
      pendingPayments: Number(pendingRow[0]?.total ?? 0).toFixed(2),
      salesThisMonth: Number(salesRow[0]?.total ?? 0).toFixed(2),
      ordersLast7Days,
      monthlySales: [
        { month: currentMonthLabel, sales: Number(salesRow[0]?.total ?? 0) },
      ],
    };
  },

  async getAttendanceWalletRegister(
    tenantId: string,
    startDate: string,
    endDate: string,
  ): Promise<RegisterCustomerRow[]> {
    const startTs = new Date(`${startDate}T00:00:00.000Z`);
    const endTs = new Date(`${endDate}T23:59:59.999Z`);

    const [custRows, deliveredOrders, topUps] = await Promise.all([
      db
        .select({
          customerId: customers.id,
          name: users.name,
          email: users.email,
          wallet: customers.wallet,
          planName: plans.name,
        })
        .from(customers)
        .innerJoin(users, eq(customers.userId, users.id))
        .leftJoin(plans, eq(customers.planId, plans.id))
        .where(eq(customers.tenantId, tenantId)),
      db
        .select({
          customerId: orders.customerId,
          type: orders.type,
          isAddOn: orders.isAddOn,
          totalAmt: orders.totalAmt,
        })
        .from(orders)
        .where(
          and(
            eq(orders.tenantId, tenantId),
            eq(orders.status, "DELIVERED"),
            gte(orders.date, startDate),
            lte(orders.date, endDate),
          ),
        ),
      db
        .select({
          customerId: walletTransactions.customerId,
          amount: walletTransactions.amount,
        })
        .from(walletTransactions)
        .where(
          and(
            eq(walletTransactions.tenantId, tenantId),
            eq(walletTransactions.kind, "TOP_UP"),
            gte(walletTransactions.createdAt, startTs),
            lte(walletTransactions.createdAt, endTs),
          ),
        ),
    ]);

    const orderAgg = new Map<
      string,
      {
        b: number;
        l: number;
        d: number;
        a: number;
        total: number;
        billed: number;
      }
    >();
    for (const o of deliveredOrders) {
      const cur = orderAgg.get(o.customerId) ?? {
        b: 0,
        l: 0,
        d: 0,
        a: 0,
        total: 0,
        billed: 0,
      };
      cur.total += 1;
      cur.billed += Number(o.totalAmt);
      if (o.isAddOn) cur.a += 1;
      else if (o.type === "BREAKFAST") cur.b += 1;
      else if (o.type === "LUNCH") cur.l += 1;
      else if (o.type === "DINNER") cur.d += 1;
      orderAgg.set(o.customerId, cur);
    }

    const topUpAgg = new Map<string, number>();
    for (const t of topUps) {
      topUpAgg.set(
        t.customerId,
        (topUpAgg.get(t.customerId) ?? 0) + Number(t.amount),
      );
    }

    return custRows.map((c) => {
      const agg = orderAgg.get(c.customerId) ?? {
        b: 0,
        l: 0,
        d: 0,
        a: 0,
        total: 0,
        billed: 0,
      };
      return {
        customerId: c.customerId,
        name: c.name,
        email: c.email,
        planName: c.planName ?? "No Plan",
        wallet: Number(c.wallet).toFixed(2),
        breakfasts: agg.b,
        lunches: agg.l,
        dinners: agg.d,
        addOns: agg.a,
        totalPlates: agg.total,
        billedAmt: agg.billed.toFixed(2),
        topUpAmt: (topUpAgg.get(c.customerId) ?? 0).toFixed(2),
      };
    });
  },
};
