"use client";

import { Megaphone, QrCode } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { AnalyticsCharts } from "@/features/billing/components/analytics-charts";
import { useProviderAnalytics } from "@/features/billing/hooks/use-billing";
import { ProviderMenuCard } from "@/features/menus/components/provider-menu-card";
import { AnnounceModal } from "@/features/notifications/components/announce-modal";
import { ProviderQrModal } from "@/features/qr/components/provider-qr-modal";
import { useAuthStore } from "@/stores/auth-store";

export default function ProviderDashboardPage() {
  const tenant = useAuthStore((s) => s.tenant);
  const [qrOpen, setQrOpen] = useState(false);
  const [announceOpen, setAnnounceOpen] = useState(false);
  const { data: analytics } = useProviderAnalytics();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kitchen Operations</h1>
          <p className="text-sm text-[#57534E]">
            {tenant?.name ?? "AmbraneLabs"} · Today&apos;s orders, attendance, and pending dues
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setAnnounceOpen(true)}>
            <Megaphone className="h-4 w-4" />
            Announce
          </Button>
          <Button onClick={() => setQrOpen(true)}>
            <QrCode className="h-4 w-4" />
            Generate Check-In QR
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard label="Orders Today" value={analytics?.ordersToday ?? 0} />
        <StatCard label="Active Attendance" value={analytics?.activeAttendanceToday ?? 0} />
        <StatCard
          label="Pending Dues"
          value={`₹${analytics?.pendingPayments ?? "0.00"}`}
          tone={Number(analytics?.pendingPayments ?? 0) > 0 ? "danger" : "default"}
        />
        <StatCard
          label="Sales This Month"
          value={`₹${analytics?.salesThisMonth ?? "0.00"}`}
          tone="success"
        />
      </div>
      {analytics && <AnalyticsCharts analytics={analytics} />}
      <ProviderMenuCard />
      <ProviderQrModal open={qrOpen} onOpenChange={setQrOpen} />
      <AnnounceModal open={announceOpen} onOpenChange={setAnnounceOpen} />
    </div>
  );
}
