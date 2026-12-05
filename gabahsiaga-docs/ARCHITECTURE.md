# ARCHITECTURE — GABAHSIAGA-ID

Gambar 1 esai: **User → Web Form → API → Backend Server → Database → Admin Dashboard**, ditambah integrasi BMKG. Dokumen ini menerjemahkannya menjadi arsitektur yang dapat dibangun.

## 1. Gambaran

```
 Petani / Gapoktan / Operator / Admin / Publik  (browser HP atau laptop)
                │  HTTPS
        ┌───────▼──────────────────────────────┐
        │  Web app (Next.js, App Router)        │  SSR halaman publik, UI portal
        │  • Situs publik  • Portal Petani      │
        │  • Gapoktan      • Dasbor Operator    │
        │  • Admin                              │
        └───────┬──────────────────────────────┘
                │ Route Handlers / Server Actions (REST/JSON, Zod)
        ┌───────▼──────────────┐     ┌────────────────────────┐
        │  Domain layer         │────▶│  lib/scheduling (murni) │  risiko, peringkat, siklus
        │  (services, RBAC)     │     └────────────────────────┘
        └───┬───────────┬──────┘
            │           │ jadwal (cron)
   ┌────────▼───┐  ┌────▼────────────┐   ┌──────────────────┐
   │ PostgreSQL │  │ Job runner       │──▶│ BMKG Prakiraan    │
   │ (+ audit)  │  │ (cuaca, tawaran, │   │ Cuaca Terbuka API │
   └────────────┘  │  kedaluwarsa)    │   └──────────────────┘
                   └─────────────────┘   ┌──────────────────┐
                                    ────▶│ Notifikasi (WA   │
                                         │ link / SMS / e-m)│
                                         └──────────────────┘
```

## 2. Stack yang direkomendasikan

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | **Next.js (TypeScript)** | SSR untuk publik cepat, satu basis kode untuk UI + API |
| UI | Tailwind CSS + shadcn/ui (Radix) + Lucide | Cepat, aksesibel, token mudah dipetakan ke `DESIGN.md` |
| Form & validasi | React Hook Form + **Zod** (skema dipakai klien & server) | Satu sumber validasi |
| Backend & data | **Supabase** (PostgreSQL terkelola) + `@supabase/supabase-js` / `@supabase/ssr` | Satu layanan untuk DB, auth, RLS, jadwal job, realtime. Transaksi alokasi slot lewat fungsi SQL (RPC) |
| Auth | **Supabase Auth** (OTP nomor HP; cadangan: email / kode permohonan) | Petani tanpa kata sandi. *OTP SMS butuh penyedia SMS (mis. Twilio) berbayar, jadi cek anggaran* |
| Otorisasi | **Row Level Security (RLS)** per peran + `facility_id` | Pagar akses di level database, bukan hanya UI |
| Job terjadwal | `pg_cron` + Supabase Edge Functions | Tarik cuaca BMKG, kedaluwarsa slot, tawaran |
| Realtime | Supabase Realtime | Antrean operator dan status petani ter-update langsung |
| Grafik | Recharts atau uPlot (ringan) | Dasbor, tabel alternatif |
| Uji | Vitest (unit, wajib `lib/scheduling`), Playwright (E2E), axe (a11y) | |
| Hosting | Vercel (Next.js) + Supabase | Biaya rendah untuk uji coba |
| Observability | Log terstruktur + Sentry | |

**Keputusan: Next.js + Supabase.** Tetap simpan `lib/scheduling` sebagai fungsi TypeScript murni (tanpa akses Supabase) agar mudah diuji dan dipakai simulator publik. Skema dikelola sebagai migrasi SQL di `supabase/migrations/`. Operasi yang harus atomik (alokasi slot, tawaran, `transition()`) dibuat sebagai fungsi Postgres (RPC) agar tidak terjadi *race condition* saat dua operator bekerja bersamaan. Kunci `service_role` hanya dipakai di server, tidak pernah di browser.

## 3. Struktur repositori

```
gabahsiaga-id/
├─ app/
│  ├─ (publik)/ page.tsx, tentang, solusi, cara-kerja, prioritas, kalkulator, dasbor, faq
│  ├─ (auth)/ masuk, verifikasi
│  ├─ petani/ ajukan, permohonan/[id]
│  ├─ gapoktan/ anggota, verifikasi
│  ├─ operator/ ikhtisar, antrean, penerimaan, penjadwalan, tunggu, hasil, cadangan
│  ├─ admin/ aturan, fasilitas, pengguna, evaluasi, audit
│  └─ api/ ...
├─ lib/
│  ├─ scheduling/   # fungsi murni + test (SCHEDULING_RULES.md)
│  ├─ bmkg/         # klien + cache + normalisasi
│  ├─ notify/
│  ├─ auth/ rbac.ts
│  └─ metrics/      # query M1–M11
├─ supabase/ migrations/, seed.sql, functions/ (Edge Functions)
├─ components/ ui/, domain/
├─ docs/            # dokumen ini
└─ tests/
```

## 4. Model data

Semua tabel punya `id (uuid)`, `created_at`, `updated_at`; tabel multi-fasilitas membawa `facility_id`.

| Tabel | Kolom penting |
|---|---|
| `facilities` | name, adm4_code, address, operating_hours |
| `machines` | facility_id, name, capacity_kg, cycle_hours_default, min_load_kg, active |
| `machine_availability` | machine_id, start_at, end_at (jam operasi rencana) |
| `users` | name, phone (unik), role (`petani\|gapoktan\|operator\|admin\|pemantau`), gapoktan_id?, active |
| `gapoktans` | name, village, adm4_code |
| `farmers` | user_id?, name, phone, gapoktan_id?, adm4_code, land_area_ha?, typical_harvest_kg? |
| `small_farmer_criteria` | period_id, max_land_area_ha?, max_harvest_kg?, version, decided_by (gapoktan/penyuluh/pengelola), published_at |
| `small_farmer_verifications` | farmer_id, criteria_id, is_small, verified_by (gapoktan), recorded_by (operator), note, verified_at |
| `requests` | code (`GS-…`), farmer_id, facility_id, field_adm4, harvest_plan_at, est_weight_kg, ready_at, service_needs, assisted_by (null\|gapoktan_user_id), status, est_cost_idr, created_by |
| `receipts` | request_id, arrived_at, harvest_done_at, actual_weight_kg, moisture_pct, sample_note, device_id, recorded_by |
| `risk_config` | version, moist_high, moist_med, hours_high, hours_med, active_from |
| `risk_assessments` | request_id, risk, reasons[], config_version, computed_at |
| `cycles` | machine_id, planned_start, planned_end, status, load_kg |
| `cycle_items` | cycle_id, request_id, rank_at_plan, weight_kg, position |
| `schedule_changes` | request_id, from_cycle?, to_cycle?, reason, by_user, at |
| `slots` / `slot_offers` | slot (=cycle capacity), released_at, offered_to_request_id, offered_at, ttl_at, outcome (`diterima\|ditolak\|kedaluwarsa`) |
| `dry_runs` | cycle_id/request_id, started_at, finished_at, final_weight_kg, final_moisture_pct, target_moisture_pct |
| `quality_samples` | request_id, before_yellow_pct?, after_yellow_pct? |
| `weather_snapshots` | adm4_code, fetched_at, payload (jsonb), valid_from, valid_to |
| `weather_alerts` | request_id/adm4_code, window, kind (`hujan`), reviewed_by?, reviewed_at?, action_note? |
| `notifications` | user_id/phone, channel, template, payload, sent_at, status |
| `request_events` | request_id, type, actor, at, meta (UI timing untuk M10) |
| `audit_log` | actor_id, action, entity, entity_id, before, after, reason, at, ip (append-only) |
| `net_return_samples` | period, local_price_gkp, local_price_gkg, costs… (opsional untuk M11) |

**Indeks:** `requests(status, facility_id)`, `receipts(request_id)`, `cycles(machine_id, planned_start)`, `weather_snapshots(adm4_code, fetched_at desc)`.
**Integritas:** `audit_log` hanya INSERT (revoke UPDATE/DELETE); penyimpangan peringkat → `schedule_changes.reason NOT NULL`.

## 5. State machine permohonan

```
 draft ─▶ diajukan ─▶ menunggu_penerimaan ─▶ diterima ─▶ dinilai ─▶ terjadwal ─▶ terkonfirmasi ─▶ berjalan ─▶ selesai
              │               │                                    │              │
              │               └─────────────── dibatalkan ◀────────┴──────────────┤
              │                                                    │              │
              └──────────────────────────────▶ daftar_tunggu ◀─────┘     terlewati (alasan wajib) ─▶ kembali ke dinilai/terjadwal
```

| Transisi | Pelaku | Syarat |
|---|---|---|
| diajukan → menunggu_penerimaan | operator | Fasilitas belum dapat menerima |
| → diterima | operator | Nomor cocok, berat & waktu tiba tercatat |
| diterima → dinilai | sistem | KA terukur ada |
| dinilai → terjadwal | operator | Alokasi siklus; alasan bila menyimpang dari rekomendasi |
| terjadwal → terkonfirmasi | petani/operator | Sebelum `CONFIRM_DEADLINE`; biaya final dikonfirmasi setelah timbang |
| terjadwal/terkonfirmasi → daftar_tunggu | sistem/operator | Slot dilepas, kelas tawaran |
| * → dibatalkan | petani/operator | Slot dilepas → tawaran ulang |
| terkonfirmasi → berjalan → selesai | operator | Catat waktu & hasil |

Perubahan status dilakukan di satu fungsi `transition(request, to, actor, reason?)` yang memeriksa tabel di atas, menulis `audit_log`, dan memicu notifikasi.

## 6. API (ringkas)

Semua JSON, divalidasi Zod, otorisasi RBAC server-side.

| Metode & path | Peran | Fungsi |
|---|---|---|
| `POST /api/requests` | petani, gapoktan | Buat pengajuan |
| `GET /api/requests?mine=1` · `GET /api/requests/:id` | petani/gapoktan | Daftar & detail (+ "mengapa giliran saya") |
| `GET /api/track?code=&phone=` | publik terbatas | Lacak tanpa akun |
| `POST /api/requests/:id/confirm` · `/cancel` | petani/operator | Konfirmasi / batalkan |
| `GET /api/operator/queue` | operator | Antrean + peringkat + alasan |
| `POST /api/operator/receipts` | operator | Penerimaan & ukur KA → memicu penilaian |
| `GET /api/operator/plan` | operator | Rekomendasi `planCycles` |
| `POST /api/operator/cycles` · `PATCH /api/operator/cycles/:id` | operator | Susun/ubah siklus (alasan wajib bila menyimpang) |
| `POST /api/operator/cycles/:id/start` · `/finish` | operator | Mulai/selesai + hasil |
| `POST /api/operator/slots/:id/offer` | operator | Tawarkan manual |
| `POST /api/offers/:id/accept` · `/decline` | petani | Jawab tawaran |
| `POST /api/gapoktan/verifications` | gapoktan | Verifikasi petani kecil |
| `GET/PUT /api/admin/risk-config` · `/criteria` · `/tariffs` | admin | Konfigurasi ber-versi |
| `GET /api/weather?adm4=` | operator | Prakiraan ter-cache |
| `GET /api/public/stats` | publik | Agregat anonim (dasbor transparansi) |
| `GET /api/admin/metrics?from=&to=` · `GET /api/admin/export/:name` | admin/pemantau | M1–M11, CSV |
| `POST /api/sim/rank` | publik | Simulator (menjalankan `rankLots`, tanpa data nyata) |

**Konvensi galat:** `{ error: { code, message_id, field? } }` dengan `message_id` Bahasa Indonesia ramah.

## 7. Integrasi BMKG

> Esai menyebut data prakiraan cuaca terbuka BMKG berdasarkan **kode wilayah administrasi tingkat desa/kelurahan (ADM4)**, 3 hari ke depan, interval 3 jam (BMKG, 2025; `data.bmkg.go.id/prakiraan-cuaca`).

- **[VERIFIKASI]** Konfirmasi URL endpoint, parameter `adm4`, format respons, batas laju, dan syarat atribusi di dokumentasi BMKG sebelum membuat klien. Jangan menebak struktur payload.
- Klien `lib/bmkg`: ambil per ADM4 unik (gabungkan lahan petani + fasilitas), simpan mentah di `weather_snapshots`, normalisasi ke `{ time, weather_code, rain: boolean, temp }`.
- Penjadwal: ambil ulang tiap beberapa jam (parameter) dan saat permohonan baru dengan ADM4 baru.
- **Degradasi anggun:** bila gagal → tampilkan snapshot terakhir dengan cap "diperbarui X jam lalu"; jangan memblokir pengajuan/penjadwalan.
- Pembuat peringatan: jendela panen/kirim (`harvest_plan_at`, `ready_at` ± margin) yang beririsan dengan slot `rain=true` → `weather_alerts`.
- Atribusi BMKG di UI sesuai ketentuan.
- Cuaca **tidak** masuk rumus risiko. Hanya sinyal antisipasi (sesuai esai).

## 8. Notifikasi

| Peristiwa | Penerima | Kanal MVP |
|---|---|---|
| Pengajuan diterima (+ no. GS) | petani | tampilan + tautan WA |
| Waktu penerimaan dikonfirmasi / menunggu | petani | WA link / SMS |
| Jadwal ditetapkan / **berubah + alasan** | petani | WA link / SMS |
| Slot ditawarkan (TTL) | petani berikutnya | WA link / SMS, + telepon operator |
| Peringatan hujan | operator | in-app |
| Selesai + hasil | petani | WA link / SMS |

MVP: tautan `wa.me` berisi teks siap kirim (operator/Gapoktan menekan kirim) + SMS gateway opsional. WA Business API di pasca-MVP. Semua notifikasi disimpan di `notifications` (untuk audit dan metrik).

## 9. Ketahanan offline / sinyal lemah

- Formulir pengajuan: simpan draf di `IndexedDB`; kirim ulang otomatis (Background Sync bila ada) dengan **idempotency key**.
- Status permohonan terakhir di-cache (service worker, *stale-while-revalidate*).
- Operator: antrean tindakan lokal (penerimaan, KA, selesai) dikirim ulang; menyimpan `occurred_at` (waktu kejadian) terpisah dari `recorded_at`.
- Cadangan kertas: PDF formulir cetak + layar entri susulan (`DESIGN.md` §7.6).
- Anggaran performa halaman petani ≤ 150 KB; tanpa pustaka besar di rute petani.

## 10. Keamanan & privasi

- RBAC di server (bukan hanya UI); data operator terbatas per `facility_id`.
- OTP dibatasi laju; kode permohonan acak (≥ 8 karakter) + nomor HP untuk lacak tanpa akun.
- Data pribadi minimum: nama, HP, ADM4 (desa); alamat lahan presisi tidak wajib.
- Dasbor publik: agregat, sembunyikan sel < k (mis. 5) agar tidak mengidentifikasi individu.
- Enkripsi saat transit & disimpan; backup harian; retensi data ditetapkan pengelola.
- Persetujuan eksplisit di formulir (tujuan pemakaian, kontak, riset evaluasi anonim).
- Log audit append-only; operator tidak dapat menghapus riwayat.
- Perlindungan umum: CSRF, CSP, header keamanan, sanitasi input, batas ukuran.
- Perhatikan UU Pelindungan Data Pribadi (UU PDP) dalam kebijakan privasi. Minta tinjauan hukum kampus/mitra.

## 11. Deployment & lingkungan

| Env | Tujuan | Data |
|---|---|---|
| `local` | Pengembangan | Seed simulasi (Tabel 1 + Karangpetir) |
| `staging` | Uji tim & pelatihan operator | Simulasi berlabel |
| `production` | Uji coba lapangan | Data nyata |

CI: lint → tipe → unit (`lib/scheduling` wajib 100% cabang kritis) → E2E (alur penuh) → axe → Lighthouse (anggaran) → deploy. Migrasi DB ter-versi. Variabel rahasia di secret manager.

**Seed demo:** 1 fasilitas, 2 mesin (3,5 t/siklus, 12 j), 1 Gapoktan, 3 operator/Gapoktan/petani, 6 permohonan Tabel 1, label "SIMULASI".

## 12. Keputusan arsitektur (ADR singkat)

| # | Keputusan | Alasan | Konsekuensi |
|---|---|---|---|
| ADR-1 | Monolit Next.js | Tim kecil, 1 fasilitas | Pisahkan modul domain agar mudah dipecah |
| ADR-2 | `lib/scheduling` murni & dibagi dengan simulator publik | Satu sumber kebenaran, mudah diuji | Tidak boleh ada akses DB di dalamnya |
| ADR-3 | Rekomendasi ≠ keputusan | Sesuai esai: operator mengesahkan | Perlu alur override + alasan |
| ADR-4 | Konfigurasi ber-versi | Ambang dan kriteria akan diuji | Setiap penilaian menyimpan versi |
| ADR-5 | Tanpa pembayaran online | Di luar lingkup esai | Estimasi + konfirmasi biaya saja |
| ADR-6 | PWA ringan, bukan aplikasi native | "Tanpa instal aplikasi" | Batasan fitur perangkat dapat diterima |
| ADR-7 | Supabase sebagai backend (DB + Auth + RLS + cron) | Cepat dibangun, tim kecil | Ketergantungan vendor dibatasi: logika inti di `lib/scheduling`, skema di migrasi SQL standar |
