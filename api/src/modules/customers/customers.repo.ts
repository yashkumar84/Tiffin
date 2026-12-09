import { and, count, desc, eq, gte, ilike, lt, or } from "drizzle-orm";
import { db } from "../../db";
import { customers, plans, users } from "../../db/schema";
import type {
  ListCustomersQuery,
  ListCustomersResult,
} from "./customers.types";

export const customersRepo = {
  async listByTenant(
    tenantId: string,
    query: ListCustomersQuery,
  ): Promise<ListCustomersResult> {
    const filters = [eq(customers.tenantId, tenantId)];

    if (query.planId) {
      filters.push(eq(customers.planId, query.planId));
    }
    if (query.paidStatus === "paid") {
      filters.push(gte(customers.wallet, "0.00"));
    } else if (query.paidStatus === "not-paid") {
      filters.push(lt(customers.wallet, "0.00"));
    }
    if (query.search) {
      const pattern = `%${query.search}%`;
      const cond = or(ilike(users.name, pattern), ilike(users.email, pattern));
      if (cond) filters.push(cond);
    }

    const whereClause = and(...filters);
    const offset = (query.page - 1) * query.limit;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select({
          userId: users.id,
          customerId: customers.id,
          name: users.name,
          email: users.email,
          wallet: customers.wallet,
          phoneNo: customers.phoneNo,
          address: customers.address,
          planId: plans.id,
          planName: plans.name,
          planDinnerPrice: plans.dinnerPrice,
        })
        .from(customers)
        .innerJoin(users, eq(customers.userId, users.id))
        .leftJoin(plans, eq(customers.planId, plans.id))
        .where(whereClause)
        .orderBy(desc(users.createdAt))
        .limit(query.limit)
        .offset(offset),
      db
        .select({ total: count() })
        .from(customers)
        .innerJoin(users, eq(customers.userId, users.id))
        .where(whereClause),
    ]);

    return {
      customers: rows.map((r) => ({
        userId: r.userId,
        customerId: r.customerId,
        name: r.name,
        email: r.email,
        wallet: r.wallet,
        phoneNo: r.phoneNo,
        address: r.address,
        plan: r.planId
          ? {
              id: r.planId,
              name: r.planName ?? "",
              dinnerPrice: r.planDinnerPrice ?? "0.00",
            }
          : null,
      })),
      total: Number(total),
    };
  },

  assignPlan(tenantId: string, customerId: string, planId: string) {
    return db
      .update(customers)
      .set({ planId })
      .where(
        and(eq(customers.tenantId, tenantId), eq(customers.id, customerId)),
      )
      .returning();
  },
};
