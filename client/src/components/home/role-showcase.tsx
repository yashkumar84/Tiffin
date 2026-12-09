"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { ROLE_TABS } from "./landing-data";

export function RoleShowcase() {
  const [selected, setSelected] = useState<(typeof ROLE_TABS)[number]["id"]>("owner");
  const current = ROLE_TABS.find((t) => t.id === selected) ?? ROLE_TABS[0];

  return (
    <section id="roles" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
            Tailored Portals
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917]">
            Built for every person in your tiffin ecosystem
          </h2>
        </div>
        <div className="inline-flex rounded-lg border border-[#E7E5E4] bg-white p-1 self-start">
          {ROLE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelected(t.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                selected === t.id
                  ? "bg-[#1C1917] text-white"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E7E5E4] bg-white p-6 sm:p-10">
        <div
          key={selected}
          className="tab-panel-in grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-8 space-y-5">
            <h3 className="text-xl sm:text-2xl font-bold text-[#1C1917] leading-snug">
              {current.headline}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {current.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-[#44403C]">
                  <CheckCircle2 className="h-4 w-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4 rounded-xl bg-[#FAF7F2] border border-[#E7E5E4] p-6 text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
              {current.metricLabel}
            </p>
            <p className="text-4xl font-extrabold text-[#EA580C]">{current.metricValue}</p>
            <p className="text-xs text-[#57534E]">Measured across active kitchen workflows</p>
          </div>
        </div>
      </div>
    </section>
  );
}

