import { z } from "zod";

export const orderFormSchema = z
  .object({
    counts: z.record(z.string(), z.number().int().min(0)),
    standardSelection: z.enum(["Roti only", "Roti and Rice"]),
    fulfillmentType: z.enum(["DELIVERY", "DINE_IN"]),
    isAddOn: z.boolean(),
    orderedFor: z.string().trim().max(120).optional(),
    message: z.string().trim().max(500).optional(),
  })
  .superRefine((val, ctx) => {
    const total = Object.values(val.counts).reduce((a, b) => a + b, 0);
    if (total < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select at least 1 dish",
        path: ["counts"],
      });
    }
    if (val.isAddOn && !val.orderedFor?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Ordered For name is required for add-on orders",
        path: ["orderedFor"],
      });
    }
  });

export type OrderFormValues = z.infer<typeof orderFormSchema>;

export interface OrderItem {
  id: string;
  date: string;
  type: "BREAKFAST" | "LUNCH" | "DINNER";
  items: string[];
  isAddOn: boolean;
  orderedFor: string | null;
  message: string | null;
  fulfillmentType?: "DELIVERY" | "DINE_IN";
  status: "PLACED" | "SEEN" | "APPROVED" | "DELIVERED" | "CANCELLED";
  totalAmt: string;
  paid: boolean;
}

export interface ProviderOrderRow extends OrderItem {
  customerName: string;
  customerEmail: string;
}

export function buildInitialOrderValues(
  editingOrder?: OrderItem | null,
  isAddOn = false,
): OrderFormValues {
  if (!editingOrder) {
    return {
      counts: {},
      standardSelection: "Roti only",
      fulfillmentType: "DELIVERY",
      isAddOn,
      orderedFor: "",
      message: "",
    };
  }
  const counts: Record<string, number> = {};
  let standardSelection: "Roti only" | "Roti and Rice" = "Roti only";
  for (const item of editingOrder.items) {
    if (item === "Roti and Rice") standardSelection = "Roti and Rice";
    else if (item !== "Roti only") counts[item] = (counts[item] ?? 0) + 1;
  }
  return {
    counts,
    standardSelection,
    fulfillmentType: editingOrder.fulfillmentType ?? "DELIVERY",
    isAddOn: editingOrder.isAddOn,
    orderedFor: editingOrder.orderedFor ?? "",
    message: editingOrder.message ?? "",
  };
}
