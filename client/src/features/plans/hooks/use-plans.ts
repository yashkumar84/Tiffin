"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { PlanFormValues, PlanItem } from "../schemas";

export function usePlans() {
  return useQuery({
    queryKey: queryKeys.provider.plans,
    queryFn: () => apiRequest<PlanItem[]>("/plans"),
  });
}

export function useCreatePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: PlanFormValues) =>
      apiRequest<PlanItem>("/plans", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Plan created");
      queryClient.invalidateQueries({ queryKey: queryKeys.provider.plans });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdatePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: PlanFormValues }) =>
      apiRequest<PlanItem>(`/plans/${id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Plan updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.provider.plans });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeletePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/plans/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      toast.success("Plan deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.provider.plans });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

