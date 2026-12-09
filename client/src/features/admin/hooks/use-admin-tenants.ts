"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { RegisterKitchenValues } from "@/features/iam/schemas";
import { apiRequest } from "@/lib/api-client";

export interface AdminTenantReportRow {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  isActive: boolean;
  customerCount: number;
  ordersThisMonth: number;
  salesThisMonth: string;
  pendingDues: string;
}

export interface PlatformReportsResult {
  summary: {
    totalTenants: number;
    activeTenants: number;
    suspendedTenants: number;
    totalCustomers: number;
    totalOrdersThisMonth: number;
    totalSalesThisMonth: string;
  };
  tenants: AdminTenantReportRow[];
}

export function useAdminReports() {
  return useQuery({
    queryKey: ["admin", "reports"],
    queryFn: () => apiRequest<PlatformReportsResult>("/iam/admin/reports"),
  });
}

export function useCreateAdminTenant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: RegisterKitchenValues) =>
      apiRequest("/iam/admin/tenants", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Tenant kitchen created");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useToggleTenantStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiRequest(`/iam/admin/tenants/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      toast.success("Tenant status updated");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useSendTenantCredentials() {
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ email: string; tempPassword: string; sent: boolean }>(
        `/iam/admin/tenants/${id}/send-credentials`,
        { method: "POST" },
      ),
    onSuccess: (res) => {
      if (res.sent) {
        toast.success(`Credentials emailed to ${res.email} (Password: ${res.tempPassword})`);
      } else {
        toast.success(`New password generated for ${res.email}: ${res.tempPassword}`);
      }
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
