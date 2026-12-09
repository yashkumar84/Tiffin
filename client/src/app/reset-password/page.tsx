"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { AuthLayout } from "@/components/shell/auth-layout";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { useResetPassword } from "@/features/iam/hooks/use-iam";
import { type ResetPasswordValues, resetPasswordSchema } from "@/features/iam/schemas";

function ResetPasswordForm() {
  const params = useSearchParams();
  const urlToken = params.get("token") ?? "";
  const mutation = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: urlToken, newPassword: "", confirmPassword: "" },
  });

  return (
    <form
      onSubmit={handleSubmit((v) =>
        mutation.mutate({ token: v.token, newPassword: v.newPassword }),
      )}
      noValidate
      className="space-y-4"
    >
      {!urlToken && (
        <InputField
          id="token"
          label="6-Digit OTP (from email)"
          placeholder="123456"
          error={errors.token?.message}
          {...register("token")}
        />
      )}
      <InputField
        id="newPassword"
        type="password"
        label="New Password"
        error={errors.newPassword?.message}
        {...register("newPassword")}
      />
      <InputField
        id="confirmPassword"
        type="password"
        label="Confirm Password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" className="w-full" disabled={mutation.isPending}>
        {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {mutation.isPending ? "Resetting..." : "Reset Password"}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      badge="Account Recovery"
      title="Choose a new password"
      subtitle="Enter your 6-digit email OTP (if not using the link) and set your new password."
    >
      <Suspense fallback={<p className="text-sm text-[#78716C]">Loading...</p>}>
        <ResetPasswordForm />
      </Suspense>
      <div className="mt-6 border-t border-[#E7E5E4] pt-4 text-xs text-[#78716C]">
        <Link href="/login" className="hover:text-[#1C1917]">← Back to sign in</Link>
      </div>
    </AuthLayout>
  );
}
