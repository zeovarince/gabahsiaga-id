import type { Metadata } from "next";
import { OperatorSchedule } from "@/components/portal/operator-schedule";

export const metadata: Metadata = {
  title: "Penjadwalan Operator — GABAHSIAGA-ID",
  description: "Susun jadwal siklus mesin, sampaikan alasan perubahan, dan catat hasil pengeringan.",
};

export default function OperatorSchedulePage() {
  return <OperatorSchedule />;
}
