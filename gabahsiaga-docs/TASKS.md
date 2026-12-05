# TASKS — Tahapan Pengerjaan GABAHSIAGA-ID

Stack: **Next.js (TypeScript) + Supabase**. Dokumen ini hanya berisi **tahapan pengerjaan fitur**, berurutan. Tiap tahap menghasilkan sesuatu yang bisa dilihat dan dicoba. Detail logika ada di dokumen rujukan.

| Tahap | Hasil yang bisa dicoba |
|---|---|
| 1 | Mesin penjadwalan (urutan C, F, A, B, E, D keluar dari kode) |
| 2 | Situs publik + simulator Prioritas + Kalkulator |
| 3 | Petani & Gapoktan bisa mengajukan dan melihat status |
| 4 | Operator menerima gabah, mengukur, melihat risiko + cuaca |
| 5 | Operator menyusun jadwal, slot batal ditawarkan ulang |
| 6 | Admin atur aturan, evaluasi 11 indikator, dasbor publik |

---

## Tahap 1 — Mesin Penjadwalan
Rujukan: `SCHEDULING_RULES.md`

- [x] Tipe data: Risk, Lot, Config, Machine, Cycle
- [x] `assessRisk()`: risiko dari kadar air dan jam sejak panen (ambil yang tertinggi) + teks alasan
- [x] `rankLots()`: risiko → petani kecil → lama sejak panen → waktu tiba → id
- [x] `capacityEstimate()`: siklus, jam, hari dari ton, kapasitas, durasi
- [x] `planCycles()`: isi siklus sesuai muatan, selisih kadar air, konsolidasi lot kecil, status Terlewati
- [x] `nextOnWaitlist()`: kandidat berikutnya untuk slot yang batal
- [x] Teks "Mengapa giliran saya?" dari hasil peringkat
- [x] Test: Tabel 1 → C, F, A, B, E, D
- [x] Test: edge case T1–T8
- [x] Test: Karangpetir → 20 siklus, 240 jam, 10 hari

**Selesai bila:** semua test lulus, tanpa UI dan tanpa database. — ✅ **Selesai** (56 test mesin penjadwalan; total suite 71 test; `npm run typecheck`, `lint`, `build` hijau).

---

## Tahap 2 — Situs Publik
Rujukan: `DESIGN.md` §3–5, `CONTENT.md`

- [x] Layout publik: header, footer, navigasi (Beranda, Tentang, Solusi, Cara Kerja, Prioritas, Dasbor, FAQ)
- [x] Beranda: hero, angka masalah, 3 fungsi, mini-simulator, kartu peran, pentahelix, ajakan bertindak
- [x] Cara Kerja: stepper 6 langkah dengan tab peran
- [x] Prioritas: simulator FIFO vs GABAHSIAGA (pakai `rankLots`), animasi perpindahan baris, panel "Mengapa urutan ini?"
- [x] Kalkulator Kapasitas + preset Karangpetir
- [x] Solusi
- [x] Tentang: latar masalah, roadmap, pentahelix
- [x] FAQ
- [x] Referensi: daftar pustaka essay dengan tautan

**Selesai bila:** semua halaman publik terbuka rapi di HP, simulator menampilkan urutan yang benar. — ✅ **Selesai** (semua rute publik HTTP 200; simulator memakai `rankLots`; tautan referensi yang belum ada ditandai "Tautan menyusul", bukan dikarang).

---

## Tahap 3 — Pengajuan Petani dan Gapoktan
Rujukan: `PRD.md` §6.1, §6.5; `DESIGN.md` §6

- [x] Login dengan nomor HP + OTP, lima peran (petani, Gapoktan, operator, admin, pemantau)
- [x] Pencarian desa (autocomplete) yang menghasilkan kode ADM4
- [x] Formulir 4 langkah "Ajukan Pengeringan"
- [x] Nomor permohonan `GS-AAAA-NNNN`
- [x] Draf tersimpan di HP dan terkirim otomatis saat sinyal kembali
- [x] Halaman status: garis waktu, lencana status, estimasi biaya
- [x] Lacak status tanpa akun (kode + nomor HP)
- [x] Alur status permohonan + catatan audit setiap perubahan
- [x] Portal Gapoktan: daftar anggota, ajukan atas nama anggota
- [x] Gapoktan verifikasi status petani kecil
- [x] Notifikasi ke petani (tautan WhatsApp siap kirim)

**Selesai bila:** petani mengajukan dari HP, Gapoktan membantu dan memverifikasi, status terlihat, juga saat sinyal putus-sambung. — ✅ **Selesai dalam mode demo** (sesi cookie + `localStorage`; OTP demo `123456`; 15 test alur demo). Skema Supabase, RLS, RPC transisi, dan audit log sudah disiapkan di `supabase/`; integrasi runtime belum dikerjakan.

**Audit presentasi (5 Desember 2026):** 71 test proyek lulus. Semua alur Tahap 3 tersedia dalam mode demo; kode wilayah pada daftar demo sudah diselaraskan ke ADM4 bertitik agar bisa dipakai prakiraan BMKG.

---

## Tahap 4 — Cuaca dan Penerimaan Operator
Rujukan: `ARCHITECTURE.md` §7; `PRD.md` §6.2–6.3; `DESIGN.md` §7.1–7.3

- [x] Ambil prakiraan cuaca BMKG per ADM4 dan simpan di perangkat demo; tampil data terakhir bila gagal
- [x] Peringatan hujan untuk permohonan yang jendela panen atau kirimnya terkena hujan
- [x] Proyeksi pasokan 3 hari ke depan dibanding kapasitas
- [x] Dasbor ikhtisar operator
- [x] Tabel antrean: status pemohon, lokasi, volume, kadar air, risiko, status jadwal, peringkat + alasan
- [x] Mode Penerimaan satu layar: nomor GS → berat, kadar air, waktu panen selesai → simpan dan nilai
- [x] Status "menunggu penerimaan" saat fasilitas penuh
- [x] Tandai peringatan cuaca sudah ditinjau

**Selesai bila:** operator menerima gabah dan langsung melihat risiko serta urutan rekomendasi beserta alasannya. — ✅ **Selesai untuk demo presentasi** (BMKG + cache lokal, penerimaan, ukur, antrean dan risiko).

---

## Tahap 5 — Penjadwalan, Slot, dan Daftar Tunggu
Rujukan: `SCHEDULING_RULES.md` §5, §8; `DESIGN.md` §7.4–7.5

- [x] Papan penjadwalan per mesin: seret lot ke siklus, peringatan muatan dan selisih kadar air
- [x] Rekomendasi sistem vs susunan operator; alasan wajib bila menyimpang
- [x] Notifikasi perubahan giliran beserta alasannya ke petani (riwayat + tautan WhatsApp siap kirim)
- [x] Petani konfirmasi giliran; biaya final dikonfirmasi setelah timbang
- [x] Mulai dan selesai pengeringan; catat berat dan kadar air akhir
- [x] Slot batal atau tidak terkonfirmasi dilepas otomatis
- [x] Daftar tunggu dan tawaran slot dengan batas waktu jawab, lanjut otomatis ke kandidat berikutnya
- [x] Status Terlewati beserta alasannya
- [x] Halaman petani "Mengapa giliran saya?"
- [x] Formulir cadangan siap cetak ke PDF dan entri susulan massal

**Selesai bila:** satu siklus penuh berjalan: terima → nilai → jadwal → batal → tawaran ulang → selesai. — ✅ **Selesai untuk demo presentasi** (perubahan disimpan lokal; notifikasi WhatsApp disiapkan untuk operator).

---

## Catatan pengembangan setelah demo

- Hubungkan seluruh alur operator ke Supabase; saat ini portal, audit peristiwa, status siklus, tawaran, dan tinjauan cuaca masih tersimpan di perangkat demo.
- Aktifkan Supabase Auth/OTP dan RBAC server; tegakkan RLS serta audit log append-only pada setiap mutasi.
- Pasang job terjadwal di server untuk pembaruan BMKG dan pelepasan tawaran meski tidak ada halaman operator yang sedang terbuka.
- Ganti daftar desa demo dengan dataset ADM4 resmi lengkap dan validasi perubahan kode wilayah.
- Kirim notifikasi melalui kanal produksi (WhatsApp Business/SMS) setelah konfigurasi penyedia dan persetujuan penerima.
- Tetapkan parameter mesin, tarif, ambang risiko, kriteria petani kecil, serta tenggat bersama pengelola lokasi sebelum uji lapangan.
- Tambahkan uji penerimaan end-to-end dan validasi angka pada data fasilitas nyata sebelum produksi.

---

## Tahap 6 — Admin, Evaluasi, dan Dasbor Publik
Rujukan: `METRICS.md`; `PRD.md` §6.6

- [x] Atur ambang risiko (tersimpan per versi demo)
- [x] Atur kriteria petani kecil per periode
- [x] Atur tarif, batas konfirmasi slot, batas jawab tawaran
- [x] Kelola fasilitas, mesin, dan akun peran demo
- [x] Dasbor evaluasi: indikator M1–M11 dengan filter periode dan mesin; indikator tanpa data diberi keterangan
- [x] Perbandingan baseline FIFO contoh vs demo untuk M1 dan M3
- [x] Ukuran kelengkapan data (lot tanpa kadar air, tanpa waktu panen, tanpa hasil akhir)
- [x] Ekspor CSV
- [x] Survei singkat petani anonim (beban pengurusan)
- [x] Dasbor Transparansi di situs publik (angka agregat, anonim; data simulasi)
- [x] Halaman riwayat perubahan demo

**Selesai bila:** semua indikator terhitung dan angkanya cocok dengan hitungan manual pada data contoh. — ✅ **Selesai untuk demo presentasi**. M8/M11 dan sebagian M9 menampilkan “Belum cukup data” karena data sampel mutu, harga lokal, dan denominator peringatan cuaca belum tersedia.

---

## Catatan pengembangan Tahap 6

- Simpan konfigurasi, survei, dan audit ke Supabase; saat ini hanya lokal perangkat demo.
- Validasi hasil M1–M11 dengan data contoh yang disepakati dan hitungan manual. Angka FIFO pada UI adalah ilustrasi, bukan baseline uji lapangan.
- Tambahkan input quality samples, harga lokal dan biaya jalur GKP/GKG, serta total peringatan cuaca untuk menutup M8, M9, dan M11.
- Hubungkan pengelolaan akun ke Supabase Auth/RBAC; toggle akun peran saat ini hanya simulasi presentasi.

### Penyempurnaan demo (5 Desember 2026)

- Setelan admin demo kini disiarkan ke layar petani dan operator yang sedang terbuka; perubahan tarif langsung memengaruhi estimasi biaya, dan parameter kapasitas, risiko, serta tenggat mengikuti sumber setelan yang sama.
- Penyimpanan tetap lokal per perangkat untuk presentasi. Sinkronisasi lintas perangkat, autentikasi/RBAC produksi, dan pengiriman notifikasi tetap menjadi pekerjaan sebelum uji lapangan.
- PWA demo: manifest, ikon install, shortcut pemasangan, registrasi service worker, dan fallback offline; halaman portal serta API tidak dimasukkan cache.
- Animasi GSAP ringan diterapkan pada hero beranda dan otomatis dilewati saat preferensi reduced-motion aktif.
