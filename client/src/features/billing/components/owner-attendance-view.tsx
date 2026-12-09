"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useCustomers } from "@/features/users/hooks/use-users";
import { useDailyAttendance, useMarkAttendance } from "../hooks/use-attendance";
import { useCustomerMonthOrders } from "../hooks/use-billing";
import { AttendanceCalendar } from "./attendance-calendar";
import { AttendanceRegisterView } from "./attendance-register-view";

function SlotButton({
  status,
  disabled,
  onClick,
}: {
  status: string | null;
  disabled: boolean;
  onClick: () => void;
}) {
  if (status === "DELIVERED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#15803D]">
        <Check className="h-3 w-3" /> Delivered
      </span>
    );
  }
  return (
    <Button size="sm" variant="secondary" disabled={disabled} onClick={onClick}>
      {status === "PLACED" || status === "SEEN" ? `${status} · Deliver` : "Mark Present"}
    </Button>
  );
}

export function OwnerAttendanceView() {
  const todayIst = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
  const now = new Date();
  const [tab, setTab] = useState<"daily" | "register" | "calendar">("daily");
  const [date, setDate] = useState(todayIst);
  const [search, setSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });

  const { data: sheet = [], isLoading } = useDailyAttendance(date);
  const mark = useMarkAttendance();
  const { data: customersData } = useCustomers({ page: 1, limit: 50, search: "", paidStatus: "all" });
  const { data: monthOrders = [], isLoading: calLoading } = useCustomerMonthOrders(
    selectedCustomerId,
    period.month,
    period.year,
  );

  const filtered = sheet.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase()),
  );

  const shiftMonth = (delta: number) => {
    setPeriod((p) => {
      const d = new Date(p.year, p.month - 1 + delta, 1);
      return { month: d.getMonth() + 1, year: d.getFullYear() };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Attendance Manager</h1>
          <p className="text-sm text-[#57534E]">
            1-click daily Breakfast, Lunch &amp; Dinner marking or monthly calendar inspection.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={tab === "daily" ? "primary" : "secondary"} size="sm" onClick={() => setTab("daily")}>
            Daily Quick-Mark
          </Button>
          <Button variant={tab === "register" ? "primary" : "secondary"} size="sm" onClick={() => setTab("register")}>
            Weekly / Monthly Register
          </Button>
          <Button variant={tab === "calendar" ? "primary" : "secondary"} size="sm" onClick={() => setTab("calendar")}>
            Calendar View
          </Button>
        </div>
      </div>

      {tab === "daily" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
            />
            <input
              type="search"
              placeholder="Filter customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-[200px] rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
            />
          </div>

          {isLoading ? (
            <p className="text-sm text-[#78716C]">Loading attendance sheet...</p>
          ) : filtered.length === 0 ? (
            <EmptyState title="No customers found" description="Add customers in Users to track attendance." />
          ) : (
            <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Customer</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Plan</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Breakfast</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Lunch</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Dinner</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr key={row.customerId} className="border-b border-[#E7E5E4] last:border-0">
                      <td className="px-4 py-3 font-medium">{row.name}</td>
                      <td className="px-4 py-3"><Badge tone="accent">{row.planName}</Badge></td>
                      <td className="px-4 py-3">
                        <SlotButton
                          status={row.breakfast}
                          disabled={mark.isPending}
                          onClick={() => mark.mutate({ customerId: row.customerId, date, type: "BREAKFAST" })}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <SlotButton
                          status={row.lunch}
                          disabled={mark.isPending}
                          onClick={() => mark.mutate({ customerId: row.customerId, date, type: "LUNCH" })}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <SlotButton
                          status={row.dinner}
                          disabled={mark.isPending}
                          onClick={() => mark.mutate({ customerId: row.customerId, date, type: "DINNER" })}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : tab === "register" ? (
        <AttendanceRegisterView />
      ) : (
        <div className="space-y-4">
          <select
            value={selectedCustomerId ?? ""}
            onChange={(e) => setSelectedCustomerId(e.target.value || null)}
            className="w-full max-w-sm rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
          >
            <option value="">Select a customer to view calendar...</option>
            {(customersData?.customers ?? []).map((c) => (
              <option key={c.customerId} value={c.customerId}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
          {selectedCustomerId && (
            <AttendanceCalendar
              title="Customer Monthly Attendance"
              month={period.month}
              year={period.year}
              onShiftMonth={shiftMonth}
              orders={monthOrders}
              isLoading={calLoading}
            />
          )}
        </div>
      )}
    </div>
  );
}

