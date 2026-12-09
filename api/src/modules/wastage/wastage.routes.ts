import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import { applyWastageSchema, missingOrdersQuerySchema } from "./wastage.schema";
import { wastageService } from "./wastage.service";

export const wastageRoutes = new Hono<{ Variables: AuthVariables }>();

wastageRoutes.use("*", requireAuth);

wastageRoutes.get(
  "/missing-orders",
  requirePermission(PERMISSIONS.WASTAGE_APPLY),
  zValidator("query", missingOrdersQuerySchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { date, type } = c.req.valid("query");
    const data = await wastageService.listMissing(tenantId, date, type);
    return c.json({ success: true, data });
  },
);

wastageRoutes.post(
  "/wastage",
  requirePermission(PERMISSIONS.WASTAGE_APPLY),
  zValidator("json", applyWastageSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const { entries } = c.req.valid("json");
    const data = await wastageService.applyCharges(tenantId, sub, entries);
    return c.json({ success: true, data });
  },
);
