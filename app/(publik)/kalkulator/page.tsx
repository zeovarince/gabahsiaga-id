import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CapacityCalculator } from "@/components/capacity-calculator";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Kalkulator Kapasitas — GABAHSIAGA-ID",
  description:
    "Hitung jumlah siklus, jam mesin, dan perkiraan hari pengeringan gabah. Tersedia preset Karangpetir 70 ton.",
};

export default function KalkulatorPage() {
  return (
    <>
      <PageHero
        eyebrow="Kalkulator kapasitas"
        title="Berapa lama gabah Anda selesai dikeringkan?"
        description="Masukkan total gabah, kapasitas per siklus, durasi, dan jumlah mesin. Kalkulator memakai rumus yang sama dengan halaman prioritas dan mesin penjadwalan."
        compact
      />
      <Container className="py-10 sm:py-14">
        <CapacityCalculator />
      </Container>
    </>
  );
}
