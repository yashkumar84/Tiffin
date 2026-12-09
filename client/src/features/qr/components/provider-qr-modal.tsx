"use client";

import { Copy, QrCode, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useGenerateQr } from "../hooks/use-qr";

interface ProviderQrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProviderQrModal({ open, onOpenChange }: ProviderQrModalProps) {
  const generate = useGenerateQr();

  const copyToken = async () => {
    if (!generate.data?.token) return;
    await navigator.clipboard.writeText(generate.data.token);
    toast.success("QR token copied");
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Counter Check-In QR"
      description="Customers scan or enter this 15-minute code to auto-place & deliver today's meal."
    >
      <div className="space-y-4 text-center">
        {generate.data ? (
          <div className="flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={generate.data.dataUrl}
              alt="Meal Check-In QR Code"
              className="h-56 w-56 rounded-lg border border-[#E7E5E4] p-2"
            />
            <p className="text-xs font-semibold text-[#57534E]">
              Active Slot: {generate.data.mealType}
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={copyToken}>
                <Copy className="h-3.5 w-3.5" />
                Copy Code
              </Button>
              <Button size="sm" onClick={() => generate.mutate()} disabled={generate.isPending}>
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </Button>
            </div>
          </div>
        ) : (
          <Button onClick={() => generate.mutate()} disabled={generate.isPending} className="w-full">
            <QrCode className="h-4 w-4" />
            {generate.isPending ? "Generating..." : "Generate QR Code"}
          </Button>
        )}
      </div>
    </Modal>
  );
}

