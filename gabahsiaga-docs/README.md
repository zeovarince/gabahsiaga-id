# GABAHSIAGA-ID — Paket Dokumen Produk

> Platform penjadwalan pengeringan gabah berbasis risiko mutu untuk melindungi akses petani kecil.
> Sumber: esai TEKTEN SPECTRA 2026 (subtema Teknologi Pascapanen dan Pengolahan Hasil Pertanian), Universitas Trunojoyo Madura.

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
