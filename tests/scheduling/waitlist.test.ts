import { describe, expect, it } from "vitest";
import {
  assessLots,
  nextOnWaitlist,
  waitlistCandidates,
} from "../../lib/scheduling";
import type { AssessedLot, Lot, WaitlistEntry } from "../../lib/scheduling";

const NOW = new Date("2026-03-04T08:30:00+07:00");

const DEFAULT_CONFIG = {
  version: 1,
  moistHighPct: 24,
  moistMedPct: 20,
  hoursHigh: 24,
  hoursMed: 12,
};

function assessed(overrides: Partial<Lot> & Pick<Lot, "id">): AssessedLot {
  const base: Lot = {
    moisturePct: 25,
    harvestDoneAt: new Date("2026-03-04T04:00:00+07:00"),
    arrivedAt: new Date("2026-03-04T06:00:00+07:00"),
    isSmallFarmer: false,
    weightKg: 1_200,
    readyToShip: true,
    targetMoisturePct: 14,
    ...overrides,
  };
  return assessLots([base], { ...DEFAULT_CONFIG }, NOW).assessed[0];
}

function entry(
  lot: AssessedLot,
  overrides: Partial<Pick<WaitlistEntry, "verified" | "readyToShip">> = {},
): WaitlistEntry {
  return {
    assessed: lot,
    verified: true,
    readyToShip: true,
    ...overrides,
  };
}

describe("nextOnWaitlist", () => {
  it("memilih kandidat terverifikasi dan siap kirim dengan prioritas tertinggi", () => {
    const besar = assessed({ id: "BESAR", isSmallFarmer: false });
    const kecil = assessed({
      id: "KECIL",
      isSmallFarmer: true,
      arrivedAt: new Date("2026-03-04T07:00:00+07:00"),
    });
    const sedang = assessed({
      id: "SEDANG",
      moisturePct: 21.5,
    });

    const chosen = nextOnWaitlist(
      [entry(sedang), entry(besar), entry(kecil)],
      { capacityKg: 3_500 },
    );
    expect(chosen?.assessed.lot.id).toBe("KECIL");
  });

  it("melewati kandidat yang belum diverifikasi", () => {
    const belum = assessed({ id: "BELUM", isSmallFarmer: true });
    const siap = assessed({ id: "SIAP", moisturePct: 21.5 });
    const chosen = nextOnWaitlist(
      [entry(belum, { verified: false }), entry(siap)],
      { capacityKg: 3_500 },
    );
    expect(chosen?.assessed.lot.id).toBe("SIAP");
  });

  it("melewati kandidat yang belum siap kirim", () => {
    const belum = assessed({ id: "BELUM-SIAP", isSmallFarmer: true });
    const siap = assessed({ id: "SIAP", moisturePct: 21.5 });
    const chosen = nextOnWaitlist(
      [entry(belum, { readyToShip: false }), entry(siap)],
      { capacityKg: 3_500 },
    );
    expect(chosen?.assessed.lot.id).toBe("SIAP");
  });

  it("melewati lot yang melebihi kapasitas slot", () => {
    const besar = assessed({ id: "BESAR", weightKg: 4_000, isSmallFarmer: true });
    const muat = assessed({ id: "MUAT", weightKg: 2_000, moisturePct: 21.5 });
    const chosen = nextOnWaitlist(
      [entry(besar), entry(muat)],
      { capacityKg: 3_500 },
    );
    expect(chosen?.assessed.lot.id).toBe("MUAT");
  });

  it("melewati lot dengan target kadar air yang tidak cocok", () => {
    const beda = assessed({ id: "BEDA", targetMoisturePct: 12, isSmallFarmer: true });
    const cocok = assessed({ id: "COCOK", targetMoisturePct: 14, moisturePct: 21.5 });
    const chosen = nextOnWaitlist(
      [entry(beda), entry(cocok)],
      { capacityKg: 3_500, targetMoisturePct: 14 },
    );
    expect(chosen?.assessed.lot.id).toBe("COCOK");
  });

  it("mengembalikan null bila tidak ada kandidat yang memenuhi syarat", () => {
    const belum = assessed({ id: "BELUM" });
    expect(
      nextOnWaitlist([entry(belum, { verified: false })], { capacityKg: 3_500 }),
    ).toBeNull();
    expect(nextOnWaitlist([], { capacityKg: 3_500 })).toBeNull();
  });

  it("mengembalikan kandidat terurut tanpa mengubah input", () => {
    const sedang = assessed({ id: "SEDANG", moisturePct: 21.5 });
    const tinggi = assessed({ id: "TINGGI", moisturePct: 26 });
    const input = [entry(sedang), entry(tinggi)];
    const candidates = waitlistCandidates(input, { capacityKg: 3_500 });
    expect(candidates.map((item) => item.assessed.lot.id)).toEqual(["TINGGI", "SEDANG"]);
    expect(input[0].assessed.lot.id).toBe("SEDANG");
  });

  it("menolak kapasitas slot tidak valid", () => {
    expect(() => nextOnWaitlist([], { capacityKg: 0 })).toThrow(/Kapasitas slot/);
  });
});
