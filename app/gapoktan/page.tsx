import type { Metadata } from "next";
import { GapoktanDashboard } from "@/components/portal/gapoktan-dashboard";

export const metadata: Metadata = {
  title: "Portal Gapoktan — GABAHSIAGA-ID",
  description: "Ringkasan anggota, verifikasi petani kecil, dan permohonan Gapoktan.",
};

export default function GapoktanHomePage() {
  return <GapoktanDashboard />;
}
