import { describe, expect, it } from "bun:test";
import { createApp } from "../../src/app";
import { signAccessToken } from "../../src/lib/jwt";

describe("Orders routes RBAC + validation", () => {
  const app = createApp();

  it("forbids PROVIDER from placing customer order (403)", async () => {
    const providerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000002",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "PROVIDER",
      email: "owner@example.com",
    });

    const res = await app.request("/orders", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${providerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "LUNCH",
        items: ["Dal", "Roti only"],
        isAddOn: false,
      }),
    });
    expect(res.status).toBe(403);
  });

  it("forbids CUSTOMER from fetching provider orders (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/provider/orders", {
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
      },
    });
    expect(res.status).toBe(403);
  });

  it("rejects add-on order without orderedFor with 400", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/orders", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "LUNCH",
        items: ["Dal"],
        isAddOn: true,
        orderedFor: "",
      }),
    });
    expect(res.status).toBe(400);
  });

  it("forbids CUSTOMER from marking provider attendance (403)", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/provider/orders/attendance/mark", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customerId: "00000000-0000-0000-0000-000000000099",
        date: "2026-12-09",
        type: "BREAKFAST",
      }),
    });
    expect(res.status).toBe(403);
  });
});
