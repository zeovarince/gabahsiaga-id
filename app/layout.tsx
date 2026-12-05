import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GABAHSIAGA-ID — Koordinasi Pengeringan Gabah Berbasis Risiko",
  description:
    "Platform web penjadwalan pengeringan gabah berbasis risiko mutu yang melindungi akses petani kecil.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
