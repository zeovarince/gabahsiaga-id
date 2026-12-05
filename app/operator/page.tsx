import type { Metadata } from "next";
import { OperatorOverview } from "@/components/portal/operator-overview";

export const metadata: Metadata = {
  title: "Portal Operator — GABAHSIAGA-ID",
  description: "Pratinjau antrean operator: volume, kadar air, risiko, dan status permohonan.",
};

export default function OperatorPage() {
  return <OperatorOverview />;
}
