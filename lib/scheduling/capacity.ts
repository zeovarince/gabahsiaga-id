import type { CapacityEstimate } from "./types";

const EPSILON = 1e-9;

function assertPositive(value: number, label: string): void {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} harus berupa angka lebih besar dari nol.`);
  }
}

/**
 * Estimasi kapasitas pengeringan (SCHEDULING_RULES.md §10).
 *
 * Contoh Karangpetir: 70 ton ÷ 3,5 ton/siklus = 20 siklus;
 * 20 × 12 jam = 240 jam; 240 ÷ 24 = 10 hari nonstop.
 *
 * Perhitungan belum termasuk bongkar-muat dan persiapan mesin.
 */
export function capacityEstimate(
  tons: number,
  capacityPerCycleTons: number,
  hoursPerCycle: number,
): CapacityEstimate {
  if (typeof tons !== "number" || !Number.isFinite(tons) || tons < 0) {
    throw new Error("Total gabah harus berupa angka nol atau lebih.");
  }
  assertPositive(capacityPerCycleTons, "Kapasitas per siklus");
  assertPositive(hoursPerCycle, "Durasi per siklus");

  // Kurangi epsilon agar 70/3,5 tidak terbulatkan ke siklus ekstra.
  const cycles = tons === 0 ? 0 : Math.ceil(tons / capacityPerCycleTons - EPSILON);
  const hours = cycles * hoursPerCycle;

  return {
    cycles,
    hours,
    days: hours / 24,
  };
}
