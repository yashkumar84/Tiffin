"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { PlanItem } from "@/features/plans/schemas";
import { useAssignPlan } from "../hooks/use-users";
import { type AssignPlanValues, type CustomerRow, assignPlanSchema } from "../schemas";

interface AssignPlanModalProps {
  customer: CustomerRow | null;
  onClose: () => void;
  plans: PlanItem[];
}

export function AssignPlanModal({ customer, onClose, plans }: AssignPlanModalProps) {
  const assignPlan = useAssignPlan();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssignPlanValues>({
    resolver: zodResolver(assignPlanSchema),
    values: { planId: customer?.plan?.id ?? "" },
  });

  const onSubmit = (values: AssignPlanValues) => {
    if (!customer) return;
    assignPlan.mutate(
      { customerId: customer.customerId, planId: values.planId },
      { onSuccess: onClose },
    );
  };

  return (
    <Modal
      open={Boolean(customer)}
      onOpenChange={(open) => !open && onClose()}
      title="Assign Meal Plan"
      description={customer ? `Select a plan for ${customer.name}` : undefined}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="assign-plan" className="block text-sm font-medium text-[#1C1917] mb-1">
            Meal Plan
          </label>
          <select
            id="assign-plan"
            className="w-full rounded-md border border-[#D6D3D1] bg-[#FAF7F2] px-3 py-2 text-sm"
            {...register("planId")}
          >
            <option value="">Select a plan...</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (₹{p.monthlyPrice}/mo)
              </option>
            ))}
          </select>
          {errors.planId && (
            <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
              {errors.planId.message}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={assignPlan.isPending}>
            {assignPlan.isPending ? "Saving..." : "Assign Plan"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

