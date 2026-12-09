"use client";

import { useAuthStore } from "@/stores/auth-store";

export default function CustomerContactPage() {
  const tenant = useAuthStore((s) => s.tenant);

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Kitchen Contact &amp; Support</h1>
        <p className="text-sm text-[#57534E]">
          Reach out to your kitchen team for meal adjustments or billing questions.
        </p>
      </div>

      <div className="rounded-lg border border-[#E7E5E4] bg-white p-6 space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            Active Kitchen
          </p>
          <p className="mt-1 text-base font-semibold">{tenant?.name ?? "Your Kitchen"}</p>
          <p className="text-xs text-[#78716C]">Subdomain code: {tenant?.slug ?? "—"}</p>
        </div>
        <div className="border-t border-[#E7E5E4] pt-4 text-sm text-[#57534E]">
          Use the <strong>Skip Meal</strong> or <strong>Feedback</strong> buttons on your dashboard
          to send instant messages directly to your kitchen provider.
        </div>
      </div>
    </div>
  );
}

