import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import {
  addAmountSchema,
  billingCustomerParamSchema,
  billingMonthQuerySchema,
  registerQuerySchema,
} from "./billing.schema";
import { billingService } from "./billing.service";

export const paymentRoutes = new Hono<{ Variables: AuthVariables }>();
export const billingProviderRoutes = new Hono<{ Variables: AuthVariables }>();

paymentRoutes.use("*", requireAuth);
billingProviderRoutes.use("*", requireAuth);

paymentRoutes.post(
  "/add-amount/:customerId",
  requirePermission(PERMISSIONS.BILLING_MANAGE),
  zValidator("param", billingCustomerParamSchema),
  zValidator("json", addAmountSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const { customerId } = c.req.valid("param");
    const { amount, note } = c.req.valid("json");
    const data = await billingService.addAmount(
      tenantId,
      sub,
      customerId,
      amount,
      note,
    );
    return c.json({ success: true, data });
  },
);

paymentRoutes.get(
  "/history",
  requirePermission(PERMISSIONS.BILLING_READ_OWN),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const data = await billingService.getMyHistory(tenantId, sub);
    return c.json({ success: true, data });
  },
);

billingProviderRoutes.get(
  "/customer/:customerId/history",
  requirePermission(PERMISSIONS.BILLING_MANAGE),
  zValidator("param", billingCustomerParamSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { customerId } = c.req.valid("param");
    const data = await billingService.getCustomerHistory(tenantId, customerId);
    return c.json({ success: true, data });
  },
);

billingProviderRoutes.get(
  "/customer/:customerId/orders",
  requirePermission(PERMISSIONS.BILLING_MANAGE),
  zValidator("param", billingCustomerParamSchema),
  zValidator("query", billingMonthQuerySchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { customerId } = c.req.valid("param");
    const { month, year } = c.req.valid("query");
    const data = await billingService.getCustomerOrdersByMonth(
      tenantId,
      customerId,
      month,
      year,
    );
    return c.json({ success: true, data });
  },
);

billingProviderRoutes.get(
  "/analytics",
  requirePermission(PERMISSIONS.BILLING_MANAGE),
  async (c) => {
    const { tenantId } = c.get("user");
    const data = await billingService.getAnalytics(tenantId);
    return c.json({ success: true, data });
  },
);

billingProviderRoutes.get(
  "/register",
  requirePermission(PERMISSIONS.BILLING_MANAGE),
  zValidator("query", registerQuerySchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { period, date } = c.req.valid("query");
    const data = await billingService.getRegister(tenantId, period, date);
    return c.json({ success: true, data });
  },
);
