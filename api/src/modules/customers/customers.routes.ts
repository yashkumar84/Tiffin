import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import {
  assignPlanSchema,
  customerIdParamSchema,
  listCustomersQuerySchema,
  registerCustomerByProviderSchema,
} from "./customers.schema";
import { customersService } from "./customers.service";

export const customersRoutes = new Hono<{ Variables: AuthVariables }>();

customersRoutes.use("*", requireAuth);

customersRoutes.get(
  "/",
  requirePermission(PERMISSIONS.USER_MANAGE),
  zValidator("query", listCustomersQuerySchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const query = c.req.valid("query");
    const data = await customersService.list(tenantId, query);
    return c.json({ success: true, data });
  },
);

customersRoutes.post(
  "/",
  requirePermission(PERMISSIONS.USER_MANAGE),
  zValidator("json", registerCustomerByProviderSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const body = c.req.valid("json");
    const data = await customersService.registerByProvider(tenantId, body);
    return c.json({ success: true, data }, 201);
  },
);

customersRoutes.patch(
  "/:customerId/plan",
  requirePermission(PERMISSIONS.USER_MANAGE),
  zValidator("param", customerIdParamSchema),
  zValidator("json", assignPlanSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { customerId } = c.req.valid("param");
    const { planId } = c.req.valid("json");
    const data = await customersService.assignPlan(
      tenantId,
      customerId,
      planId,
    );
    return c.json({ success: true, data });
  },
);
