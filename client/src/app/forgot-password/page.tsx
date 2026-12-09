"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { AuthLayout } from "@/components/shell/auth-layout";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { useForgotPassword } from "@/features/iam/hooks/use-iam";
import { type ForgotPasswordValues, forgotPasswordSchema } from "@/features/iam/schemas";

export default function ForgotPasswordPage() {
  const mutation = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { tenantSlug: "", email: "" },
  });

  return (
    <AuthLayout
      badge="Account Recovery"
      title="Reset your password"
      subtitle="We'll email a 6-digit OTP and a 30-minute reset link to your registered address."
    >
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="space-y-4">
        <InputField
          id="tenantSlug"
          label="Kitchen Code"
          placeholder="annapurna-kitchen"
          error={errors.tenantSlug?.message}
          {...register("tenantSlug")}
        />
        <InputField
          id="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {mutation.isPending ? "Sending..." : "Send Reset Link & OTP"}
        </Button>
      </form>
      <div className="mt-6 border-t border-[#E7E5E4] pt-4 flex items-center justify-between text-xs text-[#78716C]">
        <Link href="/login" className="hover:text-[#1C1917]">← Back to sign in</Link>
        <Link href="/reset-password" className="font-semibold text-[#EA580C] hover:underline">
          Enter 6-digit OTP →
        </Link>
      </div>
    </AuthLayout>
  );
}
