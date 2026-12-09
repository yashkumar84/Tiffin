"use client";

import { CheckCircle2, QrCode, Truck, UtensilsCrossed, Wallet } from "lucide-react";
import { useState } from "react";

const TABS = ["Live Orders", "Wallet Ledger", "QR Check-In"] as const;

export function HeroConsolePreview({ kitchenName }: { kitchenName: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Live Orders");

  return (
    <div className="rounded-2xl border border-[#E7E5E4] bg-white shadow-[0_20px_50px_-20px_rgba(28,25,23,0.16)] overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#E7E5E4] bg-[#FAF7F2] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
          <span className="ml-2 text-xs font-semibold text-[#57534E] truncate">
            {kitchenName} · Operations Console
          </span>
        </div>
        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
          Live Sync
        </span>
      </div>

      <div className="flex gap-1 border-b border-[#E7E5E4] px-4 pt-3 bg-white">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === item
                ? "border-[#EA580C] text-[#EA580C]"
                : "border-transparent text-[#78716C] hover:text-[#1C1917]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div key={tab} className="tab-panel-in p-5 space-y-3">
        {tab === "Live Orders" && (
          <>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-lg bg-[#FAF7F2] p-2.5 border border-[#E7E5E4]">
                <p className="text-lg font-bold text-[#1C1917]">142</p>
                <p className="text-[11px] text-[#78716C]">Today Meals</p>
              </div>
              <div className="rounded-lg bg-[#FFF7ED] p-2.5 border border-[#FED7AA]">
                <p className="text-lg font-bold text-[#C2410C]">88</p>
                <p className="text-[11px] text-[#9A3412]">Delivery</p>
              </div>
              <div className="rounded-lg bg-[#F0FDF4] p-2.5 border border-[#BBF7D0]">
                <p className="text-lg font-bold text-[#15803D]">54</p>
                <p className="text-[11px] text-[#166534]">Shop Dine-In</p>
              </div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-[#E7E5E4] px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-[#1C1917]">
                  <Truck className="h-3.5 w-3.5 text-[#EA580C]" />
                  Aarav Verma · Dal Tadka, Paneer
                </span>
                <span className="rounded bg-[#FFEDD5] px-2 py-0.5 font-semibold text-[#C2410C]">Delivery · ₹60</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#E7E5E4] px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-[#1C1917]">
                  <UtensilsCrossed className="h-3.5 w-3.5 text-[#15803D]" />
                  Riya Singh · Rajma, Mix Veg
                </span>
                <span className="rounded bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#15803D]">Dine-In · ₹60</span>
              </div>
            </div>
          </>
        )}

        {tab === "Wallet Ledger" && (
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-[#FAF7F2] border border-[#E7E5E4] p-3">
              <span className="flex items-center gap-2 font-semibold text-[#1C1917]">
                <Wallet className="h-4 w-4 text-[#EA580C]" />
                Monthly Plan Balance
              </span>
              <span className="text-base font-bold text-[#15803D]">₹2,480.00</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[#E7E5E4] px-3.5 py-2.5">
              <span>Top-Up Credited (Cash / UPI)</span>
              <span className="font-semibold text-[#15803D]">+₹3,000.00</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[#E7E5E4] px-3.5 py-2.5">
              <span>Dinner Meal Debit (Standard Plan)</span>
              <span className="font-semibold text-[#B91C1C]">-₹60.00</span>
            </div>
          </div>
        )}

        {tab === "QR Check-In" && (
          <div className="rounded-lg border border-[#E7E5E4] bg-[#FAF7F2] p-4 flex items-center gap-4">
            <div className="h-14 w-14 rounded-lg bg-white border border-[#E7E5E4] flex items-center justify-center shrink-0">
              <QrCode className="h-8 w-8 text-[#1C1917]" />
            </div>
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-sm text-[#1C1917]">Counter QR Verified</p>
              <p className="text-[#57534E]">Student checked in for Lunch (Dine-In). Attendance marked &amp; ₹60 debited automatically.</p>
              <p className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Instant Ledger Sync
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

