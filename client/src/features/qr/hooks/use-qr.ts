"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import QRCode from "qrcode";
import { toast } from "sonner";
import { z } from "zod";
import { apiRequest } from "@/lib/api-client";

export const scanQrFormSchema = z.object({
  qrToken: z.string().trim().min(16, "Enter a valid QR check-in code"),
});

export type ScanQrFormValues = z.infer<typeof scanQrFormSchema>;

export interface GeneratedQrPayload {
  token: string;
  mealType: string;
  expiresAt: string;
  dataUrl: string;
}

export function useGenerateQr() {
  return useMutation({
    mutationFn: async (): Promise<GeneratedQrPayload> => {
      const res = await apiRequest<{ token: string; mealType: string; expiresAt: string }>(
        "/provider/qr/generate",
      );
      const dataUrl = await QRCode.toDataURL(res.token, { width: 240, margin: 1 });
      return { ...res, dataUrl };
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useScanQr() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (qrToken: string) =>
      apiRequest("/orders/scan-and-deliver", {
        method: "PUT",
        body: JSON.stringify({ qrToken }),
      }),
    onSuccess: () => {
      toast.success("Meal checked in & marked delivered!");
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

