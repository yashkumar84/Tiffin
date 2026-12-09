import { z } from "zod";
import { mealTypeSchema } from "../menus/menus.schema";

export const missingOrdersQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional(),
  type: mealTypeSchema.optional(),
});

export const applyWastageSchema = z.object({
  entries: z
    .array(
      z.object({
        customerId: z.string().uuid("Invalid customer ID"),
        type: mealTypeSchema,
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
      }),
    )
    .min(1, "Select at least one missing order entry")
    .max(200),
});
