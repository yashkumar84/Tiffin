"use client";

import {
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Phone,
  UserCog,
  UtensilsCrossed,
} from "lucide-react";
import type { ReactNode } from "react";
import { type NavItem, PortalShell } from "@/components/shell/portal-shell";

const CUSTOMER_NAV: NavItem[] = [
  { href: "/u", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/u/menu", label: "Today's Menu", icon: <UtensilsCrossed className="h-4 w-4" /> },
  { href: "/u/orders", label: "Order History", icon: <ClipboardList className="h-4 w-4" /> },
  { href: "/u/attendance", label: "Attendance", icon: <CalendarDays className="h-4 w-4" /> },
  { href: "/u/contact", label: "Contact", icon: <Phone className="h-4 w-4" /> },
  { href: "/u/profile", label: "Profile", icon: <UserCog className="h-4 w-4" /> },
];

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <PortalShell requiredRole="CUSTOMER" navItems={CUSTOMER_NAV}>
      {children}
    </PortalShell>
  );
}

