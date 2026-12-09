"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { type ScanQrFormValues, scanQrFormSchema, useScanQr } from "../hooks/use-qr";

interface CustomerQrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomerQrModal({ open, onOpenChange }: CustomerQrModalProps) {
  const scanQr = useScanQr();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScanQrFormValues>({
    resolver: zodResolver(scanQrFormSchema),
    defaultValues: { qrToken: "" },
  });

  const onSubmit = (values: ScanQrFormValues) => {
    scanQr.mutate(values.qrToken, {
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Counter Meal Check-In"
      description="Enter the counter QR code to instantly place and receive today's meal."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <InputField
          id="qrToken"
          label="Counter Check-In Code"
          placeholder="Paste scanned QR token"
          error={errors.qrToken?.message}
          {...register("qrToken")}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={scanQr.isPending}>
            {scanQr.isPending ? "Checking in..." : "Confirm Check-In"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

