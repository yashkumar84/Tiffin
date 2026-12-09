"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { apiRequest } from "@/lib/api-client";

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Your name is required"),
  kitchenName: z.string().trim().min(2, "Kitchen name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(10, "Valid 10+ digit phone number required").max(20),
  city: z.string().trim().max(100).optional(),
  dailyMealsEstimate: z.string().trim().max(50).optional(),
  message: z.string().trim().max(1000).optional(),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

interface EnquiryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EnquiryModal({ open, onOpenChange }: EnquiryModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      kitchenName: "",
      email: "",
      phone: "",
      city: "",
      dailyMealsEstimate: "50-150",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: EnquiryValues) =>
      apiRequest("/enquiries", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success("Enquiry submitted! Our team will contact you shortly.");
      reset();
      onOpenChange(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Book a Demo / Send Enquiry">
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        noValidate
        className="space-y-3.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField
            id="enq-name"
            label="Your Name"
            placeholder="Rajesh Kumar"
            error={errors.name?.message}
            {...register("name")}
          />
          <InputField
            id="enq-kitchen"
            label="Kitchen / Tiffin Name"
            placeholder="Minipahadganj Kitchen"
            error={errors.kitchenName?.message}
            {...register("kitchenName")}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField
            id="enq-email"
            type="email"
            label="Email Address"
            placeholder="you@kitchen.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <InputField
            id="enq-phone"
            label="Phone / WhatsApp"
            placeholder="9876543210"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField
            id="enq-city"
            label="City (Optional)"
            placeholder="Delhi / Gurgaon"
            error={errors.city?.message}
            {...register("city")}
          />
          <div className="space-y-1.5">
            <label htmlFor="enq-meals" className="block text-sm font-medium text-[#1C1917]">
              Daily Tiffins
            </label>
            <select
              id="enq-meals"
              className="w-full h-10 rounded-md border border-[#E7E5E4] bg-white px-3 text-sm"
              {...register("dailyMealsEstimate")}
            >
              <option value="< 50">Under 50 meals/day</option>
              <option value="50-150">50 – 150 meals/day</option>
              <option value="150-500">150 – 500 meals/day</option>
              <option value="500+">500+ meals/day</option>
            </select>
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="enq-msg" className="block text-sm font-medium text-[#1C1917]">
            Requirements / Questions (Optional)
          </label>
          <textarea
            id="enq-msg"
            rows={3}
            placeholder="Tell us about your tiffin plans, dine-in counter, or custom domain needs..."
            className="w-full rounded-md border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
            {...register("message")}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Submitting..." : "Submit Enquiry"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

