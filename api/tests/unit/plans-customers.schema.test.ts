import { describe, expect, it } from "bun:test";
import {
  assignPlanSchema,
  registerCustomerByProviderSchema,
} from "../../src/modules/customers/customers.schema";
import {
  createPlanSchema,
  updatePlanSchema,
} from "../../src/modules/plans/plans.schema";

describe("plans & customers Zod schemas", () => {
  it("validates plan creation with numeric coercion", () => {
    const res = createPlanSchema.safeParse({
      name: "Monthly Veg",
      monthlyPrice: "3000",
      breakfastPrice: 40,
      lunchPrice: 60,
      dinnerPrice: 60,
      isDefault: true,
    });
    expect(res.success).toBe(true);
  });

  it("rejects negative plan prices or empty updates", () => {
    expect(
      createPlanSchema.safeParse({
        name: "Bad",
        monthlyPrice: -10,
        breakfastPrice: 40,
        lunchPrice: 60,
        dinnerPrice: 60,
      }).success,
    ).toBe(false);
    expect(updatePlanSchema.safeParse({}).success).toBe(false);
  });

  it("validates provider customer registration & plan assignment", () => {
    expect(
      registerCustomerByProviderSchema.safeParse({
        name: "Rohan",
        email: "rohan@example.com",
        password: "password123",
      }).success,
    ).toBe(true);

    expect(assignPlanSchema.safeParse({ planId: "not-a-uuid" }).success).toBe(
      false,
    );
  });
});
