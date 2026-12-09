import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import {
  createPlanSchema,
  planIdParamSchema,
  updatePlanSchema,
} from "./plans.schema";
import { plansService } from "./plans.service";

export const plansRoutes = new Hono<{ Variables: AuthVariables }>();

plansRoutes.use("*", requireAuth);

plansRoutes.get("/", requirePermission(PERMISSIONS.PLAN_READ), async (c) => {
  const { tenantId } = c.get("user");
  const data = await plansService.list(tenantId);
  return c.json({ success: true, data });
});

plansRoutes.post(
  "/",
  requirePermission(PERMISSIONS.PLAN_WRITE),
  zValidator("json", createPlanSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const body = c.req.valid("json");
    const data = await plansService.create(tenantId, body);
    return c.json({ success: true, data }, 201);
  },
);

plansRoutes.patch(
  "/:id",
  requirePermission(PERMISSIONS.PLAN_WRITE),
  zValidator("param", planIdParamSchema),
  zValidator("json", updatePlanSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const data = await plansService.update(tenantId, id, body);
    return c.json({ success: true, data });
  },
);

plansRoutes.delete(
  "/:id",
  requirePermission(PERMISSIONS.PLAN_WRITE),
  zValidator("param", planIdParamSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { id } = c.req.valid("param");
    const data = await plansService.remove(tenantId, id);
    return c.json({ success: true, data });
  },
);
