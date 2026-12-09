"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthLayout } from "@/components/shell/auth-layout";
import { EmptyState } from "@/components/ui/empty-state";
import { InputField } from "@/components/ui/input";
import { clientEnv } from "@/config/env";
import { useTenantInfo } from "@/features/iam/hooks/use-iam";
import { type LoginFormValues, loginFormSchema } from "@/lib/schemas/auth";
import { getBrowserTenantSlug } from "@/lib/tenant";
import { type AuthUser, type TenantInfo, useAuthStore } from "@/stores/auth-store";

interface LoginResponse {
  success: boolean;
  accessToken: string;
  user: AuthUser;
  tenant: TenantInfo;
  message?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [redirecting, setRedirecting] = useState(false);
  const subdomainSlug = getBrowserTenantSlug();
  const tenantQuery = useTenantInfo(subdomainSlug);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { tenantSlug: subdomainSlug ?? "", email: "", password: "" },
  });

  const loginMutation = useMutation({
    mutationFn: async (values: LoginFormValues): Promise<LoginResponse> => {
      const res = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/iam/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(subdomainSlug ? { "X-Tenant-Slug": subdomainSlug } : {}),
        },
        credentials: "include",
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as LoginResponse;
      if (!res.ok) throw new Error(data.message ?? "Login failed");
      return data;
    },
    onSuccess: (data) => {
      setRedirecting(true);
      setSession(data.accessToken, data.user, data.tenant);
      if (data.user.role === "SUPER_ADMIN") router.replace("/admin");
      else if (data.user.role === "PROVIDER") router.replace("/a");
      else router.replace("/u");
    },
  });

  if (subdomainSlug && tenantQuery.isError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#FAF7F2]">
        <div className="w-full max-w-md">
          <EmptyState
            title="Kitchen not found"
            description={`No active kitchen exists for "${subdomainSlug}". Check the URL or onboard a new kitchen.`}
          />
        </div>
      </div>
    );
  }

  const brandName = tenantQuery.data?.name ?? "AmbraneLabs";

  return (
    <AuthLayout
      badge={subdomainSlug ? `${brandName} Portal` : "Kitchen & Customer Sign In"}
      brandName={brandName}
      logoUrl={tenantQuery.data?.logoUrl}
      title={subdomainSlug ? `Sign in to ${brandName}` : "Welcome back"}
      subtitle={
        subdomainSlug
          ? "Enter your kitchen-issued email and password."
          : "Sign in with your Kitchen Code, email, and password."
      }
    >
      <form onSubmit={handleSubmit((v) => loginMutation.mutate(v))} noValidate className="space-y-4">
        {!subdomainSlug && (
          <InputField
            id="tenantSlug"
            type="text"
            label="Kitchen Code"
            placeholder="annapurna-kitchen"
            error={errors.tenantSlug?.message}
            {...register("tenantSlug")}
          />
        )}
        <InputField
          id="email"
          type="email"
          autoComplete="email"
          label="Email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <InputField
          id="password"
          type="password"
          autoComplete="current-password"
          label="Password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />

        {loginMutation.isError && (
          <div role="alert" className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
            {loginMutation.error.message}
          </div>
        )}

        <button
          type="submit"
          disabled={loginMutation.isPending || redirecting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#EA580C] py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {(loginMutation.isPending || redirecting) && <Loader2 className="h-4 w-4 animate-spin" />}
          {redirecting ? "Opening dashboard..." : loginMutation.isPending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between text-xs text-[#57534E] border-t border-[#E7E5E4] pt-4">
        <Link href="/forgot-password" className="hover:text-[#EA580C] font-medium">Forgot password?</Link>
        <Link href="/register-kitchen" className="hover:text-[#EA580C] font-medium">Onboard a kitchen →</Link>
      </div>
      {!subdomainSlug && (
        <p className="mt-3 text-center text-xs text-[#78716C]">
          Platform Super Admin?{" "}
          <Link href="/admin/login" className="font-semibold text-[#1C1917] hover:text-[#EA580C]">
            Sign in here →
          </Link>
        </p>
      )}
    </AuthLayout>
  );
}
