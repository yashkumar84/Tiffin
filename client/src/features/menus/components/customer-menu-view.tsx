"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { OrderModal } from "@/features/orders/components/order-modal";
import { useTodayMenu } from "../hooks/use-menus";

export function CustomerMenuView() {
  const { data: menu, isLoading } = useTodayMenu();
  const [orderOpen, setOrderOpen] = useState(false);
  const [isAddOn, setIsAddOn] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Today&apos;s Menu</h1>
        <p className="text-sm text-[#57534E]">Freshly updated dishes from your kitchen.</p>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#78716C]">Loading today&apos;s menu...</p>
      ) : !menu ? (
        <EmptyState
          title="Menu not uploaded yet"
          description="Your kitchen provider hasn't published today's menu yet. Check back soon."
        />
      ) : (
        <div className="rounded-lg border border-[#E7E5E4] bg-white p-6 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge tone="accent">{menu.type}</Badge>
              <Badge tone={menu.special ? "warning" : "neutral"}>
                {menu.special ? "SPECIAL" : "REGULAR"}
              </Badge>
            </div>
            <span className="text-xs text-[#78716C] tabular-nums">{menu.date}</span>
          </div>
          {menu.imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={menu.imageUrl}
              alt={`${menu.type} menu`}
              className="w-full h-48 object-cover rounded-md border border-[#E7E5E4]"
            />
          )}
          <ul className="space-y-2">
            {menu.options.map((dish, idx) => (
              <li
                key={`${dish}-${idx}`}
                className="rounded-md bg-[#FAF7F2] border border-[#E7E5E4] px-4 py-2.5 text-sm font-medium"
              >
                {dish}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              onClick={() => {
                setIsAddOn(false);
                setOrderOpen(true);
              }}
            >
              Order Now
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setIsAddOn(true);
                setOrderOpen(true);
              }}
            >
              Extra / Add-On Order (₹60)
            </Button>
          </div>
          <OrderModal open={orderOpen} onOpenChange={setOrderOpen} menu={menu} isAddOn={isAddOn} />
        </div>
      )}
    </div>
  );
}
