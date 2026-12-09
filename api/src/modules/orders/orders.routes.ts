import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import {
  bulkOrderIdsSchema,
  markAttendanceSchema,
  myOrdersQuerySchema,
  orderIdParamSchema,
  placeOrderSchema,
  providerOrdersQuerySchema,
  updateOrderSchema,
} from "./orders.schema";
import { ordersService } from "./orders.service";

export const ordersCustomerRoutes = new Hono<{ Variables: AuthVariables }>();
export const ordersProviderRoutes = new Hono<{ Variables: AuthVariables }>();

ordersCustomerRoutes.use("*", requireAuth);
ordersProviderRoutes.use("*", requireAuth);

ordersCustomerRoutes.post(
  "/",
  requirePermission(PERMISSIONS.ORDER_PLACE),
  zValidator("json", placeOrderSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const body = c.req.valid("json");
    const data = await ordersService.placeOrder(tenantId, sub, body);
    return c.json({ success: true, data }, 201);
  },
);

ordersCustomerRoutes.get(
  "/my",
  requirePermission(PERMISSIONS.ORDER_READ_OWN),
  zValidator("query", myOrdersQuerySchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const { month, year } = c.req.valid("query");
    const data = await ordersService.getMyOrders(tenantId, sub, month, year);
    return c.json({ success: true, data });
  },
);

ordersCustomerRoutes.get(
  "/latest",
  requirePermission(PERMISSIONS.ORDER_READ_OWN),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const data = await ordersService.getLatestOrder(tenantId, sub);
    return c.json({ success: true, data });
  },
);

ordersCustomerRoutes.patch(
  "/:id",
  requirePermission(PERMISSIONS.ORDER_PLACE),
  zValidator("param", orderIdParamSchema),
  zValidator("json", updateOrderSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const data = await ordersService.updateOrder(tenantId, sub, id, body);
    return c.json({ success: true, data });
  },
);

ordersCustomerRoutes.put(
  "/:id/cancel",
  requirePermission(PERMISSIONS.ORDER_CANCEL_OWN),
  zValidator("param", orderIdParamSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const { id } = c.req.valid("param");
    const data = await ordersService.cancelOrder(tenantId, sub, id);
    return c.json({ success: true, data });
  },
);

ordersProviderRoutes.get(
  "/",
  requirePermission(PERMISSIONS.ORDER_MANAGE),
  zValidator("query", providerOrdersQuerySchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { date } = c.req.valid("query");
    const data = await ordersService.getProviderOrdersByDate(tenantId, date);
    return c.json({ success: true, data });
  },
);

ordersProviderRoutes.put(
  "/seen",
  requirePermission(PERMISSIONS.ORDER_MANAGE),
  zValidator("json", bulkOrderIdsSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { orderIds } = c.req.valid("json");
    const data = await ordersService.markSeen(tenantId, orderIds);
    return c.json({ success: true, data });
  },
);

ordersProviderRoutes.put(
  "/delivered",
  requirePermission(PERMISSIONS.ORDER_MANAGE),
  zValidator("json", bulkOrderIdsSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const { orderIds } = c.req.valid("json");
    const data = await ordersService.markDelivered(tenantId, sub, orderIds);
    return c.json({ success: true, data });
  },
);

ordersProviderRoutes.post(
  "/cancel",
  requirePermission(PERMISSIONS.ORDER_MANAGE),
  zValidator("json", bulkOrderIdsSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { orderIds } = c.req.valid("json");
    const data = await ordersService.cancelByProvider(tenantId, orderIds);
    return c.json({ success: true, data });
  },
);

ordersProviderRoutes.get(
  "/attendance",
  requirePermission(PERMISSIONS.ORDER_MANAGE),
  zValidator("query", providerOrdersQuerySchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { date } = c.req.valid("query");
    const data = await ordersService.getDailyAttendance(tenantId, date);
    return c.json({ success: true, data });
  },
);

ordersProviderRoutes.post(
  "/attendance/mark",
  requirePermission(PERMISSIONS.ORDER_MANAGE),
  zValidator("json", markAttendanceSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const body = c.req.valid("json");
    const data = await ordersService.markAttendance(tenantId, sub, body);
    return c.json({ success: true, data });
  },
);
