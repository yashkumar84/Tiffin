"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";

export type EnquiryStatus = "NEW" | "CONTACTED" | "CONVERTED";

export interface AdminEnquiryItem {
  id: string;
  name: string;
  kitchenName: string;
  email: string;
  phone: string;
  city: string | null;
  dailyMealsEstimate: string | null;
  message: string | null;
  status: EnquiryStatus;
  createdAt: string;
}

export function useAdminEnquiries() {
  return useQuery({
    queryKey: ["admin", "enquiries"],
    queryFn: () => apiRequest<AdminEnquiryItem[]>("/enquiries/admin"),
  });
}

export function useUpdateEnquiryStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: EnquiryStatus }) =>
      apiRequest(`/enquiries/admin/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      toast.success("Enquiry status updated");
      queryClient.invalidateQueries({ queryKey: ["admin", "enquiries"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

