import { describe, expect, it } from "bun:test";
import { createApp } from "../../src/app";
import { signAccessToken } from "../../src/lib/jwt";

describe("QR & Wastage routes RBAC + validation", () => {
  const app = createApp();

  it("forbids CUSTOMER from generating QR token (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/provider/qr/generate", {
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
      },
    });
    expect(res.status).toBe(403);
  });

  it("forbids PROVIDER from scanning customer QR check-in (403)", async () => {
    const providerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000002",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "PROVIDER",
      email: "owner@example.com",
    });

    const res = await app.request("/orders/scan-and-deliver", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${providerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ qrToken: "a".repeat(24) }),
    });
    expect(res.status).toBe(403);
  });

  it("forbids CUSTOMER from applying wastage charges (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/provider/wastage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ entries: [] }),
    });
    expect(res.status).toBe(403);
  });
});
