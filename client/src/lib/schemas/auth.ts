import { z } from "zod";

export const loginFormSchema = z.object({
  tenantSlug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Enter your kitchen code (at least 2 characters)")
    .regex(/^[a-z0-9-]+$/, "Kitchen code may only contain lowercase letters, numbers, and hyphens"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
