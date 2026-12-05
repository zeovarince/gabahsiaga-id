import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Factory,
  GraduationCap,
  Landmark,
  MapPin,
  Newspaper,
  Target,
  Users,
  Wheat,
} from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Container, SectionHeading } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Tentang — GABAHSIAGA-ID",
  description:
    "Latar masalah, pentahelix, dan roadmap pengembangan GABAHSIAGA-ID: koordinasi pengeringan gabah berbasis risiko untuk melindungi petani kecil.",
};

const PENTAHELIX = [
  {
    icon: GraduationCap,
    title: "Akademisi",
    body: "Menguji kategori risiko (kadar air, lama sejak panen) dan mengevaluasi waktu tunggu, keterlayanan petani kecil, serta pemanfaatan pengering.",
  },
  {
    icon: Factory,
    title: "Industri",
    body: "Pengelola pengering, penggilingan, dan Perum BULOG menyediakan kapasitas, informasi operasional, serta acuan standar mutu.",
  },
  {
    icon: Users,
    title: "Komunitas",
    body: "Petani, kelompok tani, dan Gapoktan mengisi rencana panen, mendampingi anggota, dan mengawal kriteria petani kecil.",
  },
  {
    icon: Landmark,
    title: "Pemerintah",
    body: "BMKG menyediakan prakiraan cuaca. Dinas Pertanian, penyuluh, dan pemerintah daerah mendampingi koordinasi lapangan.",
  },
  {
    icon: Newspaper,
    title: "Media",
    body: "Mensosialisasikan prosedur, jadwal, dan edukasi pascapanen lewat media lokal serta kanal digital.",
  },
];

const ROADMAP = [
  {
    stage: "1",
    period: "Bulan 1–2",
    title: "Persiapan & Pemetaan",
    focus: "Lokasi uji, alur layanan, kriteria petani kecil, dan indikator evaluasi.",
    status: "selesai",
  },
  {
    stage: "2",
    period: "Bulan 3–4",
    title: "Perancangan Sistem & Aturan",
    focus: "Alur pengajuan, penjadwalan, pembatalan, kategori risiko, dan antarmuka.",
    status: "selesai",
  },
  {
    stage: "3",
    period: "Bulan 5–6",
    title: "Pengembangan Prototipe",
    focus: "Platform web, basis data, API BMKG (ADM4), uji formulir, daftar tunggu, dan jadwal.",
    status: "berjalan",
  },
  {
    stage: "4",
    period: "Bulan 7–8",
    title: "Pelatihan & Uji Coba Terbatas",
    focus: "Pelatihan, uji di satu unit pengering, dan pendampingan pengukuran kadar air.",
    status: "rencana",
  },
  {
    stage: "5",
    period: "Bulan 9–10",
    title: "Evaluasi & Penyempurnaan",
    focus: "Evaluasi waktu tunggu, keterlayanan, pemanfaatan mesin, lalu perbaiki aturan.",
    status: "rencana",
  },
  {
    stage: "6",
    period: "Bulan 11–12",
    title: "Perluasan Bertahap",
    focus: "Replikasi, standardisasi SOP, dan rekomendasi skala luas.",
    status: "rencana",
  },
];

const STATUS_LABEL: Record<string, string> = {
  selesai: "Selesai",
  berjalan: "Sedang dikerjakan",
  rencana: "Direncanakan",
};

export default function TentangPage() {
  return (
    <>
      <PageHero
        eyebrow="Tentang"
        title="Menjaga Mutu Gabah, Melindungi Akses Petani Kecil."
        description="Panen raya seharusnya menjadi momentum penguatan ketahanan pangan. Tetapi melimpahnya gabah tidak selalu berbanding lurus dengan terjaganya mutu hasil panen."
      >
        <Link
          href="/referensi"
          className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
        >
          <BookOpen className="size-4" aria-hidden="true" />
          Lihat referensi
        </Link>
      </PageHero>

      <Container className="py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <SectionHeading
              index="01"
              eyebrow="Latar masalah"
              title="Antrean yang terasa adil belum tentu menjaga mutu."
              description="Urutan kedatangan tidak melihat kondisi gabah. Gabah yang lebih basah bisa menunggu di belakang gabah yang lebih kering, sementara petani kecil paling mudah terdampak."
            />
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink-600 sm:text-base">
              <p>
                Di Karangpetir, Banyumas, sekitar 70 ton gabah masuk hingga 4
                Maret 2026. Mesin berkapasitas 3,5 ton per siklus membutuhkan
                sekitar 20 siklus, 240 jam, atau kurang lebih 10 hari nonstop
                untuk mengeringkan semuanya.
              </p>
              <p>
                Ketika permintaan melebihi kapasitas, keputusan “siapa lebih
                dulu” menjadi krusial. Tanpa aturan yang terbuka, petani kecil
                dan gabah berisiko tinggi paling mudah dirugikan.
              </p>
              <p>
                GABAHSIAGA-ID mengubah keputusan itu menjadi proses yang
                terukur: rencana panen dicatat, kadar air diukur, risiko
                dinilai, lalu giliran disusun dan disahkan operator.
              </p>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { value: "70 ton", label: "Gabah masuk Karangpetir" },
                { value: "20 siklus", label: "Pada 3,5 ton per siklus" },
                { value: "±10 hari", label: "Bila mesin bekerja nonstop" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-card border border-line bg-paper p-4">
                  <p className="font-serif text-2xl text-green-900">{stat.value}</p>
                  <p className="mt-1 text-xs text-ink-600">{stat.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-600">
              Sumber: Rahmawati (2026) dan perhitungan esai. Angka ini menjadi
              konteks masalah, bukan klaim hasil uji coba.
            </p>
          </div>

          <div className="rounded-card border border-line bg-green-100 p-6">
            <p className="flex items-center gap-2 font-semibold text-green-900">
              <Target className="size-5" aria-hidden="true" />
              Yang ingin dicapai
            </p>
            <ul className="mt-4 space-y-3 text-sm text-ink-600">
              {[
                "Menurunkan waktu tunggu gabah berisiko tinggi.",
                "Menjaga keterlayanan petani kecil tanpa kuota tetap.",
                "Meningkatkan pemanfaatan kapasitas mesin.",
                "Membuat alasan giliran dapat diperiksa semua pihak.",
                "Menyiapkan data evaluasi untuk musim berikutnya.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-0.5 text-green-700">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-paper p-4 text-xs leading-relaxed text-ink-600">
              [ASUMSI] Target angka dan ambang keberhasilan akan ditetapkan
              bersama pengelola, Gapoktan, penyuluh, dan akademisi sebelum
              periode uji.
            </p>
          </div>
        </div>
      </Container>

      <section className="border-y border-line bg-green-100">
        <Container className="py-14 sm:py-20">
          <SectionHeading
            index="02"
            eyebrow="Pentahelix"
            title="Dikerjakan bersama lima kelompok mitra."
            description="Koordinasi pascapanen tidak selesai dengan satu aplikasi. Setiap pihak punya peran yang saling melengkapi."
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {PENTAHELIX.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-card border border-line bg-paper p-5"
                >
                  <Icon className="size-6 text-green-700" strokeWidth={1.75} aria-hidden="true" />
                  <h3 className="mt-3 text-lg text-green-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                    {item.body}
                  </p>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <Container className="py-14 sm:py-20">
        <SectionHeading
          index="03"
          eyebrow="Roadmap"
          title="Prototipe dulu, lalu uji coba terbatas."
          description="Pengembangan dilakukan bertahap. Setiap tahap menghasilkan sesuatu yang bisa dicoba dan dievaluasi sebelum diperluas."
        />
        <ol className="mt-8 space-y-3">
          {ROADMAP.map((item) => (
            <li
              key={item.stage}
              className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5 sm:flex-row sm:items-start"
            >
              <span
                aria-hidden="true"
                className={`grid size-12 shrink-0 place-items-center rounded-2xl text-lg font-bold ${
                  item.status === "berjalan"
                    ? "bg-green-900 text-paper"
                    : item.status === "selesai"
                      ? "bg-green-100 text-green-900"
                      : "bg-waiting-bg text-waiting"
                }`}
              >
                {item.stage}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                  {item.period}
                </p>
                <h3 className="mt-1 text-lg text-green-900">{item.title}</h3>
                <p className="mt-1 text-sm text-ink-600">{item.focus}</p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-semibold ${
                  item.status === "berjalan"
                    ? "bg-scheduled-bg text-scheduled"
                    : item.status === "selesai"
                      ? "bg-success-bg text-green-900"
                      : "bg-waiting-bg text-waiting"
                }`}
              >
                {STATUS_LABEL[item.status]}
              </span>
            </li>
          ))}
        </ol>
      </Container>

      <section className="border-t border-line bg-green-100">
        <Container className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-green-700">
              <Wheat className="size-4" aria-hidden="true" />
              Catatan metodologi
            </p>
            <h2 className="mt-3 text-2xl text-green-900 sm:text-3xl">
              Jujur soal data dan batas prototipe.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Semua data contoh di situs ini berlabel “Simulasi”. Angka masalah
              berasal dari esai dan sumber yang dicantumkan di halaman
              Referensi. Angka dasbor transparansi adalah contoh, bukan hasil uji
              lapangan. Ambang risiko, kriteria petani kecil, dan tarif masih
              berstatus asumsi sampai ditetapkan bersama mitra.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Nama tim, afiliasi, dan kontak resmi akan dicantumkan sebelum
              publikasi. Prototipe ini disusun untuk keperluan akademik dan
              demonstrasi.
            </p>
          </div>
          <div className="rounded-card border border-line bg-paper p-5">
            <p className="flex items-center gap-2 font-semibold text-green-900">
              <MapPin className="size-4 text-green-700" aria-hidden="true" />
              Lokasi fokus awal
            </p>
            <p className="mt-2 text-sm text-ink-600">
              Satu fasilitas pengering di Karangpetir, Banyumas, Jawa Tengah,
              dengan satu sampai dua mesin. Perluasan ke fasilitas lain dilakukan
              setelah evaluasi.
            </p>
            <Link
              href="/cara-kerja"
              className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
            >
              Pelajari alurnya
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
