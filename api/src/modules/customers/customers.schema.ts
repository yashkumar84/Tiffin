import { z } from "zod";

export const listCustomersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().default(""),
  planId: z.string().uuid().optional(),
  paidStatus: z.enum(["all", "paid", "not-paid"]).default("all"),
});

export const registerCustomerByProviderSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Valid email is required"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128),
  planId: z.string().uuid("Select a valid plan").optional(),
  phoneNo: z
    .string()
    .trim()
    .min(10, "Phone must be at least 10 digits")
    .max(20)
    .optional(),
  address: z.string().trim().max(500).optional(),
});

export const assignPlanSchema = z.object({
  planId: z.string().uuid("Select a valid plan"),
});

export const customerIdParamSchema = z.object({
  customerId: z.string().uuid("Invalid customer ID"),
});
