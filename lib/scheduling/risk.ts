import { validateRiskConfig } from "./config";
import { formatHours, formatPercent } from "./format";
import type {
  AssessedLot,
  Lot,
  NeedsMeasurementResult,
  Risk,
  RiskAssessment,
  RiskConfig,
} from "./types";

export const RISK_RANK: Record<Risk, number> = {
  TINGGI: 3,
  SEDANG: 2,
  RENDAH: 1,
};

export const RISK_LABEL: Record<Risk, string> = {
  TINGGI: "Tinggi",
  SEDANG: "Sedang",
  RENDAH: "Rendah",
};

export class MissingMoistureError extends Error {
  readonly lotId: string;

  constructor(lotId: string) {
    super(`Kadar air lot ${lotId} belum diukur.`);
    this.name = "MissingMoistureError";
    this.lotId = lotId;
  }
}

const MS_PER_HOUR = 3_600_000;

/** Risiko dari kadar air. Ambang berasal dari konfigurasi ber-versi. */
export function riskByMoisture(moisturePct: number, config: RiskConfig): Risk {
  if (moisturePct >= config.moistHighPct) return "TINGGI";
  if (moisturePct >= config.moistMedPct) return "SEDANG";
  return "RENDAH";
}

/** Risiko dari lama waktu sejak panen selesai. */
export function riskByElapsed(hoursSinceHarvest: number, config: RiskConfig): Risk {
  if (hoursSinceHarvest >= config.hoursHigh) return "TINGGI";
  if (hoursSinceHarvest >= config.hoursMed) return "SEDANG";
  return "RENDAH";
}

export function maxRisk(a: Risk, b: Risk): Risk {
  return RISK_RANK[a] >= RISK_RANK[b] ? a : b;
}

export function hoursBetween(from: Date, to: Date): number {
  const diff = to.getTime() - from.getTime();
  if (!Number.isFinite(diff)) {
    throw new Error("Waktu panen atau waktu evaluasi tidak valid.");
  }
  // Panen di masa depan tidak menambah risiko; nilai minimum 0.
  return Math.max(0, diff / MS_PER_HOUR);
}

function moistureReason(moisturePct: number, trigger: Risk, config: RiskConfig): string {
  if (trigger === "TINGGI") {
    return `Kadar air ${formatPercent(moisturePct)} (≥ ${formatPercent(config.moistHighPct)})`;
  }
  if (trigger === "SEDANG") {
    return `Kadar air ${formatPercent(moisturePct)} (≥ ${formatPercent(config.moistMedPct)})`;
  }
  return `Kadar air ${formatPercent(moisturePct)} (< ${formatPercent(config.moistMedPct)})`;
}

function elapsedReason(hoursSinceHarvest: number, trigger: Risk, config: RiskConfig): string {
  if (trigger === "TINGGI") {
    return `${formatHours(hoursSinceHarvest)} sejak panen (≥ ${formatHours(config.hoursHigh)})`;
  }
  if (trigger === "SEDANG") {
    return `${formatHours(hoursSinceHarvest)} sejak panen (≥ ${formatHours(config.hoursMed)})`;
  }
  return `${formatHours(hoursSinceHarvest)} sejak panen (< ${formatHours(config.hoursMed)})`;
}

/**
 * Menilai risiko satu lot. Hasil akhir = sinyal tertinggi antara kadar air dan
 * lama sejak panen. Cuaca tidak pernah masuk rumus ini.
 *
 * Melempar `MissingMoistureError` bila kadar air belum diukur; gunakan
 * `tryAssessRisk`/`assessLots` untuk alur yang harus tetap berjalan (T6).
 */
export function assessRisk(lot: Lot, config: RiskConfig, now: Date): RiskAssessment {
  validateRiskConfig(config);

  if (lot.moisturePct == null || !Number.isFinite(lot.moisturePct)) {
    throw new MissingMoistureError(lot.id);
  }

  const hoursSinceHarvest = hoursBetween(lot.harvestDoneAt, now);
  const moistureRisk = riskByMoisture(lot.moisturePct, config);
  const elapsedRisk = riskByElapsed(hoursSinceHarvest, config);
  const risk = maxRisk(moistureRisk, elapsedRisk);

  return {
    risk,
    reasons: [
      moistureReason(lot.moisturePct, moistureRisk, config),
      elapsedReason(hoursSinceHarvest, elapsedRisk, config),
    ],
    configVersion: config.version,
    hoursSinceHarvest,
  };
}

/** Versi aman dari `assessRisk` untuk antrean yang mungkin belum diukur. */
export function tryAssessRisk(
  lot: Lot,
  config: RiskConfig,
  now: Date,
): { ok: true; assessment: RiskAssessment } | { ok: false; result: NeedsMeasurementResult } {
  if (lot.moisturePct == null || !Number.isFinite(lot.moisturePct)) {
    return {
      ok: false,
      result: {
        status: "perlu_ukur_ka",
        reason: "Kadar air belum diukur. Lot menunggu pengukuran sebelum masuk peringkat.",
        configVersion: config.version,
      },
    };
  }

  return { ok: true, assessment: assessRisk(lot, config, now) };
}

/**
 * Menilai semua lot pada `now` yang sama. Lot tanpa kadar air dipisahkan agar
 * tetap terlihat operator ("Perlu ukur KA") tetapi tidak masuk peringkat.
 */
export function assessLots(
  lots: Lot[],
  config: RiskConfig,
  now: Date,
): {
  assessed: AssessedLot[];
  needsMeasurement: Array<{ lot: Lot; reason: string }>;
} {
  validateRiskConfig(config);
  const assessed: AssessedLot[] = [];
  const needsMeasurement: Array<{ lot: Lot; reason: string }> = [];

  for (const lot of lots) {
    const result = tryAssessRisk(lot, config, now);
    if (result.ok) {
      assessed.push({ lot, ...result.assessment });
    } else {
      needsMeasurement.push({ lot, reason: result.result.reason });
    }
  }

  return { assessed, needsMeasurement };
}
