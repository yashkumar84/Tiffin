"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { Modal } from "@/components/ui/modal";
import { useCreateMenu, useUpdateMenu } from "../hooks/use-menus";
import { type MenuFormValues, type MenuItem, menuFormSchema } from "../schemas";

interface MenuEditorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingMenu: MenuItem | null;
}

export function MenuEditorModal({ open, onOpenChange, existingMenu }: MenuEditorModalProps) {
  const [dishInput, setDishInput] = useState("");
  const createMenu = useCreateMenu();
  const updateMenu = useUpdateMenu();

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<MenuFormValues>({
    resolver: zodResolver(menuFormSchema),
    values: existingMenu
      ? {
          type: existingMenu.type,
          special: existingMenu.special,
          options: existingMenu.options,
          imageUrl: existingMenu.imageUrl ?? null,
        }
      : { type: "LUNCH", special: false, options: [], imageUrl: null },
  });

  const options = watch("options");
  const imageUrl = watch("imageUrl");
  const isPending = createMenu.isPending || updateMenu.isPending;

  const addDish = () => {
    const trimmed = dishInput.trim();
    if (!trimmed) return;
    setValue("options", [...options, trimmed], { shouldValidate: true });
    setDishInput("");
  };

  const removeDish = (idx: number) => {
    setValue(
      "options",
      options.filter((_, i) => i !== idx),
      { shouldValidate: true },
    );
  };

  const onSubmit = (values: MenuFormValues) => {
    if (existingMenu) {
      updateMenu.mutate(
        { id: existingMenu.id, values },
        { onSuccess: () => onOpenChange(false) },
      );
    } else {
      createMenu.mutate(values, { onSuccess: () => onOpenChange(false) });
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={existingMenu ? "Edit Today's Menu" : "Publish Today's Menu"}
      description="Regular menus require at least 2 dishes; special menus require at least 1."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="menu-type" className="block text-sm font-medium mb-1">
              Meal Slot
            </label>
            <select
              id="menu-type"
              className="w-full rounded-md border border-[#D6D3D1] bg-[#FAF7F2] px-3 py-2 text-sm"
              {...register("type")}
            >
              <option value="BREAKFAST">Breakfast</option>
              <option value="LUNCH">Lunch</option>
              <option value="DINNER">Dinner</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" {...register("special")} />
              Special Menu
            </label>
          </div>
        </div>

        <div>
          <label htmlFor="dish-input" className="block text-sm font-medium mb-1">
            Dishes ({options.length})
          </label>
          <div className="flex gap-2">
            <input
              id="dish-input"
              type="text"
              value={dishInput}
              onChange={(e) => setDishInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addDish();
                }
              }}
              placeholder="e.g. Paneer Butter Masala"
              className="flex-1 rounded-md border border-[#D6D3D1] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
            <Button type="button" variant="secondary" onClick={addDish}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          {errors.options?.message && (
            <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
              {errors.options.message}
            </p>
          )}
          <ul className="mt-3 space-y-1.5 max-h-40 overflow-y-auto">
            {options.map((dish, idx) => (
              <li
                key={`${dish}-${idx}`}
                className="flex items-center justify-between rounded-md bg-[#FAF7F2] border border-[#E7E5E4] px-3 py-1.5 text-sm"
              >
                <span>{dish}</span>
                <button
                  type="button"
                  onClick={() => removeDish(idx)}
                  className="text-[#78716C] hover:text-[#B91C1C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <ImageUploadField
          label="Food / Thali Photo (Optional)"
          folder="menus"
          value={imageUrl}
          onChange={(url) => setValue("imageUrl", url)}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : existingMenu ? "Save Menu" : "Publish Menu"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

