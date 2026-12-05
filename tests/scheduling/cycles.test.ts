import { describe, expect, it } from "vitest";
import {
  assessLots,
  DEFAULT_PLANNING_CONFIG,
  planCycles,
  rankLots,
  table1Config,
  table1Lots,
  table1Now,
} from "../../lib/scheduling";
import type { Lot, Machine, RankedLot } from "../../lib/scheduling";

const NOW = new Date("2026-03-04T08:30:00+07:00");

function ranked(lots: Lot[]): RankedLot[] {
  return rankLots(assessLots(lots, table1Config(), NOW).assessed);
}

function machine(overrides: Partial<Machine> = {}): Machine {
  return {
    id: "m1",
    name: "Pengering M1",
    capacityKg: 3_500,
    cycleHours: 12,
    minLoadKg: 0,
    maxMoistureGapPct: 10,
    ...overrides,
  };
}

function lot(overrides: Partial<Lot> & Pick<Lot, "id">): Lot {
  return {
    moisturePct: 25,
    harvestDoneAt: new Date("2026-03-04T04:00:00+07:00"),
    arrivedAt: new Date("2026-03-04T06:00:00+07:00"),
    isSmallFarmer: false,
    weightKg: 1_000,
    readyToShip: true,
    targetMoisturePct: 14,
    ...overrides,
  };
}

describe("planCycles", () => {
  it("mengisi siklus mengikuti peringkat Tabel 1 tanpa menyalip", () => {
    const result = planCycles(
      ranked(table1Lots()),
      [machine()],
      DEFAULT_PLANNING_CONFIG,
      table1Now(),
    );

    expect(result.skipped).toHaveLength(0);
    expect(result.cycles.length).toBeGreaterThan(0);
    const flattened = result.cycles.flatMap((cycle) =>
      cycle.items.map((item) => item.lot.id),
    );
    expect(flattened).toEqual(["C", "F", "A", "B", "E", "D"]);

    for (const cycle of result.cycles) {
      expect(cycle.totalWeightKg).toBeLessThanOrEqual(3_500);
    }
  });

  it("membuka siklus baru bila muatan tidak cukup", () => {
    const result = planCycles(
      ranked([
        lot({ id: "X", weightKg: 2_000 }),
        lot({ id: "Y", weightKg: 2_000 }),
      ]),
      [machine()],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );

    expect(result.cycles).toHaveLength(2);
    expect(result.cycles[0].items.map((item) => item.lot.id)).toEqual(["X"]);
    expect(result.cycles[1].items.map((item) => item.lot.id)).toEqual(["Y"]);
  });

  it("tidak menggabungkan lot yang selisih kadar airnya terlalu besar", () => {
    const lots = ranked([
      lot({ id: "BASAH", moisturePct: 25, weightKg: 1_500 }),
      lot({ id: "KERING", moisturePct: 20, weightKg: 1_500 }),
    ]);

    const strict = planCycles(
      lots,
      [machine({ maxMoistureGapPct: 2 })],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );
    expect(strict.cycles).toHaveLength(2);
    expect(strict.cycles[0].moistureGapPct).toBe(0);

    const loose = planCycles(
      lots,
      [machine({ maxMoistureGapPct: 6 })],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );
    expect(loose.cycles).toHaveLength(1);
    expect(loose.cycles[0].items).toHaveLength(2);
    expect(loose.cycles[0].moistureGapPct).toBe(5);
  });

  it("menandai muatan di bawah batas operasi sebagai menunggu konsolidasi", () => {
    const result = planCycles(
      ranked([lot({ id: "KECIL", weightKg: 1_500 })]),
      [machine({ minLoadKg: 3_000 })],
      { consolidationWaitHours: 12, agingHours: null },
      NOW,
    );

    expect(result.cycles).toHaveLength(1);
    expect(result.cycles[0].status).toBe("MENUNGGU_KONSOLIDASI");
    expect(result.cycles[0].reasons.join(" ")).toContain("menunggu konsolidasi");
  });

  it("menandai lot terlalu berat sebagai terlewati beserta alasannya", () => {
    const result = planCycles(
      ranked([
        lot({ id: "NORMAL", weightKg: 1_000 }),
        lot({ id: "RAKSASA", weightKg: 4_000 }),
      ]),
      [machine()],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );

    expect(result.skipped).toHaveLength(1);
    expect(result.skipped[0].status).toBe("TERLEWATI");
    expect(result.skipped[0].ranked.lot.id).toBe("RAKSASA");
    expect(result.skipped[0].ranked.rank).toBeGreaterThan(0);
    expect(result.skipped[0].reasons.join(" ")).toContain("melebihi kapasitas");
    expect(result.cycles.flatMap((cycle) => cycle.items).map((item) => item.lot.id)).toEqual([
      "NORMAL",
    ]);
  });

  it("menandai lot yang tidak dapat ditelusuri sebagai terlewati", () => {
    const result = planCycles(
      ranked([lot({ id: "TANPA-JEJAK", traceable: false })]),
      [machine()],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );
    expect(result.skipped).toHaveLength(1);
    expect(result.skipped[0].reasons.join(" ")).toContain("tidak dapat ditelusuri");
  });

  it("mengembalikan semua lot sebagai terlewati bila tidak ada mesin", () => {
    const result = planCycles(
      ranked([lot({ id: "X" }), lot({ id: "Y" })]),
      [],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );
    expect(result.cycles).toHaveLength(0);
    expect(result.skipped).toHaveLength(2);
    expect(result.skipped.every((item) => item.reasons[0].includes("Tidak ada mesin"))).toBe(true);
  });

  it("memakai waktu tiba terakhir dalam siklus sebagai waktu mulai paling awal", () => {
    const result = planCycles(
      ranked([
        lot({
          id: "PAGI",
          weightKg: 1_000,
          arrivedAt: new Date("2026-03-04T06:00:00+07:00"),
        }),
        lot({
          id: "SIANG",
          weightKg: 1_000,
          arrivedAt: new Date("2026-03-04T11:00:00+07:00"),
        }),
      ]),
      [machine()],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );

    expect(result.cycles).toHaveLength(1);
    expect(result.cycles[0].plannedStart.toISOString()).toBe(
      new Date("2026-03-04T11:00:00+07:00").toISOString(),
    );
    expect(result.cycles[0].plannedEnd.toISOString()).toBe(
      new Date("2026-03-04T23:00:00+07:00").toISOString(),
    );
  });

  it("membagi siklus ke beberapa mesin secara adil dan deterministik", () => {
    const result = planCycles(
      ranked([
        lot({ id: "A", weightKg: 3_000 }),
        lot({ id: "B", weightKg: 3_000 }),
        lot({ id: "C", weightKg: 3_000 }),
        lot({ id: "D", weightKg: 3_000 }),
      ]),
      [machine({ id: "m1" }), machine({ id: "m2" })],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );

    expect(result.cycles).toHaveLength(4);
    const distribution = result.cycles.reduce<Record<string, number>>((acc, cycle) => {
      acc[cycle.machineId] = (acc[cycle.machineId] ?? 0) + 1;
      return acc;
    }, {});
    expect(distribution).toEqual({ m1: 2, m2: 2 });
  });

  it("menghormati waktu mesin yang masih sibuk", () => {
    const result = planCycles(
      ranked([lot({ id: "X", weightKg: 1_000 })]),
      [
        machine({
          freeAt: new Date("2026-03-04T10:00:00+07:00"),
        }),
      ],
      DEFAULT_PLANNING_CONFIG,
      NOW,
    );
    expect(result.cycles[0].plannedStart.toISOString()).toBe(
      new Date("2026-03-04T10:00:00+07:00").toISOString(),
    );
  });
});
