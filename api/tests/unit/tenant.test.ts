import { describe, expect, it } from "bun:test";
import { extractSubdomainSlug } from "../../src/lib/tenant";

describe("subdomain tenant extraction", () => {
  it("extracts slug from production subdomain", () => {
    expect(extractSubdomainSlug("minipahadganj.domain.com", "domain.com")).toBe(
      "minipahadganj",
    );
    expect(
      extractSubdomainSlug(
        "https://annapurna-kitchen.domain.com",
        "domain.com",
      ),
    ).toBe("annapurna-kitchen");
  });

  it("extracts slug from localhost subdomain", () => {
    expect(
      extractSubdomainSlug("annapurna-kitchen.localhost:3000", "localhost"),
    ).toBe("annapurna-kitchen");
  });

  it("returns null for root domain or www", () => {
    expect(extractSubdomainSlug("domain.com", "domain.com")).toBeNull();
    expect(extractSubdomainSlug("www.domain.com", "domain.com")).toBeNull();
    expect(extractSubdomainSlug("localhost:3000", "localhost")).toBeNull();
  });
});
