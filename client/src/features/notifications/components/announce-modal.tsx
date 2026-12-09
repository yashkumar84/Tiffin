"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useSendAnnouncement } from "../hooks/use-notifications";
import { type AnnounceValues, announceSchema } from "../schemas";

interface AnnounceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AnnounceModal({ open, onOpenChange }: AnnounceModalProps) {
  const sendAnnounce = useSendAnnouncement();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AnnounceValues>({
    resolver: zodResolver(announceSchema),
    defaultValues: { message: "" },
  });

  const onSubmit = (values: AnnounceValues) => {
    sendAnnounce.mutate(values, {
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
      title="Kitchen Announcement"
      description="Broadcast a message to all customers in your kitchen."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="announce-msg" className="block text-sm font-medium mb-1">
            Message
          </label>
          <textarea
            id="announce-msg"
            rows={3}
            className="w-full rounded-md border border-[#D6D3D1] bg-[#FAF7F2] px-3 py-2 text-sm"
            placeholder="Special thali available tonight at 8 PM!"
            {...register("message")}
          />
          {errors.message && (
            <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
              {errors.message.message}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={sendAnnounce.isPending}>
            {sendAnnounce.isPending ? "Sending..." : "Send Announcement"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

