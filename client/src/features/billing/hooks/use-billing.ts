"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { OrderItem } from "@/features/orders/schemas";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { AddWalletValues, ProviderAnalytics, WalletTxItem } from "../schemas";

export function useMyWalletHistory() {
  return useQuery({
    queryKey: ["payment", "history"],
    queryFn: () => apiRequest<WalletTxItem[]>("/payment/history"),
  });
}

export function useCustomerWalletHistory(customerId: string | null) {
  return useQuery({
    queryKey: ["provider", "billing", "history", customerId],
    queryFn: () => apiRequest<WalletTxItem[]>(`/provider/billing/customer/${customerId}/history`),
    enabled: Boolean(customerId),
  });
}

export function useCustomerMonthOrders(customerId: string | null, month: number, year: number) {
  return useQuery({
    queryKey: queryKeys.orders.byUserMonth(customerId ?? "", month, year),
    queryFn: () =>
      apiRequest<OrderItem[]>(
        `/provider/billing/customer/${customerId}/orders?month=${month}&year=${year}`,
      ),
    enabled: Boolean(customerId),
  });
}

export function useAddWalletAmount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ customerId, values }: { customerId: string; values: AddWalletValues }) =>
      apiRequest(`/payment/add-amount/${customerId}`, {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Wallet amount added");
      queryClient.invalidateQueries({ queryKey: ["provider"] });
      queryClient.invalidateQueries({ queryKey: ["payment"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useProviderAnalytics() {
  return useQuery({
    queryKey: queryKeys.provider.analytics,
    queryFn: () => apiRequest<ProviderAnalytics>("/provider/billing/analytics"),
    refetchInterval: 30_000,
  });
}

