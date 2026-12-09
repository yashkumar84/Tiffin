import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import { menus, tenants } from "../../db/schema";
import type { CreateMenuInput, MenuItem, UpdateMenuInput } from "./menus.types";

export const menusRepo = {
  async findTenantTimezone(tenantId: string): Promise<string> {
    const [row] = await db
      .select({ timezone: tenants.timezone })
      .from(tenants)
      .where(eq(tenants.id, tenantId))
      .limit(1);
    return row?.timezone ?? "Asia/Kolkata";
  },

  findTodayByTenant(tenantId: string, date: string): Promise<MenuItem[]> {
    return db
      .select()
      .from(menus)
      .where(and(eq(menus.tenantId, tenantId), eq(menus.date, date)))
      .orderBy(desc(menus.createdAt))
      .limit(1);
  },

  findById(tenantId: string, menuId: string): Promise<MenuItem[]> {
    return db
      .select()
      .from(menus)
      .where(and(eq(menus.tenantId, tenantId), eq(menus.id, menuId)))
      .limit(1);
  },

  async create(
    tenantId: string,
    date: string,
    input: CreateMenuInput,
  ): Promise<MenuItem> {
    const [created] = await db
      .insert(menus)
      .values({
        tenantId,
        date,
        type: input.type,
        options: input.options,
        special: input.special,
        imageUrl: input.imageUrl ?? null,
      })
      .returning();
    return created;
  },

  async update(
    tenantId: string,
    menuId: string,
    input: UpdateMenuInput,
  ): Promise<MenuItem | undefined> {
    const [updated] = await db
      .update(menus)
      .set({
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.options !== undefined ? { options: input.options } : {}),
        ...(input.special !== undefined ? { special: input.special } : {}),
        ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
      })
      .where(and(eq(menus.tenantId, tenantId), eq(menus.id, menuId)))
      .returning();
    return updated;
  },

  delete(tenantId: string, menuId: string) {
    return db
      .delete(menus)
      .where(and(eq(menus.tenantId, tenantId), eq(menus.id, menuId)))
      .returning({ id: menus.id });
  },
};
