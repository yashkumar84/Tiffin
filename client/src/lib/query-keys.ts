export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
    tenantInfo: (slug: string | null) => ["auth", "tenant-info", slug] as const,
  },
  menu: {
    today: ["menu", "today"] as const,
  },
  orders: {
    myMonth: (month: number, year: number) => ["orders", "my", month, year] as const,
    latest: ["orders", "latest"] as const,
    providerByDate: (date: string) => ["orders", "provider", date] as const,
    byUserMonth: (userId: string, month: number, year: number) =>
      ["orders", "user", userId, month, year] as const,
  },
  provider: {
    users: (page: number, limit: number, search: string) =>
      ["provider", "users", page, limit, search] as const,
    plans: ["provider", "plans"] as const,
    analytics: ["provider", "analytics"] as const,
    pendingPayment: ["provider", "pending-payment"] as const,
    missingOrders: (date: string) => ["provider", "missing-orders", date] as const,
  },
};

