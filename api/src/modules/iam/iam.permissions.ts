export type Role = "SUPER_ADMIN" | "PROVIDER" | "CUSTOMER";

export const PERMISSIONS = {
  TENANT_CREATE: "tenant:create",
  TENANT_MANAGE: "tenant:manage",
  TENANT_SETTINGS: "tenant:settings",
  MENU_READ: "menu:read",
  MENU_WRITE: "menu:write",
  ORDER_PLACE: "order:place",
  ORDER_READ_OWN: "order:read_own",
  ORDER_CANCEL_OWN: "order:cancel_own",
  ORDER_MANAGE: "order:manage",
  PLAN_READ: "plan:read",
  PLAN_WRITE: "plan:write",
  USER_MANAGE: "user:manage",
  BILLING_READ_OWN: "billing:read_own",
  BILLING_MANAGE: "billing:manage",
  WASTAGE_APPLY: "wastage:apply",
  ANNOUNCEMENT_SEND: "announcement:send",
  QR_GENERATE: "qr:generate",
  QR_SCAN: "qr:scan",
  FEEDBACK_SUBMIT: "feedback:submit",
  MEAL_SKIP_SEND: "meal_skip:send",
  PROFILE_WRITE: "profile:write",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const PROVIDER_PERMISSIONS: readonly Permission[] = [
  PERMISSIONS.MENU_READ,
  PERMISSIONS.MENU_WRITE,
  PERMISSIONS.ORDER_MANAGE,
  PERMISSIONS.PLAN_READ,
  PERMISSIONS.PLAN_WRITE,
  PERMISSIONS.USER_MANAGE,
  PERMISSIONS.BILLING_MANAGE,
  PERMISSIONS.WASTAGE_APPLY,
  PERMISSIONS.ANNOUNCEMENT_SEND,
  PERMISSIONS.QR_GENERATE,
  PERMISSIONS.PROFILE_WRITE,
  PERMISSIONS.TENANT_SETTINGS,
];

const CUSTOMER_PERMISSIONS: readonly Permission[] = [
  PERMISSIONS.MENU_READ,
  PERMISSIONS.ORDER_PLACE,
  PERMISSIONS.ORDER_READ_OWN,
  PERMISSIONS.ORDER_CANCEL_OWN,
  PERMISSIONS.PLAN_READ,
  PERMISSIONS.BILLING_READ_OWN,
  PERMISSIONS.QR_SCAN,
  PERMISSIONS.FEEDBACK_SUBMIT,
  PERMISSIONS.MEAL_SKIP_SEND,
  PERMISSIONS.PROFILE_WRITE,
];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  SUPER_ADMIN: Object.values(PERMISSIONS),
  PROVIDER: PROVIDER_PERMISSIONS,
  CUSTOMER: CUSTOMER_PERMISSIONS,
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
