import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env";

export type UserRole = "SUPER_ADMIN" | "PROVIDER" | "CUSTOMER";

export interface AccessTokenPayload {
  sub: string;
  tenantId: string;
  tenantSlug: string;
  role: UserRole;
  email: string;
}

const accessKey = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
const refreshKey = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export async function signAccessToken(
  payload: AccessTokenPayload,
): Promise<string> {
  return new SignJWT({
    tenantId: payload.tenantId,
    tenantSlug: payload.tenantSlug,
    role: payload.role,
    email: payload.email,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(accessKey);
}

export async function signRefreshToken(
  payload: AccessTokenPayload,
): Promise<string> {
  return new SignJWT({
    tenantId: payload.tenantId,
    tenantSlug: payload.tenantSlug,
    role: payload.role,
    email: payload.email,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(refreshKey);
}

function parseTokenPayload(
  payload: Record<string, unknown>,
): AccessTokenPayload {
  if (
    typeof payload.sub !== "string" ||
    typeof payload.tenantId !== "string" ||
    typeof payload.tenantSlug !== "string" ||
    typeof payload.role !== "string" ||
    typeof payload.email !== "string"
  ) {
    throw new Error("Invalid token payload");
  }
  return {
    sub: payload.sub,
    tenantId: payload.tenantId,
    tenantSlug: payload.tenantSlug,
    role: payload.role as UserRole,
    email: payload.email,
  };
}

export async function verifyAccessToken(
  token: string,
): Promise<AccessTokenPayload> {
  const { payload } = await jwtVerify(token, accessKey);
  return parseTokenPayload(payload);
}

export async function verifyRefreshToken(
  token: string,
): Promise<AccessTokenPayload> {
  const { payload } = await jwtVerify(token, refreshKey);
  return parseTokenPayload(payload);
}
