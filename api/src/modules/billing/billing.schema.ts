import { z } from "zod";

export const addAmountSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: "Enter a valid amount" })
    .finite("Enter a valid amount")
    .positive("Amount must be greater than zero")
    .max(100000, "Amount is too large"),
  note: z.string().trim().max(250).optional(),
});

export const billingCustomerParamSchema = z.object({
  customerId: z.string().uuid("Invalid customer ID"),
});

export const billingMonthQuerySchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2020).max(2100),
});

export const registerQuerySchema = z.object({
  period: z.enum(["weekly", "monthly"]).default("monthly"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional(),
});
