"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { AuthLayout } from "@/components/shell/auth-layout";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { useRegisterKitchen } from "@/features/iam/hooks/use-iam";
import { type RegisterKitchenValues, registerKitchenSchema } from "@/features/iam/schemas";

export default function RegisterKitchenPage() {
  const mutation = useRegisterKitchen();
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterKitchenValues>({
    resolver: zodResolver(registerKitchenSchema),
    defaultValues: { tenantName: "", tenantSlug: "", ownerName: "", email: "", password: "" },
  });

  const slug = watch("tenantSlug").trim() || "your-kitchen";

  return (
    <AuthLayout
      badge="New Kitchen Onboarding"
      title="Onboard your kitchen"
      subtitle="Launch your isolated subdomain portal, meal plans, and wallet ledger in under 2 minutes."
      asideTitle="Your own branded tiffin portal in 60 seconds."
      asideSubtitle="Get a dedicated kitchen subdomain, customer wallet management, attendance calendar, and automated Resend emails."
    >
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="space-y-4">
        <InputField
          id="tenantName"
          label="Kitchen Name"
          placeholder="Minipahadganj Home Kitchen"
          error={errors.tenantName?.message}
          {...register("tenantName")}
        />
        <div className="space-y-1">
          <InputField
            id="tenantSlug"
            label="Kitchen Code (Subdomain)"
            placeholder="minipahadganj"
            error={errors.tenantSlug?.message}
            {...register("tenantSlug")}
          />
          <p className="text-[11px] text-[#78716C]">
            Portal URL: <span className="font-mono text-[#EA580C]">{slug}.ambranelabs.in</span>
          </p>
        </div>
        <InputField
          id="ownerName"
          label="Owner Name"
          placeholder="Meera Sharma"
          error={errors.ownerName?.message}
          {...register("ownerName")}
        />
        <InputField
          id="email"
          type="email"
          label="Owner Email"
          placeholder="owner@kitchen.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <InputField
          id="password"
          type="password"
          label="Password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {mutation.isPending ? "Creating kitchen..." : "Create Kitchen"}
        </Button>
      </form>
      <div className="mt-6 border-t border-[#E7E5E4] pt-4 flex items-center justify-between text-xs text-[#57534E]">
        <Link href="/" className="hover:text-[#1C1917]">← Back to home</Link>
        <Link href="/login" className="font-semibold text-[#EA580C] hover:underline">
          Already onboarded? Sign in →
        </Link>
      </div>
    </AuthLayout>
  );
}
