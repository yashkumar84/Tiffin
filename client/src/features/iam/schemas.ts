import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Kitchen code must be at least 2 characters")
  .regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens allowed");

export const registerKitchenSchema = z.object({
  tenantName: z.string().trim().min(2, "Kitchen name is required"),
  tenantSlug: slugSchema,
  ownerName: z.string().trim().min(2, "Owner name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const forgotPasswordSchema = z.object({
  tenantSlug: slugSchema,
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(6, "Enter the 6-digit OTP or reset token"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm your new password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(6, "New password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm your new password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "New password and confirmation must match",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  phoneNo: z.string().trim().min(10, "Phone number must be at least 10 digits"),
  address: z.string().trim().min(2, "Address is required"),
});

export const updateTenantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Kitchen name must be at least 2 characters")
    .max(100),
  logoUrl: z.string().url().nullable().optional(),
});

export type RegisterKitchenValues = z.infer<typeof registerKitchenSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
export type UpdateTenantValues = z.infer<typeof updateTenantSchema>;

