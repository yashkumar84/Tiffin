import { sql } from "drizzle-orm";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { env } from "./config/env";
import { db } from "./db";
import { AppError } from "./lib/errors";
import { isAllowedOrigin } from "./lib/tenant";
import {
  billingProviderRoutes,
  paymentRoutes,
} from "./modules/billing/billing.routes";
import { customersRoutes } from "./modules/customers/customers.routes";
import { enquiriesRoutes } from "./modules/enquiries/enquiries.routes";
import { iamRoutes } from "./modules/iam/iam.routes";
import {
  menusProviderRoutes,
  menusPublicRoutes,
} from "./modules/menus/menus.routes";
import {
  announceRoutes,
  feedbackRoutes,
  notificationsRoutes,
} from "./modules/notifications/notifications.routes";
import {
  ordersCustomerRoutes,
  ordersProviderRoutes,
} from "./modules/orders/orders.routes";
import { plansRoutes } from "./modules/plans/plans.routes";
import { qrCustomerRoutes, qrProviderRoutes } from "./modules/qr/qr.routes";
import { uploadsRoutes } from "./modules/uploads/uploads.routes";
import { wastageRoutes } from "./modules/wastage/wastage.routes";

export function createApp() {
  const app = new Hono();

  app.use(
    "*",
    cors({
      origin: (origin) => (isAllowedOrigin(origin) ? origin : env.CORS_ORIGIN),
      credentials: true,
    }),
  );

  app.get("/health", (c) => {
    return c.json({ status: "ok", service: "tiffin-saas-api" });
  });

  app.get("/health/db", async (c) => {
    await db.execute(sql`SELECT 1`);
    return c.json({ status: "ok", database: "connected" });
  });

  app.route("/iam", iamRoutes);
  app.route("/plans", plansRoutes);
  app.route("/provider/customers", customersRoutes);
  app.route("/menus", menusPublicRoutes);
  app.route("/provider/menus", menusProviderRoutes);
  app.route("/orders", ordersCustomerRoutes);
  app.route("/orders", qrCustomerRoutes);
  app.route("/provider/orders", ordersProviderRoutes);
  app.route("/provider/qr", qrProviderRoutes);
  app.route("/provider", wastageRoutes);
  app.route("/payment", paymentRoutes);
  app.route("/provider/billing", billingProviderRoutes);
  app.route("/notifications", notificationsRoutes);
  app.route("/provider/announce", announceRoutes);
  app.route("/feedback", feedbackRoutes);
  app.route("/enquiries", enquiriesRoutes);
  app.route("/uploads", uploadsRoutes);

  app.onError((err, c) => {
    if (err instanceof AppError) {
      return c.json({ success: false, message: err.message }, err.statusCode);
    }
    console.error("Unhandled API error:", err);
    return c.json({ success: false, message: "Internal server error" }, 500);
  });

  return app;
}

export const app = createApp();
