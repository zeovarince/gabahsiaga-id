import type { PlanningConfig, RiskConfig } from "./types";

/**
 * Nilai awal dari SCHEDULING_RULES.md §3.
 * [ASUMSI] Ambang ini belum tervalidasi akademisi dan wajib dapat dikonfigurasi
 * per versi oleh admin. Jangan dijadikan konstanta di tempat lain.
 */
export const DEFAULT_RISK_CONFIG: RiskConfig = {
  version: 1,
  moistHighPct: 24,
  moistMedPct: 20,
  hoursHigh: 24,
  hoursMed: 12,
};

export const DEFAULT_PLANNING_CONFIG: PlanningConfig = {
  consolidationWaitHours: 12,
  agingHours: null,
};

export class InvalidSchedulingConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidSchedulingConfigError";
  }
}

function assertFiniteNumber(value: number, label: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidSchedulingConfigError(`${label} harus berupa angka yang valid.`);
  }
}

/** Memastikan urutan ambang masuk akal sebelum dipakai menilai risiko. */
export function validateRiskConfig(config: RiskConfig): void {
  assertFiniteNumber(config.version, "Versi konfigurasi");
  assertFiniteNumber(config.moistHighPct, "Ambang kadar air Tinggi");
  assertFiniteNumber(config.moistMedPct, "Ambang kadar air Sedang");
  assertFiniteNumber(config.hoursHigh, "Ambang jam Tinggi");
  assertFiniteNumber(config.hoursMed, "Ambang jam Sedang");

  if (config.moistHighPct <= config.moistMedPct) {
    throw new InvalidSchedulingConfigError(
      "Ambang kadar air Tinggi harus lebih besar dari ambang Sedang.",
    );
  }
  if (config.hoursHigh <= config.hoursMed) {
    throw new InvalidSchedulingConfigError(
      "Ambang jam Tinggi harus lebih besar dari ambang Sedang.",
    );
  }
  if (config.moistMedPct < 0 || config.hoursMed < 0) {
    throw new InvalidSchedulingConfigError("Ambang risiko tidak boleh negatif.");
  }
}

export function validatePlanningConfig(config: PlanningConfig): void {
  assertFiniteNumber(config.consolidationWaitHours, "Batas tunggu konsolidasi");
  if (config.consolidationWaitHours < 0) {
    throw new InvalidSchedulingConfigError("Batas tunggu konsolidasi tidak boleh negatif.");
  }
  if (config.agingHours != null) {
    assertFiniteNumber(config.agingHours, "Batas aging");
    if (config.agingHours <= 0) {
      throw new InvalidSchedulingConfigError("Batas aging harus lebih besar dari nol.");
    }
  }
}
