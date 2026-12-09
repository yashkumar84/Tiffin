import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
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
import type {
  OrderItem,
  OrderStatus,
  PlaceOrderInput,
  ProviderOrderRow,
  UpdateOrderInput,
} from "./orders.types";

export const ordersRepo = {
  async findTenantTimezone(tenantId: string): Promise<string> {
    const [row] = await db
      .select({ timezone: tenants.timezone })
      .from(tenants)
      .where(eq(tenants.id, tenantId))
      .limit(1);
    return row?.timezone ?? "Asia/Kolkata";
  },

  findCustomerWithPlan(tenantId: string, userId: string) {
    return db
      .select({
        customerId: customers.id,
        wallet: customers.wallet,
        breakfastPrice: plans.breakfastPrice,
        lunchPrice: plans.lunchPrice,
        dinnerPrice: plans.dinnerPrice,
      })
      .from(customers)
      .leftJoin(plans, eq(customers.planId, plans.id))
      .where(
        and(eq(customers.tenantId, tenantId), eq(customers.userId, userId)),
      )
      .limit(1);
  },

  async create(
    tenantId: string,
    customerId: string,
    date: string,
    totalAmt: string,
    input: PlaceOrderInput,
  ): Promise<OrderItem> {
    const [created] = await db
      .insert(orders)
      .values({
        tenantId,
        customerId,
        date,
        type: input.type,
        items: input.items,
        isAddOn: input.isAddOn,
        orderedFor: input.orderedFor,
        message: input.message,
        fulfillmentType: input.fulfillmentType,
        totalAmt,
        status: "PLACED",
        paid: false,
      })
      .returning();
    return created;
  },

  findMyByDateRange(
    tenantId: string,
    customerId: string,
    startDate: string,
    endDate: string,
  ): Promise<OrderItem[]> {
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
      .orderBy(desc(orders.date), desc(orders.createdAt));
  },

  findLatestByCustomer(
    tenantId: string,
    customerId: string,
  ): Promise<OrderItem[]> {
    return db
      .select()
      .from(orders)
      .where(
        and(eq(orders.tenantId, tenantId), eq(orders.customerId, customerId)),
      )
      .orderBy(desc(orders.createdAt))
      .limit(1);
  },

  findByIdForCustomer(
    tenantId: string,
    customerId: string,
    orderId: string,
  ): Promise<OrderItem[]> {
    return db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.tenantId, tenantId),
          eq(orders.customerId, customerId),
          eq(orders.id, orderId),
        ),
      )
      .limit(1);
  },

  async updateByCustomer(
    tenantId: string,
    customerId: string,
    orderId: string,
    input: UpdateOrderInput,
  ): Promise<OrderItem | undefined> {
    const [updated] = await db
      .update(orders)
      .set({
        items: input.items,
        orderedFor: input.orderedFor,
        message: input.message,
      })
      .where(
        and(
          eq(orders.tenantId, tenantId),
          eq(orders.customerId, customerId),
          eq(orders.id, orderId),
        ),
      )
      .returning();
    return updated;
  },

  async cancelByCustomer(
    tenantId: string,
    customerId: string,
    orderId: string,
  ) {
    const [updated] = await db
      .update(orders)
      .set({ status: "CANCELLED" })
      .where(
        and(
          eq(orders.tenantId, tenantId),
          eq(orders.customerId, customerId),
          eq(orders.id, orderId),
        ),
      )
      .returning();
    return updated;
  },

  async findByDateForProvider(
    tenantId: string,
    date: string,
  ): Promise<ProviderOrderRow[]> {
    const rows = await db
      .select({
        order: orders,
        customerName: users.name,
        customerEmail: users.email,
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .innerJoin(users, eq(customers.userId, users.id))
      .where(and(eq(orders.tenantId, tenantId), eq(orders.date, date)))
      .orderBy(desc(orders.createdAt));

    return rows.map((r) => ({
      ...r.order,
      customerName: r.customerName,
      customerEmail: r.customerEmail,
    }));
  },

  bulkUpdateStatus(tenantId: string, orderIds: string[], status: OrderStatus) {
    return db
      .update(orders)
      .set({ status })
      .where(and(eq(orders.tenantId, tenantId), inArray(orders.id, orderIds)))
      .returning({ id: orders.id });
  },

  bulkDeliverWithWalletDebit(
    tenantId: string,
    actorUserId: string,
    orderIds: string[],
  ) {
    return db.transaction(async (tx) => {
      const targetOrders = await tx
        .select()
        .from(orders)
        .where(
          and(
            eq(orders.tenantId, tenantId),
            inArray(orders.id, orderIds),
            inArray(orders.status, ["PLACED", "SEEN"]),
          ),
        );

      for (const ord of targetOrders) {
        const debit = Number(ord.totalAmt);
        const [updatedCust] = await tx
          .update(customers)
          .set({
            wallet: sql`${customers.wallet} - ${debit.toFixed(2)}::numeric`,
          })
          .where(
            and(
              eq(customers.tenantId, tenantId),
              eq(customers.id, ord.customerId),
            ),
          )
          .returning({ wallet: customers.wallet });

        const balanceAfter = updatedCust?.wallet ?? "0.00";
        const isPaid = Number(balanceAfter) >= 0;

        await tx
          .update(orders)
          .set({ status: "DELIVERED", paid: isPaid })
          .where(and(eq(orders.tenantId, tenantId), eq(orders.id, ord.id)));

        await tx.insert(walletTransactions).values({
          tenantId,
          customerId: ord.customerId,
          orderId: ord.id,
          kind: "MEAL_DEBIT",
          amount: (-debit).toFixed(2),
          balanceAfter,
          note: `${ord.type} meal delivered`,
          createdBy: actorUserId,
        });
      }

      return {
        deliveredCount: targetOrders.length,
        orderIds: targetOrders.map((o) => o.id),
      };
    });
  },

  async getDailyAttendanceSheet(tenantId: string, date: string) {
    const [custRows, dayOrders] = await Promise.all([
      db
        .select({
          customerId: customers.id,
          name: users.name,
          email: users.email,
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
          status: orders.status,
        })
        .from(orders)
        .where(and(eq(orders.tenantId, tenantId), eq(orders.date, date))),
    ]);

    const statusMap = new Map<string, OrderStatus>();
    for (const o of dayOrders) {
      if (o.status !== "CANCELLED") {
        statusMap.set(`${o.customerId}|${o.type}`, o.status);
      }
    }

    return custRows.map((c) => ({
      customerId: c.customerId,
      name: c.name,
      email: c.email,
      planName: c.planName ?? "No Plan",
      breakfast: statusMap.get(`${c.customerId}|BREAKFAST`) ?? null,
      lunch: statusMap.get(`${c.customerId}|LUNCH`) ?? null,
      dinner: statusMap.get(`${c.customerId}|DINNER`) ?? null,
    }));
  },

  markAttendanceAtomic(
    tenantId: string,
    actorUserId: string,
    input: {
      customerId: string;
      date: string;
      type: "BREAKFAST" | "LUNCH" | "DINNER";
    },
  ) {
    return db.transaction(async (tx) => {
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
            eq(customers.id, input.customerId),
          ),
        )
        .limit(1);

      if (!cust) return null;

      const [existing] = await tx
        .select()
        .from(orders)
        .where(
          and(
            eq(orders.tenantId, tenantId),
            eq(orders.customerId, input.customerId),
            eq(orders.date, input.date),
            eq(orders.type, input.type),
          ),
        )
        .limit(1);

      if (existing && existing.status === "DELIVERED") {
        return existing;
      }

      const price = existing
        ? Number(existing.totalAmt)
        : await resolveEffectiveMealPrice(tx, tenantId, input.type, cust);

      const [updatedCust] = await tx
        .update(customers)
        .set({
          wallet: sql`${customers.wallet} - ${price.toFixed(2)}::numeric`,
        })
        .where(
          and(
            eq(customers.tenantId, tenantId),
            eq(customers.id, cust.customerId),
          ),
        )
        .returning({ wallet: customers.wallet });

      const balanceAfter = updatedCust?.wallet ?? "0.00";
      const paid = Number(balanceAfter) >= 0;

      const orderRecord = existing
        ? (
            await tx
              .update(orders)
              .set({ status: "DELIVERED", paid })
              .where(eq(orders.id, existing.id))
              .returning()
          )[0]
        : (
            await tx
              .insert(orders)
              .values({
                tenantId,
                customerId: cust.customerId,
                date: input.date,
                type: input.type,
                items: ["Standard Meal"],
                isAddOn: false,
                orderedFor: null,
                message: "Marked by provider",
                fulfillmentType: "DINE_IN",
                status: "DELIVERED",
                totalAmt: price.toFixed(2),
                paid,
              })
              .returning()
          )[0];

      await tx.insert(walletTransactions).values({
        tenantId,
        customerId: cust.customerId,
        orderId: orderRecord.id,
        kind: "MEAL_DEBIT",
        amount: (-price).toFixed(2),
        balanceAfter,
        note: `${input.type} attendance (${input.date})`,
        createdBy: actorUserId,
      });

      return orderRecord;
    });
  },
};
