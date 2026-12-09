import { and, asc, eq } from "drizzle-orm";
import { db } from "../../db";
import { plans } from "../../db/schema";
import type { CreatePlanInput, PlanItem, UpdatePlanInput } from "./plans.types";

export const plansRepo = {
  listByTenant(tenantId: string): Promise<PlanItem[]> {
    return db
      .select()
      .from(plans)
      .where(eq(plans.tenantId, tenantId))
      .orderBy(asc(plans.createdAt));
  },

  findById(tenantId: string, planId: string) {
    return db
      .select()
      .from(plans)
      .where(and(eq(plans.tenantId, tenantId), eq(plans.id, planId)))
      .limit(1);
  },

  create(tenantId: string, input: CreatePlanInput): Promise<PlanItem> {
    return db.transaction(async (tx) => {
      if (input.isDefault) {
        await tx
          .update(plans)
          .set({ isDefault: false })
          .where(eq(plans.tenantId, tenantId));
      }
      const [created] = await tx
        .insert(plans)
        .values({
          tenantId,
          name: input.name,
          monthlyPrice: input.monthlyPrice.toFixed(2),
          breakfastPrice: input.breakfastPrice.toFixed(2),
          lunchPrice: input.lunchPrice.toFixed(2),
          dinnerPrice: input.dinnerPrice.toFixed(2),
          isDefault: input.isDefault,
        })
        .returning();
      return created;
    });
  },

  update(
    tenantId: string,
    planId: string,
    input: UpdatePlanInput,
  ): Promise<PlanItem | undefined> {
    return db.transaction(async (tx) => {
      if (input.isDefault) {
        await tx
          .update(plans)
          .set({ isDefault: false })
          .where(eq(plans.tenantId, tenantId));
      }
      const [updated] = await tx
        .update(plans)
        .set({
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.monthlyPrice !== undefined
            ? { monthlyPrice: input.monthlyPrice.toFixed(2) }
            : {}),
          ...(input.breakfastPrice !== undefined
            ? { breakfastPrice: input.breakfastPrice.toFixed(2) }
            : {}),
          ...(input.lunchPrice !== undefined
            ? { lunchPrice: input.lunchPrice.toFixed(2) }
            : {}),
          ...(input.dinnerPrice !== undefined
            ? { dinnerPrice: input.dinnerPrice.toFixed(2) }
            : {}),
          ...(input.isDefault !== undefined
            ? { isDefault: input.isDefault }
            : {}),
        })
        .where(and(eq(plans.tenantId, tenantId), eq(plans.id, planId)))
        .returning();
      return updated;
    });
  },

  delete(tenantId: string, planId: string) {
    return db
      .delete(plans)
      .where(and(eq(plans.tenantId, tenantId), eq(plans.id, planId)))
      .returning({ id: plans.id });
  },
};
