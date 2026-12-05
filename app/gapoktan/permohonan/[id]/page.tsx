import type { Metadata } from "next";
import { RequestDetail } from "@/components/portal/request-detail";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Permohonan Anggota — GABAHSIAGA-ID",
  description: "Status, giliran, dan tindakan permohonan anggota Gapoktan.",
};

export default async function GapoktanRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RequestDetail requestId={id} role="gapoktan" basePath="/gapoktan" />;
}
