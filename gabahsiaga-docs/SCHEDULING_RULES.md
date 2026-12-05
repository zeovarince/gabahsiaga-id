# SCHEDULING_RULES — Spesifikasi Penilaian Risiko & Prioritas

Dokumen ini adalah sumber kebenaran logika inti. Implementasi harus berupa **fungsi murni** (tanpa I/O) di `lib/scheduling/`, dengan unit test dari §6.

## 1. Prinsip

1. Sistem **merekomendasikan**, operator **mengesahkan**.
2. Risiko mutu mendahului status petani; status petani kecil hanya memutus keseimbangan pada risiko **sama**.
3. Tanpa kuota atau slot tetap.
4. Semua ambang adalah **parameter** (tabel `risk_config`), bukan konstanta kode.
5. Setiap hasil menyertakan **alasan** yang dapat ditampilkan ke petani.

## 2. Input per lot (permohonan yang sudah diterima & diperiksa)

| Field | Sumber |
|---|---|
| `moisture_pct` | Kadar air sampel (grain moisture meter), diisi operator |
| `harvest_done_at` | Waktu panen selesai (laporan petani) |
| `arrived_at` | Waktu gabah tiba / diterima |
| `is_small_farmer` | Status terverifikasi Gapoktan, dicatat operator |
| `weight_kg` | Berat aktual (timbangan) |
| `ready_to_ship` | Siap kirim (untuk daftar tunggu) |
| `target_moisture_pct` | Target kering akhir |

`hours_since_harvest = (now − harvest_done_at)` dihitung saat evaluasi. Untuk perbandingan antar lot, semua dievaluasi pada `now` yang sama.

## 3. Kategori risiko

Dua sinyal dinilai terpisah, hasil akhir = **yang lebih tinggi**.

```
risk_by_moisture(m):
  m >= MOIST_HIGH   → TINGGI
  m >= MOIST_MED    → SEDANG
  else              → RENDAH

risk_by_elapsed(h):
  h >= HOURS_HIGH   → TINGGI
  h >= HOURS_MED    → SEDANG
  else              → RENDAH

risk = max(risk_by_moisture, risk_by_elapsed)
```

**Nilai awal [ASUMSI — wajib divalidasi akademisi]**

| Parameter | Default | Dasar |
|---|---|---|
| `MOIST_HIGH` | 24,0 % | Selaras prototipe (24,9% & 25,8% = Tinggi) |
| `MOIST_MED` | 20,0 % | Selaras prototipe (21,9% & 22,4% = Sedang) |
| `HOURS_HIGH` | 24 jam | Placeholder |
| `HOURS_MED` | 12 jam | Placeholder |

Esai menyebut pengujian ambang risiko sebagai pengembangan lanjutan, jadi setiap perubahan ambang menyimpan versi (`risk_config.version`) dan setiap `risk_assessment` menyimpan versi yang dipakai.

**Alasan (string):** gabungkan sinyal yang memicu, mis. `"Kadar air 25,8% (≥ 24%) · 6 jam sejak panen"`.

## 4. Urutan prioritas (comparator)

Urutkan dengan kunci berikut, menurun kecuali disebut naik:

| Urutan kunci | Aturan |
|---|---|
| 1 | `risk` — Tinggi > Sedang > Rendah |
| 2 | `is_small_farmer` — true lebih dulu |
| 3 | `hours_since_harvest` — lebih lama lebih dulu |
| 4 | `arrived_at` — lebih awal lebih dulu (FIFO) |
| 5 | `request_id` — penentu akhir agar deterministik |

Kunci 3 mengikuti penjelasan esai: *"C berada di depan F karena waktu sejak panen selesai lebih lama."*

```ts
// pseudo
sort(lots, (a, b) =>
  rank(b.risk) - rank(a.risk) ||
  Number(b.isSmall) - Number(a.isSmall) ||
  a.harvestDoneAt - b.harvestDoneAt ||      // panen lebih awal = lebih lama
  a.arrivedAt - b.arrivedAt ||
  a.id.localeCompare(b.id)
)
```

## 5. Alokasi ke siklus mesin

Peringkat adalah *rekomendasi urutan*. Alokasi mempertimbangkan kendala fisik:

**Parameter mesin:** `capacity_kg` (mis. 3.500), `cycle_hours` (default 12; gabah lebih basah bisa lebih lama), `min_load_kg` (batas muatan operasi), `max_moisture_gap_pct` (selisih KA maksimum satu siklus) [ASUMSI].

**Algoritma (greedy, dapat dijelaskan):**

1. Ambil lot berperingkat tertinggi yang belum dijadwalkan → buka siklus baru.
2. Isi siklus dengan lot berikutnya (urutan peringkat) selama: total ≤ `capacity_kg`, selisih KA ≤ `max_moisture_gap_pct`, target kering kompatibel, lot dapat ditelusuri.
3. Bila total < `min_load_kg`: tahan siklus sebagai **"menunggu konsolidasi"** sampai `CONSOLIDATION_WAIT_H` (parameter uji coba). Bila terlampaui → jalankan, atau operator meninjau ulang / cek pengalihan.
4. Lot yang tidak masuk karena kendala muatan/mesin → status **Terlewati** + alasan wajib, tetap di daftar dengan peringkatnya.
5. Prinsip: lot yang di-*skip* demi muat tidak boleh menggeser lot risiko lebih tinggi dari siklus lebih awal tanpa alasan tercatat.

Estimasi waktu: `start_est = max(machine_free_at, arrived_at)`, `end_est = start_est + cycle_hours`.

## 6. Test fixture dari esai (Tabel 1)

`now` = hari itu, 08.30 selesai. Asumsi pelengkap esai: "C selesai dipanen lebih awal daripada F".

| Permohonan | Tiba | Volume | Risiko | Petani kecil | FIFO | **Diharapkan** |
|---|---|---|---|---|---|---|
| A | 06.00 | 2.000 | Tinggi | Tidak | 1 | **3** |
| B | 06.30 | 800 | Sedang | Ya | 2 | **4** |
| C | 07.00 | 1.500 | Tinggi | Ya | 3 | **1** |
| D | 07.30 | 3.000 | Rendah | Tidak | 4 | **6** |
| E | 08.00 | 1.200 | Sedang | Tidak | 5 | **5** |
| F | 08.30 | 700 | Tinggi | Ya | 6 | **2** |

Urutan keluaran: **C, F, A, B, E, D**.

Pengamatan yang harus lolos sebagai assertion:
- 3 teratas GABAHSIAGA berisi 3 lot Tinggi (C, F, A); 3 teratas FIFO hanya 2 (A, C).
- F naik dari 6 → 2; B turun dari 2 → 4.
- C mendahului F karena `harvestDoneAt` C < F.

**Test tambahan (edge case)**

| # | Skenario | Hasil |
|---|---|---|
| T1 | Dua lot Tinggi, satu petani kecil, tiba belakangan | Petani kecil lebih dulu |
| T2 | Petani kecil risiko Sedang vs non-kecil risiko Tinggi | Non-kecil (Tinggi) lebih dulu |
| T3 | KA Rendah tetapi jam sejak panen ≥ `HOURS_HIGH` | Risiko Tinggi (max) |
| T4 | Semua kunci sama kecuali `arrivedAt` | FIFO |
| T5 | Semua kunci sama termasuk waktu | Urutan ditentukan `id`, deterministik |
| T6 | KA kosong (tidak diukur) | Tidak dapat dinilai: status "Perlu ukur KA", tidak masuk peringkat |
| T7 | Ambang diubah | Peringkat dihitung ulang, versi tercatat |
| T8 | Kasus Karangpetir 70 t / 3,5 t / 12 j | 20 siklus, 240 jam, 10 hari |

## 7. Opsi untuk celah yang belum dijawab esai

**Starvation (gabah Rendah tak kunjung dilayani).** Esai tidak mengatur ini. Opsi, **keputusan tim**:
- (a) Tidak ada. Perilaku murni sesuai esai.
- (b) *Aging*: setelah `AGING_HOURS` menunggu sejak tiba, naikkan satu tingkat risiko. Alasan tercatat.
- (c) Peringatan saja: dasbor menandai lot yang menunggu > N jam agar operator memutuskan.

Rekomendasi: **(c) di MVP** (tanpa mengubah aturan esai), (b) setelah data uji coba ada.

## 8. Slot batal & daftar tunggu

```
on slot_released(slot):                      # dibatalkan, atau belum konfirmasi saat batas waktu
  candidates = daftar_tunggu
      .filter(verified && ready_to_ship && cocok_siklus(slot))
      .sortBy(comparator §4)
  tawarkan ke candidates[0]  dengan batas jawab = OFFER_TTL_MIN
  jika menolak / timeout → candidates[1] ...
```

- `OFFER_TTL_MIN` dan `CONFIRM_DEADLINE_H` adalah parameter [ASUMSI: 30 menit / 6 jam sebelum slot].
- Tawaran dan hasilnya masuk audit log; dipakai untuk metrik "Keberhasilan pengalihan slot batal".

## 9. Penjelasan untuk petani ("Mengapa giliran saya?")

Template, 1–2 kalimat, tanpa istilah teknis:

- *"Gabah Anda berada di risiko **Tinggi** (kadar air 25,8%). Gabah berisiko tinggi didahulukan agar mutunya terjaga."*
- *"Ada dua gabah berisiko sama. Sesuai aturan yang disepakati, petani kecil didahulukan."*
- *"Giliran Anda bergeser karena gabah lain berisiko lebih tinggi masuk. Perkiraan baru: 18.30 WIB."*

## 10. Antarmuka fungsi (untuk developer)

```ts
type Risk = 'TINGGI' | 'SEDANG' | 'RENDAH'
assessRisk(lot, cfg, now): { risk: Risk; reasons: string[]; cfgVersion: number }
rankLots(lots: AssessedLot[]): RankedLot[]          // §4
planCycles(ranked, machines, cfg, now): CyclePlan[] // §5
nextOnWaitlist(waitlist, slot): Candidate | null    // §8
capacityEstimate(tons, capPerCycle, hoursPerCycle): { cycles, hours, days } // Math.ceil(tons/cap)
```
