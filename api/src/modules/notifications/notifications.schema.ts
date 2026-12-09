import { z } from "zod";

export const mealSkipSchema = z.object({
  message: z.string().trim().min(3, "Please enter a brief reason").max(500),
});

export const announceSchema = z.object({
  message: z
    .string()
    .trim()
    .min(3, "Announcement message is required")
    .max(500),
});

export const notificationIdParamSchema = z.object({
  id: z.string().uuid("Invalid notification ID"),
});

export const submitFeedbackSchema = z.object({
  rating: z.coerce.number().int().min(1, "Select a rating from 1 to 5").max(5),
  customMessages: z.array(z.string().trim().max(100)).max(10).default([]),
  suggestion: z.string().trim().max(1000).optional(),
});
