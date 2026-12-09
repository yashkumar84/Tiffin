"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { MenuFormValues, MenuItem } from "../schemas";

export function useTodayMenu() {
  return useQuery({
    queryKey: queryKeys.menu.today,
    queryFn: () => apiRequest<MenuItem | null>("/menus/today"),
  });
}

export function useCreateMenu() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: MenuFormValues) =>
      apiRequest<MenuItem>("/provider/menus", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Today's menu published");
      queryClient.invalidateQueries({ queryKey: queryKeys.menu.today });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateMenu() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: MenuFormValues }) =>
      apiRequest<MenuItem>(`/provider/menus/${id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Menu updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.menu.today });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteMenu() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/provider/menus/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      toast.success("Menu removed");
      queryClient.invalidateQueries({ queryKey: queryKeys.menu.today });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

