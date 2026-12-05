import type { Metadata } from "next";
import { OperatorIntake } from "@/components/portal/operator-intake";

export const metadata: Metadata = {
  title: "Penerimaan Operator — GABAHSIAGA-ID",
  description: "Terima gabah, catat berat dan kadar air, serta lihat penilaian risiko.",
};

export default function OperatorIntakePage() {
  return <OperatorIntake />;
}
