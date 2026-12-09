"use client";

import { ChevronLeft, ChevronRight, Pencil, XCircle } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useTodayMenu } from "@/features/menus/hooks/use-menus";
import { useCancelOrder, useMyOrders } from "../hooks/use-orders";
import type { OrderItem } from "../schemas";
import { OrderModal } from "./order-modal";

function statusTone(status: OrderItem["status"]) {
  if (status === "DELIVERED") return "success";
  if (status === "CANCELLED") return "danger";
  if (status === "SEEN" || status === "APPROVED") return "warning";
  return "accent";
}

export function CustomerOrdersView() {
  const now = new Date();
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [editing, setEditing] = useState<OrderItem | null>(null);

  const { data: orders = [], isLoading } = useMyOrders(period.month, period.year);
  const { data: menu } = useTodayMenu();
  const cancelOrder = useCancelOrder();

  const shiftMonth = (delta: number) => {
    setPeriod((p) => {
      const d = new Date(p.year, p.month - 1 + delta, 1);
      return { month: d.getMonth() + 1, year: d.getFullYear() };
    });
  };

  const monthLabel = new Date(period.year, period.month - 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const todayIst = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );

  const filtered = orders.filter((o) => statusFilter === "ALL" || o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Order History</h1>
          <p className="text-sm text-[#57534E]">Track meal status, add-ons, and payment status.</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-[#E7E5E4] rounded-md px-2 py-1">
          <button type="button" onClick={() => shiftMonth(-1)} className="p-1 cursor-pointer">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold min-w-[130px] text-center">{monthLabel}</span>
          <button type="button" onClick={() => shiftMonth(1)} className="p-1 cursor-pointer">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Status</option>
          <option value="PLACED">Placed</option>
          <option value="SEEN">Seen</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#78716C]">Loading orders...</p>
      ) : filtered.length === 0 ? (
        <EmptyState title="No orders found" description="No orders match the selected month or filter." />
      ) : (
        <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Meal</th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Items</th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Amount</th>
                <th className="text-left px-4 py-3 font-semibold text-[#57534E]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ord) => {
                const canModify = ord.status === "PLACED" && ord.date >= todayIst;
                return (
                  <tr key={ord.id} className="border-b border-[#E7E5E4] last:border-0">
                    <td className="px-4 py-3 tabular-nums">{ord.date}</td>
                    <td className="px-4 py-3">
                      {ord.type} {ord.isAddOn && <Badge tone="warning">Add-On</Badge>}
                    </td>
                    <td className="px-4 py-3 text-[#57534E]">{ord.items.join(", ")}</td>
                    <td className="px-4 py-3">
                      <Badge tone={statusTone(ord.status)}>{ord.status}</Badge>
                    </td>
                    <td className="px-4 py-3 tabular-nums font-medium">₹{ord.totalAmt}</td>
                    <td className="px-4 py-3">
                      {canModify ? (
                        <div className="flex items-center gap-1">
                          {menu && (
                            <Button size="sm" variant="ghost" onClick={() => setEditing(ord)}>
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={cancelOrder.isPending}
                            onClick={() => cancelOrder.mutate(ord.id)}
                            className="text-[#B91C1C]"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#A8A29E]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {menu && editing && (
        <OrderModal
          open={Boolean(editing)}
          onOpenChange={(open) => !open && setEditing(null)}
          menu={menu}
          editingOrder={editing}
        />
      )}
    </div>
  );
}
