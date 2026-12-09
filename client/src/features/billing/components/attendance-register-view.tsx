"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useAttendanceRegister } from "../hooks/use-attendance";

export function AttendanceRegisterView() {
  const todayIst = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
  const [period, setPeriod] = useState<"weekly" | "monthly">("monthly");
  const [date, setDate] = useState(todayIst);

  const { data, isLoading } = useAttendanceRegister(period, date);
  const rows = data?.rows ?? [];

  const exportCsv = () => {
    if (!data || rows.length === 0) return;
    const header = [
      "Name",
      "Email",
      "Plan",
      "Breakfasts",
      "Lunches",
      "Dinners",
      "AddOns",
      "TotalPlates",
      "BilledAmt",
      "TopUps",
      "CurrentWallet",
    ];
    const lines = rows.map((r) =>
      [
        `"${r.name.replaceAll('"', '""')}"`,
        r.email,
        `"${r.planName.replaceAll('"', '""')}"`,
        r.breakfasts,
        r.lunches,
        r.dinners,
        r.addOns,
        r.totalPlates,
        r.billedAmt,
        r.topUpAmt,
        r.wallet,
      ].join(","),
    );
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-wallet-${data.period}-${data.startDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={period === "weekly" ? "primary" : "secondary"}
            onClick={() => setPeriod("weekly")}
          >
            Weekly
          </Button>
          <Button
            size="sm"
            variant={period === "monthly" ? "primary" : "secondary"}
            onClick={() => setPeriod("monthly")}
          >
            Monthly
          </Button>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border border-[#D6D3D1] bg-white px-3 py-1.5 text-sm"
          />
          {data && (
            <span className="text-xs text-[#78716C] tabular-nums">
              {data.startDate} to {data.endDate}
            </span>
          )}
        </div>
        <Button size="sm" variant="secondary" disabled={rows.length === 0} onClick={exportCsv}>
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#78716C]">Loading register...</p>
      ) : rows.length === 0 ? (
        <EmptyState title="No customers found" description="Add customers to generate the register." />
      ) : (
        <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
              <tr>
                <th className="px-3 py-3 text-left font-semibold text-[#57534E]">Customer</th>
                <th className="px-3 py-3 text-left font-semibold text-[#57534E]">Plan</th>
                <th className="px-3 py-3 text-right font-semibold text-[#57534E]">B</th>
                <th className="px-3 py-3 text-right font-semibold text-[#57534E]">L</th>
                <th className="px-3 py-3 text-right font-semibold text-[#57534E]">D</th>
                <th className="px-3 py-3 text-right font-semibold text-[#57534E]">AddOn</th>
                <th className="px-3 py-3 text-right font-semibold text-[#57534E]">Plates</th>
                <th className="px-3 py-3 text-right font-semibold text-[#57534E]">Billed</th>
                <th className="px-3 py-3 text-right font-semibold text-[#57534E]">Top-Ups</th>
                <th className="px-3 py-3 text-right font-semibold text-[#57534E]">Wallet</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const walletNum = Number(r.wallet);
                return (
                  <tr key={r.customerId} className="border-b border-[#E7E5E4] last:border-0">
                    <td className="px-3 py-2.5 font-medium">{r.name}</td>
                    <td className="px-3 py-2.5"><Badge tone="accent">{r.planName}</Badge></td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.breakfasts}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.lunches}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.dinners}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.addOns}</td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{r.totalPlates}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">₹{r.billedAmt}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-[#15803D]">₹{r.topUpAmt}</td>
                    <td
                      className={`px-3 py-2.5 text-right font-semibold tabular-nums ${
                        walletNum < 0 ? "text-[#B91C1C]" : "text-[#15803D]"
                      }`}
                    >
                      ₹{r.wallet}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

