import { z } from "zod";

export const mealSkipSchema = z.object({
  message: z.string().trim().min(3, "Please enter a brief reason").max(500),
});

export const announceSchema = z.object({
  message: z.string().trim().min(3, "Announcement message is required").max(500),
});

export const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(1, "Select a rating (1-5)").max(5),
  suggestion: z.string().trim().max(1000).optional(),
});

export type MealSkipValues = z.infer<typeof mealSkipSchema>;
export type AnnounceValues = z.infer<typeof announceSchema>;
export type FeedbackValues = z.infer<typeof feedbackSchema>;

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

