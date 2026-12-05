import type { Metadata } from "next";
import { PetaniDashboard } from "@/components/portal/petani-dashboard";

export const metadata: Metadata = {
  title: "Beranda Petani — GABAHSIAGA-ID",
  description: "Ringkasan permohonan, giliran, dan akses cepat untuk mengajukan pengeringan gabah.",
};

export default function PetaniHomePage() {
  return <PetaniDashboard />;
}
