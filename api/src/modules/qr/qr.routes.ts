import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import { scanQrSchema } from "./qr.schema";
import { qrService } from "./qr.service";

export const qrProviderRoutes = new Hono<{ Variables: AuthVariables }>();
export const qrCustomerRoutes = new Hono<{ Variables: AuthVariables }>();

qrProviderRoutes.use("*", requireAuth);
qrCustomerRoutes.use("*", requireAuth);

qrProviderRoutes.get(
  "/generate",
  requirePermission(PERMISSIONS.QR_GENERATE),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const data = await qrService.generate(tenantId, sub);
    return c.json({ success: true, data });
  },
);

qrCustomerRoutes.put(
  "/scan-and-deliver",
  requirePermission(PERMISSIONS.QR_SCAN),
  zValidator("json", scanQrSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const { qrToken } = c.req.valid("json");
    const data = await qrService.scanAndDeliver(tenantId, sub, qrToken);
    return c.json({ success: true, data });
  },
);
