import { createHash, randomBytes, randomInt } from "node:crypto";
import { env } from "../../config/env";
import {
  buildPasswordChangedEmail,
  buildPasswordResetEmail,
  buildTenantPortalUrl,
  buildTenantWelcomeEmail,
} from "../../lib/email-templates";
import { AppError } from "../../lib/errors";
import {
  type AccessTokenPayload,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../lib/jwt";
import { sendEmail } from "../../lib/mailer";
import { ROLE_PERMISSIONS } from "./iam.permissions";
import { iamRepo } from "./iam.repo";
import type {
  AuthMeResult,
  ChangePasswordInput,
  CreateUserByProviderInput,
  ForgotPasswordInput,
  ListUsersQuery,
  ListUsersResult,
  LoginInput,
  LoginResult,
  RegisterCustomerInput,
  RegisterTenantInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from "./iam.types";

function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export const iamService = {
  async getTenantInfoBySlug(slug: string) {
    const [tenant] = await iamRepo.findTenantBySlug(slug);
    if (!tenant) {
      throw new AppError(404, "Kitchen not found");
    }
    return {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      timezone: tenant.timezone,
      logoUrl: tenant.logoUrl,
    };
  },

  async registerTenant(input: RegisterTenantInput) {
    const existing = await iamRepo.findAnyTenantBySlug(input.tenantSlug);
    if (existing.length > 0) {
      throw new AppError(409, "A kitchen with this code already exists");
    }
    const normalizedEmail = input.email.toLowerCase();
    const passwordHash = await Bun.password.hash(input.password);
    const created = await iamRepo.createTenantWithOwner({
      ...input,
      email: normalizedEmail,
      passwordHash,
    });

    const welcome = buildTenantWelcomeEmail({
      kitchenName: input.tenantName,
      tenantSlug: input.tenantSlug,
      ownerName: input.ownerName,
      ownerEmail: normalizedEmail,
      tempPassword: input.password,
    });
    await sendEmail({
      to: normalizedEmail,
      fromName: input.tenantName,
      subject: welcome.subject,
      html: welcome.html,
    }).catch((err) => {
      console.error("Tenant welcome email failed:", err);
    });

    return created;
  },

  async login(input: LoginInput): Promise<LoginResult> {
    const [tenant] = await iamRepo.findTenantBySlug(input.tenantSlug);
    if (!tenant) {
      throw new AppError(401, "Invalid kitchen code or credentials");
    }

    const [user] = await iamRepo.findUserByEmail(
      tenant.id,
      input.email.toLowerCase(),
    );
    if (!user) {
      throw new AppError(401, "Invalid kitchen code or credentials");
    }

    const ok = await Bun.password.verify(input.password, user.passwordHash);
    if (!ok) {
      throw new AppError(401, "Invalid kitchen code or credentials");
    }

    const payload = {
      sub: user.id,
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      role: user.role,
      email: user.email,
    };
    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(payload),
      signRefreshToken(payload),
    ]);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        tenantId: tenant.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: ROLE_PERMISSIONS[user.role],
      },
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        timezone: tenant.timezone,
        logoUrl: tenant.logoUrl,
      },
    };
  },

  async adminLogin(email: string, password: string): Promise<LoginResult> {
    const [row] = await iamRepo.findSuperAdminByEmail(email.toLowerCase());
    if (!row) {
      throw new AppError(401, "Invalid super admin credentials");
    }

    const ok = await Bun.password.verify(password, row.passwordHash);
    if (!ok) {
      throw new AppError(401, "Invalid super admin credentials");
    }

    const payload = {
      sub: row.id,
      tenantId: row.tenantId,
      tenantSlug: row.tenantSlug,
      role: row.role,
      email: row.email,
    };
    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(payload),
      signRefreshToken(payload),
    ]);

    return {
      accessToken,
      refreshToken,
      user: {
        id: row.id,
        tenantId: row.tenantId,
        name: row.name,
        email: row.email,
        role: row.role,
        permissions: ROLE_PERMISSIONS[row.role],
      },
      tenant: {
        id: row.tenantId,
        name: row.tenantName,
        slug: row.tenantSlug,
        timezone: row.tenantTimezone,
        logoUrl: row.tenantLogoUrl,
      },
    };
  },

  async refresh(refreshToken: string | undefined, requestSlug?: string | null) {
    if (!refreshToken) {
      throw new AppError(401, "Missing refresh token");
    }
    let payload: AccessTokenPayload;
    try {
      payload = await verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError(401, "Invalid or expired refresh token");
    }
    if (requestSlug && requestSlug !== payload.tenantSlug) {
      throw new AppError(
        403,
        "Refresh token does not belong to this kitchen subdomain",
      );
    }
    const accessToken = await signAccessToken(payload);
    return { accessToken };
  },

  async registerCustomer(input: RegisterCustomerInput) {
    const [tenant] = await iamRepo.findTenantBySlug(input.tenantSlug);
    if (!tenant) {
      throw new AppError(404, "Kitchen not found");
    }

    const normalizedEmail = input.email.toLowerCase();
    const existing = await iamRepo.findUserByEmail(tenant.id, normalizedEmail);
    if (existing.length > 0) {
      throw new AppError(
        409,
        "An account with this email already exists for this kitchen",
      );
    }

    const passwordHash = await Bun.password.hash(input.password);
    return iamRepo.createUser({
      tenantId: tenant.id,
      name: input.name,
      email: normalizedEmail,
      passwordHash,
      role: "CUSTOMER",
      phoneNo: input.phoneNo,
      address: input.address,
    });
  },

  async forgotPassword(input: ForgotPasswordInput) {
    const [tenant] = await iamRepo.findTenantBySlug(input.tenantSlug);
    if (!tenant) {
      // Avoid user/tenant enumeration
      return { message: "If an account exists, a reset link has been sent." };
    }

    const [user] = await iamRepo.findUserByEmail(
      tenant.id,
      input.email.toLowerCase(),
    );
    if (!user) {
      return { message: "If an account exists, a reset link has been sent." };
    }

    const rawToken = randomBytes(32).toString("hex");
    const otpCode = String(randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await Promise.all([
      iamRepo.createPasswordResetToken({
        tenantId: tenant.id,
        userId: user.id,
        tokenHash: hashToken(rawToken),
        expiresAt,
      }),
      iamRepo.createPasswordResetToken({
        tenantId: tenant.id,
        userId: user.id,
        tokenHash: hashToken(otpCode),
        expiresAt,
      }),
    ]);

    const resetUrl = `${buildTenantPortalUrl(tenant.slug)}/reset-password?token=${rawToken}`;
    const resetMail = buildPasswordResetEmail({
      kitchenName: tenant.name,
      userName: user.name,
      otpCode,
      resetUrl,
    });
    await sendEmail({
      to: user.email,
      fromName: tenant.name,
      subject: resetMail.subject,
      html: resetMail.html,
    });

    return { message: "If an account exists, a reset link has been sent." };
  },

  async resetPassword(input: ResetPasswordInput) {
    const [record] = await iamRepo.findPasswordResetToken(
      hashToken(input.token),
    );
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new AppError(400, "Reset token is invalid or has expired");
    }

    const passwordHash = await Bun.password.hash(input.newPassword);
    await iamRepo.consumePasswordResetToken(
      record.id,
      record.tenantId,
      record.userId,
      passwordHash,
    );

    const [userRow] = await iamRepo.findUserWithTenant(
      record.tenantId,
      record.userId,
    );
    if (userRow) {
      const changedMail = buildPasswordChangedEmail({
        kitchenName: userRow.tenantName,
        userName: userRow.name,
      });
      await sendEmail({
        to: userRow.email,
        fromName: userRow.tenantName,
        subject: changedMail.subject,
        html: changedMail.html,
      }).catch((err) => {
        console.error("Password reset confirmation email failed:", err);
      });
    }

    return { message: "Password has been reset successfully" };
  },

  async changePassword(
    tenantId: string,
    userId: string,
    input: ChangePasswordInput,
  ) {
    const [user] = await iamRepo.findUserById(tenantId, userId);
    if (!user) {
      throw new AppError(404, "User not found");
    }

    const ok = await Bun.password.verify(input.oldPassword, user.passwordHash);
    if (!ok) {
      throw new AppError(400, "Current password is incorrect");
    }

    const passwordHash = await Bun.password.hash(input.newPassword);
    await iamRepo.updatePassword(tenantId, userId, passwordHash);

    const [tenant] = await iamRepo.findTenantById(tenantId);
    const kitchenName = tenant?.name ?? "Your Kitchen";
    const changedMail = buildPasswordChangedEmail({
      kitchenName,
      userName: user.name,
    });
    await sendEmail({
      to: user.email,
      fromName: kitchenName,
      subject: changedMail.subject,
      html: changedMail.html,
    }).catch((err) => {
      console.error("Password change confirmation email failed:", err);
    });

    return { message: "Password updated successfully" };
  },

  async getMe(tenantId: string, userId: string): Promise<AuthMeResult> {
    const [row] = await iamRepo.findUserWithTenant(tenantId, userId);
    if (!row) {
      throw new AppError(404, "User not found");
    }
    return {
      user: {
        id: row.id,
        tenantId: row.tenantId,
        name: row.name,
        email: row.email,
        role: row.role,
        permissions: ROLE_PERMISSIONS[row.role],
        customer:
          row.role === "CUSTOMER"
            ? {
                phoneNo: row.phoneNo,
                address: row.address,
                wallet: row.wallet,
                planName: row.planName,
              }
            : null,
      },
      tenant: {
        id: row.tenantId,
        name: row.tenantName,
        slug: row.tenantSlug,
        timezone: row.tenantTimezone,
        logoUrl: row.tenantLogoUrl,
      },
    };
  },

  async updateProfile(
    tenantId: string,
    userId: string,
    input: UpdateProfileInput,
  ): Promise<AuthMeResult> {
    await iamRepo.updateProfile(tenantId, userId, input);
    return this.getMe(tenantId, userId);
  },

  async updateTenantName(
    tenantId: string,
    name: string,
    logoUrl?: string | null,
  ) {
    const [updated] = await iamRepo.updateTenantName(tenantId, name, logoUrl);
    if (!updated) {
      throw new AppError(404, "Kitchen not found");
    }
    return updated;
  },

  async createUserByProvider(
    tenantId: string,
    input: CreateUserByProviderInput,
  ) {
    const normalizedEmail = input.email.toLowerCase();
    const existing = await iamRepo.findUserByEmail(tenantId, normalizedEmail);
    if (existing.length > 0) {
      throw new AppError(
        409,
        "A user with this email already exists in this kitchen",
      );
    }

    const passwordHash = await Bun.password.hash(input.password);
    return iamRepo.createUser({
      ...input,
      tenantId,
      email: normalizedEmail,
      passwordHash,
    });
  },

  listUsers(tenantId: string, query: ListUsersQuery): Promise<ListUsersResult> {
    return iamRepo.listUsers(tenantId, query);
  },

  async updateUserRole(
    tenantId: string,
    actorUserId: string,
    targetUserId: string,
    role: "PROVIDER" | "CUSTOMER",
  ) {
    if (actorUserId === targetUserId) {
      throw new AppError(400, "You cannot change your own role");
    }
    const [updated] = await iamRepo.updateUserRole(
      tenantId,
      targetUserId,
      role,
    );
    if (!updated) {
      throw new AppError(404, "User not found");
    }
    return updated;
  },

  async deleteUser(
    tenantId: string,
    actorUserId: string,
    targetUserId: string,
  ) {
    if (actorUserId === targetUserId) {
      throw new AppError(400, "You cannot delete your own account");
    }
    const [deleted] = await iamRepo.deleteUser(tenantId, targetUserId);
    if (!deleted) {
      throw new AppError(404, "User not found");
    }
    return deleted;
  },

  listAllTenants() {
    return iamRepo.listAllTenants();
  },

  async updateTenantStatus(tenantId: string, isActive: boolean) {
    const [updated] = await iamRepo.updateTenantStatus(tenantId, isActive);
    if (!updated) {
      throw new AppError(404, "Tenant not found");
    }
    return updated;
  },

  async sendTenantCredentials(tenantId: string) {
    const [owner] = await iamRepo.findTenantOwner(tenantId);
    if (!owner) {
      throw new AppError(404, "Tenant owner account not found");
    }

    const tempPassword = `Tiffin@${randomBytes(4).toString("hex")}`;
    const passwordHash = await Bun.password.hash(tempPassword);
    await iamRepo.updatePassword(tenantId, owner.userId, passwordHash);

    const mail = buildTenantWelcomeEmail({
      kitchenName: owner.kitchenName,
      tenantSlug: owner.tenantSlug,
      ownerName: owner.ownerName,
      ownerEmail: owner.email,
      tempPassword,
    });

    let sent = false;
    try {
      const res = await sendEmail({
        to: owner.email,
        fromName: owner.kitchenName,
        subject: mail.subject,
        html: mail.html,
      });
      sent = res.sent;
    } catch (err) {
      console.error("Send tenant credentials email failed:", err);
    }

    return { email: owner.email, tempPassword, sent };
  },

  getPlatformReports() {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());
    const monthStart = `${today.slice(0, 7)}-01`;
    return iamRepo.getPlatformReports(monthStart);
  },
};
