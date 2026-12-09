"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useDeletePlan, usePlans } from "../hooks/use-plans";
import type { PlanItem } from "../schemas";
import { PlanModal } from "./plan-modal";

export function PlansView() {
  const { data: plans = [], isLoading } = usePlans();
  const deletePlan = useDeletePlan();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlanItem | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (plan: PlanItem) => {
    setEditing(plan);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Meal Plans</h1>
          <p className="text-sm text-[#57534E]">Configure monthly and per-meal pricing tiers.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Plan
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#78716C]">Loading plans...</p>
      ) : plans.length === 0 ? (
        <EmptyState
          title="No meal plans yet"
          description="Create your first meal plan so you can assign it to customers."
          action={<Button onClick={openCreate}>Create Plan</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="rounded-lg border border-[#E7E5E4] bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-base text-[#1C1917]">{plan.name}</h2>
                  {plan.isDefault && <Badge tone="accent">Default</Badge>}
                </div>
                <p className="mt-2 text-2xl font-bold tabular-nums text-[#1C1917]">
                  ₹{plan.monthlyPrice}
                  <span className="text-xs font-normal text-[#78716C]"> / month</span>
                </p>
                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E7E5E4] pt-3 text-xs">
                  <div>
                    <dt className="text-[#78716C]">Breakfast</dt>
                    <dd className="font-semibold tabular-nums">₹{plan.breakfastPrice}</dd>
                  </div>
                  <div>
                    <dt className="text-[#78716C]">Lunch</dt>
                    <dd className="font-semibold tabular-nums">₹{plan.lunchPrice}</dd>
                  </div>
                  <div>
                    <dt className="text-[#78716C]">Dinner</dt>
                    <dd className="font-semibold tabular-nums">₹{plan.dinnerPrice}</dd>
                  </div>
                </dl>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[#E7E5E4]">
                <Button variant="secondary" size="sm" onClick={() => openEdit(plan)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={deletePlan.isPending}
                  onClick={() => deletePlan.mutate(plan.id)}
                  className="text-[#B91C1C] hover:bg-[#FEE2E2]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <PlanModal open={modalOpen} onOpenChange={setModalOpen} editingPlan={editing} />
    </div>
  );
}

