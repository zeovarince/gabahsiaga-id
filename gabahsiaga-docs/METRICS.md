# METRICS — Indikator Evaluasi Uji Coba

Dari Lampiran 2 esai. Kolom **Data sistem** menunjukkan field/tabel yang harus ada agar indikator bisa dihitung otomatis (lihat `ARCHITECTURE.md` §4).

| # | Indikator | Rumus / cara ukur | Data sistem |
|---|---|---|---|
| M1 | **Waktu tunggu gabah risiko tinggi (jam)** | Median (mulai kering − panen selesai) untuk lot risiko Tinggi yang dilayani. Catat juga tiba→mulai kering dan jumlah lot Tinggi yang belum dapat giliran | `requests.harvest_done_at`, `receipts.arrived_at`, `dry_runs.started_at`, `risk_assessments.risk` |
| M2 | **Pengeringan dimulai dalam batas waktu uji (%)** | (jumlah pasokan mulai kering ≤ T jam sejak panen selesai) ÷ (pasokan memenuhi syarat, siap kirim, dan telah mencapai periode amat T jam) × 100 | idem + `config.T_hours` |
| M3 | **Keterlayanan petani kecil (%)** | Petani kecil dengan ≥ 1 pasokan mulai dikeringkan ÷ seluruh petani kecil dengan permohonan sah & siap kirim × 100. Tiap petani dihitung sekali. Rumus sama untuk non-kecil sebagai pembanding | `farmers.is_small`, `requests`, `dry_runs` |
| M4 | **Pemanfaatan mesin (%)** | Total jam pengeringan aktual ÷ total jam operasi tersedia menurut rencana awal × 100, per mesin | `machine_availability`, `dry_runs` |
| M5 | **Penggunaan slot (%)** | Slot terpakai ÷ seluruh slot tersedia selama uji coba × 100 | `slots`, `cycle_items` |
| M6 | **Keberhasilan pengalihan slot batal (%)** | Slot batal yang berhasil dipakai ulang oleh daftar tunggu ÷ slot batal yang masih mungkin ditawarkan × 100 | `slot_offers`, `slots.released_at` |
| M7 | **Kadar air akhir sesuai target (%)** | Pasokan mencapai target KA akhir ÷ pasokan selesai yang punya pengukuran KA akhir × 100. Catat yang tak punya pengukuran | `dry_runs.final_moisture_pct`, `target_moisture_pct` |
| M8 | **Mutu fisik hasil pengeringan (%)** | Bila memungkinkan: persentase berat butir kuning pada sampel beras sebelum vs sesudah, prosedur uji sama | `quality_samples` (input manual dari operator/penggilingan) |
| M9 | **Tindak lanjut informasi cuaca (%)** | Informasi prakiraan relevan yang ditinjau operator sebelum persiapan kapasitas ÷ seluruh informasi relevan yang diterima × 100 | `weather_alerts.reviewed_at`, log API BMKG |
| M10 | **Beban pengurusan petani** | Median waktu aktif (menit) dan median jumlah kunjungan untuk mengurus hingga konfirmasi / akhir pemantauan; pisahkan mandiri vs pendampingan Gapoktan | `request_events` (timestamp UI), `requests.assisted_by`, survei |
| M11 | **Selisih hasil bersih penjualan (Rp/kg GKP awal)** | (Penerimaan jual via jalur pengeringan GKG − biaya jalur itu) − (penerimaan jual langsung GKP − biaya) ÷ berat awal GKP | `net_return_samples` (harga lokal pembanding, biaya kering/giling/handling/angkut) — input periodik oleh pengelola |

> Lampiran 2 esai memuat 11 indikator. M11 (ekonomi) hanya dapat dihitung bila data harga lokal pembanding tersedia.

## Dasbor evaluasi (Admin / Pemantau)

- Kartu ringkasan M1–M7 dengan filter periode, mesin, fasilitas
- Perbandingan **baseline (FIFO/pra-uji coba) vs periode uji** untuk M1, M3
- Kelengkapan data: persentase lot tanpa KA, tanpa waktu panen, tanpa hasil akhir (menunjukkan kualitas input operator)
- Ekspor CSV per indikator + data mentah (anonim)

## Catatan metodologi

- **Baseline:** kumpulkan 2–4 minggu data pra-sistem (waktu tiba, mulai kering) untuk perbandingan. Tanpa baseline, klaim "lebih baik dari FIFO" tidak dapat dibuktikan.
- **Definisi petani kecil** harus dibekukan per periode agar M3 konsisten.
- **T jam** (M2) ditetapkan sebelum uji coba, tidak diubah sesudah melihat hasil.
- Catat kasus **tanpa pengukuran** secara eksplisit, jangan dibuang diam-diam.
