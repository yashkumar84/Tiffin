import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";
import {
  announceSchema,
  mealSkipSchema,
  notificationIdParamSchema,
  submitFeedbackSchema,
} from "./notifications.schema";
import { notificationsService } from "./notifications.service";

export const notificationsRoutes = new Hono<{ Variables: AuthVariables }>();
export const announceRoutes = new Hono<{ Variables: AuthVariables }>();
export const feedbackRoutes = new Hono<{ Variables: AuthVariables }>();

notificationsRoutes.use("*", requireAuth);
announceRoutes.use("*", requireAuth);
feedbackRoutes.use("*", requireAuth);

notificationsRoutes.get("/", async (c) => {
  const { tenantId, sub } = c.get("user");
  const data = await notificationsService.list(tenantId, sub);
  return c.json({ success: true, data });
});

notificationsRoutes.delete(
  "/:id",
  zValidator("param", notificationIdParamSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const { id } = c.req.valid("param");
    const data = await notificationsService.deleteOne(tenantId, sub, id);
    return c.json({ success: true, data });
  },
);

notificationsRoutes.delete("/", async (c) => {
  const { tenantId, sub } = c.get("user");
  const data = await notificationsService.clearAll(tenantId, sub);
  return c.json({ success: true, data });
});

notificationsRoutes.post(
  "/meal-skip",
  requirePermission(PERMISSIONS.MEAL_SKIP_SEND),
  zValidator("json", mealSkipSchema),
  async (c) => {
    const { tenantId, email } = c.get("user");
    const { message } = c.req.valid("json");
    const data = await notificationsService.sendMealSkip(
      tenantId,
      email,
      message,
    );
    return c.json({ success: true, data });
  },
);

announceRoutes.post(
  "/",
  requirePermission(PERMISSIONS.ANNOUNCEMENT_SEND),
  zValidator("json", announceSchema),
  async (c) => {
    const { tenantId } = c.get("user");
    const { message } = c.req.valid("json");
    const data = await notificationsService.sendAnnouncement(tenantId, message);
    return c.json({ success: true, data });
  },
);

feedbackRoutes.get(
  "/status",
  requirePermission(PERMISSIONS.FEEDBACK_SUBMIT),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const data = await notificationsService.getFeedbackStatus(tenantId, sub);
    return c.json({ success: true, data });
  },
);

feedbackRoutes.post(
  "/",
  requirePermission(PERMISSIONS.FEEDBACK_SUBMIT),
  zValidator("json", submitFeedbackSchema),
  async (c) => {
    const { tenantId, sub } = c.get("user");
    const body = c.req.valid("json");
    const data = await notificationsService.submitFeedback(tenantId, sub, body);
    return c.json({ success: true, data }, 201);
  },
);
