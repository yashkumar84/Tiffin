import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MenuEditorModal } from "@/features/menus/components/menu-editor-modal";

describe("MenuEditorModal", () => {
  it("requires at least 2 dishes for REGULAR menu", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <MenuEditorModal open onOpenChange={() => {}} existingMenu={null} />
      </QueryClientProvider>,
    );

    fireEvent.change(screen.getByLabelText(/dishes/i), { target: { value: "Dal Tadka" } });
    fireEvent.click(screen.getByRole("button", { name: /^add$/i }));
    fireEvent.click(screen.getByRole("button", { name: /publish menu/i }));

    await waitFor(() => {
      expect(screen.getByText(/regular menu requires at least 2 dishes/i)).toBeInTheDocument();
    });
  });
});

