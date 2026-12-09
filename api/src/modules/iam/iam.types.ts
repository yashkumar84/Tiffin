import type { Permission, Role } from "./iam.permissions";

export interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  logoUrl?: string | null;
}

export interface CustomerSummary {
  phoneNo: string | null;
  address: string | null;
  wallet: string | null;
  planName: string | null;
}

export interface AuthenticatedUserView {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: Role;
  permissions: readonly Permission[];
  customer?: CustomerSummary | null;
}

export interface RegisterTenantInput {
  tenantName: string;
  tenantSlug: string;
  ownerName: string;
  email: string;
  password: string;
  timezone: string;
}

export interface LoginInput {
  tenantSlug: string;
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: AuthenticatedUserView;
  tenant: TenantSummary;
}

export interface RegisterCustomerInput {
  tenantSlug: string;
  name: string;
  email: string;
  password: string;
  phoneNo?: string;
  address?: string;
}

export interface ForgotPasswordInput {
  tenantSlug: string;
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  newPassword: string;
}

export interface ChangePasswordInput {
  oldPassword: string;
  newPassword: string;
}

export interface UpdateProfileInput {
  name?: string;
  phoneNo?: string;
  address?: string;
}

export interface CreateUserByProviderInput {
  name: string;
  email: string;
  password: string;
  role: "PROVIDER" | "CUSTOMER";
  planId?: string;
  phoneNo?: string;
  address?: string;
}

export interface ListUsersQuery {
  page: number;
  limit: number;
  search: string;
  role: "ALL" | "PROVIDER" | "CUSTOMER";
}

export interface UserListItem {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
  customerId: string | null;
  wallet: string | null;
  planId: string | null;
  phoneNo: string | null;
}

export interface ListUsersResult {
  users: UserListItem[];
  total: number;
}

export interface AuthMeResult {
  user: AuthenticatedUserView;
  tenant: TenantSummary;
}
