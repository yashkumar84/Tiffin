export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface FeedbackStatusResult {
  hasProvidedFeedback: boolean;
}

export interface SubmitFeedbackInput {
  rating: number;
  customMessages: string[];
  suggestion?: string;
}
