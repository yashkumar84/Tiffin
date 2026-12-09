"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { clientEnv } from "@/config/env";
import { getBrowserTenantSlug } from "@/lib/tenant";
import { type AuthUser, type TenantInfo, useAuthStore } from "@/stores/auth-store";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      }),
  );

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const { accessToken, setSession, setHydrated } = useAuthStore.getState();
      if (accessToken) {
        setHydrated();
        return;
      }

      const subdomainSlug = getBrowserTenantSlug();
      const headers: Record<string, string> = subdomainSlug
        ? { "X-Tenant-Slug": subdomainSlug }
        : {};

      try {
        const refreshRes = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/iam/refresh`, {
          method: "POST",
          headers,
          credentials: "include",
        });
        if (!refreshRes.ok) return;

        const refreshData = (await refreshRes.json()) as { accessToken?: string };
        if (!refreshData.accessToken) return;

        const meRes = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/iam/me`, {
          headers: {
            ...headers,
            Authorization: `Bearer ${refreshData.accessToken}`,
          },
          credentials: "include",
        });
        if (!meRes.ok) return;

        const meJson = (await meRes.json()) as {
          data?: { user: AuthUser; tenant: TenantInfo };
        };
        if (active && meJson.data?.user && meJson.data?.tenant) {
          setSession(refreshData.accessToken, meJson.data.user, meJson.data.tenant);
        }
      } catch {
        // Ignore network errors during initial session hydration
      } finally {
        if (active) {
          useAuthStore.getState().setHydrated();
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
