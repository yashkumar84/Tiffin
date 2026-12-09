import { describe, expect, it } from "bun:test";
import { createApp } from "../../src/app";
import { signAccessToken } from "../../src/lib/jwt";

describe("Billing & Payment routes RBAC + validation", () => {
  const app = createApp();

  it("forbids CUSTOMER from adding wallet funds (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request(
      "/payment/add-amount/00000000-0000-0000-0000-000000000099",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${customerToken}`,
          "X-Tenant-Slug": "annapurna-kitchen",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: 500 }),
      },
    );
    expect(res.status).toBe(403);
  });

  it("rejects non-positive amount from PROVIDER with 400", async () => {
    const providerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000002",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "PROVIDER",
      email: "owner@example.com",
    });

    const res = await app.request(
      "/payment/add-amount/00000000-0000-0000-0000-000000000099",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${providerToken}`,
          "X-Tenant-Slug": "annapurna-kitchen",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: -50 }),
      },
    );
    expect(res.status).toBe(400);
  });

  it("forbids CUSTOMER from viewing weekly/monthly register (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/provider/billing/register?period=weekly", {
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
      },
    });
    expect(res.status).toBe(403);
  });
});
