import type { Metadata } from "next";
import { OperatorBackup } from "@/components/portal/operator-backup";

export const metadata: Metadata = {
  title: "Formulir Cadangan Operator — GABAHSIAGA-ID",
  description: "Cetak formulir penerimaan gabah dan masukkan permohonan susulan secara massal.",
};

export default function OperatorBackupPage() {
  return <OperatorBackup />;
}
