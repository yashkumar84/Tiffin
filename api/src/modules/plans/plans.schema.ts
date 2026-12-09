import { z } from "zod";

const priceSchema = z.coerce
  .number()
  .finite("Must be a valid number")
  .min(0, "Price cannot be negative")
  .max(100000, "Price is too high");

export const createPlanSchema = z.object({
  name: z.string().trim().min(2, "Plan name is required").max(100),
  monthlyPrice: priceSchema,
  breakfastPrice: priceSchema,
  lunchPrice: priceSchema,
  dinnerPrice: priceSchema,
  isDefault: z.boolean().default(false),
});

export const updatePlanSchema = createPlanSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });

export const planIdParamSchema = z.object({
  id: z.string().uuid("Invalid plan ID"),
});
