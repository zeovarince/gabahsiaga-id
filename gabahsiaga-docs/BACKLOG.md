# BACKLOG — Epic, Sprint, dan Pemetaan Roadmap

Estimasi: S ≈ 1–2 hari, M ≈ 3–5 hari, L ≈ 1–2 minggu (satu pengembang). Prioritas P0/P1/P2 dari `PRD.md`.

## Pemetaan ke roadmap esai

| Tahap esai | Bulan | Isi pengembangan |
|---|---|---|
| 1 Persiapan | 1–2 | Dokumen ini divalidasi; keputusan pertanyaan terbuka; baseline data FIFO |
| 2 Rancangan sistem & aturan | 3–4 | Finalisasi `SCHEDULING_RULES`, kriteria petani kecil, desain UI (`DESIGN.md`) |
| 3 Prototipe | 5–6 | Sprint 0–5 di bawah |
| 4 Pelatihan & uji coba | 7–8 | Sprint 6 + dukungan lapangan |
| 5 Evaluasi | 9–10 | Sprint 7 + perbaikan |
| 6 Perluasan | 11–12 | Multi-fasilitas (P2) |

## Epic

| ID | Epic | Isi utama |
|---|---|---|
| E0 | Fondasi | Repo, CI, desain token, DB, auth/RBAC, seed |
| E1 | Mesin Penjadwalan | `lib/scheduling` + test Tabel 1 |
| E2 | Situs Publik | Beranda, Cara Kerja, Prioritas (simulator), Kalkulator, FAQ, Tentang |
| E3 | Pengajuan Petani | Wizard, nomor GS, lacak, draf offline |
| E4 | Gapoktan | Pendampingan, verifikasi petani kecil |
| E5 | Cuaca BMKG | Klien, cache, peringatan, proyeksi pasokan |
| E6 | Operasi Operator | Antrean, penerimaan, risiko, penjadwalan, hasil |
| E7 | Slot & Daftar Tunggu | Pelepasan, tawaran, TTL, kedaluwarsa |
| E8 | Notifikasi & Audit | Template, WA link/SMS, audit log |
| E9 | Admin & Evaluasi | Konfigurasi ber-versi, 11 indikator, ekspor |
| E10 | Kualitas | A11y, performa, keamanan, pelatihan, dokumentasi |

## Sprint (2 minggu)

### Sprint 0 — Fondasi (E0)
- [P0·M] Inisialisasi Next.js + TS + Tailwind + shadcn; token warna/tipografi dari `DESIGN.md`
- [P0·M] Skema DB + migrasi + seed demo (Tabel 1 + Karangpetir)
- [P0·M] Auth OTP + RBAC lima peran
- [P0·S] CI (lint, tipe, unit), staging

### Sprint 1 — Mesin & Simulator (E1, sebagian E2)
- [P0·L] `assessRisk`, `rankLots`, `capacityEstimate` + unit test T1–T8
- [P0·M] `planCycles` (greedy, kendala muatan/KA) + test
- [P0·M] Halaman **Prioritas** (simulator FIFO vs GABAHSIAGA, animasi)
- [P0·S] **Kalkulator Kapasitas** + preset Karangpetir

### Sprint 2 — Situs Publik (E2)
- [P0·M] Layout publik, header/footer, Beranda lengkap
- [P0·M] Cara Kerja (stepper), Solusi, Tentang (pentahelix, roadmap)
- [P0·S] FAQ, Referensi, SEO/OG
- [P1·M] Dasbor Transparansi (data seed dulu)

### Sprint 3 — Pengajuan (E3, E4)
- [P0·L] Wizard pengajuan + autocomplete desa/ADM4 (butuh dataset kode wilayah)
- [P0·M] Nomor GS, halaman status + garis waktu, "Mengapa giliran saya?"
- [P0·M] Gapoktan: ajukan untuk anggota, verifikasi petani kecil
- [P1·M] Lacak tanpa akun; draf offline (IndexedDB)

### Sprint 4 — Cuaca & Operator I (E5, E6)
- [P0·M] Klien BMKG + cache + degradasi anggun *(setelah verifikasi API)*
- [P0·M] Peringatan hujan + proyeksi pasokan vs kapasitas
- [P0·L] Antrean operator + **mode Penerimaan** + penilaian risiko otomatis
- [P0·S] Dasbor ikhtisar

### Sprint 5 — Operator II (E6, E7, E8)
- [P0·L] Papan Penjadwalan, rekomendasi vs aktual, alasan override
- [P0·M] Mulai/selesai + catat hasil
- [P0·M] Pelepasan slot, daftar tunggu, tawaran + TTL (job)
- [P0·M] Notifikasi (template, WA link), audit log

### Sprint 6 — Admin, Ketahanan & Pelatihan (E9, E10)
- [P0·M] Konfigurasi ber-versi: ambang, kriteria, tarif, batas waktu
- [P0·M] Cadangan: PDF formulir, entri susulan massal
- [P0·M] Audit a11y + performa; perbaikan
- [P1·S] Materi pelatihan operator/Gapoktan (panduan 1 halaman, video pendek)

### Sprint 7 — Evaluasi (E9)
- [P0·L] Query M1–M11, dasbor evaluasi, ekspor CSV
- [P1·M] Survei singkat petani (M10)
- [P0·S] Ringkasan kelengkapan data

### Cadangan / P2
- Multi-fasilitas + pengalihan antarpengering
- WhatsApp Business API
- Bahasa daerah
- Model prediksi pasokan
- Dark mode

## Contoh user story + kriteria penerimaan

**US-01 (Petani)** — *Sebagai petani, saya ingin mengajukan pengeringan dari HP agar tahu kapan membawa gabah.*
- Diberikan HP dengan sinyal lemah, ketika saya mengisi 4 langkah dan menekan Kirim, maka draf tersimpan dan terkirim otomatis saat online; saya melihat nomor GS.
- Semua kolom wajib memiliki pesan galat Bahasa Indonesia; teks ≥ 18 px.

**US-02 (Gapoktan)** — *Sebagai koordinator, saya ingin mengajukan atas nama anggota.*
- Pengajuan tercatat `assisted_by = saya`, tanpa langkah persetujuan tambahan.

**US-03 (Gapoktan)** — *Sebagai koordinator, saya ingin memverifikasi petani kecil sesuai kriteria.*
- Kriteria versi aktif tampil; hasil verifikasi tersimpan dengan catatan dan terlihat oleh operator.

**US-04 (Operator)** — *Saya ingin mencatat penerimaan dan ukuran kadar air dalam satu layar.*
- Memasukkan no. GS, berat, KA → klik Simpan & Nilai → kategori risiko + alasan + peringkat tampil < 2 dtk.

**US-05 (Operator)** — *Saya ingin sistem merekomendasikan urutan.*
- Data Tabel 1 → urutan C, F, A, B, E, D; tiap baris menampilkan alasan.

**US-06 (Operator)** — *Saya ingin menyimpang dari rekomendasi bila perlu.*
- Mengubah urutan meminta alasan; tersimpan di `schedule_changes` + audit; petani terdampak dapat notifikasi.

**US-07 (Petani)** — *Saya ingin tahu mengapa giliran saya bergeser.*
- Halaman status menampilkan alasan dan estimasi baru.

**US-08 (Operator)** — *Saya ingin giliran batal dipakai ulang.*
- Slot dilepas → kandidat terurut prioritas, siap kirim, cocok siklus → tawaran dengan TTL → bila tolak/timeout lanjut ke berikutnya; hasil tercatat.

**US-09 (Operator)** — *Saya ingin melihat potensi hujan sebelum gabah datang.*
- Dasbor menampilkan prakiraan 3 hari/3 jam per ADM4; bila API gagal, tampil data terakhir + cap waktu.

**US-10 (Admin)** — *Saya ingin menyesuaikan ambang risiko tanpa deploy.*
- Mengubah `risk_config` membuat versi baru; penilaian lama tetap merujuk versi lama.

**US-11 (Pemantau)** — *Saya ingin melihat 11 indikator evaluasi.*
- Dasbor menghitung M1–M11 dari data; ekspor CSV; kasus tanpa pengukuran dilaporkan.

**US-12 (Pengunjung)** — *Saya ingin mencoba simulator.*
- Mengubah risiko/status pada 6 baris memperbarui kedua urutan dan sorotan perubahan peringkat.

## Definition of Done

- Kode + test (unit untuk logika, E2E untuk alur kritis) hijau
- Aksesibilitas dicek (axe, keyboard, 360 px)
- Teks dari `CONTENT.md`; tidak ada teks Inggris yang bocor ke pengguna akhir
- Perubahan status menulis `audit_log`
- Dokumen (`docs/`) diperbarui bila perilaku berubah

## Risiko proyek

| Risiko | Tanggapan |
|---|---|
| Ambang risiko belum tervalidasi | Konfigurasi ber-versi; libatkan akademisi sejak Sprint 1 |
| API BMKG berubah/limit | Cache + degradasi; verifikasi dulu |
| Dataset kode wilayah ADM4 | Siapkan impor dari sumber resmi (Kemendagri/BPS); verifikasi lisensi |
| Operator kewalahan input | Mode penerimaan 1 layar; pelatihan; entri susulan |
| Adopsi petani rendah | Gapoktan sebagai pintu utama; formulir cadangan |
