# GABAHSIAGA-ID

> Platform penjadwalan pengeringan gabah berbasis risiko mutu untuk melindungi akses petani kecil.
> Sumber: esai TEKTEN SPECTRA 2026 (subtema Teknologi Pascapanen dan Pengolahan Hasil Pertanian), Universitas Trunojoyo Madura.

Stack: **Next.js 16 (TypeScript) + Tailwind CSS 4 + Supabase (rencana)**.
Sumber kebenaran produk ada di [`gabahsiaga-docs/`](gabahsiaga-docs/README.md).

## Ringkasan pemahaman esai

**Masalah.** Saat panen raya, gabah basah menumpuk di fasilitas pengering yang kapasitasnya terbatas. Antrean umumnya FIFO (siapa datang dulu), padahal gabah yang lebih basah dan lebih lama menunggu sejak panen lebih cepat turun mutunya. Petani kecil berisiko tersisih ketika permintaan melampaui kapasitas.

Ilustrasi esai (Karangpetir, Banyumas): 70 ton ÷ 3,5 ton/siklus = 20 siklus × 12 jam = 240 jam ≈ 10 hari non-stop.

**Solusi.** Satu platform web (tanpa instal aplikasi) yang menghubungkan tiga hal dalam satu mekanisme penjadwalan:

1. **Rencana panen + prakiraan cuaca BMKG** → operator memperkirakan volume dan waktu pasokan, lalu menyiapkan kapasitas lebih awal.
2. **Penilaian risiko mutu** (kadar air terukur + lama waktu sejak panen selesai) → kategori Tinggi / Sedang / Rendah. Risiko lebih tinggi didahulukan. Pada risiko setara, **petani kecil diprioritaskan** (tanpa kuota atau slot tetap).
3. **Daftar tunggu & realokasi slot** → slot batal atau tidak terkonfirmasi ditawarkan kembali ke pemohon berikutnya yang siap kirim, dengan urutan prioritas yang sama.

**Pengguna:** Petani, Gapoktan (pendamping dan verifikator petani kecil), Operator pengering (penerimaan, ukur kadar air, pengesahan jadwal). Operator adalah petugas yang sudah ada, tanpa rekrutmen baru.

**Prinsip penting dari esai:**
- Platform *tidak menggantikan* pengelola pengering, hanya menguatkan koordinasi dan penentuan giliran.
- Keputusan akhir tetap di **operator** (sistem memberi *rekomendasi* urutan).
- Cuaca = sinyal antisipasi, bukan pengganti pengukuran gabah.
- Ambang risiko, kriteria petani kecil, dan batas waktu konsolidasi **belum final**: harus dapat dikonfigurasi dan diuji selama uji coba.
- Harus tahan keterbatasan sinyal: pendampingan Gapoktan dan formulir cadangan.
- Evaluasi lewat 11 indikator (lihat `METRICS.md`).

## Apa maksud "bukan sekadar landing page"

Prototipe di esai (gabahsiagaid.tiiny.site) baru berupa beranda statis dan mockup. Versi ini dirancang sebagai **aplikasi web lengkap** dengan lima lapisan:

| Lapisan | Isi |
|---|---|
| Situs publik | Beranda, Tentang, Solusi, Cara Kerja, Prioritas (simulator FIFO vs GABAHSIAGA), Kalkulator Kapasitas, Dasbor Transparansi publik, FAQ |
| Portal Petani | Ajukan pengeringan, lacak status, jadwal giliran, estimasi biaya, riwayat |
| Portal Gapoktan | Bantu pengajuan, verifikasi petani kecil, pantau anggota |
| Dasbor Operator | Antrean, cuaca, penerimaan + ukur kadar air, rekomendasi prioritas, penjadwalan siklus, daftar tunggu, hasil pengeringan |
| Admin Pengelola | Konfigurasi ambang risiko, kriteria petani kecil, tarif, mesin, laporan evaluasi, audit log |

## Daftar dokumen

| File | Isi | Untuk siapa |
|---|---|---|
| `PRD.md` | Tujuan, persona, ruang lingkup, kebutuhan fungsional/non-fungsional, user story, kriteria penerimaan | Tim, dosen/juri, developer |
| `DESIGN.md` | Sistem desain (warna, tipografi, komponen), arsitektur informasi, wireframe teks tiap halaman, UX untuk petani | Desainer, front-end |
| `ARCHITECTURE.md` | Tech stack, model data, state machine, API, integrasi BMKG, keamanan, deployment | Developer |
| `SCHEDULING_RULES.md` | Spesifikasi algoritma risiko dan prioritas, edge case, test fixture dari Tabel 1 esai | Developer, akademisi |
| `CONTENT.md` | Teks Bahasa Indonesia untuk halaman publik, FAQ, microcopy status | Penulis konten, front-end |
| `METRICS.md` | 11 indikator evaluasi dan cara menghitungnya dari data sistem | Tim riset, data |
| `BACKLOG.md` | Epic, sprint, user story, pemetaan ke roadmap 12 bulan | PM, developer |
| `TASKS.md` | Tahapan pengerjaan fitur (6 tahap) dengan gerbang "Selesai bila" | Semua |
| `CLAUDE.md` | Instruksi untuk agen coding agar membangun sesuai dokumen | Claude Code / AI coding |

## Asumsi dan hal terbuka (perlu keputusan tim)

Dokumen ini menandai asumsi dengan **[ASUMSI]**. Yang terbesar:

1. Nilai ambang risiko default (mis. kadar air ≥ 24% = tinggi) diselaraskan dengan angka di prototipe, tetapi **belum tervalidasi akademisi**. Dibuat konfigurabel.
2. Kriteria petani kecil (luas lahan / volume panen) ditetapkan lokal. Default sistem hanya placeholder.
3. Tarif pengeringan, batas waktu tunggu konsolidasi, dan batas waktu konfirmasi slot belum ditentukan di esai.
4. Esai belum membahas **risiko starvation** (gabah risiko rendah yang terus tergeser). Usulan penanganannya ada di `SCHEDULING_RULES.md` §7 sebagai opsi.
5. Detail endpoint API BMKG harus diverifikasi ke dokumentasi resmi sebelum implementasi.
6. Kebijakan data pribadi (nomor HP, lokasi lahan) perlu persetujuan pengguna dan keputusan retensi.

## Catatan data pribadi

Dokumen ini sengaja **tidak** memuat NIM atau nomor kontak anggota tim dari esai. Cukup tambahkan di halaman Tentang bila tim setuju.

## Status pengerjaan

| Tahap | Status | Hasil |
|---|---|---|
| Setup | ✅ Selesai | Next.js, TypeScript strict, Tailwind, token desain, Vitest |
| 1 — Mesin Penjadwalan | ✅ Selesai | `lib/scheduling` murni + 56 test (Tabel 1, T1–T8) |
| 2 — Situs Publik | ✅ Selesai | Beranda, Cara Kerja, Prioritas, Kalkulator, Solusi, Tentang, FAQ, Referensi, Dasbor |
| 3 — Petani & Gapoktan | ✅ Demo | Login OTP demo, wizard 4 langkah, status, lacak, verifikasi Gapoktan; kode desa demo memakai ADM4 |
| 4 — Cuaca & Operator | ✅ Demo | BMKG, penerimaan, pengukuran, risiko, proyeksi |
| 5 — Penjadwalan & Slot | ✅ Demo | Papan siklus, konfirmasi, pengeringan, daftar tunggu, tawaran ulang |
| 6 — Admin & Evaluasi | ✅ Demo | Pengaturan versi, evaluasi M1–M11, CSV, survei, riwayat |

> **Mode saat ini: demo.** Tahap 3–6 berjalan tanpa Supabase: sesi ditandatangani
> di cookie httpOnly, data permohonan/verifikasi disimpan di `localStorage`
> browser. Skema Supabase (migrasi + seed + RLS + RPC) sudah disiapkan di
> [`supabase/`](supabase/README.md) dan menunggu kredensial proyek.

## Akun demo

OTP selalu **`123456`** di mode demo.

| Nomor HP | Peran | Nama |
|---|---|---|
| `081200000001` | Petani | Slamet Riyadi |
| `081200000002` | Gapoktan | Siti Aminah |
| `081200000003` | Operator | Andi Pratama |
| `081200000004` | Admin | Rina Wulandari |
| `081200000005` | Pemantau | Dinas Pertanian |

Nomor yang tidak dikenal akan masuk sebagai petani demo. Data petani/Gapoktan
dan halaman `/lacak` hanya terbaca pada browser yang sama karena masih memakai
`localStorage`.

## Supabase (kredensial siap, integrasi belum aktif)

Kredensial lokal disimpan di `.env` (diabaikan Git), tetapi alur aplikasi tetap
berjalan dalam mode demo `localStorage`. Yang sudah ada:

- `supabase/migrations/20261205000000_init.sql` — enum, tabel master,
  permohonan, penerimaan, risiko, siklus, cuaca, audit log append-only, RLS,
  RPC `transition_request`, dan trigger tautan `auth.users` ↔ nomor HP.
- `supabase/seed.sql` — data contoh lima peran, enam petani, enam permohonan,
  penilaian risiko, siklus, dan riwayat status.
- `.env.example` — daftar variabel lingkungan yang dibutuhkan.
- `supabase/README.md` — langkah `supabase link`/`db push`/`db reset`, pengaturan
  OTP SMS, verifikasi RLS, dan pemetaan data demo → tabel.

Untuk menyiapkan perangkat lain, salin `.env.example` menjadi `.env.local` dan
isi variabelnya. Jangan commit file `.env*`.

## Menjalankan

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm test` | Unit test Vitest |
| `npm run test:watch` | Test mode pantau |
| `npm run typecheck` | TypeScript tanpa emit |
| `npm run lint` | ESLint |

## Struktur

```
app/                  # App Router: halaman dan layout
  (publik)/           # Beranda, Tentang, Solusi, Cara Kerja, Prioritas, Kalkulator, FAQ, Referensi
  (auth)/             # Masuk, verifikasi OTP
  petani/             # Portal Petani (dashboard, ajukan, permohonan)
  gapoktan/           # Portal Gapoktan (anggota, ajukan, verifikasi, permohonan)
  operator/           # Ikhtisar, penerimaan, jadwal, daftar tunggu, cadangan
  admin/              # Pengaturan, evaluasi, CSV, survei, riwayat demo
components/           # UI publik, form, dan portal
lib/scheduling/       # Fungsi murni (tanpa DB/jaringan) — sumber kebenaran logika
  types.ts            # Risk, Lot, Config, Machine, Cycle
  config.ts           # Ambang default + validasi ber-versi
  risk.ts             # assessRisk, riskByMoisture, riskByElapsed
  rank.ts             # rankLots, comparator resmi, rankByArrival
  capacity.ts         # capacityEstimate (Karangpetir)
  cycles.ts           # planCycles (muatan, selisih KA, konsolidasi, terlewati)
  waitlist.ts         # nextOnWaitlist + filter kandidat
  explain.ts          # “Mengapa giliran saya?”
  fixtures.ts         # Data Tabel 1 + preset Karangpetir
lib/auth/             # Sesi cookie, OTP demo, peran
lib/demo/             # Store localStorage + seed demo
lib/domain/           # Tipe permohonan, status, format tanggal
supabase/             # Migrasi, seed, panduan koneksi (belum aktif)
tests/scheduling/     # Unit test mesin penjadwalan (Vitest)
tests/demo/           # Unit test store demo (localStorage tiruan)
gabahsiaga-docs/      # PRD, desain, arsitektur, aturan, metrik, backlog, tugas
```

> Catatan Next.js 16: rute yang membaca cookie/`searchParams`/`params` mengekspor
> `export const instant = false` agar `cacheComponents` tidak memblokir
> prerender produksi. Jangan hapus tanpa memeriksa build.

## Aturan inti yang sudah dijaga test

- Risiko mendahului status petani kecil. Petani kecil hanya memutus keseimbangan pada risiko sama.
- Comparator: risiko ↓ → petani kecil → lama sejak panen ↓ → waktu tiba ↑ → id.
- Tabel 1 menghasilkan **C, F, A, B, E, D** (FIFO: A, B, C, D, E, F).
- Karangpetir: 70 ton ÷ 3,5 ton = 20 siklus × 12 jam = 240 jam ≈ 10 hari.
- Cuaca tidak masuk rumus risiko.
- Ambang risiko adalah konfigurasi ber-versi, bukan konstanta tersebar.
- Lot tanpa kadar air tidak masuk peringkat (status “Perlu ukur KA”).
- Rekomendasi sistem; operator mengesahkan.

## Catatan asumsi

Nilai ambang risiko (24% / 20% / 24 jam / 12 jam) berasal dari `SCHEDULING_RULES.md` dan masih berlabel **[ASUMSI]**. Semua nilai dapat dikonfigurasi per versi; jangan menanamnya sebagai konstanta di komponen UI.
