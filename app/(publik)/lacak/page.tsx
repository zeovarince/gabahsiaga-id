import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { TrackRequest } from "@/components/portal/track-request";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Lacak Permohonan — GABAHSIAGA-ID",
  description:
    "Lacak status permohonan pengeringan gabah tanpa akun memakai nomor GS dan nomor HP.",
};

export default function LacakPage() {
  return (
    <>
      <PageHero
        eyebrow="Lacak tanpa akun"
        title="Cek Status dengan Nomor GS."
        description="Punya nomor permohonan dari petugas? Masukkan nomor GS dan nomor HP yang dipakai saat mengajukan untuk melihat status dan jadwal."
        compact
      />
      <Container className="py-10 sm:py-14">
        <TrackRequest />
      </Container>
    </>
  );
}
