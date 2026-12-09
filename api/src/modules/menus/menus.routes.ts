import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import {
  createMenuSchema,
  menuIdParamSchema,
  updateMenuSchema,
} from "./menus.schema";
import { menusService } from "./menus.service";

export const menusPublicRoutes = new Hono<{ Variables: AuthVariables }>();
export const menusProviderRoutes = new Hono<{ Variables: AuthVariables }>();

menusPublicRoutes.use("*", requireAuth);
menusProviderRoutes.use("*", requireAuth);

menusPublicRoutes.get(
  "/today",
  requirePermission(PERMISSIONS.MENU_READ),
  async (c) => {
    const { tenantId } = c.get("user");
    const data = await menusService.getToday(tenantId);
    return c.json({ success: true, data });
  },
);

menusProviderRoutes.post(
  "/",
  requirePermission(PERMISSIONS.MENU_WRITE),
  zValidator("json", createMenuSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const body = c.req.valid("json");
    const data = await menusService.create(tenantId, body);
    return c.json({ success: true, data }, 201);
  },
);

menusProviderRoutes.patch(
  "/:id",
  requirePermission(PERMISSIONS.MENU_WRITE),
  zValidator("param", menuIdParamSchema),
  zValidator("json", updateMenuSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const data = await menusService.update(tenantId, id, body);
    return c.json({ success: true, data });
  },
);

menusProviderRoutes.delete(
  "/:id",
  requirePermission(PERMISSIONS.MENU_WRITE),
  zValidator("param", menuIdParamSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { id } = c.req.valid("param");
    const data = await menusService.remove(tenantId, id);
    return c.json({ success: true, data });
  },
);
