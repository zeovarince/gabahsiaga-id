import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Eye, LockKeyhole } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { TransparencyDashboard } from "@/components/transparency-dashboard";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Dasbor Transparansi — GABAHSIAGA-ID",
  description:
    "Ringkasan agregat anonim uji coba pengeringan gabah: volume, waktu tunggu risiko tinggi, keterlayanan petani kecil, pemanfaatan mesin, dan slot yang diselamatkan.",
};

export default function DasborPage() {
  return (
    <>
      <PageHero
        eyebrow="Dasbor transparansi"
        title="Angka Agregat, Tanpa Data Pribadi."
        description="Dasbor ini menunjukkan cara hasil uji coba akan dipublikasikan: ringkas, anonim, dan dapat diperiksa. Angka di bawah masih simulasi, bukan capaian lapangan."
        compact
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/prioritas"
            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            Lihat cara prioritas dihitung
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/referensi"
            className="inline-flex min-h-11 items-center gap-2 rounded-button px-4 py-2.5 text-sm font-semibold text-green-700 hover:underline"
          >
            Catatan metodologi
          </Link>
        </div>
      </PageHero>

      <Container className="py-10 sm:py-14">
        <TransparencyDashboard />

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-card border border-line bg-scheduled-bg p-5 text-scheduled">
            <p className="flex items-center gap-2 font-semibold">
              <Eye className="size-5" aria-hidden="true" />
              Mengapa dasbor ini penting
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              Aturan prioritas harus bisa diperiksa publik. Dasbor menampilkan
              hasil agregat agar klaim manfaat dapat diuji, bukan hanya
              dipercaya.
            </p>
          </div>
          <div className="rounded-card border border-line bg-paper p-5">
            <p className="flex items-center gap-2 font-semibold text-green-900">
              <LockKeyhole className="size-5 text-green-700" aria-hidden="true" />
              Privasi
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Nama, nomor HP, dan lokasi presisi tidak ditampilkan. Sel dengan
              jumlah sangat kecil akan disembunyikan. Data pribadi hanya dipakai
              untuk layanan dan evaluasi anonim.
            </p>
          </div>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-ink-600">
          Dasbor final mengikuti METRICS.md (indikator M1–M11) dan akan memiliki
          filter periode serta mesin. Angka pada halaman ini hanya contoh
          antarmuka.
        </p>
      </Container>
    </>
  );
}
