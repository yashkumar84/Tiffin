import { describe, expect, it } from "bun:test";
import { createApp } from "../../src/app";
import { signAccessToken } from "../../src/lib/jwt";

describe("Notifications, Announcements & Feedback RBAC", () => {
  const app = createApp();

  it("forbids CUSTOMER from sending provider announcement (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/provider/announce", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: "Hello all" }),
    });
    expect(res.status).toBe(403);
  });

  it("forbids PROVIDER from sending customer meal-skip (403)", async () => {
    const providerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000002",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "PROVIDER",
      email: "owner@example.com",
    });

    const res = await app.request("/notifications/meal-skip", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${providerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: "Skipping today" }),
    });
    expect(res.status).toBe(403);
  });
});
