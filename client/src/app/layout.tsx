import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "AmbraneLabs — Multi-Tenant Kitchen & Meal Platform",
  description: "Daily home-cooked meals, transparent attendance, and simple monthly billing for tiffin kitchens.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FAF7F2] text-[#1C1917] font-sans antialiased"
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
