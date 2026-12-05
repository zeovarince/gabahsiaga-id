# DESIGN — GABAHSIAGA-ID

Arah desain diambil dari prototipe di esai (Lampiran 3): hijau tua, latar putih-hijau lembut, kartu bersih, lencana status berwarna. Dokumen ini memperluasnya menjadi sistem desain untuk aplikasi lengkap.

## 1. Prinsip desain

1. **Jelas sebelum cantik.** Petani membaca di bawah matahari, di HP murah. Teks besar, kontras tinggi, satu tujuan per layar.
2. **Dua mode, satu sistem.** *Mode Petani* (besar, sederhana, langkah demi langkah) dan *Mode Operator* (padat, tabel, cepat dipindai).
3. **Status = warna + ikon + kata.** Tidak pernah hanya warna.
4. **Jelaskan keputusan.** Setiap peringkat punya alasan yang terbaca.
5. **Jujur soal data.** Data simulasi selalu berlabel "Simulasi".
6. **Ringan.** Tanpa gambar berat, tanpa animasi yang menghambat; hormati `prefers-reduced-motion`.

## 2. Identitas visual

**Nuansa:** tenang, tepercaya, agraris-modern. Bukan "startup ungu" dan bukan kartun pertanian.

### Warna (token)

| Token | Hex | Pakai untuk |
|---|---|---|
| `--green-900` | `#123D2B` | Teks judul, tombol utama (selaras header prototipe) |
| `--green-700` | `#1F5A40` | Hover tombol, tautan |
| `--green-500` | `#3E8E63` | Aksen, ikon, grafik utama |
| `--green-100` | `#DDEBDD` | Latar band seksi (seperti band "01 Beranda" di lampiran) |
| `--green-50` | `#F1F7F1` | Latar halaman |
| `--paper` | `#FBFCFA` | Kartu / permukaan |
| `--ink-900` | `#1B2420` | Teks isi |
| `--ink-600` | `#4B5A52` | Teks sekunder |
| `--line` | `#D9E2DB` | Garis/border |
| `--rice-300` | `#E8C66A` | Aksen "gabah" hangat (dipakai hemat: ilustrasi, sorotan) |

**Warna status risiko dan proses** (ikon + label wajib menyertai):

| Status | Latar | Teks | Ikon |
|---|---|---|---|
| Risiko **Tinggi** | `#FBE3E3` | `#9B1C1C` | ▲ segitiga |
| Risiko **Sedang** | `#FCEFD2` | `#8A5300` | ◆ belah ketupat |
| Risiko **Rendah** | `#DDF0E2` | `#1E6B3C` | ● lingkaran |
| **Petani Kecil** (lencana) | `#E6E8FA` | `#3B3F8C` | ◐ |
| Terjadwal / Terkonfirmasi | `#DDEBF7` | `#1B4F7A` | 🗓 → ikon kalender SVG |
| Menunggu / Daftar tunggu | `#EEF0EE` | `#4B5A52` | ⏳ → ikon jam SVG |
| Berjalan | `#DDF0E2` | `#1E6B3C` | ▶ |
| Selesai | `#E4F2E8` | `#123D2B` | ✓ |
| Terlewati / Dibatalkan | `#EEF0EE` | `#6B6B6B` | — |

Kontras semua pasangan teks/latar harus ≥ 4,5:1 (verifikasi dengan alat kontras sebelum rilis).

Dark mode: opsional pasca-MVP. Tetapi gunakan token CSS agar siap.

### Tipografi

| Peran | Font | Catatan |
|---|---|---|
| Judul publik | **Fraunces** atau serif humanis serupa, bobot 600 | Memberi karakter "kertas/lembar tani"; selaras judul serif di lampiran. Muat subset Latin saja |
| UI & isi | **Inter** (atau `system-ui` bila hemat data) | Angka tabular (`font-variant-numeric: tabular-nums`) untuk kolom kg dan % |
| Angka besar | Inter 700 | Kartu KPI |

Skala (mobile → desktop): `body 16/18 → 17`, `h1 32 → 52`, `h2 24 → 36`, `h3 20 → 24`. **Mode Petani:** body 18 px, tombol 18 px bold.

### Spasi, bentuk, elevasi
- Grid 4 px; jarak umum 8/12/16/24/40.
- Radius: kartu 14 px, tombol 12 px, lencana 999 px.
- Bayangan sangat tipis (`0 1px 2px rgba(18,61,43,.08)`); utamakan border `--line`.
- Gutter mobile 16 px.

### Ikonografi & ilustrasi
- Ikon garis (Lucide) 1.75 px: `wheat`, `cloud-rain`, `droplets`, `clock`, `calendar-check`, `users`, `truck`, `gauge`.
- Ilustrasi: SVG sederhana (bulir padi, tumpukan gabah, mesin pengering) dengan palet hijau + `--rice-300`. Jangan memakai foto stok orang. Jika perlu foto, gunakan foto lapangan tim dengan izin.
- Logo: daun di dalam kotak membulat hijau tua + wordmark **GABAHSIAGA-ID** dan tagline "Koordinasi Pengeringan Gabah" (seperti prototipe). Logo yang dipakai tim di sampul esai (image1) adalah sumber resmi bila tim ingin mempertahankannya.

## 3. Arsitektur informasi

```
PUBLIK  (/)
├─ Beranda                     /
├─ Tentang                     /tentang          (masalah, tim, pentahelix)
├─ Solusi                      /solusi           (3 fungsi utama)
├─ Cara Kerja                  /cara-kerja       (6 langkah interaktif)
├─ Prioritas                   /prioritas        (simulator FIFO vs GABAHSIAGA)
├─ Kalkulator Kapasitas        /kalkulator
├─ Dasbor Transparansi         /dasbor           (agregat anonim)
├─ FAQ                         /faq
├─ Referensi                   /referensi
└─ Masuk / Ajukan Pengeringan  /masuk  /ajukan

PETANI  (/petani)
├─ Beranda petani              ringkasan + tombol besar "Ajukan Pengeringan"
├─ Ajukan                      /petani/ajukan
├─ Permohonan saya             /petani/permohonan
└─ Detail & status             /petani/permohonan/[id]   (termasuk "Mengapa giliran saya?")

GAPOKTAN  (/gapoktan)
├─ Anggota
├─ Ajukan untuk anggota
├─ Verifikasi petani kecil
└─ Permohonan anggota

OPERATOR  (/operator)
├─ Ikhtisar                    cuaca + proyeksi pasokan + kapasitas
├─ Antrean                     tabel permohonan
├─ Penerimaan                  mode cepat (satu layar)
├─ Penjadwalan                 papan siklus per mesin
├─ Daftar tunggu & tawaran
├─ Hasil pengeringan
└─ Cadangan & entri susulan

ADMIN  (/admin)
├─ Aturan (ambang risiko, kriteria petani kecil, tarif, batas waktu)
├─ Fasilitas & mesin
├─ Pengguna & peran
├─ Evaluasi (11 indikator)
└─ Audit log
```

Navigasi publik mengikuti prototipe: **Beranda · Tentang · Solusi · Cara Kerja · Prioritas · Dasbor · FAQ**, tombol `Masuk` (sekunder) dan `Ajukan Pengeringan` (primer).

## 4. Pola layout

- **Publik:** header lengket, konten maks 1120 px, seksi bergantian latar `--green-50` / `--paper`; judul seksi bergaya band bernomor (`01 Beranda`) sebagai penanda khas.
- **Portal petani (mobile-first):** satu kolom, tombol penuh lebar, bilah navigasi bawah 3 item (Beranda · Ajukan · Permohonan).
- **Operator (desktop/tablet landscape):** sidebar kiri ringkas + area kerja; tabel padat dengan baris 48 px; panel samping untuk detail/aksi. Tetap dapat dipakai di tablet.

## 5. Halaman publik — wireframe teks

### 5.1 Beranda
```
[Header: logo · Beranda Tentang Solusi CaraKerja Prioritas Dasbor FAQ · Masuk · (Ajukan Pengeringan)]

[Hero]  lencana: "Platform Koordinasi Pascapanen Gabah"
 H1: Jaga Mutu Gabah, Atur Giliran Pengeringan Lebih Terukur.
 P : GABAHSIAGA-ID membantu mengoordinasikan ...
 [Ajukan Pengeringan →] [Pelajari Cara Kerja]
 3 poin: Prakiraan cuaca BMKG · Risiko berdasarkan kadar air · Prioritas akses petani kecil
 Kanan: cuplikan antarmuka (komponen nyata, label "Contoh – Simulasi")

[Masalah]  angka: "70 ton → 20 siklus → ±10 hari" (animasi hitung ringan)
[Tiga fungsi]  kartu: Antisipasi pasokan · Prioritas berbasis risiko · Slot terpakai ulang
[FIFO vs GABAHSIAGA]  mini-simulator (6 permohonan) + tautan ke /prioritas
[Untuk siapa]  Petani · Gapoktan · Operator (kartu peran → tautan masuk)
[Dasbor transparansi]  3 KPI publik (bila data uji coba tersedia)
[Pentahelix]  5 kelompok mitra
[CTA akhir]  Ajukan Pengeringan / Hubungi Gapoktan terdekat
[Footer]
```

### 5.2 Cara Kerja
Alur 6 langkah (Gambar 2 esai) sebagai *stepper* vertikal. Tiap langkah: siapa pelakunya, apa yang dicatat, dan cuplikan antarmuka. Tab "Petani / Gapoktan / Operator" menyorot langkah peran tersebut.
1. Catat rencana panen → 2. Siapkan kapasitas (cuaca) → 3. Terima & ukur kadar air → 4. Nilai risiko & prioritas → 5. Atur giliran → 6. Catat hasil.

### 5.3 Prioritas (halaman unggulan)
- **Simulator interaktif:** tabel 6 permohonan (data Tabel 1), dapat diubah (risiko, status kecil, waktu panen). Dua kolom hasil berdampingan: **Urutan Kedatangan (FIFO)** vs **Urutan GABAHSIAGA-ID**, dengan animasi baris berpindah dan sorotan "F naik 6 → 2".
- Panel "Mengapa urutan ini?" menjelaskan tiap aturan.
- Menjalankan fungsi `rankLots()` yang sama dengan produksi (satu sumber kebenaran).
- Aturan ditulis berurutan: 1 Risiko → 2 Petani kecil → 3 Lama sejak panen → 4 Waktu tiba.

### 5.4 Kalkulator Kapasitas
Input: total gabah (ton), kapasitas/siklus (ton), durasi/siklus (jam), jumlah mesin. Output: jumlah siklus, jam kerja mesin, ± hari kerja non-stop. Preset **"Kasus Karangpetir 2026"** (70 / 3,5 / 12 → 20 siklus · 240 jam · ±10 hari). Catatan kecil: "belum termasuk bongkar-muat dan persiapan mesin."

### 5.5 Dasbor Transparansi
Agregat anonim per periode: gabah dikeringkan (kg), waktu tunggu median risiko tinggi, % petani kecil terlayani, pemanfaatan mesin, slot yang diselamatkan. Grafik sederhana (garis/batang) dengan tabel alternatif; label "Data uji coba [lokasi], periode [x]".

### 5.6 Tentang / Referensi
Latar masalah, mitra pentahelix, daftar pustaka esai (dengan tautan DOI), tim pengembang, dan catatan metodologi.

## 6. Portal Petani — UX

**Prinsip:** satu langkah per layar, bahasa sehari-hari, tombol besar.

### 6.1 Formulir "Ajukan Pengeringan" (wizard 4 langkah, progres jelas)
1. **Siapa Anda** — Nama · Nomor WhatsApp/HP
2. **Lahan** — Cari desa (autocomplete → kode ADM4 otomatis, tersembunyi) · bantuan: "Dipakai untuk melihat prakiraan cuaca"
3. **Panen** — Perkiraan tanggal & jam panen (pemilih tanggal/jam besar) · Perkiraan berat (kg) dengan pintasan "± berapa karung?" (konversi opsional, parameter) · Kapan siap dikirim
4. **Periksa & kirim** — ringkasan + estimasi biaya (berlabel "perkiraan") → **Kirim**
Hasil: layar sukses besar dengan **nomor GS-xxxx**, tombol "Kirim lewat WhatsApp", "Simpan sebagai gambar".
Draf tersimpan lokal otomatis; indikator "Tersimpan di HP · belum terkirim" bila offline.

### 6.2 Detail permohonan (kartu status, seperti lampiran)
- Kepala: nomor `GS-SESI-3679` + lencana status ("Menunggu Penerimaan & Ukur Kadar Air").
- Garis waktu vertikal: Diajukan → Diterima → Diukur → Terjadwal → Berjalan → Selesai.
- Blok "Giliran Anda": jam penerimaan, mulai, estimasi selesai.
- Blok **"Mengapa giliran saya?"** (§SCHEDULING_RULES §9).
- Tombol: *Konfirmasi*, *Batalkan / Tidak bisa hadir* (dengan konfirmasi dua langkah).
- Bantuan: "Hubungi Gapoktan / Operator" (tombol telepon/WA).

### 6.3 Status istilah (microcopy)
Lihat `CONTENT.md` §5.

## 7. Dasbor Operator — UX

Tujuan: **tiga klik atau kurang** dari gabah tiba sampai terjadwal.

### 7.1 Ikhtisar
```
┌ Cuaca BMKG (ADM4 fasilitas + lokasi lahan)  ┬ Proyeksi pasokan 3 hari ┬ Kapasitas mesin ┐
│ Potensi hujan ringan · 3 jam-an             │ batang kg/hari vs kapasitas │ M1 ▶ 62%  M2 idle │
└─────────────────────────────────────────────┴─────────────────────────┴───────────────────┘
[Peringatan] ⚠ 4 permohonan dengan jendela panen berpotensi hujan  [Tinjau]
[Antrean prioritas — rekomendasi]
```

### 7.2 Antrean (tabel)
Kolom (selaras prototipe): Status Pemohon · Lokasi (ADM4) · Est. Volume · Kadar Air Aktual · Kategori Risiko · Status Jadwal · Aksi.
Tambahan: No. GS, Jam sejak panen, Peringkat. Filter: risiko, petani kecil, status, tanggal. Baris petani kecil punya lencana. Aksi utama kontekstual: **Terima** → **Ukur** → **Sahkan Jadwal** → **Mulai** → **Selesai**.

### 7.3 Penerimaan (mode cepat)
Layar tunggal, tanpa pindah halaman: cari/scan no. GS → data pengaju terisi → input *berat*, *kadar air*, *jam panen selesai* (default dari laporan petani, dapat dikoreksi) → **Simpan & Nilai**. Hasil risiko dan peringkat langsung tampil dengan alasan. Tombol besar untuk tablet bersarung tangan. Pintasan keyboard di desktop.

### 7.4 Papan Penjadwalan
Kolom per mesin; kartu siklus berurutan (kapasitas terisi sebagai bilah). Seret lot ke siklus; sistem memperingatkan bila melampaui muatan/selisih KA. Garis waktu per mesin dengan estimasi mulai–selesai. Panel kanan: **rekomendasi sistem** vs **susunan saat ini**; bila menyimpang → modal "Alasan perubahan" (wajib) + kirim notifikasi ke petani terdampak.

### 7.5 Daftar tunggu & tawaran
Antrean pemohon siap-kirim terurut prioritas; tombol **Tawarkan slot**; hitung mundur batas jawab; hasil otomatis lanjut ke kandidat berikutnya.

### 7.6 Cadangan
Cetak formulir kertas; layar entri susulan massal (tempel/ketik banyak baris) dengan penanda "dimasukkan susulan" + waktu kejadian asli.

## 8. Komponen inti

| Komponen | Varian / catatan |
|---|---|
| Button | primary, secondary, ghost, destructive; ukuran md/lg (lg untuk petani) |
| Badge | risiko (3), petani kecil, status proses (≥ 8) |
| StatusTimeline | vertikal, ikon + label |
| PriorityTable | baris dapat diperluas → alasan peringkat |
| RiskChip | ikon + teks + tooltip ambang |
| WeatherCard | per ADM4, deret 3 hari/3 jam, ikon hujan, cap waktu pembaruan |
| CapacityBar | terisi / kapasitas, warna + angka |
| CycleCard | daftar lot, total kg, selisih KA, estimasi waktu |
| SlotOfferBanner | hitung mundur |
| FormField | label di atas, bantuan di bawah, galat inline berbahasa sederhana |
| SimBadge | penanda "Simulasi" |
| EmptyState | ilustrasi + 1 tindakan |
| OfflineBanner | "Tidak ada sinyal. Data tersimpan di HP." |
| ExplainPopover | "Mengapa?" untuk setiap peringkat/risiko |

## 9. Interaksi & status UI

- **Loading:** kerangka (skeleton), bukan spinner panjang.
- **Galat jaringan:** pesan manusiawi + tombol "Coba lagi" + data tersimpan.
- **Konfirmasi tindakan merusak:** dua langkah, bahasa jelas ("Batalkan giliran? Slot Anda akan ditawarkan ke orang lain.").
- **Toast:** hanya untuk konfirmasi ringan; keputusan penting memakai halaman/modal.
- **Animasi:** ≤ 200 ms, kecuali animasi simulator (≤ 600 ms), matikan bila `prefers-reduced-motion`.

## 10. Aksesibilitas (cek rilis)

- [ ] Semua kontrol dapat dioperasikan keyboard; fokus terlihat jelas
- [ ] Label `<label for>` pada semua input; galat dihubungkan `aria-describedby`
- [ ] Tabel punya `<caption>`, `scope`, dan versi kartu pada mobile
- [ ] Grafik punya tabel alternatif
- [ ] Target sentuh ≥ 48×48 px; jarak antar-target ≥ 8 px
- [ ] Zoom 200% tanpa kehilangan fungsi; tanpa scroll horizontal pada 360 px
- [ ] Bahasa dokumen `lang="id"`
- [ ] Status tidak bergantung pada warna saja

## 11. Konten & nada

Sapaan hangat, kalimat pendek, tanpa jargon ("kadar air" bukan "moisture content"; "giliran" bukan "slot" di sisi petani; di sisi operator "slot/siklus" boleh). Pengertian "petani kecil" selalu menyertakan kriteria yang berlaku. Detail di `CONTENT.md`.
