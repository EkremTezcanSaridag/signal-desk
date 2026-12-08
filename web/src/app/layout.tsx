import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SignalDesk — Kripto & NASDAQ Kırılım ve Haber Radarı",
  description:
    "Teknik kırılımlar ve AI haber katalizörü analizi için iki kişilik özel sinyal terminali.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
