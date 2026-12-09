"use client";

import { MessageSquare, QrCode, SkipForward } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { useMe } from "@/features/iam/hooks/use-iam";
import { useTodayMenu } from "@/features/menus/hooks/use-menus";
import { FeedbackModal } from "@/features/notifications/components/feedback-modal";
import { MealSkipModal } from "@/features/notifications/components/meal-skip-modal";
import { OrderModal } from "@/features/orders/components/order-modal";
import { useLatestOrder } from "@/features/orders/hooks/use-orders";
import { CustomerQrModal } from "@/features/qr/components/customer-qr-modal";
import { useAuthStore } from "@/stores/auth-store";

export default function CustomerDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const tenant = useAuthStore((s) => s.tenant);
  const [qrOpen, setQrOpen] = useState(false);
  const [skipOpen, setSkipOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);

  const { data: me } = useMe(true);
  const { data: latestOrder } = useLatestOrder();
  const { data: todayMenu } = useTodayMenu();

  const wallet = Number(me?.user.customer?.wallet ?? 0);
  const planName = me?.user.customer?.planName ?? "No Plan";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back{user ? `, ${user.name}` : ""}
          </h1>
          <p className="text-sm text-[#57534E]">
            {tenant?.name ?? "Your kitchen"} · Daily meal &amp; wallet overview
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setSkipOpen(true)}>
            <SkipForward className="h-4 w-4" />
            Skip Meal
          </Button>
          <Button variant="secondary" onClick={() => setFeedbackOpen(true)}>
            <MessageSquare className="h-4 w-4" />
            Feedback
          </Button>
          <Button onClick={() => setQrOpen(true)}>
            <QrCode className="h-4 w-4" />
            Check-In QR
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Active Plan" value={planName} />
        <StatCard
          label="Wallet Balance"
          value={`₹${wallet.toFixed(2)}`}
          tone={wallet < 0 ? "danger" : "success"}
        />
        <StatCard
          label="Latest Order"
          value={latestOrder ? `${latestOrder.type} · ${latestOrder.status}` : "No orders yet"}
          hint={latestOrder ? latestOrder.date : undefined}
        />
      </div>

      <div className="rounded-lg border border-[#E7E5E4] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-base">
            {todayMenu ? `Today's ${todayMenu.type} Menu` : "Today's Menu"}
          </h2>
          <p className="text-sm text-[#57534E]">
            {todayMenu
              ? todayMenu.options.join(" · ")
              : "Menu has not been published for today yet."}
          </p>
        </div>
        {todayMenu ? (
          <Button onClick={() => setOrderOpen(true)}>Order Now</Button>
        ) : (
          <Link href="/u/orders" className="text-sm font-semibold text-[#EA580C] hover:underline">
            View Order History →
          </Link>
        )}
      </div>

      {todayMenu && <OrderModal open={orderOpen} onOpenChange={setOrderOpen} menu={todayMenu} />}
      <CustomerQrModal open={qrOpen} onOpenChange={setQrOpen} />
      <MealSkipModal open={skipOpen} onOpenChange={setSkipOpen} />
      <FeedbackModal open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </div>
  );
}
