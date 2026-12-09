import { env } from "../config/env";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildTenantPortalUrl(tenantSlug: string): string {
  try {
    const parsed = new URL(env.APP_URL);
    const portSuffix = parsed.port ? `:${parsed.port}` : "";
    return `${parsed.protocol}//${tenantSlug}.${env.ROOT_DOMAIN}${portSuffix}`;
  } catch {
    return env.APP_URL;
  }
}

function wrapEmailLayout(params: {
  brandName: string;
  preheader: string;
  title: string;
  bodyHtml: string;
}): string {
  const brand = escapeHtml(params.brandName);
  const title = escapeHtml(params.title);
  const preheader = escapeHtml(params.preheader);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF7F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1C1917;">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E7E5E4;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#EA580C;padding:24px 28px;">
              <p style="margin:0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#FFEDD5;font-weight:600;">Tiffin Kitchen Portal</p>
              <h1 style="margin:6px 0 0;font-size:22px;line-height:1.3;color:#FFFFFF;font-weight:700;">${brand}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h2 style="margin:0 0 14px;font-size:18px;line-height:1.4;color:#1C1917;font-weight:700;">${title}</h2>
              ${params.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#F5F5F4;border-top:1px solid #E7E5E4;font-size:12px;line-height:1.5;color:#78716C;">
              Sent by <strong>${brand}</strong>. If you did not expect this email, you can safely ignore it.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildTenantWelcomeEmail(input: {
  kitchenName: string;
  tenantSlug: string;
  ownerName: string;
  ownerEmail: string;
  tempPassword?: string;
}): { subject: string; html: string } {
  const portalUrl = buildTenantPortalUrl(input.tenantSlug);
  const loginUrl = `${portalUrl}/login`;
  const kitchen = escapeHtml(input.kitchenName);
  const owner = escapeHtml(input.ownerName);
  const email = escapeHtml(input.ownerEmail);
  const slug = escapeHtml(input.tenantSlug);
  const passwordRow = input.tempPassword
    ? `<div><strong>Temporary Password:</strong> <code style="background:#FFEDD5;color:#9A3412;padding:2px 6px;border-radius:4px;">${escapeHtml(input.tempPassword)}</code></div>`
    : "";

  return {
    subject: `Welcome to ${input.kitchenName} — Your kitchen portal is live`,
    html: wrapEmailLayout({
      brandName: input.kitchenName,
      preheader: `Your kitchen portal ${input.kitchenName} (${input.tenantSlug}) is ready.`,
      title: "Your Kitchen Portal Is Ready",
      bodyHtml: `
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#44403C;">Hi ${owner},</p>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#44403C;">
          <strong>${kitchen}</strong> has been provisioned on the Tiffin platform. You can now manage daily menus, meal plans, customer wallets, attendance, and QR check-ins.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;border:1px solid #E7E5E4;border-radius:8px;margin-bottom:20px;">
          <tr>
            <td style="padding:14px 16px;font-size:13px;line-height:1.7;color:#44403C;">
              <div><strong>Kitchen Name:</strong> ${kitchen}</div>
              <div><strong>Kitchen Code:</strong> <code style="background:#FFEDD5;color:#9A3412;padding:2px 6px;border-radius:4px;">${slug}</code></div>
              <div><strong>Owner Email:</strong> ${email}</div>
              ${passwordRow}
              <div><strong>Portal URL:</strong> <a href="${escapeHtml(loginUrl)}" style="color:#EA580C;">${escapeHtml(portalUrl)}</a></div>
            </td>
          </tr>
        </table>
        <a href="${escapeHtml(loginUrl)}" style="display:inline-block;background-color:#EA580C;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:8px;">
          Open Kitchen Dashboard
        </a>`,
    }),
  };
}

export function buildCustomerWelcomeEmail(input: {
  kitchenName: string;
  tenantSlug: string;
  customerName: string;
  customerEmail: string;
  tempPassword?: string;
}): { subject: string; html: string } {
  const portalUrl = buildTenantPortalUrl(input.tenantSlug);
  const loginUrl = `${portalUrl}/login`;
  const kitchen = escapeHtml(input.kitchenName);
  const name = escapeHtml(input.customerName);
  const email = escapeHtml(input.customerEmail);
  const passwordRow = input.tempPassword
    ? `<div><strong>Password:</strong> <code style="background:#FFEDD5;color:#9A3412;padding:2px 6px;border-radius:4px;">${escapeHtml(input.tempPassword)}</code></div>`
    : "";

  return {
    subject: `Welcome to ${input.kitchenName} — Your meal account is ready`,
    html: wrapEmailLayout({
      brandName: input.kitchenName,
      preheader: `${input.kitchenName} added your meal account. Sign in to place tiffin orders.`,
      title: "Your Meal Account Is Active",
      bodyHtml: `
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#44403C;">Hi ${name},</p>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#44403C;">
          <strong>${kitchen}</strong> has added your customer account. You can now view daily menus, choose Tiffin Delivery or Dine-In, and track your meal wallet.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;border:1px solid #E7E5E4;border-radius:8px;margin-bottom:20px;">
          <tr>
            <td style="padding:14px 16px;font-size:13px;line-height:1.7;color:#44403C;">
              <div><strong>Kitchen:</strong> ${kitchen}</div>
              <div><strong>Sign-in Email:</strong> ${email}</div>
              ${passwordRow}
              <div><strong>Portal:</strong> <a href="${escapeHtml(loginUrl)}" style="color:#EA580C;">${escapeHtml(portalUrl)}</a></div>
            </td>
          </tr>
        </table>
        <a href="${escapeHtml(loginUrl)}" style="display:inline-block;background-color:#EA580C;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:8px;">
          Sign In to Order
        </a>`,
    }),
  };
}

export function buildPasswordResetEmail(input: {
  kitchenName: string;
  userName: string;
  otpCode: string;
  resetUrl: string;
}): { subject: string; html: string } {
  const kitchen = escapeHtml(input.kitchenName);
  const name = escapeHtml(input.userName);
  const otp = escapeHtml(input.otpCode);

  return {
    subject: `${input.kitchenName} — Reset password & verification code (${input.otpCode})`,
    html: wrapEmailLayout({
      brandName: input.kitchenName,
      preheader: `Your password reset code is ${input.otpCode}. Valid for 30 minutes.`,
      title: "Password Reset Request",
      bodyHtml: `
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#44403C;">Hi ${name},</p>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#44403C;">
          We received a request to reset your password for <strong>${kitchen}</strong>. Use the one-time verification code below or click the reset button.
        </p>
        <div style="text-align:center;background-color:#FFF7ED;border:1px dashed #FB923C;border-radius:10px;padding:16px;margin-bottom:20px;">
          <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#9A3412;font-weight:700;">One-Time Verification Code (OTP)</p>
          <p style="margin:0;font-size:28px;letter-spacing:0.22em;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:800;color:#C2410C;">${otp}</p>
        </div>
        <div style="margin-bottom:20px;">
          <a href="${escapeHtml(input.resetUrl)}" style="display:inline-block;background-color:#EA580C;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:8px;">
            Reset Password
          </a>
        </div>
        <p style="margin:0;font-size:13px;line-height:1.5;color:#78716C;">
          This code and link expire in <strong>30 minutes</strong>. If you did not request a password reset, no action is needed.
        </p>`,
    }),
  };
}

export function buildPasswordChangedEmail(input: {
  kitchenName: string;
  userName: string;
}): { subject: string; html: string } {
  const kitchen = escapeHtml(input.kitchenName);
  const name = escapeHtml(input.userName);

  return {
    subject: `${input.kitchenName} — Your password was updated`,
    html: wrapEmailLayout({
      brandName: input.kitchenName,
      preheader: `Your password for ${input.kitchenName} has been changed.`,
      title: "Password Successfully Updated",
      bodyHtml: `
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#44403C;">Hi ${name},</p>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#44403C;">
          This is a confirmation that your password for <strong>${kitchen}</strong> was just changed.
        </p>
        <p style="margin:0;font-size:13px;line-height:1.5;color:#78716C;">
          If you did not make this change, please contact your kitchen administrator immediately.
        </p>`,
    }),
  };
}

export function buildOtpEmail(input: {
  kitchenName: string;
  userName: string;
  otpCode: string;
  purpose?: string;
}): { subject: string; html: string } {
  const name = escapeHtml(input.userName);
  const otp = escapeHtml(input.otpCode);
  const purpose = escapeHtml(input.purpose ?? "verify your account");

  return {
    subject: `${input.kitchenName} — Your verification code (${input.otpCode})`,
    html: wrapEmailLayout({
      brandName: input.kitchenName,
      preheader: `Your verification OTP is ${input.otpCode}.`,
      title: "Verification Code",
      bodyHtml: `
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#44403C;">Hi ${name},</p>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#44403C;">
          Use the one-time code below to ${purpose}:
        </p>
        <div style="text-align:center;background-color:#FFF7ED;border:1px dashed #FB923C;border-radius:10px;padding:16px;margin-bottom:18px;">
          <p style="margin:0;font-size:28px;letter-spacing:0.22em;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:800;color:#C2410C;">${otp}</p>
        </div>
        <p style="margin:0;font-size:13px;line-height:1.5;color:#78716C;">
          This code expires in <strong>30 minutes</strong>. Do not share it with anyone.
        </p>`,
    }),
  };
}

export function buildWalletCreditedEmail(input: {
  kitchenName: string;
  tenantSlug: string;
  customerName: string;
  amount: string;
  newBalance: string;
  note?: string;
}): { subject: string; html: string } {
  const portalUrl = buildTenantPortalUrl(input.tenantSlug);
  const kitchen = escapeHtml(input.kitchenName);
  const name = escapeHtml(input.customerName);
  const amt = escapeHtml(input.amount);
  const bal = escapeHtml(input.newBalance);
  const noteRow = input.note
    ? `<div><strong>Note:</strong> ${escapeHtml(input.note)}</div>`
    : "";

  return {
    subject: `${input.kitchenName} — ₹${input.amount} added to your meal wallet`,
    html: wrapEmailLayout({
      brandName: input.kitchenName,
      preheader: `₹${input.amount} credited to your wallet. Updated balance: ₹${input.newBalance}.`,
      title: "Wallet Credited",
      bodyHtml: `
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#44403C;">Hi ${name},</p>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#44403C;">
          <strong>${kitchen}</strong> has credited <strong>₹${amt}</strong> to your meal wallet.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;border:1px solid #E7E5E4;border-radius:8px;margin-bottom:20px;">
          <tr>
            <td style="padding:14px 16px;font-size:13px;line-height:1.7;color:#44403C;">
              <div><strong>Amount Added:</strong> ₹${amt}</div>
              <div><strong>Updated Balance:</strong> ₹${bal}</div>
              ${noteRow}
            </td>
          </tr>
        </table>
        <a href="${escapeHtml(`${portalUrl}/u/orders`)}" style="display:inline-block;background-color:#EA580C;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:8px;">
          View Wallet Ledger
        </a>`,
    }),
  };
}
