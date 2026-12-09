"use client";

import {
  AlertCircle,
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  PackageCheck,
  UserCog,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { type NavItem, PortalShell } from "@/components/shell/portal-shell";

const PROVIDER_NAV: NavItem[] = [
  { href: "/a", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/a/orders", label: "Today's Orders", icon: <ClipboardList className="h-4 w-4" /> },
  { href: "/a/attendance", label: "Attendance", icon: <CalendarDays className="h-4 w-4" /> },
  { href: "/a/missing-orders", label: "Missing Orders", icon: <AlertCircle className="h-4 w-4" /> },
  { href: "/a/plans", label: "Plans", icon: <PackageCheck className="h-4 w-4" /> },
  { href: "/a/users", label: "Users", icon: <Users className="h-4 w-4" /> },
  { href: "/a/billing", label: "Billing", icon: <CreditCard className="h-4 w-4" /> },
  { href: "/a/profile", label: "Profile", icon: <UserCog className="h-4 w-4" /> },
];

export default function ProviderLayout({ children }: { children: ReactNode }) {
  return (
    <PortalShell requiredRole="PROVIDER" navItems={PROVIDER_NAV}>
      {children}
    </PortalShell>
  );
}

