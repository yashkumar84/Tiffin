"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";

export interface DailyAttendanceRow {
  customerId: string;
  name: string;
  email: string;
  planName: string;
  breakfast: string | null;
  lunch: string | null;
  dinner: string | null;
}

export function useDailyAttendance(date: string) {
  return useQuery({
    queryKey: ["provider", "attendance", date],
    queryFn: () => apiRequest<DailyAttendanceRow[]>(`/provider/orders/attendance?date=${date}`),
  });
}

export interface RegisterCustomerRow {
  customerId: string;
  name: string;
  email: string;
  planName: string;
  wallet: string;
  breakfasts: number;
  lunches: number;
  dinners: number;
  addOns: number;
  totalPlates: number;
  billedAmt: string;
  topUpAmt: string;
}

export interface AttendanceRegisterResult {
  period: "weekly" | "monthly";
  startDate: string;
  endDate: string;
  rows: RegisterCustomerRow[];
}

export function useAttendanceRegister(period: "weekly" | "monthly", date: string) {
  return useQuery({
    queryKey: ["provider", "billing", "register", period, date],
    queryFn: () =>
      apiRequest<AttendanceRegisterResult>(
        `/provider/billing/register?period=${period}&date=${date}`,
      ),
  });
}

export function useMarkAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      customerId: string;
      date: string;
      type: "BREAKFAST" | "LUNCH" | "DINNER";
    }) =>
      apiRequest("/provider/orders/attendance/mark", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      toast.success(`${vars.type} marked delivered`);
      queryClient.invalidateQueries({ queryKey: ["provider", "attendance"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["provider"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

