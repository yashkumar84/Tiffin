import type { Context } from "hono";
import { env } from "../config/env";

export function extractSubdomainSlug(
  hostOrOrigin: string | undefined,
  rootDomain: string,
): string | null {
  if (!hostOrOrigin) return null;
  let hostname = hostOrOrigin;
  try {
    if (
      hostOrOrigin.startsWith("http://") ||
      hostOrOrigin.startsWith("https://")
    ) {
      hostname = new URL(hostOrOrigin).hostname;
    } else {
      hostname = hostOrOrigin.split(":")[0];
    }
  } catch {
    return null;
  }

  const normalized = hostname.toLowerCase();
  const root = rootDomain.toLowerCase();
  if (
    normalized === root ||
    normalized === `www.${root}` ||
    normalized === `api.${root}`
  ) {
    return null;
  }
  if (normalized.endsWith(`.${root}`)) {
    const sub = normalized.slice(0, -(root.length + 1));
    if (sub && sub !== "www" && sub !== "api" && /^[a-z0-9-]+$/.test(sub)) {
      return sub;
    }
  }
  return null;
}

export function resolveRequestTenantSlug(
  c: Context,
  bodySlug?: string,
): string | null {
  const headerSlug = c.req.header("x-tenant-slug")?.trim().toLowerCase();
  if (headerSlug && /^[a-z0-9-]+$/.test(headerSlug)) {
    return headerSlug;
  }
  const originSlug = extractSubdomainSlug(
    c.req.header("origin"),
    env.ROOT_DOMAIN,
  );
  if (originSlug) return originSlug;

  const hostSlug = extractSubdomainSlug(c.req.header("host"), env.ROOT_DOMAIN);
  if (hostSlug) return hostSlug;

  return bodySlug?.trim().toLowerCase() || null;
}

export function isAllowedOrigin(origin: string): boolean {
  if (!origin) return true;
  if (origin === env.CORS_ORIGIN) return true;
  try {
    const url = new URL(origin);
    const root = env.ROOT_DOMAIN.toLowerCase();
    return url.hostname === root || url.hostname.endsWith(`.${root}`);
  } catch {
    return false;
  }
}
