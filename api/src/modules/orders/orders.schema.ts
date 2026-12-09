import { z } from "zod";
import { mealTypeSchema } from "../menus/menus.schema";

export const fulfillmentTypeSchema = z.enum(["DELIVERY", "DINE_IN"]);

export const placeOrderSchema = z
  .object({
    type: mealTypeSchema,
    items: z
      .array(z.string().trim().min(1))
      .min(1, "Select at least one item")
      .max(30),
    isAddOn: z.boolean().default(false),
    orderedFor: z.string().trim().max(120).nullable().default(null),
    message: z.string().trim().max(500).nullable().default(null),
    fulfillmentType: fulfillmentTypeSchema.default("DELIVERY"),
  })
  .superRefine((val, ctx) => {
    if (val.isAddOn && !val.orderedFor?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Ordered For name is required for add-on orders",
        path: ["orderedFor"],
      });
    }
  });

export const updateOrderSchema = z.object({
  items: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one item")
    .max(30),
  orderedFor: z.string().trim().max(120).nullable().default(null),
  message: z.string().trim().max(500).nullable().default(null),
});

export const myOrdersQuerySchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2020).max(2100),
});

export const providerOrdersQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional(),
});

export const bulkOrderIdsSchema = z.object({
  orderIds: z.array(z.string().uuid()).min(1, "Select at least one order"),
});

export const orderIdParamSchema = z.object({
  id: z.string().uuid("Invalid order ID"),
});

export const markAttendanceSchema = z.object({
  customerId: z.string().uuid("Invalid customer ID"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  type: mealTypeSchema,
});
