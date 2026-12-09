"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { useCustomers } from "@/features/users/hooks/use-users";
import type { CustomerRow } from "@/features/users/schemas";
import {
  useAddWalletAmount,
  useCustomerMonthOrders,
  useCustomerWalletHistory,
} from "../hooks/use-billing";
import { type AddWalletValues, addWalletSchema } from "../schemas";
import { AttendanceCalendar } from "./attendance-calendar";
import { WalletLedgerTable } from "./wallet-ledger-table";

export function BillingView() {
  const now = new Date();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CustomerRow | null>(null);
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });

  const { data: usersData } = useCustomers({ page: 1, limit: 12, search, paidStatus: "all" });
  const { data: history = [] } = useCustomerWalletHistory(selected?.customerId ?? null);
  const { data: monthOrders = [], isLoading: ordersLoading } = useCustomerMonthOrders(
    selected?.customerId ?? null,
    period.month,
    period.year,
  );
  const addWallet = useAddWalletAmount();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddWalletValues>({
    resolver: zodResolver(addWalletSchema),
    defaultValues: { amount: 0, note: "" },
  });

  const shiftMonth = (delta: number) => {
    setPeriod((p) => {
      const d = new Date(p.year, p.month - 1 + delta, 1);
      return { month: d.getMonth() + 1, year: d.getFullYear() };
    });
  };

  const onSubmit = (values: AddWalletValues) => {
    if (!selected) return;
    addWallet.mutate(
      { customerId: selected.customerId, values },
      { onSuccess: () => reset({ amount: 0, note: "" }) },
    );
  };

  const liveSelected = selected
    ? (usersData?.customers.find((c) => c.customerId === selected.customerId) ?? selected)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing &amp; Wallet Ledger</h1>
        <p className="text-sm text-[#57534E]">Search a customer, add wallet funds, and audit history.</p>
      </div>

      <div className="rounded-lg border border-[#E7E5E4] bg-white p-4 space-y-3">
        <input
          type="search"
          placeholder="Search customer by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-md border border-[#D6D3D1] bg-[#FAF7F2] px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto">
          {(usersData?.customers ?? []).map((cust) => (
            <button
              key={cust.customerId}
              type="button"
              onClick={() => setSelected(cust)}
              className={`text-left rounded-md border p-3 transition-colors cursor-pointer ${
                selected?.customerId === cust.customerId
                  ? "border-[#EA580C] bg-[#FFF7ED]"
                  : "border-[#E7E5E4] bg-[#FAF7F2] hover:bg-white"
              }`}
            >
              <p className="font-semibold text-sm truncate">{cust.name}</p>
              <p className="text-xs text-[#78716C] truncate">{cust.email}</p>
            </button>
          ))}
        </div>
      </div>

      {liveSelected && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[#E7E5E4] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">{liveSelected.name}</h2>
                <p className="text-xs text-[#78716C]">{liveSelected.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-lg font-bold tabular-nums ${
                    Number(liveSelected.wallet) < 0 ? "text-[#B91C1C]" : "text-[#15803D]"
                  }`}
                >
                  ₹{Number(liveSelected.wallet).toFixed(2)}
                </span>
                <Badge tone="accent">{liveSelected.plan?.name ?? "No Plan"}</Badge>
              </div>
            </div>
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
            >
              <InputField
                id="wallet-amt"
                type="number"
                step="0.01"
                label="Add Amount (₹)"
                error={errors.amount?.message}
                {...register("amount")}
              />
              <InputField
                id="wallet-note"
                label="Note (Optional)"
                placeholder="UPI / Cash"
                {...register("note")}
              />
              <Button type="submit" disabled={addWallet.isPending}>
                {addWallet.isPending ? "Adding..." : "Add to Wallet"}
              </Button>
            </form>
          </div>

          <AttendanceCalendar
            title={`${liveSelected.name.split(" ")[0]}'s Attendance`}
            month={period.month}
            year={period.year}
            onShiftMonth={shiftMonth}
            orders={monthOrders}
            isLoading={ordersLoading}
          />

          <div className="space-y-2">
            <h3 className="text-base font-semibold">Wallet Transaction History</h3>
            <WalletLedgerTable transactions={history} />
          </div>
        </div>
      )}
    </div>
  );
}

