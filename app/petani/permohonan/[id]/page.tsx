import type { Metadata } from "next";
import { RequestDetail } from "@/components/portal/request-detail";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Permohonan — GABAHSIAGA-ID",
  description: "Status, giliran, alasan prioritas, dan tindakan untuk permohonan pengeringan.",
};

export default async function PetaniRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RequestDetail requestId={id} role="petani" basePath="/petani" />;
}
