"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { StatCard } from "@/components/ui/stat-card";
import type { OrderItem } from "@/features/orders/schemas";

interface AttendanceCalendarProps {
  title: string;
  month: number;
  year: number;
  onShiftMonth: (delta: number) => void;
  orders: OrderItem[];
  isLoading?: boolean;
}

export function AttendanceCalendar({
  title,
  month,
  year,
  onShiftMonth,
  orders,
  isLoading = false,
}: AttendanceCalendarProps) {
  const delivered = useMemo(
    () => orders.filter((o) => o.status === "DELIVERED"),
    [orders],
  );

  const summary = useMemo(() => {
    const unpaidAmt = delivered.reduce((sum, o) => sum + (o.paid ? 0 : Number(o.totalAmt)), 0);
    const regular = delivered.filter((o) => !o.isAddOn);
    return {
      unpaidAmt,
      totalPlates: delivered.length,
      breakfasts: regular.filter((o) => o.type === "BREAKFAST").length,
      lunches: regular.filter((o) => o.type === "LUNCH").length,
      dinners: regular.filter((o) => o.type === "DINNER").length,
      addOns: delivered.filter((o) => o.isAddOn).length,
    };
  }, [delivered]);

  const byDay = useMemo(() => {
    const map: Record<number, string[]> = {};
    for (const o of delivered) {
      if (o.isAddOn) continue;
      const day = Number(o.date.split("-")[2]);
      if (!map[day]) map[day] = [];
      map[day].push(o.type);
    }
    return map;
  }, [delivered]);

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstWeekday = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const monthLabel = new Date(year, month - 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="flex items-center gap-2 rounded-md border border-[#E7E5E4] bg-white px-2 py-1">
          <button type="button" onClick={() => onShiftMonth(-1)} className="p-1 cursor-pointer">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold min-w-[130px] text-center">{monthLabel}</span>
          <button type="button" onClick={() => onShiftMonth(1)} className="p-1 cursor-pointer">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <StatCard
          label="Amount to pay"
          value={`₹${summary.unpaidAmt.toFixed(2)}`}
          tone={summary.unpaidAmt > 0 ? "danger" : "default"}
        />
        <StatCard label="Total Plates" value={summary.totalPlates} />
        <StatCard label="Breakfasts" value={summary.breakfasts} />
        <StatCard label="Lunches / Dinners" value={`${summary.lunches} / ${summary.dinners}`} />
        <StatCard label="Add-Ons" value={summary.addOns} />
      </div>

      <div className="rounded-lg border border-[#E7E5E4] bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#57534E] border-b border-[#F5F5F4] pb-3">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1C1917]" /> Breakfast
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EA580C]" /> Lunch
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" /> Dinner
          </span>
        </div>
        {isLoading ? (
          <p className="text-sm text-[#78716C] py-6 text-center">Loading calendar...</p>
        ) : (
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="font-semibold text-[#78716C] py-1">
                {d}
              </div>
            ))}
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`pad-${i}`} className="h-12" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const dots = byDay[day] ?? [];
              return (
                <div
                  key={day}
                  className="h-12 rounded border border-[#F5F5F4] bg-[#FAF7F2] p-1 flex flex-col items-center justify-between"
                >
                  <span className="font-medium tabular-nums">{day}</span>
                  <div className="flex gap-1">
                    {dots.map((t, idx) => (
                      <span
                        key={`${day}-${idx}`}
                        className={`h-2 w-2 rounded-full ${
                          t === "LUNCH"
                            ? "bg-[#EA580C]"
                            : t === "DINNER"
                              ? "bg-[#2563EB]"
                              : "bg-[#1C1917]"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

