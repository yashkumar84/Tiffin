import type { MiddlewareHandler } from "hono";
import { AppError } from "../lib/errors";
import {
  type AccessTokenPayload,
  type UserRole,
  verifyAccessToken,
} from "../lib/jwt";
import { resolveRequestTenantSlug } from "../lib/tenant";
import { type Permission, hasPermission } from "../modules/iam/iam.permissions";

export interface AuthVariables {
  user: AccessTokenPayload;
}

export const requireAuth: MiddlewareHandler<{
  Variables: AuthVariables;
}> = async (c, next) => {
  const authHeader = c.req.header("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new AppError(401, "Missing or invalid Authorization header");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  let payload: AccessTokenPayload;
  try {
    payload = await verifyAccessToken(token);
  } catch {
    throw new AppError(401, "Invalid or expired access token");
  }

  const requestSlug = resolveRequestTenantSlug(c);
  if (requestSlug && requestSlug !== payload.tenantSlug) {
    throw new AppError(
      403,
      "Session does not belong to this kitchen subdomain",
    );
  }

  c.set("user", payload);
  await next();
};

export function requireRole(
  ...roles: UserRole[]
): MiddlewareHandler<{ Variables: AuthVariables }> {
  return async (c, next) => {
    const user = c.get("user");
    if (!user || !roles.includes(user.role)) {
      throw new AppError(403, "Insufficient permissions");
    }
    await next();
  };
}

export function requirePermission(
  ...required: Permission[]
): MiddlewareHandler<{ Variables: AuthVariables }> {
  return async (c, next) => {
    const user = c.get("user");
    if (!user || !required.every((perm) => hasPermission(user.role, perm))) {
      throw new AppError(403, "Insufficient permissions");
    }
    await next();
  };
}
