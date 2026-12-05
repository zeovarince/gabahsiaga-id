import { describe, expect, it } from "vitest";
import {
  assessLots,
  assessRisk,
  DEFAULT_RISK_CONFIG,
  InvalidSchedulingConfigError,
  riskByElapsed,
  riskByMoisture,
  RISK_RANK,
  table1Config,
  table1Lots,
  table1Now,
  tryAssessRisk,
  validateRiskConfig,
} from "../../lib/scheduling";
import type { Lot, RiskConfig } from "../../lib/scheduling";

function lot(overrides: Partial<Lot> = {}): Lot {
  return {
    id: "L1",
    moisturePct: 25.8,
    harvestDoneAt: new Date("2026-03-04T04:00:00+07:00"),
    arrivedAt: new Date("2026-03-04T06:00:00+07:00"),
    isSmallFarmer: false,
    weightKg: 1_000,
    readyToShip: true,
    targetMoisturePct: 14,
    ...overrides,
  };
}

const NOW = new Date("2026-03-04T08:30:00+07:00");

describe("riskByMoisture (ambang default)", () => {
  it("24% ke atas = Tinggi", () => {
    expect(riskByMoisture(24, DEFAULT_RISK_CONFIG)).toBe("TINGGI");
    expect(riskByMoisture(25.8, DEFAULT_RISK_CONFIG)).toBe("TINGGI");
  });

  it("20% sampai di bawah 24% = Sedang", () => {
    expect(riskByMoisture(20, DEFAULT_RISK_CONFIG)).toBe("SEDANG");
    expect(riskByMoisture(23.9, DEFAULT_RISK_CONFIG)).toBe("SEDANG");
  });

  it("di bawah 20% = Rendah", () => {
    expect(riskByMoisture(19.9, DEFAULT_RISK_CONFIG)).toBe("RENDAH");
    expect(riskByMoisture(12, DEFAULT_RISK_CONFIG)).toBe("RENDAH");
  });
});

describe("riskByElapsed (ambang default)", () => {
  it("24 jam ke atas = Tinggi", () => {
    expect(riskByElapsed(24, DEFAULT_RISK_CONFIG)).toBe("TINGGI");
    expect(riskByElapsed(40, DEFAULT_RISK_CONFIG)).toBe("TINGGI");
  });

  it("12 sampai di bawah 24 jam = Sedang", () => {
    expect(riskByElapsed(12, DEFAULT_RISK_CONFIG)).toBe("SEDANG");
    expect(riskByElapsed(23.9, DEFAULT_RISK_CONFIG)).toBe("SEDANG");
  });

  it("di bawah 12 jam = Rendah", () => {
    expect(riskByElapsed(11.9, DEFAULT_RISK_CONFIG)).toBe("RENDAH");
  });
});

describe("assessRisk", () => {
  it("mengambil risiko tertinggi dari dua sinyal (T3)", () => {
    const result = assessRisk(
      lot({
        moisturePct: 18,
        harvestDoneAt: new Date("2026-03-03T07:00:00+07:00"), // 25,5 jam
      }),
      DEFAULT_RISK_CONFIG,
      NOW,
    );
    expect(result.risk).toBe("TINGGI");
    expect(RISK_RANK[result.risk]).toBe(3);
    expect(result.reasons.join(" ")).toContain("sejak panen");
  });

  it("menyertakan alasan kadar air dengan format Indonesia", () => {
    const result = assessRisk(lot({ moisturePct: 25.8 }), DEFAULT_RISK_CONFIG, NOW);
    expect(result.risk).toBe("TINGGI");
    expect(result.reasons[0]).toBe("Kadar air 25,8% (≥ 24%)");
    expect(result.configVersion).toBe(1);
  });

  it("menyertakan lama sejak panen yang dihitung dari now yang sama", () => {
    const result = assessRisk(lot({ moisturePct: 18 }), DEFAULT_RISK_CONFIG, NOW);
    expect(result.hoursSinceHarvest).toBeCloseTo(4.5, 5);
    expect(result.reasons[1]).toBe("4,5 jam sejak panen (< 12 jam)");
  });

  it("tidak menaikkan risiko bila panen di masa depan", () => {
    const result = assessRisk(
      lot({ moisturePct: 18, harvestDoneAt: new Date("2026-03-04T10:00:00+07:00") }),
      DEFAULT_RISK_CONFIG,
      NOW,
    );
    expect(result.hoursSinceHarvest).toBe(0);
    expect(result.risk).toBe("RENDAH");
  });

  it("T6: kadar air kosong tidak dapat dinilai", () => {
    const missing = lot({ id: "TANPA-KA", moisturePct: null });
    expect(() => assessRisk(missing, DEFAULT_RISK_CONFIG, NOW)).toThrow(
      /Kadar air lot TANPA-KA belum diukur/,
    );

    const safe = tryAssessRisk(missing, DEFAULT_RISK_CONFIG, NOW);
    expect(safe.ok).toBe(false);
    if (!safe.ok) {
      expect(safe.result.status).toBe("perlu_ukur_ka");
      expect(safe.result.reason).toContain("Kadar air belum diukur");
    }
  });

  it("T6: assessLots memisahkan lot tanpa KA dari peringkat", () => {
    const lots = [...table1Lots(), lot({ id: "BELUM-DIUKUR", moisturePct: null })];
    const { assessed, needsMeasurement } = assessLots(lots, table1Config(), table1Now());
    expect(assessed).toHaveLength(6);
    expect(needsMeasurement).toHaveLength(1);
    expect(needsMeasurement[0].lot.id).toBe("BELUM-DIUKUR");
    expect(assessed.some((item) => item.lot.id === "BELUM-DIUKUR")).toBe(false);
  });
});

describe("T7 — ambang diubah", () => {
  it("menghitung ulang peringkat dan mencatat versi konfigurasi baru", () => {
    const base = table1Config();
    const changed: RiskConfig = {
      ...base,
      version: 2,
      moistHighPct: 26,
      moistMedPct: 21,
    };
    validateRiskConfig(changed);

    const before = assessLots(table1Lots(), base, table1Now()).assessed;
    const after = assessLots(table1Lots(), changed, table1Now()).assessed;

    expect(before.every((item) => item.configVersion === 1)).toBe(true);
    expect(after.every((item) => item.configVersion === 2)).toBe(true);

    // A (25,8%) turun dari Tinggi ke Sedang dengan ambang baru.
    expect(before.find((item) => item.lot.id === "A")?.risk).toBe("TINGGI");
    expect(after.find((item) => item.lot.id === "A")?.risk).toBe("SEDANG");
  });

  it("menolak konfigurasi dengan urutan ambang terbalik", () => {
    expect(() =>
      validateRiskConfig({ ...DEFAULT_RISK_CONFIG, moistHighPct: 19 }),
    ).toThrow(InvalidSchedulingConfigError);
    expect(() =>
      validateRiskConfig({ ...DEFAULT_RISK_CONFIG, hoursHigh: 10 }),
    ).toThrow(InvalidSchedulingConfigError);
  });
});
