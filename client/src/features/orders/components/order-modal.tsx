"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Minus, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { MenuItem } from "@/features/menus/schemas";
import { usePlaceOrder, useUpdateOrder } from "../hooks/use-orders";
import {
  type OrderFormValues,
  type OrderItem,
  buildInitialOrderValues,
  orderFormSchema,
} from "../schemas";

interface OrderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  menu: MenuItem;
  isAddOn?: boolean;
  editingOrder?: OrderItem | null;
}

export function OrderModal({
  open,
  onOpenChange,
  menu,
  isAddOn = false,
  editingOrder = null,
}: OrderModalProps) {
  const placeOrder = usePlaceOrder();
  const updateOrder = useUpdateOrder();
  const maxItems = menu.special ? menu.options.length : 2;
  const effectiveAddOn = editingOrder ? editingOrder.isAddOn : isAddOn;

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    values: buildInitialOrderValues(editingOrder, isAddOn),
  });

  const counts = watch("counts");
  const totalSelected = Object.values(counts).reduce((a, b) => a + b, 0);
  const isPending = placeOrder.isPending || updateOrder.isPending;

  const stepDish = (dish: string, delta: number) => {
    const next = Math.max(0, (counts[dish] ?? 0) + delta);
    if (delta > 0 && totalSelected >= maxItems) return;
    setValue("counts", { ...counts, [dish]: next }, { shouldValidate: true });
  };

  const onSubmit = (values: OrderFormValues) => {
    const expanded = Object.entries(values.counts).flatMap(([dish, qty]) =>
      Array.from({ length: qty }, () => dish),
    );
    const items =
      menu.special || menu.type === "BREAKFAST"
        ? expanded
        : [...expanded, values.standardSelection];
    const orderedFor = effectiveAddOn ? values.orderedFor?.trim() || null : null;
    const message = values.message?.trim() || null;

    if (editingOrder) {
      updateOrder.mutate(
        { orderId: editingOrder.id, payload: { items, orderedFor, message } },
        { onSuccess: () => onOpenChange(false) },
      );
    } else {
      placeOrder.mutate(
        {
          type: menu.type,
          items,
          isAddOn: effectiveAddOn,
          orderedFor,
          message,
          fulfillmentType: values.fulfillmentType,
        },
        {
          onSuccess: () => {
            reset();
            onOpenChange(false);
          },
        },
      );
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={editingOrder ? `Edit ${menu.type} Order` : effectiveAddOn ? `Extra ${menu.type}` : `Order ${menu.type}`}
      description={`Select up to ${maxItems} item${maxItems > 1 ? "s" : ""} from today's menu.`}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-2">
          {menu.options.map((dish) => (
            <div
              key={dish}
              className="flex items-center justify-between rounded-md border border-[#E7E5E4] bg-[#FAF7F2] px-3 py-2"
            >
              <span className="text-sm font-medium">{dish}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepDish(dish, -1)}
                  className="h-7 w-7 rounded border border-[#D6D3D1] bg-white flex items-center justify-center cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-5 text-center text-sm font-semibold tabular-nums">
                  {counts[dish] ?? 0}
                </span>
                <button
                  type="button"
                  onClick={() => stepDish(dish, 1)}
                  className="h-7 w-7 rounded border border-[#D6D3D1] bg-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
          {typeof errors.counts?.message === "string" && (
            <p role="alert" className="text-xs text-[#B91C1C]">{errors.counts.message}</p>
          )}
        </div>

        {!menu.special && menu.type !== "BREAKFAST" && (
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="Roti only" {...register("standardSelection")} />
              Roti only
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="Roti and Rice" {...register("standardSelection")} />
              Roti &amp; Rice
            </label>
          </div>
        )}

        {!editingOrder && (
          <div className="flex gap-4 text-sm border-t border-[#F5F5F4] pt-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="DELIVERY" {...register("fulfillmentType")} />
              Tiffin Delivery
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" value="DINE_IN" {...register("fulfillmentType")} />
              Eat at Shop (Dine-In)
            </label>
          </div>
        )}

        {effectiveAddOn && (
          <InputField
            id="orderedFor"
            label="Ordered For"
            placeholder="Guest / Friend name"
            error={errors.orderedFor?.message}
            {...register("orderedFor")}
          />
        )}

        <InputField id="order-note" label="Note to Kitchen (Optional)" {...register("message")} />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : editingOrder ? "Update Order" : "Confirm Order"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
