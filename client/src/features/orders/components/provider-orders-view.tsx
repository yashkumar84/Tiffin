"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useBulkOrderAction, useProviderOrders } from "../hooks/use-orders";

export function ProviderOrdersView() {
  const todayIst = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
  const [date, setDate] = useState(todayIst);
  const [fulfillmentFilter, setFulfillmentFilter] = useState<"ALL" | "DELIVERY" | "DINE_IN">("ALL");
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const { data: rawOrders = [], isLoading } = useProviderOrders(date);
  const orders = useMemo(
    () =>
      rawOrders.filter(
        (o) => fulfillmentFilter === "ALL" || (o.fulfillmentType ?? "DELIVERY") === fulfillmentFilter,
      ),
    [rawOrders, fulfillmentFilter],
  );
  const bulkAction = useBulkOrderAction();

  const selectedIds = useMemo(
    () => Object.keys(selected).filter((id) => selected[id]),
    [selected],
  );

  const itemSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const ord of orders) {
      if (ord.status === "CANCELLED") continue;
      for (const item of ord.items) {
        counts[item] = (counts[item] ?? 0) + 1;
      }
    }
    return Object.entries(counts);
  }, [orders]);

  const toggleAll = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    if (checked) {
      for (const o of orders) next[o.id] = true;
    }
    setSelected(next);
  };

  const runBulk = (action: "seen" | "delivered" | "cancel") => {
    if (selectedIds.length === 0) return;
    bulkAction.mutate(
      { action, orderIds: selectedIds },
      { onSuccess: () => setSelected({}) },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kitchen Orders</h1>
          <p className="text-sm text-[#57534E]">Review prep counts and update order fulfillment.</p>
        </div>
        <div className="flex gap-2">
          <select
            value={fulfillmentFilter}
            onChange={(e) => setFulfillmentFilter(e.target.value as "ALL" | "DELIVERY" | "DINE_IN")}
            className="rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All Fulfillment</option>
            <option value="DELIVERY">Delivery Only</option>
            <option value="DINE_IN">Dine-In Only</option>
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setSelected({});
            }}
            className="rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      {itemSummary.length > 0 && (
        <div className="rounded-lg border border-[#E7E5E4] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-2">
            Kitchen Prep Totals
          </p>
          <div className="flex flex-wrap gap-2">
            {itemSummary.map(([name, qty]) => (
              <Badge key={name} tone="neutral">
                {name}: {qty}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#FED7AA] bg-[#FFF7ED] p-3">
          <span className="text-xs font-semibold text-[#9A3412] mr-2">
            {selectedIds.length} selected
          </span>
          <Button size="sm" variant="secondary" onClick={() => runBulk("seen")}>
            Mark Seen
          </Button>
          <Button size="sm" onClick={() => runBulk("delivered")}>
            Mark Delivered
          </Button>
          <Button size="sm" variant="danger" onClick={() => runBulk("cancel")}>
            Cancel
          </Button>
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-[#78716C]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <EmptyState title="No orders for this date" description="Orders placed by customers will appear here." />
      ) : (
        <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
              <tr>
                <th className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={orders.length > 0 && selectedIds.length === orders.length}
                    onChange={(e) => toggleAll(e.target.checked)}
                  />
                </th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Customer</th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Meal</th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Items</th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => (
                <tr key={ord.id} className="border-b border-[#E7E5E4] last:border-0">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={Boolean(selected[ord.id])}
                      onChange={(e) =>
                        setSelected((prev) => ({ ...prev, [ord.id]: e.target.checked }))
                      }
                    />
                  </td>
                  <td className="px-4 py-3 font-medium">{ord.customerName}</td>
                  <td className="px-4 py-3">
                    {ord.type}{" "}
                    <Badge tone={ord.fulfillmentType === "DINE_IN" ? "neutral" : "accent"}>
                      {ord.fulfillmentType === "DINE_IN" ? "Dine-In" : "Delivery"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[#57534E]">{ord.items.join(", ")}</td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        ord.status === "DELIVERED"
                          ? "success"
                          : ord.status === "CANCELLED"
                            ? "danger"
                            : "accent"
                      }
                    >
                      {ord.status}
                    </Badge>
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

