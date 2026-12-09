import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "../../db";
import {
  customers,
  menus,
  orders,
  plans,
  qrTokens,
  walletTransactions,
} from "../../db/schema";
import { resolveEffectiveMealPrice } from "../../lib/pricing";
import type { MealType } from "../menus/menus.types";

export const qrRepo = {
  async createToken(input: {
    tenantId: string;
    token: string;
    menuId: string;
    expiresAt: Date;
    createdBy: string;
  }) {
    const [created] = await db.insert(qrTokens).values(input).returning();
    return created;
  },

  findValidToken(tenantId: string, token: string) {
    return db
      .select({
        id: qrTokens.id,
        menuId: menus.id,
        menuDate: menus.date,
        menuType: menus.type,
        menuOptions: menus.options,
      })
      .from(qrTokens)
      .innerJoin(menus, eq(qrTokens.menuId, menus.id))
      .where(
        and(
          eq(qrTokens.tenantId, tenantId),
          eq(qrTokens.token, token),
          gt(qrTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);
  },

  scanAndDeliverAtomic(input: {
    tenantId: string;
    userId: string;
    menuId: string;
    date: string;
    type: MealType;
    items: string[];
  }) {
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
            eq(customers.tenantId, input.tenantId),
            eq(customers.userId, input.userId),
          ),
        )
        .limit(1);

      if (!cust) return null;

      const price = await resolveEffectiveMealPrice(
        tx,
        input.tenantId,
        input.type,
        cust,
      );

      const [updatedCust] = await tx
        .update(customers)
        .set({
          wallet: sql`${customers.wallet} - ${price.toFixed(2)}::numeric`,
        })
        .where(
          and(
            eq(customers.tenantId, input.tenantId),
            eq(customers.id, cust.customerId),
          ),
        )
        .returning({ wallet: customers.wallet });

      const balanceAfter = updatedCust?.wallet ?? "0.00";
      const paid = Number(balanceAfter) >= 0;

      const [order] = await tx
        .insert(orders)
        .values({
          tenantId: input.tenantId,
          customerId: cust.customerId,
          menuId: input.menuId,
          date: input.date,
          type: input.type,
          items: input.items,
          isAddOn: false,
          orderedFor: null,
          message: "QR instant check-in",
          fulfillmentType: "DINE_IN",
          status: "DELIVERED",
          totalAmt: price.toFixed(2),
          paid,
        })
        .returning();

      await tx.insert(walletTransactions).values({
        tenantId: input.tenantId,
        customerId: cust.customerId,
        orderId: order.id,
        kind: "MEAL_DEBIT",
        amount: (-price).toFixed(2),
        balanceAfter,
        note: `QR ${input.type} check-in`,
        createdBy: input.userId,
      });

      return order;
    });
  },
};
