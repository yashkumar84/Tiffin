"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useApplyWastage, useMissingOrders } from "../hooks/use-wastage";

export function MissingOrdersView() {
  const todayIst = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
  const [date, setDate] = useState(todayIst);
  const [mealType, setMealType] = useState<"BREAKFAST" | "LUNCH" | "DINNER">("LUNCH");
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const { data: rows = [], isLoading } = useMissingOrders(date, mealType);
  const applyWastage = useApplyWastage();

  const selectedEntries = useMemo(
    () =>
      rows
        .filter((r) => selected[r.customerId])
        .map((r) => ({ customerId: r.customerId, type: r.type, date: r.date })),
    [rows, selected],
  );

  const handleApply = () => {
    if (selectedEntries.length === 0) return;
    applyWastage.mutate(selectedEntries, { onSuccess: () => setSelected({}) });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Missing Orders</h1>
          <p className="text-sm text-[#57534E]">
            Subscribed customers who did not place or cancel an order.
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setSelected({});
            }}
            className="rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
          />
          <select
            value={mealType}
            onChange={(e) => {
              setMealType(e.target.value as "BREAKFAST" | "LUNCH" | "DINNER");
              setSelected({});
            }}
            className="rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
          >
            <option value="BREAKFAST">Breakfast</option>
            <option value="LUNCH">Lunch</option>
            <option value="DINNER">Dinner</option>
          </select>
        </div>
      </div>

      {selectedEntries.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-[#FED7AA] bg-[#FFF7ED] p-3">
          <span className="text-xs font-semibold text-[#9A3412]">
            {selectedEntries.length} customer(s) selected
          </span>
          <Button size="sm" onClick={handleApply} disabled={applyWastage.isPending}>
            {applyWastage.isPending ? "Applying..." : "Apply Wastage Charge"}
          </Button>
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-[#78716C]">Loading missing orders...</p>
      ) : rows.length === 0 ? (
        <EmptyState
          title="No missing orders"
          description="All subscribed customers have placed an order for this slot."
        />
      ) : (
        <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={rows.length > 0 && selectedEntries.length === rows.length}
                    onChange={(e) => {
                      const next: Record<string, boolean> = {};
                      if (e.target.checked) for (const r of rows) next[r.customerId] = true;
                      setSelected(next);
                    }}
                  />
                </th>
                <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Customer</th>
                <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Email</th>
                <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Plan</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.customerId} className="border-b border-[#E7E5E4] last:border-0">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={Boolean(selected[r.customerId])}
                      onChange={(e) =>
                        setSelected((p) => ({ ...p, [r.customerId]: e.target.checked }))
                      }
                    />
                  </td>
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3 text-[#57534E]">{r.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone="accent">{r.planName}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

