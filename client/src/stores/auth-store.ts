import { create } from "zustand";

export type UserRole = "SUPER_ADMIN" | "PROVIDER" | "CUSTOMER";

export interface AuthUser {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface TenantInfo {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  logoUrl?: string | null;
}

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  tenant: TenantInfo | null;
  isHydrating: boolean;
  setSession: (accessToken: string, user: AuthUser, tenant: TenantInfo) => void;
  clearSession: () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  tenant: null,
  isHydrating: true,
  setSession: (accessToken, user, tenant) =>
    set({ accessToken, user, tenant, isHydrating: false }),
  clearSession: () =>
    set({ accessToken: null, user: null, tenant: null, isHydrating: false }),
  setHydrated: () => set({ isHydrating: false }),
}));
