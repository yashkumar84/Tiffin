"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useSendMealSkip } from "../hooks/use-notifications";
import { type MealSkipValues, mealSkipSchema } from "../schemas";

interface MealSkipModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MealSkipModal({ open, onOpenChange }: MealSkipModalProps) {
  const sendSkip = useSendMealSkip();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MealSkipValues>({
    resolver: zodResolver(mealSkipSchema),
    defaultValues: { message: "" },
  });

  const onSubmit = (values: MealSkipValues) => {
    sendSkip.mutate(values, {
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
      title="Skip Meal Notice"
      description="Let your kitchen know if you won't be eating today."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="skip-msg" className="block text-sm font-medium mb-1">
            Reason / Message
          </label>
          <textarea
            id="skip-msg"
            rows={3}
            className="w-full rounded-md border border-[#D6D3D1] bg-[#FAF7F2] px-3 py-2 text-sm"
            placeholder="I will be out of station for lunch today..."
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
          <Button type="submit" disabled={sendSkip.isPending}>
            {sendSkip.isPending ? "Sending..." : "Send Notice"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

