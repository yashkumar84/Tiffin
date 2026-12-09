import { z } from "zod";

export const addWalletSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: "Enter a valid amount" })
    .finite("Enter a valid amount")
    .positive("Amount must be greater than zero")
    .max(100000, "Amount is too large"),
  note: z.string().trim().max(250).optional(),
});

export type AddWalletValues = z.infer<typeof addWalletSchema>;

export interface WalletTxItem {
  id: string;
  kind: "TOP_UP" | "MEAL_DEBIT" | "WASTAGE_CHARGE" | "REFUND" | "ADJUSTMENT";
  amount: string;
  balanceAfter: string;
  note: string | null;
  createdAt: string;
}

export interface ProviderAnalytics {
  ordersToday: number;
  activeAttendanceToday: number;
  pendingPayments: string;
  salesThisMonth: string;
  ordersLast7Days: Array<{ day: string; orders: number }>;
  monthlySales: Array<{ month: string; sales: number }>;
}

