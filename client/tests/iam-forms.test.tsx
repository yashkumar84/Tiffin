import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ForgotPasswordPage from "@/app/forgot-password/page";
import RegisterKitchenPage from "@/app/register-kitchen/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe("IAM onboarding & recovery forms", () => {
  it("validates RegisterKitchenPage fields with Zod", async () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <RegisterKitchenPage />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /create kitchen/i }));

    await waitFor(() => {
      expect(screen.getByText(/kitchen name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/kitchen code must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/owner name is required/i)).toBeInTheDocument();
    });
  });

  it("validates ForgotPasswordPage fields with Zod", async () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <ForgotPasswordPage />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    await waitFor(() => {
      expect(screen.getByText(/kitchen code must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument();
    });
  });
});

