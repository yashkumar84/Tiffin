import { describe, expect, it } from "bun:test";
import { createMenuSchema } from "../../src/modules/menus/menus.schema";

describe("menus Zod schemas", () => {
  it("requires at least 2 options for REGULAR menu", () => {
    const fail = createMenuSchema.safeParse({
      type: "LUNCH",
      options: ["Dal"],
      special: false,
    });
    expect(fail.success).toBe(false);

    const pass = createMenuSchema.safeParse({
      type: "LUNCH",
      options: ["Dal", "Paneer"],
      special: false,
    });
    expect(pass.success).toBe(true);
  });

  it("allows 1 option for SPECIAL menu", () => {
    const pass = createMenuSchema.safeParse({
      type: "DINNER",
      options: ["Veg Biryani"],
      special: true,
    });
    expect(pass.success).toBe(true);
  });
});
