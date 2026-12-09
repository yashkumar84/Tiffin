import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OrderModal } from "@/features/orders/components/order-modal";

describe("OrderModal", () => {
  it("validates dish selection and orderedFor on add-on order", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <OrderModal
          open
          onOpenChange={() => {}}
          isAddOn
          menu={{
            id: "00000000-0000-0000-0000-000000000001",
            date: "2026-12-09",
            type: "LUNCH",
            options: ["Paneer", "Dal"],
            special: false,
          }}
        />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /confirm order/i }));

    await waitFor(() => {
      expect(screen.getByText(/select at least 1 dish/i)).toBeInTheDocument();
      expect(screen.getByText(/ordered for name is required/i)).toBeInTheDocument();
    });
  });
});

