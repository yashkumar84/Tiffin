import { and, eq } from "drizzle-orm";
import type { Database } from "../db";
import { plans } from "../db/schema";
import type { MealType } from "../modules/menus/menus.types";

export interface PlanPrices {
  breakfastPrice: string | null;
  lunchPrice: string | null;
  dinnerPrice: string | null;
}

const FALLBACK_MEAL_PRICE = 60;

export function pickSlotPrice(type: MealType, plan: PlanPrices): number {
  const raw =
    type === "BREAKFAST"
      ? plan.breakfastPrice
      : type === "LUNCH"
        ? plan.lunchPrice
        : plan.dinnerPrice;
  const parsed = raw !== null ? Number(raw) : Number.NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : FALLBACK_MEAL_PRICE;
}

export async function resolveEffectiveMealPrice(
  tx: Pick<Database, "select">,
  tenantId: string,
  type: MealType,
  assignedPlan: PlanPrices,
): Promise<number> {
  if (
    assignedPlan.breakfastPrice !== null ||
    assignedPlan.lunchPrice !== null ||
    assignedPlan.dinnerPrice !== null
  ) {
    return pickSlotPrice(type, assignedPlan);
  }

  const [defaultPlan] = await tx
    .select({
      breakfastPrice: plans.breakfastPrice,
      lunchPrice: plans.lunchPrice,
      dinnerPrice: plans.dinnerPrice,
    })
    .from(plans)
    .where(and(eq(plans.tenantId, tenantId), eq(plans.isDefault, true)))
    .limit(1);

  if (defaultPlan) {
    return pickSlotPrice(type, defaultPlan);
  }

  return FALLBACK_MEAL_PRICE;
}
