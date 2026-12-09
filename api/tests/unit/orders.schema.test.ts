import { describe, expect, it } from "bun:test";
import {
  bulkOrderIdsSchema,
  placeOrderSchema,
} from "../../src/modules/orders/orders.schema";

describe("orders Zod schemas", () => {
  it("requires orderedFor when isAddOn is true", () => {
    const fail = placeOrderSchema.safeParse({
      type: "LUNCH",
      items: ["Paneer", "Roti only"],
      isAddOn: true,
      orderedFor: null,
      message: null,
    });
    expect(fail.success).toBe(false);

    const pass = placeOrderSchema.safeParse({
      type: "LUNCH",
      items: ["Paneer", "Roti only"],
      isAddOn: true,
      orderedFor: "Guest",
      message: null,
    });
    expect(pass.success).toBe(true);
  });

  it("requires at least 1 UUID in bulkOrderIdsSchema", () => {
    expect(bulkOrderIdsSchema.safeParse({ orderIds: [] }).success).toBe(false);
    expect(
      bulkOrderIdsSchema.safeParse({
        orderIds: ["00000000-0000-0000-0000-000000000001"],
      }).success,
    ).toBe(true);
  });
});
