import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, FileText, Info, Quote } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Container, SectionHeading } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Referensi — GABAHSIAGA-ID",
  description:
    "Daftar sumber dan catatan metodologi GABAHSIAGA-ID, termasuk data BULOG, studi Karangpetir, prakiraan cuaca BMKG, dan UU Pelindungan Data Pribadi.",
};

const SOURCES = [
  {
    id: "bulog-2026",
    author: "Perum BULOG",
    year: "2026",
    title:
      "Serapan gabah dan beras petani hingga 3 Juni 2026 (3.008.626 ton, ±75% dari target 4 juta ton setara beras)",
    kind: "Data lembaga",
    href: "https://www.bulog.co.id/",
    linkLabel: "www.bulog.co.id",
    note: "Angka dikutip dari esai. Tautan langsung ke siaran pers/arsip masih menunggu tim.",
  },
  {
    id: "rahmawati-2026",
    author: "Rahmawati",
    year: "2026",
    title:
      "Karangpetir, Banyumas: ±70 ton gabah masuk hingga 4 Maret 2026 dan kebutuhan ±12 jam per pengeringan",
    kind: "Studi kasus / esai",
    href: null,
    linkLabel: null,
    note: "Sumber utama konteks masalah. DOI/tautan publik belum tersedia; mohon dilengkapi tim penulis.",
  },
  {
    id: "bmkg-2025",
    author: "Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)",
    year: "2025",
    title:
      "Prakiraan cuaca terbuka tingkat desa/kelurahan (ADM4), 3 hari ke depan, interval 3 jam",
    kind: "Data terbuka",
    href: "https://data.bmkg.go.id/prakiraan-cuaca/",
    linkLabel: "data.bmkg.go.id/prakiraan-cuaca",
    note: "Endpoint, parameter, batas laju, dan syarat atribusi wajib diverifikasi ke dokumentasi resmi sebelum integrasi.",
  },
  {
    id: "uu-pdp",
    author: "Republik Indonesia",
    year: "2022",
    title: "Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi",
    kind: "Regulasi",
    href: "https://peraturan.bpk.go.id/",
    linkLabel: "peraturan.bpk.go.id",
    note: "Cari “UU No. 27 Tahun 2022” pada JDIH BPK RI. Kebijakan privasi final perlu tinjauan hukum.",
  },
];

export default function ReferensiPage() {
  return (
    <>
      <PageHero
        eyebrow="Referensi"
        title="Sumber, Data, dan Batas Klaim."
        description="Setiap angka masalah yang tampil di situs ini berasal dari sumber di bawah. Data simulasi tidak dicampur dengan klaim hasil uji coba."
        compact
      >
        <Link
          href="/tentang"
          className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
        >
          Baca catatan metodologi
        </Link>
      </PageHero>

      <Container className="py-10 sm:py-14">
        <SectionHeading
          index="01"
          eyebrow="Daftar sumber"
          title="Rujukan yang dipakai."
          description="Daftar ini mengikuti sitasi pada dokumen konten proyek. Tautan yang belum tersedia ditandai terbuka agar tidak menyesatkan."
        />

        <ol className="mt-8 space-y-4">
          {SOURCES.map((source, index) => (
            <li
              key={source.id}
              className="rounded-card border border-line bg-paper p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-green-100 text-sm font-bold text-green-900"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                    {source.kind} · {source.year}
                  </p>
                  <p className="mt-1 font-semibold text-ink-900">{source.author}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">
                    {source.title}
                  </p>
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-600">
                    <Info className="mt-0.5 size-3.5 shrink-0 text-green-700" aria-hidden="true" />
                    {source.note}
                  </p>
                  {source.href ? (
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
                    >
                      {source.linkLabel}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-waiting-bg px-2.5 py-1 text-xs font-semibold text-waiting">
                      <FileText className="size-3.5" aria-hidden="true" />
                      Tautan menyusul
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <section className="rounded-card border border-line bg-green-100 p-5">
            <p className="flex items-center gap-2 font-semibold text-green-900">
              <BookOpen className="size-5" aria-hidden="true" />
              Bahan internal proyek
            </p>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">
              <li>SCHEDULING_RULES.md — aturan risiko, peringkat, siklus, dan daftar tunggu.</li>
              <li>METRICS.md — definisi indikator evaluasi M1–M11.</li>
              <li>DESIGN.md dan CONTENT.md — pedoman antarmuka serta teks.</li>
            </ul>
            <p className="mt-3 text-xs text-ink-600">
              Dokumen internal belum dipublikasikan. Ringkasan aturan tersedia di
              halaman Prioritas dan Cara Kerja.
            </p>
          </section>

          <section className="rounded-card border border-line bg-paper p-5">
            <p className="flex items-center gap-2 font-semibold text-green-900">
              <Quote className="size-5 text-green-700" aria-hidden="true" />
              Cara membaca data
            </p>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">
              <li>
                Data berlabel <strong>Simulasi</strong> adalah contoh untuk
                demonstrasi, bukan hasil lapangan.
              </li>
              <li>
                Angka 70 ton, 20 siklus, dan ±10 hari adalah konteks masalah dari
                esai, bukan capaian platform.
              </li>
              <li>
                Ambang risiko, kriteria petani kecil, dan tarif masih berstatus
                asumsi sampai ditetapkan bersama mitra.
              </li>
              <li>
                Dasbor publik hanya menampilkan agregat. Sel kecil akan
                disembunyikan agar tidak mengidentifikasi individu.
              </li>
            </ul>
          </section>
        </div>

        <p className="mt-8 rounded-card border border-line bg-paper p-4 text-xs leading-relaxed text-ink-600">
          Atribusi cuaca: “Data prakiraan cuaca: BMKG” tercantum di footer dan
          panel cuaca. Sitasi lengkap dengan DOI akan diperbarui setelah tim
          melengkapi daftar pustaka esai.
        </p>
      </Container>
    </>
  );
}
