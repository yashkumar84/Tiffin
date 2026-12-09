"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}

export function Modal({ open, onOpenChange, title, description, children }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay fixed inset-0 z-40 bg-black/45" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
          <Dialog.Content className="modal-content pointer-events-auto w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl border border-[#E7E5E4] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <Dialog.Title className="text-lg font-semibold text-[#1C1917]">{title}</Dialog.Title>
                {description && (
                  <Dialog.Description className="mt-1 text-sm text-[#57534E]">
                    {description}
                  </Dialog.Description>
                )}
              </div>
              <Dialog.Close className="rounded-md p-1 text-[#78716C] hover:bg-[#F5F5F4] hover:text-[#1C1917] cursor-pointer">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
            {children}
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

