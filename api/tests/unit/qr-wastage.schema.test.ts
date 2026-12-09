import { describe, expect, it } from "bun:test";
import { scanQrSchema } from "../../src/modules/qr/qr.schema";
import { applyWastageSchema } from "../../src/modules/wastage/wastage.schema";

describe("QR & Wastage Zod schemas", () => {
  it("validates QR token length", () => {
    expect(scanQrSchema.safeParse({ qrToken: "short" }).success).toBe(false);
    expect(scanQrSchema.safeParse({ qrToken: "a".repeat(24) }).success).toBe(
      true,
    );
  });

  it("validates wastage entries array", () => {
    expect(applyWastageSchema.safeParse({ entries: [] }).success).toBe(false);
    expect(
      applyWastageSchema.safeParse({
        entries: [
          {
            customerId: "00000000-0000-0000-0000-000000000001",
            type: "LUNCH",
            date: "2026-12-09",
          },
        ],
      }).success,
    ).toBe(true);
  });
});
