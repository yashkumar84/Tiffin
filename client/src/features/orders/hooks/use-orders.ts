"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { OrderItem, ProviderOrderRow } from "../schemas";

export interface PlaceOrderPayload {
  type: "BREAKFAST" | "LUNCH" | "DINNER";
  items: string[];
  isAddOn: boolean;
  orderedFor: string | null;
  message: string | null;
  fulfillmentType: "DELIVERY" | "DINE_IN";
}

export function useMyOrders(month: number, year: number) {
  return useQuery({
    queryKey: queryKeys.orders.myMonth(month, year),
    queryFn: () => apiRequest<OrderItem[]>(`/orders/my?month=${month}&year=${year}`),
  });
}

export function useLatestOrder() {
  return useQuery({
    queryKey: queryKeys.orders.latest,
    queryFn: () => apiRequest<OrderItem | null>("/orders/latest"),
    refetchInterval: 30_000,
  });
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PlaceOrderPayload) =>
      apiRequest<OrderItem>("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      toast.success("Order placed");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderId,
      payload,
    }: {
      orderId: string;
      payload: Pick<PlaceOrderPayload, "items" | "orderedFor" | "message">;
    }) =>
      apiRequest<OrderItem>(`/orders/${orderId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      toast.success("Order updated");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) =>
      apiRequest(`/orders/${orderId}/cancel`, { method: "PUT" }),
    onSuccess: () => {
      toast.success("Order cancelled");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useProviderOrders(date: string) {
  return useQuery({
    queryKey: queryKeys.orders.providerByDate(date),
    queryFn: () => apiRequest<ProviderOrderRow[]>(`/provider/orders?date=${date}`),
    refetchInterval: 30_000,
  });
}

export function useBulkOrderAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      action,
      orderIds,
    }: {
      action: "seen" | "delivered" | "cancel";
      orderIds: string[];
    }) =>
      apiRequest(`/provider/orders/${action}`, {
        method: action === "cancel" ? "POST" : "PUT",
        body: JSON.stringify({ orderIds }),
      }),
    onSuccess: (_, vars) => {
      toast.success(`Orders marked as ${vars.action}`);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["provider"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
