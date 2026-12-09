"use client";

import { Building2 } from "lucide-react";
import { type NavItem, PortalShell } from "@/components/shell/portal-shell";
import { SuperAdminView } from "@/features/admin/components/super-admin-view";

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Tenants", icon: <Building2 className="h-4 w-4" /> },
];

export default function SuperAdminPage() {
  return (
    <PortalShell requiredRole="SUPER_ADMIN" navItems={ADMIN_NAV}>
      <SuperAdminView />
    </PortalShell>
  );
}

