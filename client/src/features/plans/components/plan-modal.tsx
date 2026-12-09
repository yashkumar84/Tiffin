"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useCreatePlan, useUpdatePlan } from "../hooks/use-plans";
import { type PlanFormValues, type PlanItem, planFormSchema } from "../schemas";

interface PlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingPlan: PlanItem | null;
}

export function PlanModal({ open, onOpenChange, editingPlan }: PlanModalProps) {
  const createPlan = useCreatePlan();
  const updatePlan = useUpdatePlan();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    values: editingPlan
      ? {
          name: editingPlan.name,
          monthlyPrice: Number(editingPlan.monthlyPrice),
          breakfastPrice: Number(editingPlan.breakfastPrice),
          lunchPrice: Number(editingPlan.lunchPrice),
          dinnerPrice: Number(editingPlan.dinnerPrice),
          isDefault: editingPlan.isDefault,
        }
      : {
          name: "",
          monthlyPrice: 0,
          breakfastPrice: 0,
          lunchPrice: 0,
          dinnerPrice: 0,
          isDefault: false,
        },
  });

  const isPending = createPlan.isPending || updatePlan.isPending;

  const onSubmit = (values: PlanFormValues) => {
    if (editingPlan) {
      updatePlan.mutate(
        { id: editingPlan.id, values },
        { onSuccess: () => onOpenChange(false) },
      );
    } else {
      createPlan.mutate(values, { onSuccess: () => onOpenChange(false) });
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={editingPlan ? "Edit Meal Plan" : "Create Meal Plan"}
      description="Set monthly and per-meal pricing for your kitchen."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <InputField
          id="plan-name"
          label="Plan Name"
          placeholder="Standard Monthly"
          error={errors.name?.message}
          {...register("name")}
        />
        <div className="grid grid-cols-2 gap-3">
          <InputField
            id="monthlyPrice"
            type="number"
            step="0.01"
            label="Monthly (₹)"
            error={errors.monthlyPrice?.message}
            {...register("monthlyPrice")}
          />
          <InputField
            id="breakfastPrice"
            type="number"
            step="0.01"
            label="Breakfast (₹)"
            error={errors.breakfastPrice?.message}
            {...register("breakfastPrice")}
          />
          <InputField
            id="lunchPrice"
            type="number"
            step="0.01"
            label="Lunch (₹)"
            error={errors.lunchPrice?.message}
            {...register("lunchPrice")}
          />
          <InputField
            id="dinnerPrice"
            type="number"
            step="0.01"
            label="Dinner (₹)"
            error={errors.dinnerPrice?.message}
            {...register("dinnerPrice")}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#1C1917] cursor-pointer">
          <input type="checkbox" className="rounded border-[#D6D3D1]" {...register("isDefault")} />
          Set as default plan for new customers
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : editingPlan ? "Save Changes" : "Create Plan"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

