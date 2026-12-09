"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  badge?: string;
  brandName?: string;
  logoUrl?: string | null;
  title: string;
  subtitle: string;
  asideTitle?: string;
  asideSubtitle?: string;
  children: ReactNode;
}

const HIGHLIGHTS = [
  "Dedicated kitchen subdomain & custom branding",
  "Doorstep tiffin delivery & counter dine-in QR",
  "Automated plan-based wallet ledger & alerts",
];

export function AuthLayout({
  badge = "AmbraneLabs",
  brandName = "AmbraneLabs",
  logoUrl,
  title,
  subtitle,
  asideTitle = "Run your tiffin kitchen like a modern SaaS business.",
  asideSubtitle = "Publish daily menus, track Breakfast/Lunch/Dinner attendance, and automate customer wallet billing from one clean workspace.",
  children,
}: AuthLayoutProps) {
  const initials = brandName.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

  return (
    <div className="min-h-screen flex bg-[#FAF7F2]">
      <aside className="hidden lg:flex lg:w-[44%] bg-[#1C1917] text-white p-10 xl:p-14 flex-col justify-between">
        <Link href="/" className="inline-flex items-center gap-3 w-fit">
          {logoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={logoUrl} alt={brandName} className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EA580C] font-bold text-sm text-white">
              {initials || "AL"}
            </span>
          )}
          <span className="font-bold text-lg tracking-tight">{brandName}</span>
        </Link>

        <div className="space-y-6 max-w-md">
          <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#FB923C]">
            {badge}
          </span>
          <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-[1.15]">
            {asideTitle}
          </h2>
          <p className="text-sm text-[#A8A29E] leading-relaxed">{asideSubtitle}</p>
          <ul className="space-y-3 pt-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-[#E7E5E4]">
                <CheckCircle2 className="h-4 w-4 text-[#EA580C] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-[#78716C]">
          © {new Date().getFullYear()} {brandName} · Multi-Tenant Kitchen Operations
        </p>
      </aside>

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="tab-panel-in w-full max-w-md rounded-2xl border border-[#E7E5E4] bg-white p-7 sm:p-9 shadow-[0_18px_45px_-20px_rgba(28,25,23,0.12)]">
          <div className="lg:hidden mb-5 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2 font-bold text-base text-[#1C1917]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#EA580C] text-xs font-bold text-white">
                {initials || "AL"}
              </span>
              {brandName}
            </Link>
            <Link href="/" className="text-xs font-medium text-[#78716C] hover:text-[#1C1917]">
              Home →
            </Link>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1C1917]">{title}</h1>
          <p className="mt-1.5 text-sm text-[#57534E]">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}

