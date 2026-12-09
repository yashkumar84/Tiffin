import { describe, expect, it } from "bun:test";
import {
  announceSchema,
  mealSkipSchema,
  submitFeedbackSchema,
} from "../../src/modules/notifications/notifications.schema";

describe("Notifications & Feedback Zod schemas", () => {
  it("validates mealSkip & announce messages", () => {
    expect(mealSkipSchema.safeParse({ message: "hi" }).success).toBe(false);
    expect(
      mealSkipSchema.safeParse({ message: "Skipping lunch today" }).success,
    ).toBe(true);
    expect(
      announceSchema.safeParse({ message: "Kitchen closed Sunday" }).success,
    ).toBe(true);
  });

  it("validates feedback rating 1..5", () => {
    expect(submitFeedbackSchema.safeParse({ rating: 0 }).success).toBe(false);
    expect(submitFeedbackSchema.safeParse({ rating: 6 }).success).toBe(false);
    expect(
      submitFeedbackSchema.safeParse({ rating: 5, suggestion: "Great food!" })
        .success,
    ).toBe(true);
  });
});
