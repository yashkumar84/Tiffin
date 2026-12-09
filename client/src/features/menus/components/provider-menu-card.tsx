"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useDeleteMenu, useTodayMenu } from "../hooks/use-menus";
import { MenuEditorModal } from "./menu-editor-modal";

export function ProviderMenuCard() {
  const { data: menu, isLoading } = useTodayMenu();
  const deleteMenu = useDeleteMenu();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section className="rounded-lg border border-[#E7E5E4] bg-white p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-lg">Today&apos;s Menu</h2>
          <p className="text-xs text-[#78716C]">Visible to all customers in your kitchen.</p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          {menu ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {menu ? "Edit Menu" : "Publish Menu"}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#78716C]">Loading today&apos;s menu...</p>
      ) : !menu ? (
        <EmptyState
          title="No menu published for today"
          description="Publish today's dishes so customers can place their orders."
        />
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge tone="accent">{menu.type}</Badge>
            <Badge tone={menu.special ? "warning" : "neutral"}>
              {menu.special ? "SPECIAL" : "REGULAR"}
            </Badge>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {menu.options.map((dish, i) => (
              <li
                key={`${dish}-${i}`}
                className="rounded-md bg-[#FAF7F2] border border-[#E7E5E4] px-3 py-2 text-sm font-medium"
              >
                {dish}
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <Button
              size="sm"
              variant="ghost"
              disabled={deleteMenu.isPending}
              onClick={() => deleteMenu.mutate(menu.id)}
              className="text-[#B91C1C] hover:bg-[#FEE2E2]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove Menu
            </Button>
          </div>
        </div>
      )}

      <MenuEditorModal open={modalOpen} onOpenChange={setModalOpen} existingMenu={menu ?? null} />
    </section>
  );
}

