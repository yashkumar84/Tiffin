import { clientEnv } from "@/config/env";

export function extractTenantSlugFromHost(
  host: string | null | undefined,
  rootDomain = clientEnv.NEXT_PUBLIC_ROOT_DOMAIN,
): string | null {
  if (!host) return null;
  const hostname = host.split(":")[0].toLowerCase();
  const root = rootDomain.toLowerCase();

  if (
    hostname === root ||
    hostname === `www.${root}` ||
    hostname === `api.${root}`
  ) {
    return null;
  }
  if (hostname.endsWith(`.${root}`)) {
    const sub = hostname.slice(0, -(root.length + 1));
    if (sub && sub !== "www" && sub !== "api" && /^[a-z0-9-]+$/.test(sub)) {
      return sub;
    }
  }
  return null;
}

export function getBrowserTenantSlug(): string | null {
  if (typeof window === "undefined") return null;
  return extractTenantSlugFromHost(window.location.host);
}

