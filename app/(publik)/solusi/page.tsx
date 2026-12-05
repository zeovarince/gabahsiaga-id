import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  CloudSun,
  Droplets,
  Gauge,
  RefreshCw,
  ShieldCheck,
  Truck,
  Users,
  Wheat,
} from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Container, SectionHeading } from "@/components/ui/section";
import { RiskChip } from "@/components/ui/risk-chip";

export const metadata: Metadata = {
  title: "Solusi — GABAHSIAGA-ID",
  description:
    "Tiga fungsi utama GABAHSIAGA-ID: antisipasi pasokan, giliran berbasis risiko, dan pemanfaatan ulang slot yang batal.",
};

const FUNCTIONS = [
  {
    icon: CloudSun,
    title: "Antisipasi pasokan",
    body: "Rencana panen dan prakiraan cuaca BMKG membantu operator menyiapkan kapasitas sebelum gabah tiba. Peringatan hujan muncul lebih awal agar pengeringan tidak menumpuk di hari yang sama.",
    points: [
      "Rencana panen per desa (ADM4)",
      "Prakiraan 3 hari ke depan",
      "Proyeksi pasokan dibanding kapasitas mesin",
    ],
  },
  {
    icon: Droplets,
    title: "Giliran berbasis risiko",
    body: "Gabah yang lebih basah dan lebih lama menunggu didahulukan. Pada risiko yang sama, petani kecil terverifikasi mendapat giliran lebih dahulu. Tidak ada kuota atau slot tetap.",
    points: [
      "Risiko dari kadar air terukur dan lama sejak panen",
      "Petani kecil hanya menentukan saat risiko sama",
      "Setiap peringkat punya alasan yang terbaca",
    ],
  },
  {
    icon: RefreshCw,
    title: "Slot tidak terbuang",
    body: "Giliran yang batal atau tidak dikonfirmasi dilepas dan ditawarkan kembali kepada pemohon berikutnya yang siap kirim, memakai urutan prioritas yang sama.",
    points: [
      "Tawaran slot dengan batas waktu jawab",
      "Lanjut otomatis ke kandidat berikutnya",
      "Alasan perubahan giliran dikirim ke petani",
    ],
  },
];

const RULES = [
  {
    number: "1",
    title: "Risiko mutu",
    body: "Tinggi didahulukan dari Sedang, Sedang dari Rendah. Risiko dihitung dari dua hal: kadar air terukur dan jam sejak panen selesai. Nilai tertinggi yang dipakai.",
    icon: Gauge,
  },
  {
    number: "2",
    title: "Petani kecil",
    body: "Pada risiko yang sama, petani kecil terverifikasi didahulukan. Status diverifikasi Gapoktan memakai kriteria yang ditetapkan terbuka sebelum periode layanan.",
    icon: Users,
  },
  {
    number: "3",
    title: "Lama menunggu",
    body: "Jika risiko dan status petani sama, gabah yang lebih lama menunggu sejak panen selesai didahulukan agar mutunya tidak terus turun.",
    icon: Clock,
  },
  {
    number: "4",
    title: "Waktu tiba",
    body: "Jika semua masih sama, gabah yang datang lebih dulu didahulukan. Waktu tiba hanya menjadi penentu terakhir, bukan dasar utama.",
    icon: Truck,
  },
];

export default function SolusiPage() {
  return (
    <>
      <PageHero
        eyebrow="Solusi"
        title="Bukan Sekadar Antrean Digital."
        description="GABAHSIAGA-ID menyatukan rencana panen, kondisi gabah, kapasitas mesin, dan aturan prioritas yang terbuka. Tujuannya satu: mutu gabah terjaga dan akses petani kecil lebih diperhatikan."
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/prioritas"
            className="inline-flex min-h-11 items-center gap-2 rounded-button bg-green-900 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-green-700"
          >
            Coba simulator
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/kalkulator"
            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            Hitung kapasitas
          </Link>
        </div>
      </PageHero>

      <Container className="py-14 sm:py-20">
        <SectionHeading
          index="01"
          eyebrow="Tiga fungsi"
          title="Yang berubah dari antrean biasa."
          description="Tiga fungsi ini bekerja bersama. Cuaca membantu menyiapkan kapasitas, risiko menentukan urutan, dan slot yang batal dipakai ulang."
        />
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {FUNCTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="flex flex-col rounded-card border border-line bg-paper p-6"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-green-900 text-paper">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl text-green-900">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">
                  {item.body}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm text-ink-600">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span aria-hidden="true" className="mt-0.5 text-green-700">
                        ✓
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </Container>

      <section className="border-y border-line bg-green-100">
        <Container className="py-14 sm:py-20">
          <SectionHeading
            index="02"
            eyebrow="Aturan prioritas"
            title="Urutan yang bisa dijelaskan."
            description="Aturan dibaca berurutan. Risiko selalu lebih dulu; status petani kecil hanya menentukan ketika risiko sama."
          />
          <ol className="mt-8 grid gap-4 md:grid-cols-2">
            {RULES.map((rule) => {
              const Icon = rule.icon;
              return (
                <li
                  key={rule.number}
                  className="flex gap-4 rounded-card border border-line bg-paper p-5"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center rounded-2xl bg-green-900 text-lg font-bold text-paper"
                  >
                    {rule.number}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-2 text-lg text-green-900">
                      <Icon className="size-4 text-green-700" aria-hidden="true" />
                      {rule.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                      {rule.body}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { risk: "TINGGI" as const, note: "≥ 24% atau ≥ 24 jam sejak panen" },
              { risk: "SEDANG" as const, note: "≥ 20% atau ≥ 12 jam sejak panen" },
              { risk: "RENDAH" as const, note: "Di bawah ambang Sedang" },
            ].map((item) => (
              <div
                key={item.risk}
                className="flex flex-col gap-2 rounded-xl border border-line bg-paper p-4"
              >
                <RiskChip risk={item.risk} />
                <p className="text-xs text-ink-600">{item.note}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-600">
            [ASUMSI] Ambang di atas adalah nilai awal prototipe. Nilai final harus
            divalidasi akademisi dan dapat diubah admin per versi konfigurasi.
          </p>
        </Container>
      </section>

      <Container className="py-14 sm:py-20">
        <SectionHeading
          index="03"
          eyebrow="Untuk siapa"
          title="Satu sistem, tiga cara pakai."
          description="Petani mendapat bahasa sederhana. Gapoktan mendapat alat pendampingan dan verifikasi. Operator mendapat kepadatan data dan kendali keputusan."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Wheat,
              title: "Petani",
              body: "Mengajukan dari HP, melihat status, memahami giliran, dan menghitung perkiraan biaya. Bisa dibantu Gapoktan bila kesulitan.",
              href: "/masuk?next=%2Fpetani",
            },
            {
              icon: Users,
              title: "Gapoktan",
              body: "Mengajukan atas nama anggota, memverifikasi petani kecil sesuai kriteria, dan memantau permohonan anggota.",
              href: "/masuk?next=%2Fgapoktan",
            },
            {
              icon: CalendarCheck,
              title: "Operator",
              body: "Menerima gabah, mengukur kadar air, melihat risiko dan rekomendasi, lalu mengesahkan giliran dengan alasan bila menyimpang.",
              href: "/masuk?next=%2Foperator",
            },
          ].map((role) => {
            const Icon = role.icon;
            return (
              <article
                key={role.title}
                className="flex flex-col rounded-card border border-line bg-paper p-6"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-green-100 text-green-900">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl text-green-900">{role.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">
                  {role.body}
                </p>
                <Link
                  href={role.href}
                  className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
                >
                  Masuk sebagai {role.title}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-card bg-green-900 p-6 text-paper sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 font-semibold text-green-100">
              <ShieldCheck className="size-5" aria-hidden="true" />
              Keputusan tetap di tangan operator
            </p>
            <p className="mt-2 text-sm text-green-100">
              Platform tidak menggantikan pengelola pengering. Sistem hanya
              merekomendasikan urutan berdasarkan data yang tercatat.
            </p>
          </div>
          <Link
            href="/cara-kerja"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-button bg-paper px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-100"
          >
            Lihat alur lengkap
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </>
  );
}
