import type { Metadata } from "next";
import { GapoktanMembers } from "@/components/portal/gapoktan-members";

export const metadata: Metadata = {
  title: "Anggota — GABAHSIAGA-ID",
  description: "Daftar anggota Gapoktan beserta status petani kecil dan verifikasi terakhir.",
};

export default function GapoktanAnggotaPage() {
  return <GapoktanMembers />;
}
