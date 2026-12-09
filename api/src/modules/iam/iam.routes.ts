import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { env } from "../../config/env";
import { AppError } from "../../lib/errors";
import { resolveRequestTenantSlug } from "../../lib/tenant";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "./iam.permissions";
import {
  adminLoginSchema,
  changePasswordSchema,
  createUserByProviderSchema,
  forgotPasswordSchema,
  listUsersQuerySchema,
  loginSchema,
  registerCustomerSchema,
  registerTenantSchema,
  resetPasswordSchema,
  tenantIdParamSchema,
  updateProfileSchema,
  updateTenantNameSchema,
  updateTenantStatusSchema,
  updateUserRoleSchema,
  userIdParamSchema,
} from "./iam.schema";
import { iamService } from "./iam.service";

export const iamRoutes = new Hono<{ Variables: AuthVariables }>();

function getRefreshCookieOptions() {
  const isProd = env.NODE_ENV === "production";
  const domain =
    isProd && env.ROOT_DOMAIN !== "localhost"
      ? `.${env.ROOT_DOMAIN}`
      : undefined;
  return {
    httpOnly: true,
    sameSite: isProd ? ("None" as const) : ("Lax" as const),
    secure: isProd,
    path: "/iam",
    ...(domain ? { domain } : {}),
  };
}

iamRoutes.get("/tenant-info", async (c) => {
  const slug = resolveRequestTenantSlug(c);
  if (!slug) {
    throw new AppError(
      400,
      "Kitchen subdomain or X-Tenant-Slug header is required",
    );
  }
  const data = await iamService.getTenantInfoBySlug(slug);
  return c.json({ success: true, data });
});

iamRoutes.get("/verify-domain", async (c) => {
  const domain = (c.req.query("domain") ?? "").toLowerCase().trim();
  const root = env.ROOT_DOMAIN.toLowerCase();
  if (!domain) return c.text("missing domain", 400);
  if (domain === root || domain === `api.${root}`) {
    return c.text("ok", 200);
  }
  if (!domain.endsWith(`.${root}`)) {
    return c.text("forbidden", 403);
  }
  const slug = domain.slice(0, -(root.length + 1));
  if (!slug || slug.includes(".")) {
    return c.text("forbidden", 403);
  }
  await iamService.getTenantInfoBySlug(slug);
  return c.text("ok", 200);
});

iamRoutes.post(
  "/tenants/register",
  zValidator("json", registerTenantSchema),
  async (c) => {
    const body = c.req.valid("json");
    const data = await iamService.registerTenant(body);
    return c.json({ success: true, data }, 201);
  },
);

iamRoutes.post("/login", zValidator("json", loginSchema), async (c) => {
  const body = c.req.valid("json");
  const subdomainSlug = resolveRequestTenantSlug(c);
  if (subdomainSlug && body.tenantSlug && body.tenantSlug !== subdomainSlug) {
    throw new AppError(403, "Kitchen code does not match this subdomain");
  }
  const tenantSlug = subdomainSlug ?? body.tenantSlug;
  if (!tenantSlug) {
    throw new AppError(400, "Kitchen code or subdomain is required");
  }
  const result = await iamService.login({ ...body, tenantSlug });

  setCookie(c, "refreshToken", result.refreshToken, {
    ...getRefreshCookieOptions(),
    maxAge: 60 * 60 * 24 * 7,
  });

  return c.json({
    success: true,
    accessToken: result.accessToken,
    user: result.user,
    tenant: result.tenant,
  });
});

iamRoutes.post(
  "/admin/login",
  zValidator("json", adminLoginSchema),
  async (c) => {
    const body = c.req.valid("json");
    const result = await iamService.adminLogin(body.email, body.password);

    setCookie(c, "refreshToken", result.refreshToken, {
      ...getRefreshCookieOptions(),
      maxAge: 60 * 60 * 24 * 7,
    });

    return c.json({
      success: true,
      accessToken: result.accessToken,
      user: result.user,
      tenant: result.tenant,
    });
  },
);

iamRoutes.post(
  "/register",
  zValidator("json", registerCustomerSchema),
  async () => {
    throw new AppError(
      403,
      "Customer self-registration is disabled. Please ask your kitchen owner to add you.",
    );
  },
);

iamRoutes.post("/refresh", async (c) => {
  const refreshToken = getCookie(c, "refreshToken");
  const requestSlug = resolveRequestTenantSlug(c);
  const data = await iamService.refresh(refreshToken, requestSlug);
  return c.json({ success: true, ...data });
});

iamRoutes.get("/logout", (c) => {
  const opts = getRefreshCookieOptions();
  deleteCookie(c, "refreshToken", {
    path: opts.path,
    ...(opts.domain ? { domain: opts.domain } : {}),
  });
  return c.json({ success: true, message: "Logged out" });
});

iamRoutes.post(
  "/forgot-password",
  zValidator("json", forgotPasswordSchema),
  async (c) => {
    const body = c.req.valid("json");
    const tenantSlug = resolveRequestTenantSlug(c, body.tenantSlug);
    if (!tenantSlug) {
      throw new AppError(400, "Kitchen code or subdomain is required");
    }
    const data = await iamService.forgotPassword({ ...body, tenantSlug });
    return c.json({ success: true, ...data });
  },
);

iamRoutes.post(
  "/reset-password",
  zValidator("json", resetPasswordSchema),
  async (c) => {
    const body = c.req.valid("json");
    const data = await iamService.resetPassword(body);
    return c.json({ success: true, ...data });
  },
);

iamRoutes.get("/me", requireAuth, async (c) => {
  const authUser = c.get("user");
  const data = await iamService.getMe(authUser.tenantId, authUser.sub);
  return c.json({ success: true, data });
});

iamRoutes.post(
  "/change-password",
  requireAuth,
  requirePermission(PERMISSIONS.PROFILE_WRITE),
  zValidator("json", changePasswordSchema),
  async (c) => {
    const authUser = c.get("user");
    const body = c.req.valid("json");
    const data = await iamService.changePassword(
      authUser.tenantId,
      authUser.sub,
      body,
    );
    return c.json({ success: true, ...data });
  },
);

iamRoutes.put(
  "/profile",
  requireAuth,
  requirePermission(PERMISSIONS.PROFILE_WRITE),
  zValidator("json", updateProfileSchema),
  async (c) => {
    const authUser = c.get("user");
    const body = c.req.valid("json");
    const data = await iamService.updateProfile(
      authUser.tenantId,
      authUser.sub,
      body,
    );
    return c.json({ success: true, data });
  },
);

iamRoutes.patch(
  "/tenant",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_SETTINGS),
  zValidator("json", updateTenantNameSchema),
  async (c) => {
    const authUser = c.get("user");
    const body = c.req.valid("json");
    const data = await iamService.updateTenantName(
      authUser.tenantId,
      body.name,
      body.logoUrl,
    );
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/admin/tenants",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await iamService.listAllTenants();
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/admin/reports",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await iamService.getPlatformReports();
    return c.json({ success: true, data });
  },
);

iamRoutes.post(
  "/admin/tenants",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_CREATE),
  zValidator("json", registerTenantSchema),
  async (c) => {
    const body = c.req.valid("json");
    const data = await iamService.registerTenant(body);
    return c.json({ success: true, data }, 201);
  },
);

iamRoutes.post(
  "/admin/tenants/:id/send-credentials",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", tenantIdParamSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const data = await iamService.sendTenantCredentials(id);
    return c.json({ success: true, data });
  },
);

iamRoutes.patch(
  "/admin/tenants/:id/status",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", tenantIdParamSchema),
  zValidator("json", updateTenantStatusSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const { isActive } = c.req.valid("json");
    const data = await iamService.updateTenantStatus(id, isActive);
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/users",
  requireAuth,
  requirePermission(PERMISSIONS.USER_MANAGE),
  zValidator("query", listUsersQuerySchema),
  async (c) => {
    const authUser = c.get("user");
    const query = c.req.valid("query");
    const data = await iamService.listUsers(authUser.tenantId, query);
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/admin/tenants",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await iamService.listAllTenants();
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/admin/reports",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await iamService.getPlatformReports();
    return c.json({ success: true, data });
  },
);

iamRoutes.post(
  "/admin/tenants",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_CREATE),
  zValidator("json", registerTenantSchema),
  async (c) => {
    const body = c.req.valid("json");
    const data = await iamService.registerTenant(body);
    return c.json({ success: true, data }, 201);
  },
);

iamRoutes.post(
  "/admin/tenants/:id/send-credentials",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", tenantIdParamSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const data = await iamService.sendTenantCredentials(id);
    return c.json({ success: true, data });
  },
);

iamRoutes.patch(
  "/admin/tenants/:id/status",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", tenantIdParamSchema),
  zValidator("json", updateTenantStatusSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const { isActive } = c.req.valid("json");
    const data = await iamService.updateTenantStatus(id, isActive);
    return c.json({ success: true, data });
  },
);

iamRoutes.post(
  "/users",
  requireAuth,
  requirePermission(PERMISSIONS.USER_MANAGE),
  zValidator("json", createUserByProviderSchema),
  async (c) => {
    const authUser = c.get("user");
    const body = c.req.valid("json");
    const data = await iamService.createUserByProvider(authUser.tenantId, body);
    return c.json({ success: true, data }, 201);
  },
);

iamRoutes.patch(
  "/users/:id/role",
  requireAuth,
  requirePermission(PERMISSIONS.USER_MANAGE),
  zValidator("param", userIdParamSchema),
  zValidator("json", updateUserRoleSchema),
  async (c) => {
    const authUser = c.get("user");
    const { id } = c.req.valid("param");
    const { role } = c.req.valid("json");
    const data = await iamService.updateUserRole(
      authUser.tenantId,
      authUser.sub,
      id,
      role,
    );
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/admin/tenants",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await iamService.listAllTenants();
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/admin/reports",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await iamService.getPlatformReports();
    return c.json({ success: true, data });
  },
);

iamRoutes.post(
  "/admin/tenants",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_CREATE),
  zValidator("json", registerTenantSchema),
  async (c) => {
    const body = c.req.valid("json");
    const data = await iamService.registerTenant(body);
    return c.json({ success: true, data }, 201);
  },
);

iamRoutes.post(
  "/admin/tenants/:id/send-credentials",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", tenantIdParamSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const data = await iamService.sendTenantCredentials(id);
    return c.json({ success: true, data });
  },
);

iamRoutes.patch(
  "/admin/tenants/:id/status",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", tenantIdParamSchema),
  zValidator("json", updateTenantStatusSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const { isActive } = c.req.valid("json");
    const data = await iamService.updateTenantStatus(id, isActive);
    return c.json({ success: true, data });
  },
);

iamRoutes.delete(
  "/users/:id",
  requireAuth,
  requirePermission(PERMISSIONS.USER_MANAGE),
  zValidator("param", userIdParamSchema),
  async (c) => {
    const authUser = c.get("user");
    const { id } = c.req.valid("param");
    const data = await iamService.deleteUser(
      authUser.tenantId,
      authUser.sub,
      id,
    );
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/admin/tenants",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await iamService.listAllTenants();
    return c.json({ success: true, data });
  },
);

iamRoutes.get(
  "/admin/reports",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  async (c) => {
    const data = await iamService.getPlatformReports();
    return c.json({ success: true, data });
  },
);

iamRoutes.post(
  "/admin/tenants",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_CREATE),
  zValidator("json", registerTenantSchema),
  async (c) => {
    const body = c.req.valid("json");
    const data = await iamService.registerTenant(body);
    return c.json({ success: true, data }, 201);
  },
);

iamRoutes.post(
  "/admin/tenants/:id/send-credentials",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", tenantIdParamSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const data = await iamService.sendTenantCredentials(id);
    return c.json({ success: true, data });
  },
);

iamRoutes.patch(
  "/admin/tenants/:id/status",
  requireAuth,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  zValidator("param", tenantIdParamSchema),
  zValidator("json", updateTenantStatusSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const { isActive } = c.req.valid("json");
    const data = await iamService.updateTenantStatus(id, isActive);
    return c.json({ success: true, data });
  },
);
