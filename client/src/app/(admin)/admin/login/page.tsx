"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthLayout } from "@/components/shell/auth-layout";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { clientEnv } from "@/config/env";
import { type AuthUser, type TenantInfo, useAuthStore } from "@/stores/auth-store";

const adminLoginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

type AdminLoginValues = z.infer<typeof adminLoginSchema>;

interface LoginResponse {
  success: boolean;
  accessToken: string;
  user: AuthUser;
  tenant: TenantInfo;
  message?: string;
}

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: async (values: AdminLoginValues): Promise<LoginResponse> => {
      const res = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/iam/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as LoginResponse;
      if (!res.ok) throw new Error(data.message ?? "Admin sign in failed");
      return data;
    },
    onSuccess: (data) => {
      setRedirecting(true);
      setSession(data.accessToken, data.user, data.tenant);
      router.replace("/admin");
    },
  });

  return (
    <AuthLayout
      badge="Platform Governance"
      title="Super Admin Sign In"
      subtitle="Manage kitchen tenants, platform reports, and incoming demo enquiries."
      asideTitle="Full visibility across every kitchen on AmbraneLabs."
      asideSubtitle="Provision new tenants, monitor monthly platform revenue, and convert demo leads in real time."
    >
      <div className="mb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-3 py-1 text-xs font-semibold text-white">
          <ShieldCheck className="h-3.5 w-3.5 text-[#FB923C]" />
          SUPER_ADMIN Access
        </span>
      </div>
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="space-y-4">
        <InputField
          id="sa-email"
          type="email"
          label="Admin Email"
          placeholder="yashtyagi395@gmail.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <InputField
          id="sa-password"
          type="password"
          label="Password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />

        {mutation.isError && (
          <div role="alert" className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
            {mutation.error.message}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={mutation.isPending || redirecting}>
          {(mutation.isPending || redirecting) && <Loader2 className="h-4 w-4 animate-spin" />}
          {redirecting
            ? "Opening dashboard..."
            : mutation.isPending
              ? "Signing in..."
              : "Sign in to Platform Admin"}
        </Button>
      </form>

      <div className="mt-6 border-t border-[#E7E5E4] pt-4 flex items-center justify-between text-xs text-[#78716C]">
        <Link href="/" className="hover:text-[#1C1917]">← Back to home</Link>
        <Link href="/login" className="hover:text-[#EA580C] font-medium">Kitchen / Customer login →</Link>
      </div>
    </AuthLayout>
  );
}
