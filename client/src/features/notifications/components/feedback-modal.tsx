"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useSubmitFeedback } from "../hooks/use-notifications";
import { type FeedbackValues, feedbackSchema } from "../schemas";

interface FeedbackModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FeedbackModal({ open, onOpenChange }: FeedbackModalProps) {
  const submitFeedback = useSubmitFeedback();
  const {
    register,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { rating: 0, suggestion: "" },
  });

  const rating = watch("rating");

  const onSubmit = (values: FeedbackValues) => {
    submitFeedback.mutate(values, {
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
      title="Share Feedback"
      description="Help your kitchen improve meal quality and service."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-2">Rating</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setValue("rating", n, { shouldValidate: true })}
                className={`h-9 w-9 rounded-md border text-sm font-semibold cursor-pointer ${
                  rating >= n
                    ? "border-[#EA580C] bg-[#EA580C] text-white"
                    : "border-[#D6D3D1] bg-[#FAF7F2]"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          {errors.rating && (
            <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
              {errors.rating.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="fb-sug" className="block text-sm font-medium mb-1">
            Suggestion (Optional)
          </label>
          <textarea
            id="fb-sug"
            rows={3}
            className="w-full rounded-md border border-[#D6D3D1] bg-[#FAF7F2] px-3 py-2 text-sm"
            placeholder="Any dishes you'd like to see?"
            {...register("suggestion")}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitFeedback.isPending}>
            {submitFeedback.isPending ? "Submitting..." : "Submit Feedback"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

