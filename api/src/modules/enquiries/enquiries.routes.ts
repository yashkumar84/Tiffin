import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { AppError } from "../../lib/errors";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import { enquiriesRepo } from "./enquiries.repo";
import {
  createEnquirySchema,
  enquiryIdParamSchema,
  updateEnquiryStatusSchema,
} from "./enquiries.schema";

export const enquiriesRoutes = new Hono<{ Variables: AuthVariables }>();

enquiriesRoutes.post(
  "/",
  zValidator("json", createEnquirySchema),
  async (c) => {
    const body = c.req.valid("json");
    const data = await enquiriesRepo.create(body);
    return c.json({ success: true, data }, 201);
  },
);

enquiriesRoutes.get(
  "/admin",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await enquiriesRepo.listAll();
    return c.json({ success: true, data });
  },
);

enquiriesRoutes.patch(
  "/admin/:id/status",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", enquiryIdParamSchema),
  zValidator("json", updateEnquiryStatusSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const { status } = c.req.valid("json");
    const [updated] = await enquiriesRepo.updateStatus(id, status);
    if (!updated) {
      throw new AppError(404, "Enquiry not found");
    }
    return c.json({ success: true, data: updated });
  },
);
