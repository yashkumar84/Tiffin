import { AppError } from "../../lib/errors";
import { plansRepo } from "./plans.repo";
import type { CreatePlanInput, UpdatePlanInput } from "./plans.types";

export const plansService = {
  list(tenantId: string) {
    return plansRepo.listByTenant(tenantId);
  },

  create(tenantId: string, input: CreatePlanInput) {
    return plansRepo.create(tenantId, input);
  },

  async update(tenantId: string, planId: string, input: UpdatePlanInput) {
    const updated = await plansRepo.update(tenantId, planId, input);
    if (!updated) {
      throw new AppError(404, "Plan not found");
    }
    return updated;
  },

  async remove(tenantId: string, planId: string) {
    const [deleted] = await plansRepo.delete(tenantId, planId);
    if (!deleted) {
      throw new AppError(404, "Plan not found");
    }
    return deleted;
  },
};
