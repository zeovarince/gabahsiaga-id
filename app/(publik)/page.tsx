import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  CloudRain,
  CloudSun,
  Droplets,
  Factory,
  Gauge,
  GraduationCap,
  Handshake,
  Landmark,
  MapPin,
  Newspaper,
  RefreshCw,
  ShieldCheck,
  Truck,
  Users,
  Wheat,
} from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/section";
import { PriorityPreview } from "@/components/priority-preview";
import { HomeGsapIntro } from "@/components/pwa/home-gsap-intro";
import { RiskChip, SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import {
  assessLots,
  rankLots,
  table1Config,
  table1Lots,
  table1Now,
} from "@/lib/scheduling";

const assessed = assessLots(table1Lots(), table1Config(), table1Now()).assessed;
const ranked = rankLots(assessed);
const topThree = ranked.slice(0, 3);

const FUNCTIONS = [
  {
    icon: CloudSun,
    title: "Antisipasi pasokan",
    body: "Rencana panen dan prakiraan cuaca BMKG membantu operator menyiapkan kapasitas sebelum gabah tiba.",
  },
  {
    icon: Droplets,
    title: "Giliran berbasis risiko",
    body: "Gabah yang lebih basah dan lebih lama menunggu didahulukan. Pada risiko yang sama, petani kecil diprioritaskan.",
  },
  {
    icon: RefreshCw,
    title: "Slot tidak terbuang",
    body: "Giliran yang batal ditawarkan kembali kepada pemohon yang siap kirim, dengan urutan prioritas yang sama.",
  },
];

const ROLES = [
  {
    icon: Wheat,
    title: "Petani",
    description: "Ajukan pengeringan, pantau giliran, dan lihat perkiraan biaya dari HP.",
    href: "/masuk?next=%2Fpetani",
    cta: "Masuk sebagai petani",
  },
  {
    icon: Users,
    title: "Gapoktan",
    description: "Bantu pengajuan anggota, verifikasi petani kecil, dan pantau permohonan.",
    href: "/masuk?next=%2Fgapoktan",
    cta: "Masuk sebagai Gapoktan",
  },
  {
    icon: Gauge,
    title: "Operator",
    description: "Terima gabah, ukur kadar air, dan sahkan giliran berdasarkan rekomendasi.",
    href: "/masuk?next=%2Foperator",
    cta: "Masuk sebagai operator",
  },
];

const PENTAHELIX = [
  {
    icon: GraduationCap,
    title: "Akademisi",
    body: "Menguji ambang risiko dan mengevaluasi waktu tunggu, keterlayanan, serta pemanfaatan mesin.",
  },
  {
    icon: Factory,
    title: "Industri",
    body: "Pengelola pengering, penggilingan, dan mitra pangan menyediakan kapasitas serta acuan mutu.",
  },
  {
    icon: Users,
    title: "Komunitas",
    body: "Petani, kelompok tani, dan Gapoktan mengisi rencana panen serta mendampingi anggota.",
  },
  {
    icon: Landmark,
    title: "Pemerintah",
    body: "BMKG menyediakan prakiraan; Dinas Pertanian dan penyuluh mendampingi koordinasi lapangan.",
  },
  {
    icon: Newspaper,
    title: "Media",
    body: "Mensosialisasikan prosedur, jadwal, dan edukasi pascapanen lewat kanal lokal.",
  },
];

export default function HomePage() {
  return (
    <>
      <HomeGsapIntro>
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-paper via-green-50 to-green-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-green-500/10 blur-3xl"
        />
        <Container className="relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <p data-gsap-intro className="inline-flex items-center gap-2 rounded-full border border-green-500/25 bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-green-700">
              <Wheat className="size-3.5" aria-hidden="true" />
              Platform Koordinasi Pascapanen Gabah
            </p>
            <h1 data-gsap-intro className="mt-5 text-4xl leading-[1.08] text-green-900 sm:text-5xl lg:text-[3.4rem]">
              Jaga Mutu Gabah, Atur Giliran Pengeringan Lebih Terukur.
            </h1>
            <p data-gsap-intro className="mt-5 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
              GABAHSIAGA-ID membantu mengoordinasikan penjadwalan pengeringan
              gabah melalui informasi rencana panen, prakiraan cuaca, kondisi
              aktual gabah, dan ketersediaan kapasitas mesin. Dengan prioritas
              berbasis risiko, petani kecil memperoleh akses yang lebih
              diperhatikan.
            </p>

            <div data-gsap-intro className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/ajukan"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-6 py-3 text-base font-semibold text-paper hover:bg-green-700"
              >
                Ajukan Pengeringan
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/cara-kerja"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-green-900/20 bg-paper px-6 py-3 text-base font-semibold text-green-900 hover:bg-green-50"
              >
                Pelajari Cara Kerja
              </Link>
            </div>

            <ul data-gsap-intro className="mt-8 grid gap-2 text-sm text-ink-600 sm:grid-cols-3">
              {[
                "Integrasi prakiraan cuaca BMKG",
                "Risiko dari kadar air terukur",
                "Prioritas akses petani kecil",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-green-700"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div data-gsap-intro className="relative">
            <div className="rounded-card border border-line bg-paper p-5 shadow-soft sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-600">
                    Contoh Tampilan Antarmuka
                  </p>
                  <h2 className="mt-1 text-xl text-green-900">Rekomendasi giliran</h2>
                </div>
                <SimBadge />
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-scheduled-bg px-3 py-2 text-sm text-scheduled">
                <CloudRain className="size-4 shrink-0" aria-hidden="true" />
                <span>Potensi hujan ringan · 3 jam ke depan</span>
                <span className="ml-auto text-[0.65rem] uppercase tracking-wide">
                  contoh
                </span>
              </div>

              <ol className="mt-4 space-y-2">
                {topThree.map((item) => (
                  <li
                    key={item.lot.id}
                    className="flex items-center gap-3 rounded-xl border border-line bg-white/70 px-3 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-green-900 text-sm font-bold text-paper"
                    >
                      {item.rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-900">
                        {item.lot.farmerName}
                      </p>
                      <p className="text-xs text-ink-600">
                        {item.lot.weightKg.toLocaleString("id-ID")} kg · kadar air{" "}
                        {item.lot.moisturePct?.toLocaleString("id-ID")}%
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <RiskChip risk={item.risk} size="sm" />
                      {item.lot.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-4 flex items-start gap-2 border-t border-line pt-3 text-xs text-ink-600">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
                Sistem merekomendasikan urutan. Operator memeriksa gabah dan
                mengesahkan giliran.
              </p>
            </div>
          </div>
        </Container>
      </section>
      </HomeGsapIntro>

      <section className="border-b border-line bg-green-100">
        <Container className="py-10 sm:py-12">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <p className="font-serif text-4xl text-green-900 sm:text-5xl">70 ton</p>
              <p className="mt-2 text-sm text-ink-600">
                Gabah masuk di Karangpetir, Banyumas, hingga 4 Maret 2026.
              </p>
              <p className="mt-1 text-xs text-ink-600">Rahmawati, 2026</p>
            </div>
            <div>
              <p className="font-serif text-4xl text-green-900 sm:text-5xl">20 siklus</p>
              <p className="mt-2 text-sm text-ink-600">
                Dengan kapasitas 3,5 ton per siklus dan durasi ±12 jam.
              </p>
              <p className="mt-1 text-xs text-ink-600">Perhitungan esai</p>
            </div>
            <div>
              <p className="font-serif text-4xl text-green-900 sm:text-5xl">±10 hari</p>
              <p className="mt-2 text-sm text-ink-600">
                240 jam pengeringan nonstop bila mesin bekerja terus-menerus.
              </p>
              <p className="mt-1 text-xs text-ink-600">Perhitungan esai</p>
            </div>
          </div>
          <p className="mt-6 border-t border-green-500/20 pt-4 text-xs leading-relaxed text-ink-600">
            Hingga 3 Juni 2026, BULOG mencatat serapan gabah dan beras petani
            3.008.626 ton, ±75% dari target 4 juta ton setara beras. (Perum
            BULOG, 2026)
          </p>
        </Container>
      </section>

      <section className="bg-paper">
        <Container className="py-14 sm:py-20">
          <SectionHeading
            index="01"
            eyebrow="Mengapa penting"
            title="Panen raya tidak selalu berarti mutu terjaga."
            description="Melimpahnya gabah tidak berbanding lurus dengan terjaganya mutu hasil panen. Antrean berbasis kedatangan tidak melihat kondisi gabah dan tidak melindungi petani kecil."
          />

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {FUNCTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-card border border-line bg-green-50 p-6"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-green-900 text-paper">
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-xl text-green-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.body}</p>
                </article>
              );
            })}
          </div>

          <p className="mt-6 max-w-3xl text-sm italic text-ink-600">
            Dari penanganan yang reaktif menuju sistem yang antisipatif, terukur,
            dan berorientasi pada tingkat risiko.
          </p>
        </Container>
      </section>

      <section className="border-y border-line bg-green-50">
        <Container className="py-14 sm:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <SectionHeading
                index="02"
                eyebrow="FIFO vs risiko"
                title="Siapa dikeringkan lebih dulu?"
                description="Urutan kedatangan terasa adil, tetapi tidak melihat kondisi gabah. Bandingkan dua cara dengan data simulasi Tabel 1."
              />
              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  href="/prioritas"
                  className="inline-flex min-h-11 items-center gap-2 rounded-button bg-green-900 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-green-700"
                >
                  Coba simulator interaktif
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/kalkulator"
                  className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
                >
                  Hitung kapasitas
                </Link>
              </div>
            </div>
            <PriorityPreview />
          </div>
        </Container>
      </section>

      <section className="bg-paper">
        <Container className="py-14 sm:py-20">
          <SectionHeading
            index="03"
            eyebrow="Untuk siapa"
            title="Satu alur, tiga peran."
            description="Operator tetap memegang keputusan akhir. Platform memperkuat koordinasi dan membuat alasan giliran dapat dilihat bersama."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="flex flex-col rounded-card border border-line bg-green-50 p-6"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-green-100 text-green-900">
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-xl text-green-900">{item.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">
                    {item.description}
                  </p>
                  <Link
                    href={item.href}
                    className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
                  >
                    {item.cta}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="border-y border-line bg-green-50">
        <Container className="grid gap-8 py-14 lg:grid-cols-[1fr_1.1fr] lg:items-center sm:py-20">
          <div>
            <SectionHeading
              index="04"
              eyebrow="Dasbor transparansi"
              title="Angka agregat, tanpa data pribadi."
              description="Dasbor publik menampilkan ringkasan uji coba: gabah yang dikeringkan, waktu tunggu risiko tinggi, keterlayanan petani kecil, dan pemanfaatan mesin."
            />
            <Link
              href="/dasbor"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-button border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-100"
            >
              Lihat dasbor transparansi
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-card border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-green-900">Contoh ringkasan</p>
              <SimBadge label="Contoh data" />
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-green-50 p-4">
                <dt className="text-xs text-ink-600">Petani kecil terlayani</dt>
                <dd className="mt-1 text-2xl font-bold text-green-900">75%</dd>
              </div>
              <div className="rounded-xl bg-green-50 p-4">
                <dt className="text-xs text-ink-600">Median tunggu risiko tinggi</dt>
                <dd className="mt-1 text-2xl font-bold text-green-900">8,5 jam</dd>
              </div>
              <div className="rounded-xl bg-green-50 p-4">
                <dt className="text-xs text-ink-600">Slot batal dipakai ulang</dt>
                <dd className="mt-1 text-2xl font-bold text-green-900">4 slot</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink-600">
              Bukan hasil uji coba lapangan. Angka final menunggu data periode uji.
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-paper">
        <Container className="py-14 sm:py-20">
          <SectionHeading
            index="05"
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
                  className="rounded-card border border-line bg-green-50 p-5"
                >
                  <Icon className="size-6 text-green-700" strokeWidth={1.75} aria-hidden="true" />
                  <h3 className="mt-3 text-lg text-green-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{item.body}</p>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-green-900 text-paper">
        <Container className="flex flex-col gap-6 py-12 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-green-100">
              <Handshake className="size-4" aria-hidden="true" />
              Mulai dari rencana panen
            </p>
            <h2 className="mt-3 text-3xl text-paper sm:text-4xl">
              Siapkan giliran sebelum gabah tiba.
            </h2>
            <p className="mt-3 text-green-100">
              Isi rencana panen dari HP. Gapoktan dapat membantu bila Anda
              kesulitan. Operator akan mengukur kadar air saat gabah diterima.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/ajukan"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-paper px-6 py-3 font-semibold text-green-900 hover:bg-green-100"
            >
              Ajukan Pengeringan
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/faq"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-paper/40 px-6 py-3 font-semibold text-paper hover:bg-green-700"
            >
              Baca pertanyaan umum
            </Link>
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-green-50">
        <Container className="grid gap-4 py-8 text-sm text-ink-600 sm:grid-cols-3">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
            Uji coba dirancang untuk satu fasilitas dan 1–2 mesin.
          </p>
          <p className="flex items-start gap-2">
            <CalendarCheck className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
            Izin dan kriteria petani kecil ditetapkan sebelum periode layanan.
          </p>
          <p className="flex items-start gap-2">
            <Truck className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
            Giliran batal ditawarkan ke pemohon berikutnya yang siap kirim.
          </p>
        </Container>
      </section>
    </>
  );
}
