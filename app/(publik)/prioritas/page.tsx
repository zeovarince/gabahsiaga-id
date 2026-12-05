import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { PrioritySimulator } from "@/components/priority-simulator";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Prioritas — GABAHSIAGA-ID",
  description:
    "Bandingkan urutan kedatangan (FIFO) dengan urutan berbasis risiko GABAHSIAGA-ID memakai data Tabel 1.",
};

export default function PrioritasPage() {
  return (
    <>
      <PageHero
        eyebrow="Simulator prioritas"
        title="Siapa Dikeringkan Lebih Dulu?"
        description="Urutan kedatangan terasa adil, tetapi tidak melihat kondisi gabah. Bandingkan dua cara berikut dengan data simulasi, lalu ubah datanya sendiri."
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/kalkulator"
            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            Hitung kapasitas mesin
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/cara-kerja"
            className="inline-flex min-h-11 items-center gap-2 rounded-button px-4 py-2.5 text-sm font-semibold text-green-700 hover:underline"
          >
            Lihat alur lengkap
          </Link>
        </div>
      </PageHero>

      <Container className="py-10 sm:py-14">
        <div className="mb-6 flex items-start gap-2 rounded-card border border-line bg-scheduled-bg p-4 text-sm text-scheduled">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            Simulator menjalankan fungsi peringkat yang sama dengan produksi.
            Perubahan di sini tidak mengubah data nyata dan selalu berlabel
            simulasi.
          </p>
        </div>
        <PrioritySimulator />
      </Container>
    </>
  );
}
