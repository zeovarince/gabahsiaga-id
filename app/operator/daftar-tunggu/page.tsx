import type { Metadata } from "next";
import { OperatorWaitlist } from "@/components/portal/operator-waitlist";

export const metadata: Metadata = {
  title: "Daftar Tunggu Operator — GABAHSIAGA-ID",
  description: "Kelola penawaran slot yang dilepas dan daftar tunggu pemohon.",
};

export default function OperatorWaitlistPage() {
  return <OperatorWaitlist />;
}
