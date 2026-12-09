import { headers } from "next/headers";
import Link from "next/link";
import { DemoEnquiryCta } from "@/components/home/demo-enquiry-cta";
import { HeroConsolePreview } from "@/components/home/hero-console-preview";
import { LANDING_FEATURES } from "@/components/home/landing-data";
import { PricingFaqSection } from "@/components/home/pricing-faq-section";
import { RoleShowcase } from "@/components/home/role-showcase";
import { clientEnv } from "@/config/env";

interface TenantPublicInfo {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  logoUrl?: string | null;
}

async function fetchTenantInfo(slug: string): Promise<TenantPublicInfo | null> {
  try {
    const res = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/iam/tenant-info`, {
      headers: { "X-Tenant-Slug": slug },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: TenantPublicInfo };
    return json.data ?? null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const hdrs = await headers();
  const tenantSlug = hdrs.get("x-tenant-slug");
  const tenant = tenantSlug ? await fetchTenantInfo(tenantSlug) : null;
  const brandName = tenant ? tenant.name : "AmbraneLabs";
  const initials = brandName.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917]">
      <header className="border-b border-[#E7E5E4] bg-white/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {tenant?.logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={tenant.logoUrl} alt={brandName} className="h-9 w-9 rounded-lg object-cover border border-[#E7E5E4]" />
            ) : (
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EA580C] text-white font-bold text-sm">
                {initials || "AL"}
              </span>
            )}
            <span className="font-bold text-lg tracking-tight">{brandName}</span>
          </div>
          <nav className="flex items-center gap-5 text-sm font-medium text-[#57534E]">
            {!tenant && (
              <>
                <a href="#features" className="hidden md:inline hover:text-[#1C1917]">Features</a>
                <a href="#roles" className="hidden md:inline hover:text-[#1C1917]">Portals</a>
                <a href="#pricing" className="hidden md:inline hover:text-[#1C1917]">Pricing</a>
                <a href="#faq" className="hidden lg:inline hover:text-[#1C1917]">FAQ</a>
                <DemoEnquiryCta label="Request Demo" variant="nav" />
                <Link href="/register-kitchen" className="hidden sm:inline hover:text-[#1C1917]">
                  Onboard Kitchen
                </Link>
              </>
            )}
            <Link
              href="/login"
              className="rounded-md bg-[#EA580C] px-4 py-2 text-white font-semibold hover:bg-[#C2410C] transition-colors"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
              {tenant ? `${tenant.name} · Daily Meal Portal` : "AmbraneLabs · Kitchen Operations OS"}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-[#1C1917]">
              {tenant
                ? "Fresh home-cooked meals, delivered or at the shop."
                : "The operating system for modern tiffin kitchens."}
            </h1>
            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed">
              {tenant
                ? "Sign in with your kitchen-issued account to pick today's dishes, choose Delivery or Dine-In, scan counter QR codes, and view your wallet ledger."
                : "Run daily menus, doorstep delivery & dine-in queues, attendance calendars, QR counter check-ins, and automated wallet billing on your own branded subdomain."}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {!tenant ? (
                <>
                  <DemoEnquiryCta label="Book a Live Demo" variant="primary" />
                  <Link
                    href="/register-kitchen"
                    className="rounded-md border border-[#E7E5E4] bg-white px-6 py-3 text-sm font-semibold text-[#1C1917] hover:bg-[#F5F5F4] transition-colors"
                  >
                    Onboard Your Kitchen
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="rounded-md bg-[#EA580C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors"
                >
                  Sign in to Order
                </Link>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E7E5E4] text-xs">
              <div><p className="font-bold text-lg text-[#1C1917]">3 Slots</p><p className="text-[#78716C]">Breakfast · Lunch · Dinner</p></div>
              <div><p className="font-bold text-lg text-[#1C1917]">2 Modes</p><p className="text-[#78716C]">Delivery &amp; Shop Dine-In</p></div>
              <div><p className="font-bold text-lg text-[#1C1917]">100% Live</p><p className="text-[#78716C]">Wallet &amp; Attendance</p></div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroConsolePreview kitchenName={tenant ? tenant.name : "Minipahadganj Kitchen"} />
          </div>
        </section>

        {!tenant && (
          <>
            <section id="features" className="border-t border-[#E7E5E4] bg-white py-16 sm:py-24">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#EA580C]">Core Capabilities</p>
                  <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">Everything your kitchen needs in one portal</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {LANDING_FEATURES.map((f) => (
                    <div key={f.title} className="rounded-xl border border-[#E7E5E4] bg-[#FAF7F2] p-6 space-y-2.5 hover:border-[#FB923C] transition-colors">
                      <span className="text-[11px] font-bold tracking-wider text-[#EA580C]">{f.tag}</span>
                      <h3 className="font-bold text-base text-[#1C1917]">{f.title}</h3>
                      <p className="text-sm text-[#57534E] leading-relaxed">{f.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <RoleShowcase />
            <PricingFaqSection />

            <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
              <div className="rounded-2xl bg-[#1C1917] text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#FB923C]">Get Started Today</p>
                  <h2 className="text-2xl sm:text-3xl font-bold">Bring your tiffin kitchen online with AmbraneLabs</h2>
                  <p className="text-sm text-[#A8A29E]">Request a guided walkthrough or create your kitchen subdomain in under 2 minutes.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <DemoEnquiryCta label="Book a Demo" variant="primary" />
                  <Link href="/register-kitchen" className="rounded-md border border-[#44403C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#292524]">
                    Start Free
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-[#E7E5E4] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#78716C]">
          <span>© {new Date().getFullYear()} {brandName}. Multi-Tenant Kitchen Operations Platform.</span>
          <div className="flex items-center gap-5 font-medium">
            <Link href="/login" className="hover:text-[#1C1917]">Kitchen Login</Link>
            <Link href="/admin/login" className="hover:text-[#1C1917]">Platform Admin</Link>
            <Link href="/register-kitchen" className="hover:text-[#1C1917]">Onboard Kitchen</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
