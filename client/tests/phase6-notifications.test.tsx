import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnnounceModal } from "@/features/notifications/components/announce-modal";
import { FeedbackModal } from "@/features/notifications/components/feedback-modal";
import { MealSkipModal } from "@/features/notifications/components/meal-skip-modal";

describe("Phase 6 Notification & Feedback Modals", () => {
  it("validates MealSkipModal with Zod", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <MealSkipModal open onOpenChange={() => {}} />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /send notice/i }));
    await waitFor(() => {
      expect(screen.getByText(/please enter a brief reason/i)).toBeInTheDocument();
    });
  });

  it("validates AnnounceModal with Zod", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <AnnounceModal open onOpenChange={() => {}} />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /send announcement/i }));
    await waitFor(() => {
      expect(screen.getByText(/announcement message is required/i)).toBeInTheDocument();
    });
  });

  it("validates FeedbackModal rating with Zod", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <FeedbackModal open onOpenChange={() => {}} />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /submit feedback/i }));
    await waitFor(() => {
      expect(screen.getByText(/select a rating/i)).toBeInTheDocument();
    });
  });
});
