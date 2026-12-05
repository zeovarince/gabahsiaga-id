# PRD — GABAHSIAGA-ID

| | |
|---|---|
| Versi | 1.0 (draf) |
| Tanggal | 5 Desember 2026 |
| Status | Draf untuk pengembangan prototipe fungsional dan uji coba 1 fasilitas |
| Sumber | Esai TEKTEN SPECTRA 2026 + Lampiran (Roadmap, Metrik, Prototipe) |

---

## 1. Latar belakang

Panen raya menghasilkan gabah basah dalam jumlah besar. Pengeringan harus segera dilakukan sebelum mutu turun, tetapi kapasitas pengering terbatas. Contoh terdokumentasi: Karangpetir, Banyumas. Pada 2023 layanan sempat dihentikan saat ±4 ton mengantre dengan kapasitas 3,5 ton/siklus. Pada Maret 2026 ±70 ton masuk dan gabah basah akibat hujan butuh ±12 jam/siklus.

Antrean berbasis urutan kedatangan tidak memperhitungkan kondisi gabah dan tidak melindungi petani kecil. Teknologi pengering, platform layanan alsintan (mis. Playu Anter), dan prakiraan cuaca BMKG sudah ada, tetapi belum ada mekanisme yang membagi giliran saat permintaan melampaui kapasitas.

## 2. Visi dan tujuan

**Visi:** pengelolaan pascapanen yang antisipatif, terukur, dan adil, dari reaktif menjadi berbasis risiko.

**Tujuan produk**

| # | Tujuan | Ukuran keberhasilan (uji coba) |
|---|---|---|
| G1 | Gabah berisiko tinggi dikeringkan lebih cepat | Median waktu tunggu gabah risiko tinggi turun dibanding baseline FIFO |
| G2 | Petani kecil tidak tersisih | Keterlayanan petani kecil (%) ≥ petani lainnya pada kondisi kapasitas terbatas |
| G3 | Kapasitas mesin terpakai optimal | Pemanfaatan mesin dan slot naik; slot batal terpakai ulang |
| G4 | Operator bisa mengantisipasi pasokan | Rencana panen terisi; tinjauan peringatan cuaca oleh operator |
| G5 | Beban administrasi ringan | Waktu aktif pengurusan petani kecil, dengan atau tanpa pendampingan |
| G6 | Transparan dan dapat dipertanggungjawabkan | Setiap giliran dapat dijelaskan alasannya; audit log lengkap |

**Bukan tujuan (non-goals)**
- Tidak menggantikan operator atau pengelola pengering.
- Tidak mengotomatisasi keputusan akhir tanpa pengesahan operator.
- Tidak memproses pembayaran online (estimasi dan konfirmasi biaya saja).
- Tidak mengukur kadar air otomatis (input manual dari *grain moisture meter*).
- Tidak menggantikan prakiraan cuaca dengan model sendiri.
- Bukan marketplace gabah.

## 3. Pengguna dan persona

| Persona | Peran | Konteks | Kebutuhan utama | Hambatan |
|---|---|---|---|---|
| **Petani** (Pak Slamet) | Pengaju layanan | HP Android murah, sinyal naik-turun, usia 40–60, literasi digital terbatas | Tahu kapan membawa gabah, tahu gilirannya, tahu biayanya | Sinyal, huruf kecil, istilah teknis |
| **Petani kecil** | Pengaju, penerima prioritas | Lahan sempit / panen sedikit | Tidak kalah oleh pemasok besar | Sering tidak punya akses digital sendiri |
| **Koordinator Gapoktan** (Bu Siti) | Pendamping & verifikator | Kenal anggota, pakai HP/laptop | Mengisi atas nama petani, memverifikasi status petani kecil | Waktu terbatas |
| **Operator pengering** (Mas Andi) | Pengambil keputusan giliran | Di lokasi, sibuk, sudah memegang mesin | Antrean jelas, rekomendasi yang bisa dipercaya, catat cepat | Input data berulang saat sibuk |
| **Pengelola fasilitas** | Admin | Menetapkan tarif, aturan, mesin | Konfigurasi aturan, laporan | Butuh bukti manfaat |
| **Penyuluh / Dinas / Akademisi** | Pemantau & evaluator | Melihat data uji coba | Dasbor evaluasi, ekspor data | — |
| **Pengunjung umum** (juri, mitra, BULOG, media) | Melihat situs publik | Ingin paham konsep | Penjelasan jelas, simulator, bukti dampak | — |

## 4. Ruang lingkup

### 4.1 MVP (uji coba 1 fasilitas, 1–2 mesin)

**A. Situs publik**
- Beranda, Tentang, Solusi, Cara Kerja, Prioritas (simulator), Kalkulator Kapasitas, Dasbor Transparansi (agregat anonim), FAQ, Kontak
- Pintu masuk: *Ajukan Pengeringan*, *Masuk*

**B. Portal Petani**
- Pengajuan rencana panen (formulir sederhana, satu kali per rencana panen)
- Nomor permohonan (`GS-…`), status, perkiraan waktu penerimaan, jadwal giliran
- Estimasi biaya dari tarif × estimasi berat; biaya final setelah penimbangan
- Konfirmasi / batalkan slot, riwayat permohonan

**C. Portal Gapoktan**
- Ajukan atas nama anggota (mode pendampingan)
- Verifikasi status petani kecil sesuai kriteria
- Daftar anggota dan permohonannya

**D. Dasbor Operator**
- Ringkasan: cuaca BMKG per lokasi (ADM4), pasokan masuk 3 hari ke depan, kapasitas
- Tabel permohonan (status petani, lokasi ADM4, estimasi volume, kadar air aktual, kategori risiko, status jadwal, aksi)
- Penerimaan: cocokkan nomor, timbang, catat waktu tiba, waktu panen selesai, kadar air sampel
- Penilaian risiko otomatis + rekomendasi urutan + alasan
- Alokasi ke siklus mesin (kapasitas muatan, durasi, konsolidasi lot kecil)
- Sahkan / ubah jadwal (alasan wajib bila menyimpang dari rekomendasi)
- Daftar tunggu & tawaran ulang slot batal / tidak terkonfirmasi
- Catat hasil: mulai, selesai, berat akhir, kadar air akhir
- Catatan *terlewati* dan alasannya, notifikasi ke petani

**E. Admin Pengelola**
- Parameter: ambang risiko, kriteria petani kecil (per periode), tarif, batas waktu konfirmasi slot, batas waktu konsolidasi
- Master data: fasilitas, mesin (kapasitas, durasi siklus), operator, Gapoktan
- Laporan metrik evaluasi, ekspor CSV, audit log

**F. Ketahanan operasional**
- Formulir cadangan kertas (PDF cetak) + entri massal susulan oleh operator/Gapoktan
- Mode input offline-tolerant (draf tersimpan lokal, kirim ulang saat online)

### 4.2 Pasca-MVP (fase perluasan)
Multi-fasilitas dan pengalihan ke pengering lain, integrasi WhatsApp API, impor alat ukur, model prediksi pasokan, integrasi data BULOG/penggilingan, pengukuran mutu fisik (butir kuning) di dasbor.

## 5. Alur utama pengguna

```
Petani/Gapoktan  → Ajukan rencana panen → No. GS-xxxx (status: Diajukan)
Sistem           → Tarik cuaca BMKG (ADM4) → penanda hujan bagi operator
Operator         → Cek kapasitas → "Menunggu Penerimaan" / konfirmasi waktu terima
Petani           → Bawa gabah
Operator         → Cocokkan no., timbang, catat tiba + waktu panen selesai, ukur kadar air
Sistem           → Hitung risiko (T/S/R) → peringkat rekomendasi
Operator         → Alokasi siklus (muatan, kompatibilitas KA) → Sahkan jadwal
Petani           → Lihat giliran + estimasi biaya; konfirmasi
(batal/tidak konfirmasi sampai batas) → Slot ditawarkan ke pemohon berikutnya
Operator         → Mulai kering → selesai → catat berat & KA akhir → status Selesai
```

## 6. Kebutuhan fungsional

Prioritas: **P0** wajib MVP, **P1** sebaiknya MVP, **P2** pasca-MVP.

### 6.1 Pengajuan (FR-A)
| ID | Kebutuhan | P |
|---|---|---|
| FR-A1 | Formulir: nama, kontak WA/HP, lokasi lahan (pilih desa → kode ADM4), perkiraan tanggal & jam panen, estimasi berat (kg), waktu siap kirim, kebutuhan layanan | P0 |
| FR-A2 | Nomor identifikasi unik per permohonan (`GS-AAAA-NNNN`) | P0 |
| FR-A3 | Formulir diisi sekali per rencana panen; validasi inline berbahasa sederhana | P0 |
| FR-A4 | Gapoktan dapat mengajukan atas nama petani; tercatat sebagai "Pendampingan: Gapoktan" | P0 |
| FR-A5 | Estimasi biaya dari tarif × estimasi berat, berlabel "estimasi" | P1 |
| FR-A6 | Pencarian desa/ADM4 dengan *autocomplete* | P0 |
| FR-A7 | Pengajuan tanpa akun lewat nomor HP + kode permohonan untuk lacak status | P1 |

### 6.2 Cuaca & antisipasi (FR-W)
| ID | Kebutuhan | P |
|---|---|---|
| FR-W1 | Ambil prakiraan BMKG per ADM4 (3 hari, interval 3 jam) untuk lokasi lahan dan fasilitas | P0 |
| FR-W2 | Penanda hujan pada jendela panen/pengiriman suatu permohonan | P0 |
| FR-W3 | Proyeksi pasokan harian (jumlah permohonan dan total kg per hari) vs kapasitas | P0 |
| FR-W4 | Operator menandai peringatan "sudah ditinjau" dan tindakan (metrik tindak lanjut cuaca) | P1 |
| FR-W5 | Tangani API gagal: tampilkan data terakhir + cap waktu, jangan blokir alur | P0 |

### 6.3 Penerimaan & risiko (FR-R)
| ID | Kebutuhan | P |
|---|---|---|
| FR-R1 | Operator memperbarui status "menunggu penerimaan" bila fasilitas belum bisa menerima | P0 |
| FR-R2 | Catat berat aktual, waktu tiba, waktu panen selesai (laporan petani), kadar air sampel | P0 |
| FR-R3 | Hitung kategori risiko dari KA terukur dan jam sejak panen selesai; ambang dari konfigurasi | P0 |
| FR-R4 | Tampilkan alasan kategori (mis. "KA 25,8% ≥ 24%") | P0 |
| FR-R5 | Hitung dan simpan dua selang waktu: panen→tiba dan tiba→mulai kering; total panen→mulai kering | P0 |
| FR-R6 | Peringatan bila catatan KA kadaluarsa atau sampel tidak ada | P1 |

### 6.4 Prioritas & penjadwalan (FR-S)
| ID | Kebutuhan | P |
|---|---|---|
| FR-S1 | Urutan rekomendasi: risiko ↓ → status petani kecil → lama sejak panen selesai ↓ → waktu tiba ↑ (lihat `SCHEDULING_RULES.md`) | P0 |
| FR-S2 | Petani kecil hanya diprioritaskan di antara permohonan **dengan risiko sama**, tanpa kuota/slot tetap | P0 |
| FR-S3 | Alokasi ke siklus: batas muatan mesin, durasi siklus, kompatibilitas KA & target kering | P0 |
| FR-S4 | Konsolidasi lot kecil dalam satu siklus bila KA kompatibel, mesin memungkinkan, dan identitas/kepemilikan lot dapat ditelusuri | P1 |
| FR-S5 | Bila muatan belum mencapai batas operasi, operator menilai konsolidasi dalam batas waktu uji coba. Bila waktu tunggu melampaui batas, tinjau ulang giliran, beri tahu petani, cek pengalihan | P1 |
| FR-S6 | Operator mengesahkan; penyimpangan dari rekomendasi memerlukan alasan | P0 |
| FR-S7 | Slot batal/tidak terkonfirmasi sampai batas waktu → tawarkan ke pemohon terverifikasi berikutnya yang siap kirim dan memenuhi syarat siklus | P0 |
| FR-S8 | Catat alasan bila pasokan terlewati (kendala muatan/mesin) dan perbarui status | P0 |
| FR-S9 | Simulator FIFO vs GABAHSIAGA di situs publik (data Tabel 1) | P0 |
| FR-S10 | Pengalihan ke pengering lain (data dari fasilitas lain) | P2 |

### 6.5 Petani kecil (FR-K)
| ID | Kebutuhan | P |
|---|---|---|
| FR-K1 | Kriteria ditetapkan terbuka oleh pengelola + Gapoktan + penyuluh sebelum periode layanan (luas lahan dan/atau volume panen, ambang per wilayah) | P0 |
| FR-K2 | Gapoktan memverifikasi; operator mencatat hasil verifikasi; status bukan diisi sendiri oleh petani | P0 |
| FR-K3 | Versi kriteria tersimpan per periode; tiap permohonan menyimpan versi yang dipakai | P1 |
| FR-K4 | Kriteria dan alasan verifikasi terlihat oleh petani | P1 |

### 6.6 Hasil & evaluasi (FR-E)
| ID | Kebutuhan | P |
|---|---|---|
| FR-E1 | Catat waktu mulai/selesai, berat akhir, KA akhir; status → Selesai | P0 |
| FR-E2 | Dasbor evaluasi: 11 indikator `METRICS.md` per periode | P0 |
| FR-E3 | Ekspor CSV register dan log | P0 |
| FR-E4 | Pencatatan biaya tambahan uji coba: jam kerja operator, biaya ukur & pemeliharaan | P2 |
| FR-E5 | Survei singkat petani (beban pengurusan) | P1 |

### 6.7 Akun, peran, notifikasi, audit (FR-U)
| ID | Kebutuhan | P |
|---|---|---|
| FR-U1 | Peran: petani, gapoktan, operator, admin, pemantau (read-only) | P0 |
| FR-U2 | Masuk via nomor HP + OTP (alternatif: kode permohonan untuk lacak) | P0 |
| FR-U3 | Notifikasi status (WA deep link / SMS / in-app) pada: diterima, giliran dikonfirmasi, perubahan giliran + alasan, slot ditawarkan, selesai | P0 |
| FR-U4 | Audit log tak dapat diubah: siapa, kapan, apa, nilai lama/baru, alasan | P0 |
| FR-U5 | Operator memberi tahu alasan perubahan giliran kepada petani terdampak | P0 |

### 6.8 Situs publik (FR-P)
| ID | Kebutuhan | P |
|---|---|---|
| FR-P1 | Halaman sesuai navigasi prototipe: Beranda, Tentang, Solusi, Cara Kerja, Prioritas, Dasbor, FAQ | P0 |
| FR-P2 | Kalkulator Kapasitas (input ton, kapasitas/siklus, jam/siklus → siklus, jam, hari) dengan preset Karangpetir | P0 |
| FR-P3 | Dasbor Transparansi publik: antrean saat ini (anonim), rata-rata waktu tunggu, % petani kecil terlayani | P1 |
| FR-P4 | Halaman Mitra/Pentahelix & Referensi (daftar pustaka esai) | P1 |
| FR-P5 | Mode "Coba Demo" dengan data simulasi yang jelas berlabel | P0 |

## 7. Kebutuhan non-fungsional

| Kategori | Kebutuhan |
|---|---|
| Platform | Web responsif, mobile-first, tanpa instal aplikasi; Chrome Android 2 versi terakhir dan WebView umum |
| Performa | Halaman petani ≤ 150 KB transfer awal (gzip), LCP < 2,5 dtk di 3G cepat; tanpa *font* berat |
| Ketahanan jaringan | Draf formulir tersimpan lokal; antrean kirim ulang; status terakhir ter-cache; PWA opsional |
| Aksesibilitas | WCAG 2.2 AA; ukuran teks dasar ≥ 16 px (petani: 18 px); kontras ≥ 4,5:1; target sentuh ≥ 48 px; status tidak hanya dengan warna |
| Bahasa | Bahasa Indonesia sederhana; istilah teknis diberi penjelasan singkat; i18n siap (Jawa/Madura pasca-MVP) |
| Keamanan | HTTPS, RBAC, validasi server, rate limit, OTP, sesi aman, backup harian |
| Privasi | Data minimum; persetujuan eksplisit; kontak & lokasi tidak tampil publik; dasbor publik agregat dan anonim |
| Keandalan | Target ketersediaan 99% saat musim panen; operator dapat bekerja dengan formulir cadangan bila down |
| Auditabilitas | Semua perubahan status, prioritas, dan override tercatat |
| Keterjelasan | Setiap peringkat dapat dijelaskan dalam satu kalimat |
| Skalabilitas | MVP: ≤ 500 permohonan/musim/fasilitas; rancang agar multi-fasilitas tinggal menambah `facility_id` |

## 8. Aturan bisnis kunci

1. Risiko lebih tinggi **selalu** di depan risiko lebih rendah.
2. Dalam risiko sama: petani kecil terverifikasi → lama sejak panen selesai (lebih lama didahulukan) → waktu tiba.
3. Tidak ada kuota/slot tetap bagi petani kecil.
4. Operator mengesahkan; sistem hanya merekomendasikan.
5. Slot batal/tidak terkonfirmasi → ditawarkan ulang dengan urutan prioritas yang sama.
6. Biaya final dikonfirmasi setelah penimbangan dan pemeriksaan, **sebelum** pengeringan dimulai.
7. Status petani kecil ditetapkan lewat verifikasi, bukan penilaian subjektif operator.

## 9. Risiko & mitigasi

| Risiko (dari esai) | Mitigasi di produk |
|---|---|
| Internet buruk | PWA/draf lokal, formulir cadangan, Gapoktan membantu, WA deep link |
| Petani sulit mengakses | Mode pendampingan; formulir 1 halaman, huruf besar; pengajuan tanpa password |
| Operator tidak konsisten input | UI penerimaan 1 layar, validasi, pengingat data belum lengkap, dasbor kelengkapan data |
| Alat ukur / sampling tidak konsisten | Panduan sampling di UI, catatan alat ukur & kalibrasi, penanda KA tanpa sampel |
| Persepsi tidak adil | Halaman "Mengapa giliran saya?", alasan perubahan wajib, audit log, kriteria terbuka |
| Gabah risiko rendah tergeser terus | Opsi *aging* (lihat `SCHEDULING_RULES.md` §7) — keputusan tim |
| Ambang risiko keliru | Konfigurabel + riwayat versi + evaluasi akademisi |
| Ketergantungan API BMKG | Cache + degradasi anggun |

## 10. Rilis & jalur waktu

Mengikuti roadmap esai (12 bulan): 1–2 persiapan → 3–4 desain sistem & aturan → 5–6 prototipe → 7–8 pelatihan & uji coba terbatas (1 unit) → 9–10 evaluasi → 11–12 perluasan bertahap. Rincian di `BACKLOG.md`.

## 11. Kriteria penerimaan MVP

- [ ] Simulasi Tabel 1 menghasilkan urutan **C, F, A, B, E, D** (FIFO: A, B, C, D, E, F).
- [ ] Petani dapat mengajukan, lalu melihat status & giliran di HP tanpa instal aplikasi.
- [ ] Operator dapat menyelesaikan siklus penuh: terima → ukur → jadwalkan → kering → catat hasil.
- [ ] Slot yang dibatalkan otomatis ditawarkan ke pemohon berikutnya sesuai prioritas.
- [ ] Prakiraan BMKG tampil per ADM4; API gagal tidak memblokir alur.
- [ ] 11 indikator evaluasi dapat dihitung dan diekspor dari data sistem.
- [ ] Audit log mencatat setiap perubahan giliran beserta alasan.
- [ ] Halaman petani lolos cek aksesibilitas dasar dan anggaran performa §7.

## 12. Pertanyaan terbuka

1. Kriteria petani kecil di lokasi uji coba (luas lahan / volume berapa)?
2. Ambang risiko final dan target kadar air akhir (mis. GKG)?
3. Berapa jam batas konfirmasi slot dan batas tunggu konsolidasi?
4. Apakah petani wajib punya akun, atau cukup nomor HP + kode?
5. Kanal notifikasi yang realistis di lokasi (WA, SMS, telepon operator)?
6. Siapa pemilik data dan bagaimana retensinya?
7. Perlu aturan *aging* agar risiko rendah tidak menunggu tanpa batas?
8. Domain/hosting: akan tetap `gabahsiagaid.tiiny.site` (prototipe) atau domain resmi?
