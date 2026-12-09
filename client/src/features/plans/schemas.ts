import { z } from "zod";

const priceSchema = z.coerce
  .number({ invalid_type_error: "Enter a valid price" })
  .finite("Enter a valid price")
  .min(0, "Price cannot be negative");

export const planFormSchema = z.object({
  name: z.string().trim().min(2, "Plan name is required"),
  monthlyPrice: priceSchema,
  breakfastPrice: priceSchema,
  lunchPrice: priceSchema,
  dinnerPrice: priceSchema,
  isDefault: z.boolean(),
});

export type PlanFormValues = z.infer<typeof planFormSchema>;

export interface PlanItem {
  id: string;
  name: string;
  monthlyPrice: string;
  breakfastPrice: string;
  lunchPrice: string;
  dinnerPrice: string;
  isDefault: boolean;
}

