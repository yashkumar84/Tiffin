import { describe, expect, it } from "bun:test";
import { addAmountSchema } from "../../src/modules/billing/billing.schema";

describe("billing Zod schemas", () => {
  it("requires strictly positive finite amount", () => {
    expect(addAmountSchema.safeParse({ amount: 0 }).success).toBe(false);
    expect(addAmountSchema.safeParse({ amount: -100 }).success).toBe(false);
    expect(
      addAmountSchema.safeParse({ amount: "500", note: "UPI" }).success,
    ).toBe(true);
  });
});
