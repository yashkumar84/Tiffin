import { z } from "zod";

export const mealTypeSchema = z.enum(["BREAKFAST", "LUNCH", "DINNER"]);

export const createMenuSchema = z
  .object({
    type: mealTypeSchema,
    options: z
      .array(z.string().trim().min(1, "Dish name cannot be empty").max(80))
      .min(1, "At least 1 dish is required")
      .max(20),
    special: z.boolean().default(false),
    imageUrl: z
      .string()
      .url("Valid image URL is required")
      .nullable()
      .optional(),
    imageUrl: z.string().url("Valid image URL is required").nullable().optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.special && val.options.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Regular menu requires at least 2 dishes",
        path: ["options"],
      });
    }
  });

export const updateMenuSchema = z
  .object({
    type: mealTypeSchema.optional(),
    options: z
      .array(z.string().trim().min(1, "Dish name cannot be empty").max(80))
      .min(1)
      .max(20)
      .optional(),
    special: z.boolean().optional(),
    imageUrl: z
      .string()
      .url("Valid image URL is required")
      .nullable()
      .optional(),
    imageUrl: z.string().url("Valid image URL is required").nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });

export const menuIdParamSchema = z.object({
  id: z.string().uuid("Invalid menu ID"),
});
