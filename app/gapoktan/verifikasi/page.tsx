import type { Metadata } from "next";
import { VerificationPanel } from "@/components/portal/verification-panel";

export const instant = false;

export const metadata: Metadata = {
  title: "Verifikasi Petani Kecil — GABAHSIAGA-ID",
  description: "Catat keputusan verifikasi status petani kecil berdasarkan kriteria periode.",
};

export default async function GapoktanVerifikasiPage({
  searchParams,
}: {
  searchParams: Promise<{ phone?: string }>;
}) {
  const params = await searchParams;
  return <VerificationPanel initialPhone={params.phone ?? ""} />;
}
