import type { Metadata } from "next";
import { AdminOverview } from "@/components/portal/admin-overview";

export const metadata: Metadata = {
  title: "Portal Admin — GABAHSIAGA-ID",
  description: "Ringkasan konfigurasi ambang risiko, kriteria petani kecil, tarif, dan evaluasi.",
};

export default function AdminPage() {
  return <AdminOverview />;
}
