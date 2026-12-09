export interface CustomerPlanSummary {
  id: string;
  name: string;
  dinnerPrice: string;
}

export interface CustomerRow {
  userId: string;
  customerId: string;
  name: string;
  email: string;
  wallet: string;
  phoneNo: string | null;
  address: string | null;
  plan: CustomerPlanSummary | null;
}

export interface ListCustomersQuery {
  page: number;
  limit: number;
  search: string;
  planId?: string;
  paidStatus: "all" | "paid" | "not-paid";
}

export interface ListCustomersResult {
  customers: CustomerRow[];
  total: number;
}

export interface RegisterCustomerByProviderInput {
  name: string;
  email: string;
  password: string;
  planId?: string;
  phoneNo?: string;
  address?: string;
}
