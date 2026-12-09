import { z } from "zod";

export const createEnquirySchema = z.object({
  name: z.string().trim().min(2, "Your name is required").max(120),
  kitchenName: z.string().trim().min(2, "Kitchen name is required").max(150),
  email: z.string().trim().email("Valid email is required").max(255),
  phone: z.string().trim().min(10, "Valid phone number is required").max(20),
  city: z.string().trim().max(100).optional(),
  dailyMealsEstimate: z.string().trim().max(50).optional(),
  message: z.string().trim().max(1000).optional(),
});

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "CONVERTED"]),
});

export const enquiryIdParamSchema = z.object({
  id: z.string().uuid("Invalid enquiry ID"),
});

export type CreateEnquiryInput = z.infer<typeof createEnquirySchema>;
