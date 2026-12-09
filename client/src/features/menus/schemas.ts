import { z } from "zod";

export const menuFormSchema = z
  .object({
    type: z.enum(["BREAKFAST", "LUNCH", "DINNER"]),
    special: z.boolean(),
    options: z.array(z.string().trim().min(1)).min(1, "Add at least 1 dish"),
    imageUrl: z.string().url().nullable().optional(),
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

export type MenuFormValues = z.infer<typeof menuFormSchema>;

export interface MenuItem {
  id: string;
  date: string;
  type: "BREAKFAST" | "LUNCH" | "DINNER";
  options: string[];
  special: boolean;
  imageUrl?: string | null;
}

