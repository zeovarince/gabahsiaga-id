# CLAUDE.md — Panduan untuk Agen Coding (GABAHSIAGA-ID)

Bangun **aplikasi web lengkap**, bukan landing page. Baca dokumen di folder ini sebelum menulis kode.

## Urutan baca
1. `README.md` — ringkasan esai & asumsi
2. `PRD.md` — apa yang dibangun, aturan bisnis §8
3. `SCHEDULING_RULES.md` — logika inti (sumber kebenaran)
4. `ARCHITECTURE.md` — stack, skema, API, state machine
5. `DESIGN.md` — token, halaman, komponen
6. `CONTENT.md` — semua teks UI
7. `METRICS.md`, `BACKLOG.md`, `TASKS.md` (urutan kerja)

## Aturan yang tidak boleh dilanggar
- **Risiko mendahului status petani kecil.** Petani kecil hanya memutus keseimbangan pada risiko setara. Tidak ada kuota atau slot tetap.
- Comparator: risiko ↓ → petani kecil → lama sejak panen ↓ → waktu tiba ↑ → id.
- Test wajib: data Tabel 1 → urutan **C, F, A, B, E, D** (FIFO: A, B, C, D, E, F).
- Kalkulator: 70 t ÷ 3,5 t = 20 siklus × 12 j = 240 j ≈ 10 hari.
- Sistem **merekomendasikan**; operator **mengesahkan**. Penyimpangan wajib beralasan.
- Cuaca hanya sinyal antisipasi; **tidak** masuk rumus risiko.
- Ambang, kriteria petani kecil, tarif, TTL = **konfigurasi ber-versi**, bukan konstanta kode.
- `lib/scheduling` = fungsi murni (tanpa DB/jaringan), dipakai bersama simulator publik.
- Perubahan status hanya lewat `transition()`; setiap transisi menulis `audit_log` (append-only).
- Semua teks pengguna Bahasa Indonesia sederhana; ambil dari `CONTENT.md`.
- Data simulasi **selalu** berlabel "Simulasi".

## Jangan
- Jangan menebak struktur API BMKG. Verifikasi ke dokumentasi resmi dulu, lalu tulis klien.
- Jangan menampilkan nomor HP, lokasi presisi, atau data individu di halaman publik.
- Jangan mengarang data statistik atau klaim dampak. Angka resmi hanya dari esai/sumbernya.
- Jangan memakai warna saja untuk status; selalu ikon + teks.
- Jangan menambah dependensi berat di rute petani (anggaran ≤ 150 KB).
- Jangan menambah fitur pembayaran online atau marketplace.

## Standar
- TypeScript strict, Zod untuk validasi (klien + server), RBAC di server.
- Mobile-first 360 px; teks petani ≥ 18 px; target sentuh ≥ 48 px; WCAG 2.2 AA.
- Commit kecil; PR menyertakan test dan pembaruan dokumen bila perilaku berubah.

## Definisi selesai fitur
Test hijau · a11y dicek · audit log tertulis · teks dari `CONTENT.md` · dokumen diperbarui.

## Stack
Next.js (TypeScript) + Supabase (Postgres, Auth, RLS, pg_cron). Aturan akses lewat RLS; operasi atomik lewat fungsi Postgres (RPC). Kunci `service_role` hanya di server.

## Mulai dari mana
Ikuti `TASKS.md` berurutan, mulai Tahap 1 (`lib/scheduling` + test), lalu Tahap 2 (situs publik + simulator /prioritas).

## Bila ragu
Tanyakan pada tim; jangan mengisi celah dengan asumsi diam-diam. Catat sebagai **[ASUMSI]** di dokumen terkait dan lanjutkan dengan nilai yang dapat dikonfigurasi.
