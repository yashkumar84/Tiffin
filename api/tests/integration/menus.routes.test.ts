import { describe, expect, it } from "bun:test";
import { createApp } from "../../src/app";
import { signAccessToken } from "../../src/lib/jwt";

describe("Menus routes RBAC + validation", () => {
  const app = createApp();

  it("forbids CUSTOMER from uploading menu (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/provider/menus", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "LUNCH",
        options: ["Dal", "Paneer"],
        special: false,
      }),
    });
    expect(res.status).toBe(403);
  });

  it("rejects REGULAR menu with 1 option from PROVIDER (400)", async () => {
    const providerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000002",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "PROVIDER",
      email: "owner@example.com",
    });

    const res = await app.request("/provider/menus", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${providerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "LUNCH",
        options: ["Dal"],
        special: false,
      }),
    });
    expect(res.status).toBe(400);
  });
});
