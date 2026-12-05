import { RISK_RANK } from "./risk";
import type { AssessedLot, RankedLot } from "./types";

/**
 * Comparator resmi SCHEDULING_RULES.md §4.
 *
 * 1. Risiko: Tinggi > Sedang > Rendah (turun).
 * 2. Petani kecil terverifikasi lebih dulu.
 * 3. Panen selesai lebih awal (menunggu lebih lama) lebih dulu.
 * 4. Tiba lebih awal lebih dulu (FIFO).
 * 5. id sebagai penentu akhir agar deterministik.
 *
 * Perhatian: status petani kecil HANYA memutus keseimbangan pada risiko sama.
 */
export function compareAssessedLots(a: AssessedLot, b: AssessedLot): number {
  return (
    RISK_RANK[b.risk] - RISK_RANK[a.risk] ||
    Number(b.lot.isSmallFarmer) - Number(a.lot.isSmallFarmer) ||
    a.lot.harvestDoneAt.getTime() - b.lot.harvestDoneAt.getTime() ||
    a.lot.arrivedAt.getTime() - b.lot.arrivedAt.getTime() ||
    a.lot.id.localeCompare(b.lot.id, "id")
  );
}

/** Mengurutkan lot yang sudah dinilai dan memberi peringkat 1..n tanpa mengubah input. */
export function rankLots(lots: AssessedLot[]): RankedLot[] {
  return [...lots]
    .sort(compareAssessedLots)
    .map((assessed, index) => ({ ...assessed, rank: index + 1 }));
}

/**
 * Urutan pembanding FIFO murni (waktu tiba, lalu id). Dipakai simulator publik
 * untuk memperlihatkan baseline, bukan untuk penjadwalan produksi.
 */
export function rankByArrival(lots: AssessedLot[]): RankedLot[] {
  return [...lots]
    .sort(
      (a, b) =>
        a.lot.arrivedAt.getTime() - b.lot.arrivedAt.getTime() ||
        a.lot.id.localeCompare(b.lot.id, "id"),
    )
    .map((assessed, index) => ({ ...assessed, rank: index + 1 }));
}

/** Daftar id sesuai urutan peringkat (memudahkan assertion test/fixture). */
export function rankedIds(lots: RankedLot[]): string[] {
  return lots.map((item) => item.lot.id);
}
