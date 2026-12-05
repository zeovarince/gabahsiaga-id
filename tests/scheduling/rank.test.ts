import { describe, expect, it } from "vitest";
import {
  assessLots,
  compareAssessedLots,
  rankByArrival,
  rankedIds,
  rankLots,
  TABLE_1_EXPECTED,
  TABLE_1_FIFO,
  table1Config,
  table1Lots,
  table1Now,
} from "../../lib/scheduling";
import type { AssessedLot, Lot } from "../../lib/scheduling";

function assessTable1(): AssessedLot[] {
  return assessLots(table1Lots(), table1Config(), table1Now()).assessed;
}

function assessedWith(overrides: Partial<Lot> & Pick<Lot, "id">): AssessedLot {
  const lot: Lot = {
    moisturePct: 25.5,
    harvestDoneAt: new Date("2026-03-04T04:00:00+07:00"),
    arrivedAt: new Date("2026-03-04T06:00:00+07:00"),
    isSmallFarmer: false,
    weightKg: 1_000,
    readyToShip: true,
    targetMoisturePct: 14,
    ...overrides,
  };
  const result = assessLots([lot], table1Config(), table1Now());
  return result.assessed[0];
}

describe("rankLots — data Tabel 1", () => {
  it("menghasilkan urutan C, F, A, B, E, D", () => {
    const ranked = rankLots(assessTable1());
    expect(rankedIds(ranked)).toEqual([...TABLE_1_EXPECTED]);
  });

  it("memberi peringkat 1..6 berurutan", () => {
    const ranked = rankLots(assessTable1());
    expect(ranked.map((item) => item.rank)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("tiga teratas berisi tiga lot risiko Tinggi", () => {
    const ranked = rankLots(assessTable1());
    expect(ranked.slice(0, 3).every((item) => item.risk === "TINGGI")).toBe(true);
  });

  it("tiga teratas FIFO hanya berisi dua lot risiko Tinggi (A, C)", () => {
    const fifo = rankByArrival(assessTable1());
    expect(rankedIds(fifo)).toEqual([...TABLE_1_FIFO]);
    expect(fifo.slice(0, 3).filter((item) => item.risk === "TINGGI")).toHaveLength(2);
  });

  it("F naik dari peringkat 6 (FIFO) ke 2 (GABAHSIAGA)", () => {
    const fifo = rankByArrival(assessTable1());
    const ranked = rankLots(assessTable1());
    expect(fifo.find((item) => item.lot.id === "F")?.rank).toBe(6);
    expect(ranked.find((item) => item.lot.id === "F")?.rank).toBe(2);
  });

  it("B bergeser dari peringkat 2 (FIFO) ke 4 (GABAHSIAGA)", () => {
    const fifo = rankByArrival(assessTable1());
    const ranked = rankLots(assessTable1());
    expect(fifo.find((item) => item.lot.id === "B")?.rank).toBe(2);
    expect(ranked.find((item) => item.lot.id === "B")?.rank).toBe(4);
  });

  it("C mendahului F karena panen C selesai lebih awal", () => {
    const ranked = rankLots(assessTable1());
    const c = ranked.find((item) => item.lot.id === "C");
    const f = ranked.find((item) => item.lot.id === "F");
    expect(c?.risk).toBe("TINGGI");
    expect(f?.risk).toBe("TINGGI");
    expect(c?.lot.harvestDoneAt.getTime()).toBeLessThan(f?.lot.harvestDoneAt.getTime() ?? 0);
    expect(c?.rank).toBeLessThan(f?.rank ?? 0);
  });

  it("tidak mengubah array masukan", () => {
    const assessed = assessTable1();
    const original = [...assessed];
    rankLots(assessed);
    expect(assessed).toEqual(original);
  });
});

describe("rankLots — edge case T1–T5", () => {
  it("T1: dua lot Tinggi, petani kecil yang tiba belakangan lebih dulu", () => {
    const ranked = rankLots([
      assessedWith({
        id: "besar",
        isSmallFarmer: false,
        harvestDoneAt: new Date("2026-03-04T03:00:00+07:00"),
        arrivedAt: new Date("2026-03-04T06:00:00+07:00"),
      }),
      assessedWith({
        id: "kecil",
        isSmallFarmer: true,
        harvestDoneAt: new Date("2026-03-04T05:00:00+07:00"),
        arrivedAt: new Date("2026-03-04T07:00:00+07:00"),
      }),
    ]);
    expect(rankedIds(ranked)).toEqual(["kecil", "besar"]);
  });

  it("T2: non-kecil risiko Tinggi mendahului petani kecil risiko Sedang", () => {
    const ranked = rankLots([
      assessedWith({ id: "kecil-sedang", moisturePct: 21.5, isSmallFarmer: true }),
      assessedWith({ id: "besar-tinggi", moisturePct: 25.5, isSmallFarmer: false }),
    ]);
    expect(rankedIds(ranked)).toEqual(["besar-tinggi", "kecil-sedang"]);
  });

  it("T4: semua kunci sama kecuali waktu tiba -> FIFO", () => {
    const ranked = rankLots([
      assessedWith({
        id: "z",
        arrivedAt: new Date("2026-03-04T06:00:00+07:00"),
      }),
      assessedWith({
        id: "a",
        arrivedAt: new Date("2026-03-04T07:00:00+07:00"),
      }),
    ]);
    expect(rankedIds(ranked)).toEqual(["z", "a"]);
  });

  it("T5: semua kunci sama termasuk waktu -> id deterministik", () => {
    const ranked = rankLots([
      assessedWith({ id: "b" }),
      assessedWith({ id: "a" }),
    ]);
    expect(rankedIds(ranked)).toEqual(["a", "b"]);
  });
});

describe("compareAssessedLots", () => {
  it("mengutamakan risiko di atas status petani kecil", () => {
    const tinggi = assessedWith({ id: "tinggi", moisturePct: 25 });
    const kecilSedang = assessedWith({
      id: "kecil",
      moisturePct: 21.5,
      isSmallFarmer: true,
    });
    expect(compareAssessedLots(tinggi, kecilSedang)).toBeLessThan(0);
  });

  it("mengutamakan petani kecil hanya saat risiko sama", () => {
    const kecil = assessedWith({ id: "kecil", isSmallFarmer: true });
    const besar = assessedWith({ id: "besar", isSmallFarmer: false });
    expect(compareAssessedLots(kecil, besar)).toBeLessThan(0);
  });
});
