import { z } from "zod";

export const scanQrSchema = z.object({
  qrToken: z.string().trim().min(16, "Valid QR token is required").max(128),
});
