import { describe, expect, it } from "bun:test";
import { createApp } from "../../src/app";
import { signAccessToken } from "../../src/lib/jwt";

describe("IAM routes integration tests", () => {
  const app = createApp();

  it("GET /health returns 200 ok", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      status: "ok",
      service: "tiffin-saas-api",
    });
  });

  it("POST /iam/login rejects malformed payload with 400", async () => {
    const res = await app.request("/iam/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantSlug: "", email: "bad", password: "12" }),
    });
    expect(res.status).toBe(400);
  });

  it("POST /iam/login rejects mismatched body tenantSlug vs subdomain with 403", async () => {
    const res = await app.request("/iam/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Tenant-Slug": "kitchen-b",
      },
      body: JSON.stringify({
        tenantSlug: "kitchen-a",
        email: "user@example.com",
        password: "password123",
      }),
    });
    expect(res.status).toBe(403);
  });

  it("POST /iam/tenants/register rejects reserved subdomain slugs with 400", async () => {
    const res = await app.request("/iam/tenants/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantName: "Admin Kitchen",
        tenantSlug: "admin",
        ownerName: "Owner",
        email: "owner@example.com",
        password: "password123",
      }),
    });
    expect(res.status).toBe(400);
  });

  it("GET /iam/tenant-info without subdomain returns 400", async () => {
    const res = await app.request("/iam/tenant-info");
    expect(res.status).toBe(400);
  });

  it("GET /iam/me without token returns 401", async () => {
    const res = await app.request("/iam/me");
    expect(res.status).toBe(401);
  });

  it("rejects token from kitchen-a when used on kitchen-b subdomain (403)", async () => {
    const kitchenAToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "kitchen-a",
      role: "PROVIDER",
      email: "owner@kitchen-a.com",
    });

    const res = await app.request("/iam/me", {
      headers: {
        Authorization: `Bearer ${kitchenAToken}`,
        "X-Tenant-Slug": "kitchen-b",
      },
    });
    expect(res.status).toBe(403);
  });

  it("GET /iam/users forbids CUSTOMER role with 403", async () => {
    const customerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000001",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "kitchen-a",
      role: "CUSTOMER",
      email: "cust@example.com",
    });

    const res = await app.request("/iam/users", {
      headers: {
        Authorization: `Bearer ${customerToken}`,
        "X-Tenant-Slug": "kitchen-a",
      },
    });
    expect(res.status).toBe(403);
  });

  it("POST /iam/register forbids public self-signup (403 invite-only)", async () => {
    const res = await app.request("/iam/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Tenant-Slug": "annapurna-kitchen",
      },
      body: JSON.stringify({
        name: "Random User",
        email: "random@example.com",
        password: "password123",
      }),
    });
    expect(res.status).toBe(403);
  });

  it("GET /iam/logout clears refresh cookie and returns 200", async () => {
    const res = await app.request("/iam/logout");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, message: "Logged out" });
  });

  it("forbids PROVIDER from accessing /iam/admin/tenants (403)", async () => {
    const providerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000002",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "PROVIDER",
      email: "owner@example.com",
    });

    const res = await app.request("/iam/admin/tenants", {
      headers: {
        Authorization: `Bearer ${providerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
      },
    });
    expect(res.status).toBe(403);
  });

  it("forbids PROVIDER from accessing /iam/admin/reports (403)", async () => {
    const providerToken = await signAccessToken({
      sub: "00000000-0000-0000-0000-000000000002",
      tenantId: "00000000-0000-0000-0000-000000000010",
      tenantSlug: "annapurna-kitchen",
      role: "PROVIDER",
      email: "owner@example.com",
    });

    const res = await app.request("/iam/admin/reports", {
      headers: {
        Authorization: `Bearer ${providerToken}`,
        "X-Tenant-Slug": "annapurna-kitchen",
      },
    });
    expect(res.status).toBe(403);
  });
});
