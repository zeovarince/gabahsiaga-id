import type { Lot, Machine, PlanningConfig, RiskConfig } from "./types";
import { DEFAULT_PLANNING_CONFIG, DEFAULT_RISK_CONFIG } from "./config";

/** Waktu WIB -> Date absolut, tanpa bergantung zona waktu mesin uji. */
function wib(day: number, hour: number, minute = 0): Date {
  return new Date(Date.UTC(2026, 2, day, hour - 7, minute));
}

/**
 * Data Tabel 1 esai (SCHEDULING_RULES.md §6).
 * Risiko dihasilkan dari kadar air memakai ambang default; lama sejak panen
 * semua di bawah 12 jam sehingga tidak mengubah kategori.
 *
 * Asumsi pelengkap esai: panen C selesai lebih awal daripada F.
 */
export function table1Lots(): Lot[] {
  return [
    {
      id: "A",
      code: "GS-2026-0001",
      farmerName: "Pak A",
      moisturePct: 25.8,
      harvestDoneAt: wib(4, 4, 0),
      arrivedAt: wib(4, 6, 0),
      isSmallFarmer: false,
      weightKg: 2_000,
      readyToShip: true,
      targetMoisturePct: 14,
    },
    {
      id: "B",
      code: "GS-2026-0002",
      farmerName: "Bu B",
      moisturePct: 21.9,
      harvestDoneAt: wib(4, 5, 0),
      arrivedAt: wib(4, 6, 30),
      isSmallFarmer: true,
      weightKg: 800,
      readyToShip: true,
      targetMoisturePct: 14,
    },
    {
      id: "C",
      code: "GS-2026-0003",
      farmerName: "Pak C",
      moisturePct: 24.9,
      harvestDoneAt: wib(4, 3, 0),
      arrivedAt: wib(4, 7, 0),
      isSmallFarmer: true,
      weightKg: 1_500,
      readyToShip: true,
      targetMoisturePct: 14,
    },
    {
      id: "D",
      code: "GS-2026-0004",
      farmerName: "Pak D",
      moisturePct: 18.5,
      harvestDoneAt: wib(4, 2, 0),
      arrivedAt: wib(4, 7, 30),
      isSmallFarmer: false,
      weightKg: 3_000,
      readyToShip: true,
      targetMoisturePct: 14,
    },
    {
      id: "E",
      code: "GS-2026-0005",
      farmerName: "Bu E",
      moisturePct: 22.4,
      harvestDoneAt: wib(4, 4, 30),
      arrivedAt: wib(4, 8, 0),
      isSmallFarmer: false,
      weightKg: 1_200,
      readyToShip: true,
      targetMoisturePct: 14,
    },
    {
      id: "F",
      code: "GS-2026-0006",
      farmerName: "Pak F",
      moisturePct: 25.2,
      harvestDoneAt: wib(4, 6, 0),
      arrivedAt: wib(4, 8, 30),
      isSmallFarmer: true,
      weightKg: 700,
      readyToShip: true,
      targetMoisturePct: 14,
    },
  ];
}

export function table1Now(): Date {
  return wib(4, 8, 30);
}

export function table1Config(): RiskConfig {
  return { ...DEFAULT_RISK_CONFIG };
}

export function table1PlanningConfig(): PlanningConfig {
  return { ...DEFAULT_PLANNING_CONFIG };
}

/** Urutan yang wajib keluar dari mesin penjadwalan. */
export const TABLE_1_EXPECTED = ["C", "F", "A", "B", "E", "D"] as const;

/** Baseline urutan kedatangan untuk pembanding simulator. */
export const TABLE_1_FIFO = ["A", "B", "C", "D", "E", "F"] as const;

export const KARANGPETIR_PRESET = {
  tons: 70,
  capacityPerCycleTons: 3.5,
  hoursPerCycle: 12,
  expectedCycles: 20,
  expectedHours: 240,
  expectedDays: 10,
} as const;

/**
 * Mesin contoh. Batas muatan 0 dipakai agar fixture tidak terpotong aturan
 * konsolidasi; uji planCycles memberi batas muatan sendiri.
 * [ASUMSI] 3.500 kg/siklus, 12 jam/siklus, selisih KA maksimum 3%.
 */
export function table1Machines(): Machine[] {
  return [
    {
      id: "m1",
      name: "Pengering M1",
      capacityKg: 3_500,
      cycleHours: 12,
      minLoadKg: 0,
      maxMoistureGapPct: 3,
    },
    {
      id: "m2",
      name: "Pengering M2",
      capacityKg: 3_500,
      cycleHours: 12,
      minLoadKg: 0,
      maxMoistureGapPct: 3,
    },
  ];
}
