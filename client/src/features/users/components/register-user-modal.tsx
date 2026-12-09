"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { PlanItem } from "@/features/plans/schemas";
import { useRegisterCustomer } from "../hooks/use-users";
import { type RegisterUserValues, registerUserSchema } from "../schemas";

interface RegisterUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plans: PlanItem[];
}

export function RegisterUserModal({ open, onOpenChange, plans }: RegisterUserModalProps) {
  const registerCustomer = useRegisterCustomer();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterUserValues>({
    resolver: zodResolver(registerUserSchema),
    defaultValues: { name: "", email: "", password: "", planId: "" },
  });

  const onSubmit = (values: RegisterUserValues) => {
    registerCustomer.mutate(values, {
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
      title="Register Customer"
      description="Create a new customer account in your kitchen."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <InputField
          id="cust-name"
          label="Full Name"
          placeholder="Aarav Verma"
          error={errors.name?.message}
          {...register("name")}
        />
        <InputField
          id="cust-email"
          type="email"
          label="Email"
          placeholder="aarav@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <InputField
          id="cust-pass"
          type="password"
          label="Temporary Password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />
        <div>
          <label htmlFor="cust-plan" className="block text-sm font-medium text-[#1C1917] mb-1">
            Meal Plan (Optional)
          </label>
          <select
            id="cust-plan"
            className="w-full rounded-md border border-[#D6D3D1] bg-[#FAF7F2] px-3 py-2 text-sm"
            {...register("planId")}
          >
            <option value="">No Plan</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={registerCustomer.isPending}>
            {registerCustomer.isPending ? "Registering..." : "Register"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

