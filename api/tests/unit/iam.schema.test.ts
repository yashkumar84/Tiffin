import { describe, expect, it } from "bun:test";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerCustomerSchema,
  registerTenantSchema,
  resetPasswordSchema,
} from "../../src/modules/iam/iam.schema";

describe("IAM Zod schemas", () => {
  it("validates tenant onboarding & login", () => {
    expect(
      registerTenantSchema.safeParse({
        tenantName: "Annapurna Kitchen",
        tenantSlug: "annapurna-kitchen",
        ownerName: "Meera",
        email: "meera@example.com",
        password: "password123",
      }).success,
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        tenantSlug: "annapurna-kitchen",
        email: "meera@example.com",
        password: "password123",
      }).success,
    ).toBe(true);
  });

  it("rejects mismatched change-password confirmation", () => {
    const res = changePasswordSchema.safeParse({
      oldPassword: "oldpassword",
      newPassword: "newpassword1",
      confirmPassword: "differentpassword",
    });
    expect(res.success).toBe(false);
  });

  it("validates forgot/reset password & customer registration", () => {
    expect(
      forgotPasswordSchema.safeParse({
        tenantSlug: "annapurna-kitchen",
        email: "user@example.com",
      }).success,
    ).toBe(true);

    expect(
      resetPasswordSchema.safeParse({
        token: "a".repeat(32),
        newPassword: "newpassword123",
      }).success,
    ).toBe(true);

    expect(
      registerCustomerSchema.safeParse({
        tenantSlug: "annapurna-kitchen",
        name: "Aarav",
        email: "aarav@example.com",
        password: "password123",
      }).success,
    ).toBe(true);
  });
});
