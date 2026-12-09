import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlanModal } from "@/features/plans/components/plan-modal";
import { RegisterUserModal } from "@/features/users/components/register-user-modal";

describe("Phase 1 PlanModal & RegisterUserModal", () => {
  it("validates PlanModal required name with Zod", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <PlanModal open onOpenChange={() => {}} editingPlan={null} />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /create plan/i }));

    await waitFor(() => {
      expect(screen.getByText(/plan name is required/i)).toBeInTheDocument();
    });
  });

  it("validates RegisterUserModal fields with Zod", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <RegisterUserModal open onOpenChange={() => {}} plans={[]} />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /^register$/i }));

    await waitFor(() => {
      expect(screen.getByText(/name must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument();
      expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument();
    });
  });
});

