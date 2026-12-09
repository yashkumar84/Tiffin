"use client";

import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DemoEnquiryCta } from "./demo-enquiry-cta";
import { LANDING_FAQS, PRICING_TIERS } from "./landing-data";

export function PricingFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <>
      <section id="pricing" className="border-t border-[#E7E5E4] bg-white py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">
              Simple Pricing
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
              Start free, scale as your daily tiffins grow
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-xl p-6 sm:p-7 flex flex-col justify-between border ${
                  tier.highlight
                    ? "border-[#EA580C] bg-[#FFF7ED]"
                    : "border-[#E7E5E4] bg-[#FAF7F2]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg text-[#1C1917]">{tier.name}</h3>
                    {tier.highlight && (
                      <span className="rounded-full bg-[#EA580C] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#1C1917]">{tier.price}</span>
                    <span className="text-xs text-[#78716C]">{tier.period}</span>
                  </div>
                  <p className="text-sm text-[#57534E]">{tier.desc}</p>
                  <ul className="space-y-2.5 pt-2 text-sm text-[#44403C]">
                    {tier.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-[#EA580C] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-6">
                  {tier.name === "Starter Kitchen" ? (
                    <Link
                      href="/register-kitchen"
                      className="block w-full text-center rounded-md border border-[#E7E5E4] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#F5F5F4] transition-colors"
                    >
                      Start Free
                    </Link>
                  ) : (
                    <DemoEnquiryCta label="Book a Demo" variant="primary" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-8">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">FAQ</p>
          <h2 className="text-3xl font-bold tracking-tight">Common questions</h2>
        </div>
        <div className="space-y-3">
          {LANDING_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="rounded-xl border border-[#E7E5E4] bg-white">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-sm sm:text-base text-[#1C1917] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#78716C] shrink-0 transition-transform duration-300 ease-out ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-4 text-sm text-[#57534E] leading-relaxed">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

