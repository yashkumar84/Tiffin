import { z } from "zod";

const RESERVED_SLUGS = new Set([
  "www",
  "api",
  "app",
  "admin",
  "root",
  "support",
  "mail",
  "static",
  "assets",
  "cdn",
  "auth",
  "iam",
]);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Kitchen code must be at least 2 characters")
  .max(80)
  .regex(
    /^[a-z0-9-]+$/,
    "Kitchen code may only contain lowercase letters, numbers, and hyphens",
  )
  .refine((slug) => !RESERVED_SLUGS.has(slug), "This kitchen code is reserved");

export const registerTenantSchema = z.object({
  tenantName: z.string().trim().min(2, "Kitchen name is required").max(120),
  tenantSlug: slugSchema,
  ownerName: z.string().trim().min(2, "Owner name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128),
  timezone: z.string().trim().min(2).max(64).default("Asia/Kolkata"),
});

export const loginSchema = z.object({
  tenantSlug: slugSchema.optional(),
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const registerCustomerSchema = z.object({
  tenantSlug: slugSchema.optional(),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Valid email is required"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128),
  phoneNo: z.string().trim().min(10).max(20).optional(),
  address: z.string().trim().max(500).optional(),
});

export const forgotPasswordSchema = z.object({
  tenantSlug: slugSchema.optional(),
  email: z.string().trim().email("Valid email is required"),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(6, "Invalid reset token or OTP"),
  newPassword: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128),
});

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(6, "New password must be at least 6 characters")
      .max(128),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation must match",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phoneNo: z
    .string()
    .trim()
    .min(10, "Phone number must be at least 10 digits")
    .max(20)
    .optional(),
  address: z.string().trim().min(2, "Address is required").max(500).optional(),
});

export const createUserByProviderSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6).max(128),
  role: z.enum(["PROVIDER", "CUSTOMER"]).default("CUSTOMER"),
  planId: z.string().uuid().optional(),
  phoneNo: z.string().trim().min(10).max(20).optional(),
  address: z.string().trim().max(500).optional(),
});

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().default(""),
  role: z.enum(["ALL", "PROVIDER", "CUSTOMER"]).default("ALL"),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid("Invalid user ID"),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["PROVIDER", "CUSTOMER"]),
});

export const tenantIdParamSchema = z.object({
  id: z.string().uuid("Invalid tenant ID"),
});

export const updateTenantStatusSchema = z.object({
  isActive: z.boolean(),
});

export const updateTenantNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Kitchen name must be at least 2 characters")
    .max(100),
  logoUrl: z.string().url("Valid logo URL is required").nullable().optional(),
});
