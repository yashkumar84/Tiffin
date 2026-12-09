"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

export interface MissingOrderRow {
  customerId: string;
  userId: string;
  name: string;
  email: string;
  planName: string;
  type: "BREAKFAST" | "LUNCH" | "DINNER";
  date: string;
}

export function useMissingOrders(date: string, type: "BREAKFAST" | "LUNCH" | "DINNER") {
  return useQuery({
    queryKey: [...queryKeys.provider.missingOrders(date), type],
    queryFn: () =>
      apiRequest<MissingOrderRow[]>(`/provider/missing-orders?date=${date}&type=${type}`),
  });
}

export function useApplyWastage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entries: Array<{ customerId: string; type: string; date: string }>) =>
      apiRequest("/provider/wastage", {
        method: "POST",
        body: JSON.stringify({ entries }),
      }),
    onSuccess: (_, entries) => {
      toast.success(`Applied wastage charge to ${entries.length} customer(s)`);
      queryClient.invalidateQueries({ queryKey: ["provider"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

