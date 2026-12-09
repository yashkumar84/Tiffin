import { describe, expect, it } from "bun:test";
import {
  PERMISSIONS,
  hasPermission,
} from "../../src/modules/iam/iam.permissions";

describe("IAM roles & permissions", () => {
  it("grants SUPER_ADMIN all permissions", () => {
    for (const perm of Object.values(PERMISSIONS)) {
      expect(hasPermission("SUPER_ADMIN", perm)).toBe(true);
    }
  });

  it("grants PROVIDER kitchen management but not tenant creation", () => {
    expect(hasPermission("PROVIDER", PERMISSIONS.MENU_WRITE)).toBe(true);
    expect(hasPermission("PROVIDER", PERMISSIONS.USER_MANAGE)).toBe(true);
    expect(hasPermission("PROVIDER", PERMISSIONS.BILLING_MANAGE)).toBe(true);
    expect(hasPermission("PROVIDER", PERMISSIONS.TENANT_CREATE)).toBe(false);
  });

  it("restricts CUSTOMER to self-service permissions", () => {
    expect(hasPermission("CUSTOMER", PERMISSIONS.ORDER_PLACE)).toBe(true);
    expect(hasPermission("CUSTOMER", PERMISSIONS.QR_SCAN)).toBe(true);
    expect(hasPermission("CUSTOMER", PERMISSIONS.USER_MANAGE)).toBe(false);
    expect(hasPermission("CUSTOMER", PERMISSIONS.MENU_WRITE)).toBe(false);
  });
});
