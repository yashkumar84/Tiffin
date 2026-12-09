"use client";

import { Bell, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useLogout } from "@/features/iam/hooks/use-iam";
import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import { NotificationsModal } from "@/features/notifications/components/notifications-modal";
import { getBrowserTenantSlug } from "@/lib/tenant";
import { type UserRole, useAuthStore } from "@/stores/auth-store";

export interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

interface PortalShellProps {
  requiredRole: UserRole;
  navItems: NavItem[];
  children: ReactNode;
}

export function PortalShell({ requiredRole, navItems, children }: PortalShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const tenant = useAuthStore((s) => s.tenant);
  const isHydrating = useAuthStore((s) => s.isHydrating);
  const clearSession = useAuthStore((s) => s.clearSession);
  const logout = useLogout();
  const { data: notifications = [] } = useNotifications(Boolean(user));
  const subdomainSlug = getBrowserTenantSlug();

  const wrongTenant = Boolean(subdomainSlug && tenant && tenant.slug !== subdomainSlug);
  const wrongRole = Boolean(user && user.role !== requiredRole);

  if (isHydrating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-4">
        <p className="text-sm font-medium text-[#78716C]">Restoring session...</p>
      </div>
    );
  }

  if (!user || wrongTenant || wrongRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-4">
        <div className="w-full max-w-md">
          <EmptyState
            title={wrongTenant ? "Wrong kitchen subdomain" : "Sign in required"}
            description={
              wrongTenant
                ? `Your session belongs to "${tenant?.slug}", not "${subdomainSlug}".`
                : "Please sign in with an authorized account for this kitchen."
            }
            action={
              <Link
                href={requiredRole === "SUPER_ADMIN" ? "/admin/login" : "/login"}
                onClick={() => (wrongTenant ? clearSession() : undefined)}
                className="text-sm font-semibold text-[#EA580C] hover:underline"
              >
                Go to sign in →
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const renderNav = () => (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-[#FFEDD5] text-[#C2410C]"
                : "text-[#57534E] hover:bg-[#F5F5F4] hover:text-[#1C1917]"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF7F2]">
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-[#E7E5E4] bg-white">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#E7E5E4] gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {tenant?.logoUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={tenant.logoUrl} alt={tenant.name} className="h-7 w-7 rounded-md object-cover shrink-0" />
            )}
            <span className="font-bold text-base tracking-tight truncate">
              {tenant?.name ?? "AmbraneLabs"}
            </span>
          </div>
          {user && <Badge tone="accent">{user.role}</Badge>}
        </div>
        {renderNav()}
        <div className="border-t border-[#E7E5E4] p-4 space-y-2">
          <p className="text-xs font-semibold text-[#1C1917] truncate">{user?.name ?? "Guest"}</p>
          <p className="text-xs text-[#78716C] truncate">{user?.email ?? ""}</p>
          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            className="w-full flex items-center justify-between rounded-md px-3 py-2 text-xs font-semibold text-[#57534E] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </span>
            {notifications.length > 0 && (
              <span className="rounded-full bg-[#EA580C] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {notifications.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => logout.mutate()}
            className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="w-64 bg-white h-full flex flex-col border-r border-[#E7E5E4]">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#E7E5E4]">
              <span className="font-bold text-base truncate">{tenant?.name ?? "AmbraneLabs"}</span>
              <button type="button" onClick={() => setMobileOpen(false)} className="p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
          </div>
          <div className="flex-1 bg-black/30" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden h-14 px-4 bg-white border-b border-[#E7E5E4] flex items-center justify-between">
          <button type="button" onClick={() => setMobileOpen(true)} className="p-1.5">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-semibold text-sm truncate">{tenant?.name ?? "AmbraneLabs"}</span>
          <button
            type="button"
            onClick={() => logout.mutate()}
            className="text-xs font-semibold text-[#B91C1C]"
          >
            Logout
          </button>
        </header>
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
      <NotificationsModal open={notifOpen} onOpenChange={setNotifOpen} />
    </div>
  );
}

