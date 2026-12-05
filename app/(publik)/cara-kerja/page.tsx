import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CloudSun, Info, ShieldCheck } from "lucide-react";
import { HowItWorks } from "@/components/how-it-works";
import { PageHero } from "@/components/page-hero";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Cara Kerja — GABAHSIAGA-ID",
  description:
    "Enam langkah alur pengeringan gabah: catat rencana panen, siapkan kapasitas, terima dan ukur kadar air, nilai risiko, atur giliran, lalu catat hasil.",
};

export default function CaraKerjaPage() {
  return (
    <>
      <PageHero
        eyebrow="Cara kerja"
        title="Enam Langkah, Satu Alur yang Bisa Dipantau."
        description="Dari rencana panen sampai hasil pengeringan tercatat. Setiap langkah punya pelaku, data yang dicatat, dan alasan yang bisa dibaca bersama."
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/petani/ajukan"
            className="inline-flex min-h-11 items-center gap-2 rounded-button bg-green-900 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-green-700"
          >
            Mulai ajukan
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/prioritas"
            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            Lihat simulator prioritas
          </Link>
        </div>
      </PageHero>

      <Container className="py-10 sm:py-14">
        <HowItWorks />

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-card border border-line bg-scheduled-bg p-5 text-scheduled">
            <p className="flex items-center gap-2 font-semibold">
              <CloudSun className="size-5" aria-hidden="true" />
              Cuaca membantu antisipasi, bukan penilaian
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              Prakiraan BMKG dipakai untuk menyiapkan kapasitas dan mengingatkan
              potensi hujan. Cuaca tidak masuk rumus risiko gabah. Risiko selalu
              dihitung dari kadar air terukur dan lama sejak panen selesai.
            </p>
          </div>
          <div className="rounded-card border border-line bg-paper p-5">
            <p className="flex items-center gap-2 font-semibold text-green-900">
              <ShieldCheck className="size-5" aria-hidden="true" />
              Sistem merekomendasikan, operator mengesahkan
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Urutan dari sistem adalah rekomendasi. Operator memeriksa gabah,
              menimbang kapasitas mesin, dan mengesahkan giliran. Bila operator
              menyimpang dari rekomendasi, alasan wajib dicatat dan petani
              terdampak diberi tahu.
            </p>
          </div>
        </div>

        <p className="mt-6 flex items-start gap-2 rounded-card border border-line bg-green-100 p-4 text-sm text-ink-600">
          <Info className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
          Tampilan contoh di atas memakai data simulasi. Alur nyata tetap
          menunggu uji coba lapangan dan verifikasi ambang risiko bersama
          akademisi, Gapoktan, dan penyuluh.
        </p>
      </Container>
    </>
  );
}
