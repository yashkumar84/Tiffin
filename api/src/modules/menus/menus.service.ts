import { getTodayInTimezone } from "../../lib/date";
import { AppError } from "../../lib/errors";
import { menusRepo } from "./menus.repo";
import type { CreateMenuInput, UpdateMenuInput } from "./menus.types";

export const menusService = {
  async getToday(tenantId: string) {
    const tz = await menusRepo.findTenantTimezone(tenantId);
    const today = getTodayInTimezone(tz);
    const [menu] = await menusRepo.findTodayByTenant(tenantId, today);
    return menu ?? null;
  },

  async create(tenantId: string, input: CreateMenuInput) {
    const tz = await menusRepo.findTenantTimezone(tenantId);
    const today = getTodayInTimezone(tz);
    return menusRepo.create(tenantId, today, input);
  },

  async update(tenantId: string, menuId: string, input: UpdateMenuInput) {
    const [existing] = await menusRepo.findById(tenantId, menuId);
    if (!existing) {
      throw new AppError(404, "Menu not found");
    }

    const nextSpecial = input.special ?? existing.special;
    const nextOptions = input.options ?? existing.options;
    if (!nextSpecial && nextOptions.length < 2) {
      throw new AppError(400, "Regular menu requires at least 2 dishes");
    }

    const updated = await menusRepo.update(tenantId, menuId, input);
    if (!updated) {
      throw new AppError(404, "Menu not found");
    }
    return updated;
  },

  async remove(tenantId: string, menuId: string) {
    const [deleted] = await menusRepo.delete(tenantId, menuId);
    if (!deleted) {
      throw new AppError(404, "Menu not found");
    }
    return deleted;
  },
};
