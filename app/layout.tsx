import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { PwaRuntime } from "@/components/pwa/pwa-runtime";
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
  appleWebApp: { capable: true, statusBarStyle: "default", title: "GabahSiaga" },
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#123d2b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-screen antialiased">
        <PwaRuntime />
        {children}
      </body>
    </html>
  );
}
