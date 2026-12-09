import { describe, expect, it } from "bun:test";
import { createApp } from "../../src/app";
import { signAccessToken } from "../../src/lib/jwt";

describe("Plans & Customers routes RBAC + validation", () => {
  const app = createApp();

  it("forbids CUSTOMER from creating a plan (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/plans", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "Test",
        monthlyPrice: 1000,
        breakfastPrice: 30,
        lunchPrice: 50,
        dinnerPrice: 50,
      }),
    });
    expect(res.status).toBe(403);
  });

  it("rejects malformed plan payload from PROVIDER with 400", async () => {
    const providerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000002",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "PROVIDER",
      email: "owner@example.com",
    });

    const res = await app.request("/plans", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${providerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: "A", monthlyPrice: -5 }),
    });
    expect(res.status).toBe(400);
  });

  it("forbids CUSTOMER from listing provider customers (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/provider/customers", {
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
      },
    });
    expect(res.status).toBe(403);
  });
});
