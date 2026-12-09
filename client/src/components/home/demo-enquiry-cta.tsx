"use client";

import { useState } from "react";
import { EnquiryModal } from "./enquiry-modal";

interface DemoEnquiryCtaProps {
  label?: string;
  variant?: "primary" | "secondary" | "nav";
}

export function DemoEnquiryCta({
  label = "Book a Demo",
  variant = "primary",
}: DemoEnquiryCtaProps) {
  const [open, setOpen] = useState(false);

  const classes =
    variant === "nav"
      ? "hover:text-[#1C1917] transition-colors cursor-pointer"
      : variant === "secondary"
        ? "rounded-md border border-[#E7E5E4] bg-white px-6 py-3 text-sm font-semibold text-[#1C1917] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
        : "rounded-md bg-[#EA580C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer";

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={classes}>
        {label}
      </button>
      <EnquiryModal open={open} onOpenChange={setOpen} />
    </>
  );
}

