export interface WalletTxItem {
  id: string;
  customerId: string;
  orderId: string | null;
  kind: "TOP_UP" | "MEAL_DEBIT" | "WASTAGE_CHARGE" | "REFUND" | "ADJUSTMENT";
  amount: string;
  balanceAfter: string;
  note: string | null;
  createdAt: Date;
}

export interface AddWalletAmountResult {
  customerId: string;
  wallet: string;
  transaction: WalletTxItem;
}

export interface DailyOrderPoint {
  day: string;
  orders: number;
}

export interface MonthlySalesPoint {
  month: string;
  sales: number;
}

export interface ProviderAnalyticsResult {
  ordersToday: number;
  activeAttendanceToday: number;
  pendingPayments: string;
  salesThisMonth: string;
  ordersLast7Days: DailyOrderPoint[];
  monthlySales: MonthlySalesPoint[];
}

export interface RegisterCustomerRow {
  customerId: string;
  name: string;
  email: string;
  planName: string;
  wallet: string;
  breakfasts: number;
  lunches: number;
  dinners: number;
  addOns: number;
  totalPlates: number;
  billedAmt: string;
  topUpAmt: string;
}

export interface AttendanceRegisterResult {
  period: "weekly" | "monthly";
  startDate: string;
  endDate: string;
  rows: RegisterCustomerRow[];
}
