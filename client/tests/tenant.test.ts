import { describe, expect, it } from "vitest";
import { extractTenantSlugFromHost } from "@/lib/tenant";

describe("extractTenantSlugFromHost", () => {
  it("extracts tenant slug from subdomain", () => {
    expect(extractTenantSlugFromHost("minipahadganj.domain.com", "domain.com")).toBe(
      "minipahadganj",
    );
    expect(extractTenantSlugFromHost("annapurna.localhost:3000", "localhost")).toBe("annapurna");
  });

  it("returns null for root or www", () => {
    expect(extractTenantSlugFromHost("domain.com", "domain.com")).toBeNull();
    expect(extractTenantSlugFromHost("www.domain.com", "domain.com")).toBeNull();
    expect(extractTenantSlugFromHost("localhost:3000", "localhost")).toBeNull();
  });
});

