"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { type AuthUser, type TenantInfo, useAuthStore } from "@/stores/auth-store";
import type {
  ChangePasswordValues,
  ForgotPasswordValues,
  RegisterKitchenValues,
  UpdateProfileValues,
  UpdateTenantValues,
} from "../schemas";

export interface MePayload {
  user: AuthUser & {
    customer?: {
      phoneNo: string | null;
      address: string | null;
      wallet: string | null;
      planName: string | null;
    } | null;
  };
  tenant: TenantInfo;
}

export function useTenantInfo(slug: string | null) {
  return useQuery({
    queryKey: queryKeys.auth.tenantInfo(slug),
    queryFn: () => apiRequest<TenantInfo>("/iam/tenant-info"),
    enabled: Boolean(slug),
    retry: false,
  });
}

export function useMe(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: () => apiRequest<MePayload>("/iam/me"),
    enabled,
  });
}

export function useRegisterKitchen() {
  const router = useRouter();
  return useMutation({
    mutationFn: (values: RegisterKitchenValues) =>
      apiRequest("/iam/tenants/register", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Kitchen created! Please sign in.");
      router.push("/login");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (values: ForgotPasswordValues) =>
      apiRequest<{ message: string }>("/iam/forgot-password", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: (data) => toast.success(data.message),
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useResetPassword() {
  const router = useRouter();
  return useMutation({
    mutationFn: (payload: { token: string; newPassword: string }) =>
      apiRequest<{ message: string }>("/iam/reset-password", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      toast.success(data.message);
      router.push("/login");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (values: ChangePasswordValues) =>
      apiRequest<{ message: string }>("/iam/change-password", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: (data) => toast.success(data.message),
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: UpdateProfileValues) =>
      apiRequest<MePayload>("/iam/profile", {
        method: "PUT",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Profile updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateTenant() {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: (values: UpdateTenantValues) =>
      apiRequest<TenantInfo>("/iam/tenant", {
        method: "PATCH",
        body: JSON.stringify(values),
      }),
    onSuccess: (updatedTenant) => {
      if (accessToken && user) {
        setSession(accessToken, user, updatedTenant);
      }
      toast.success("Kitchen name updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useLogout() {
  const router = useRouter();
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiRequest("/iam/logout"),
    onSettled: () => {
      clearSession();
      queryClient.clear();
      toast.success("Signed out");
      router.replace("/login");
    },
  });
}

