import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CustomerQrModal } from "@/features/qr/components/customer-qr-modal";

describe("CustomerQrModal", () => {
  it("validates QR token input with Zod", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <CustomerQrModal open onOpenChange={() => {}} />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /confirm check-in/i }));

    await waitFor(() => {
      expect(screen.getByText(/enter a valid qr check-in code/i)).toBeInTheDocument();
    });
  });
});

