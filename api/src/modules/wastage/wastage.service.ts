import { getTodayInTimezone } from "../../lib/date";
import type { MealType } from "../menus/menus.types";
import { wastageRepo } from "./wastage.repo";
import type { WastageEntryInput } from "./wastage.types";

export const wastageService = {
  async listMissing(tenantId: string, date?: string, type?: MealType) {
    const tz = await wastageRepo.findTenantTimezone(tenantId);
    const targetDate = date ?? getTodayInTimezone(tz);
    const targetType = type ?? "LUNCH";
    return wastageRepo.findMissingForDate(tenantId, targetDate, targetType);
  },

  applyCharges(
    tenantId: string,
    actorUserId: string,
    entries: WastageEntryInput[],
  ) {
    return wastageRepo.applyChargesAtomic(tenantId, actorUserId, entries);
  },
};
