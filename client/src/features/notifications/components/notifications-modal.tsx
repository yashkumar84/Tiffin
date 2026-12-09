"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import {
  useClearNotifications,
  useDeleteNotification,
  useNotifications,
} from "../hooks/use-notifications";

interface NotificationsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotificationsModal({ open, onOpenChange }: NotificationsModalProps) {
  const { data: items = [], isLoading } = useNotifications();
  const deleteOne = useDeleteNotification();
  const clearAll = useClearNotifications();

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Notifications">
      <div className="space-y-3">
        {items.length > 0 && (
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="ghost"
              disabled={clearAll.isPending}
              onClick={() => clearAll.mutate()}
              className="text-[#B91C1C]"
            >
              Clear All
            </Button>
          </div>
        )}
        {isLoading ? (
          <p className="text-sm text-[#78716C]">Loading...</p>
        ) : items.length === 0 ? (
          <EmptyState title="All caught up" description="No notifications at the moment." />
        ) : (
          <ul className="space-y-2 max-h-72 overflow-y-auto">
            {items.map((n) => (
              <li
                key={n.id}
                className="flex items-start justify-between gap-3 rounded-md border border-[#E7E5E4] bg-[#FAF7F2] p-3"
              >
                <div>
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-xs text-[#57534E] mt-0.5">{n.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteOne.mutate(n.id)}
                  className="text-[#78716C] hover:text-[#B91C1C] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}

