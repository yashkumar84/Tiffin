"use client";

import { useState } from "react";
import { useMyOrders } from "@/features/orders/hooks/use-orders";
import { useMyWalletHistory } from "../hooks/use-billing";
import { AttendanceCalendar } from "./attendance-calendar";
import { WalletLedgerTable } from "./wallet-ledger-table";

export function CustomerAttendanceView() {
  const now = new Date();
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });

  const { data: orders = [], isLoading } = useMyOrders(period.month, period.year);
  const { data: history = [] } = useMyWalletHistory();

  const shiftMonth = (delta: number) => {
    setPeriod((p) => {
      const d = new Date(p.year, p.month - 1 + delta, 1);
      return { month: d.getMonth() + 1, year: d.getFullYear() };
    });
  };

  return (
    <div className="space-y-8">
      <AttendanceCalendar
        title="Meal Attendance"
        month={period.month}
        year={period.year}
        onShiftMonth={shiftMonth}
        orders={orders}
        isLoading={isLoading}
      />
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Wallet &amp; Payment History</h2>
        <WalletLedgerTable transactions={history} />
      </div>
    </div>
  );
}

