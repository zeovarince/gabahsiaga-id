# Supabase — Skema, Seed, dan Persiapan Koneksi

Folder ini berisi persiapan database GABAHSIAGA-ID. Aplikasi saat ini masih
berjalan dalam **mode demo** (data di `localStorage` browser). Setelah kredensial
Supabase tersedia, langkah di bawah menyiapkan skema nyata yang memetakan data
demo tersebut.

> Semua angka contoh adalah **Simulasi**. Jangan memakai data pribadi nyata di
> lingkungan demo.

## Isi folder

| File | Isi |
|---|---|
| `migrations/20261205000000_init.sql` | Enum, tabel master, permohonan, penerimaan, risiko, siklus, cuaca, audit, RLS, RPC `transition_request`, trigger tautan akun auth |
| `seed.sql` | Data contoh: 1 fasilitas, 1 mesin, 1 Gapoktan, 5 akun demo, 6 petani, kriteria/tarif/ambang risiko, 6 permohonan, penerimaan, penilaian risiko, 1 siklus, riwayat status |

## 1. Prasyarat

- Proyek Supabase (cloud) **atau** Supabase lokal via Docker.
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`supabase --version`).
- Node.js 20+ (sudah dipakai proyek Next.js ini).

## 2. Menghubungkan proyek

```bash
supabase login
supabase link --project-ref <project-ref>
```

`<project-ref>` adalah bagian sebelum `.supabase.co` pada Project URL.

Jika memakai Supabase lokal:

```bash
supabase start
```

## 3. Menjalankan migrasi + seed

**Cloud (disarankan saat pertama kali):**

```bash
supabase db push
```

Lalu jalankan seed lewat SQL Editor dashboard Supabase: buka
`supabase/seed.sql`, salin seluruh isinya, tempel, dan Run. Atau lewat `psql`
dengan connection string dari **Project Settings → Database**:

```bash
psql "<connection-string>" -f supabase/seed.sql
```

**Lokal:**

```bash
supabase db reset
```

`db reset` otomatis menjalankan semua migrasi lalu `seed.sql`.

> Seed memakai UUID tetap dan `on conflict do nothing`, jadi aman dijalankan
> ulang pada database demo. **Jangan** jalankan pada database produksi berisi
> data nyata.

## 4. Mengisi `.env.local`

Salin `.env.example` menjadi `.env.local`, lalu isi dari **Project Settings → API**:

```bash
# PowerShell
Copy-Item .env.example .env.local
```

| Variabel | Sumber | Catatan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Boleh di browser |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable key | Boleh di browser; dilindungi RLS |
| `SUPABASE_SECRET_KEY` | secret key | **Server saja**; elevated access |
| `SESSION_SECRET` | dibuat sendiri | Tanda tangan cookie sesi; acak 32 byte |

Kredensial proyek demo saat ini sudah disiapkan secara lokal di `.env`. Aplikasi
belum memakai Supabase; integrasi database/Auth tetap menjadi pekerjaan lanjutan.

Membuat `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 5. Autentikasi nomor HP + OTP

Skema menyediakan tautan `public.users.auth_user_id → auth.users.id`. Trigger
`on_auth_user_link_phone` mengisi tautan itu otomatis ketika akun Supabase Auth
dibuat dengan nomor HP yang sama.

Langkah di dashboard Supabase:

1. **Authentication → Providers → Phone**: aktifkan.
2. Hubungkan penyedia SMS (Twilio, Vonage, MessageBird, dsb.) atau gunakan
   **test OTP** untuk pengembangan.
3. Tambahkan nomor demo sebagai *test phone number* bila kuota SMS belum siap:
   - `081200000001` — petani
   - `081200000002` — Gapoktan
   - `081200000003` — operator
   - `081200000004` — admin
   - `081200000005` — pemantau
4. Pastikan OTP demo (mis. `123456`) hanya aktif di lingkungan non-produksi.

Catatan format nomor: aplikasi menormalkan `+62…`/`62…`/`8…` menjadi `08…`.
Kolom `users.phone` memakai `check (phone ~ '^08[0-9]{8,12}$')`.

## 6. Peran dan RLS

| Peran | Akses utama |
|---|---|
| `petani` | Permohonan miliknya; konfirmasi/batal lewat RPC |
| `gapoktan` | Anggota Gapoktannya; verifikasi petani kecil; ajukan atas nama anggota |
| `operator` | Permohonan fasilitasnya; penerimaan, ukur KA, siklus, cuaca |
| `admin` | Semua data; konfigurasi ber-versi; audit log |
| `pemantau` | Audit log dan data agregat; tanpa data pribadi |

Prinsip yang sudah diterapkan di migrasi:

- RLS aktif di semua tabel.
- `audit_log` **append-only**: `update`/`delete` diblokir trigger dan `revoke`.
- Transisi status hanya lewat `transition_request(...)`; status `terlewati`
  mewajibkan alasan.
- Kunci `service_role` tidak boleh dipakai di komponen client.
- Cuaca **tidak** masuk penilaian risiko; hanya `receipts.moisture_pct` dan
  waktu sejak panen selesai.

Fungsi bantu RLS: `current_app_user_id()`, `current_user_role()`,
`current_gapoktan_id()`, `can_access_request(uuid)`.

## 7. Verifikasi cepat setelah seed

Jalankan di SQL Editor:

```sql
-- Harus 6 permohonan demo
select code, status from public.requests order by code;

-- Harus 3 penilaian risiko, semuanya tanpa komponen cuaca
select r.code, a.risk, a.reasons
from public.risk_assessments a
join public.requests r on r.id = a.request_id
order by r.code;

-- Audit log terisi otomatis oleh trigger
select action, entity, entity_id from public.audit_log order by at desc limit 5;

-- Hanya satu konfigurasi risiko aktif
select version, active from public.risk_config;
```

Uji transisi (sebagai pengguna terautentikasi, bukan `postgres`):

```sql
select public.transition_request(
  '00000000-0000-4000-8000-000000000051',
  'terkonfirmasi',
  '00000000-0000-4000-8000-000000000011',
  'Konfirmasi petani (uji)'
);
```

## 8. Hubungan dengan mode demo aplikasi

| Data demo (`lib/demo`) | Tabel Supabase |
|---|---|
| `DemoRequest` | `requests` + `receipts` + `risk_assessments` + `request_events` |
| `DemoMember` | `farmers` (+ `small_farmer_verifications`) |
| `DemoVerification` | `small_farmer_verifications` |
| `DEMO_TARIFF` | `tariffs` |
| `SMALL_FARMER_CRITERIA` | `small_farmer_criteria` |
| `DEFAULT_RISK_CONFIG` | `risk_config` |
| Siklus / slot | `cycles`, `cycle_items`, `slot_offers` |

Saat integrasi nyata dikerjakan, ganti pemanggilan `lib/demo/store.ts` dengan
query Supabase di server action/route handler. Logika penilaian dan peringkat
tetap memakai `lib/scheduling` (fungsi murni) agar simulator publik dan
produksi menghasilkan urutan yang sama.

## 9. Masalah umum

| Gejala | Penyebab / solusi |
|---|---|
| `relation "auth.users" does not exist` | Dijalankan di database non-Supabase. Gunakan Supabase lokal/cloud. |
| `permission denied for table audit_log` | Normal: append-only. Jangan `update`/`delete`; baca lewat RLS admin/pemantau. |
| Seed gagal `duplicate key` | Database sudah berisi data dengan kode/UUID sama. Gunakan `supabase db reset` di lingkungan lokal. |
| OTP tidak terkirim | Penyedia SMS belum dikonfigurasi; pakai *test phone number* di dashboard. |
| `invalid_transition` | Status awal tidak mengizinkan transisi tersebut. Periksa state machine di migrasi. |
| Data tidak muncul di aplikasi | Aplikasi masih mode demo `localStorage`; integrasi Supabase belum diaktifkan sampai kredensial siap. |
