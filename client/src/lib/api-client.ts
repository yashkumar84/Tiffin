import { clientEnv } from "@/config/env";
import { getBrowserTenantSlug } from "@/lib/tenant";
import { useAuthStore } from "@/stores/auth-store";

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  retry = true,
): Promise<T> {
  const { accessToken, setSession, clearSession, user, tenant } = useAuthStore.getState();

  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const subdomainSlug = getBrowserTenantSlug();
  if (subdomainSlug && !headers.has("X-Tenant-Slug")) {
    headers.set("X-Tenant-Slug", subdomainSlug);
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const res = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && retry) {
    const refreshRes = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/iam/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (refreshRes.ok) {
      const refreshData = (await refreshRes.json()) as { accessToken?: string };
      if (refreshData.accessToken && user && tenant) {
        setSession(refreshData.accessToken, user, tenant);
        return apiRequest<T>(path, init, false);
      }
    }
    clearSession();
  }

  const json = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok) {
    throw new Error(json.message ?? "Request failed");
  }

  return (json.data !== undefined ? json.data : json) as T;
}
