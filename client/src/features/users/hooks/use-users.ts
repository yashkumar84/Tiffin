"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import type { CustomersListResponse, RegisterUserValues } from "../schemas";

export function useCustomers(params: {
  page: number;
  limit: number;
  search: string;
  paidStatus: "all" | "paid" | "not-paid";
}) {
  const qs = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
    search: params.search,
    paidStatus: params.paidStatus,
  });

  return useQuery({
    queryKey: ["provider", "customers", params.page, params.search, params.paidStatus],
    queryFn: () => apiRequest<CustomersListResponse>(`/provider/customers?${qs.toString()}`),
  });
}

export function useRegisterCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: RegisterUserValues) =>
      apiRequest("/provider/customers", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          planId: values.planId || undefined,
        }),
      }),
    onSuccess: () => {
      toast.success("Customer registered");
      queryClient.invalidateQueries({ queryKey: ["provider", "customers"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useAssignPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ customerId, planId }: { customerId: string; planId: string }) =>
      apiRequest(`/provider/customers/${customerId}/plan`, {
        method: "PATCH",
        body: JSON.stringify({ planId }),
      }),
    onSuccess: () => {
      toast.success("Plan assigned");
      queryClient.invalidateQueries({ queryKey: ["provider", "customers"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteCustomerUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      apiRequest(`/iam/users/${userId}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      toast.success("User deleted");
      queryClient.invalidateQueries({ queryKey: ["provider", "customers"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

