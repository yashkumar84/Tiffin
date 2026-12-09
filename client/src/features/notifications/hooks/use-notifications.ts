"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import type { AnnounceValues, FeedbackValues, MealSkipValues, NotificationItem } from "../schemas";

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiRequest<NotificationItem[]>("/notifications"),
    enabled,
    refetchInterval: 30_000,
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/notifications/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Notification deleted");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useClearNotifications() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest("/notifications", { method: "DELETE" }),
    onSuccess: () => {
      toast.success("All notifications cleared");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useSendMealSkip() {
  return useMutation({
    mutationFn: (values: MealSkipValues) =>
      apiRequest("/notifications/meal-skip", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => toast.success("Meal skip notice sent to kitchen"),
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useSendAnnouncement() {
  return useMutation({
    mutationFn: (values: AnnounceValues) =>
      apiRequest("/provider/announce", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => toast.success("Announcement sent to all customers"),
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useSubmitFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: FeedbackValues) =>
      apiRequest("/feedback", {
        method: "POST",
        body: JSON.stringify({ ...values, customMessages: [] }),
      }),
    onSuccess: () => {
      toast.success("Thank you for your feedback!");
      queryClient.invalidateQueries({ queryKey: ["feedback"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

