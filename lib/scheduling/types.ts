/**
 * Tipe data inti mesin penjadwalan GABAHSIAGA-ID.
 *
 * Modul ini murni: tidak boleh mengakses database, jaringan, atau jam sistem.
 * Waktu "sekarang" selalu diberikan sebagai parameter.
 */

export type Risk = "TINGGI" | "SEDANG" | "RENDAH";

/** Konfigurasi ambang risiko. Setiap versi disimpan agar penilaian lama tetap terlacak. */
export interface RiskConfig {
  version: number;
  moistHighPct: number;
  moistMedPct: number;
  hoursHigh: number;
  hoursMed: number;
}

/** Permohonan yang sudah diterima dan diperiksa operator. */
export interface Lot {
  id: string;
  /** Nomor permohonan, mis. GS-2026-0042. */
  code?: string;
  farmerName?: string;
  /** Kadar air sampel (%). `null` berarti belum diukur. */
  moisturePct: number | null;
  /** Waktu panen selesai. */
  harvestDoneAt: Date;
  /** Waktu gabah tiba di fasilitas. */
  arrivedAt: Date;
  /** Status petani kecil yang sudah diverifikasi Gapoktan. */
  isSmallFarmer: boolean;
  weightKg: number;
  /** Siap dikirim (dipakai untuk daftar tunggu). */
  readyToShip?: boolean;
  /** Target kadar air akhir. */
  targetMoisturePct?: number | null;
  /** Bila false, lot tidak boleh dikonsolidasikan karena tidak dapat ditelusuri. */
  traceable?: boolean;
}

export interface RiskAssessment {
  risk: Risk;
  reasons: string[];
  configVersion: number;
  /** Jam sejak panen selesai, dihitung pada `now` yang sama untuk semua lot. */
  hoursSinceHarvest: number;
}

export interface NeedsMeasurementResult {
  status: "perlu_ukur_ka";
  reason: string;
  configVersion: number;
}

export type AssessmentResult =
  | { status: "dinilai"; assessment: RiskAssessment }
  | NeedsMeasurementResult;

export interface AssessedLot extends RiskAssessment {
  lot: Lot;
}

export interface RankedLot extends AssessedLot {
  /** Peringkat 1 = paling didahulukan. */
  rank: number;
}

export interface Machine {
  id: string;
  name?: string;
  capacityKg: number;
  cycleHours: number;
  /** Batas muatan operasi. Di bawah nilai ini siklus menunggu konsolidasi. */
  minLoadKg: number;
  /** Selisih kadar air maksimum dalam satu siklus. */
  maxMoistureGapPct: number;
  /** Waktu mesin bebas; default = `now` saat perencanaan. */
  freeAt?: Date;
}

export interface PlanningConfig {
  consolidationWaitHours: number;
  /**
   * Opsi aging (SCHEDULING_RULES §7). Default nonaktif agar perilaku MVP
   * mengikuti esai: risiko tidak dinaikkan karena lama menunggu.
   */
  agingHours?: number | null;
}

export type CycleStatus = "RENCANA" | "MENUNGGU_KONSOLIDASI";

export interface PlannedItem {
  lot: Lot;
  rank: number;
  risk: Risk;
  weightKg: number;
  moisturePct: number | null;
}

export interface CyclePlan {
  id: string;
  machineId: string;
  machineName?: string;
  items: PlannedItem[];
  totalWeightKg: number;
  moistureMinPct: number | null;
  moistureMaxPct: number | null;
  moistureGapPct: number | null;
  targetMoisturePct: number | null;
  plannedStart: Date;
  plannedEnd: Date;
  status: CycleStatus;
  reasons: string[];
}

export interface SkippedLot {
  ranked: RankedLot;
  status: "TERLEWATI";
  reasons: string[];
}

export interface CyclePlanResult {
  cycles: CyclePlan[];
  skipped: SkippedLot[];
}

export interface WaitlistEntry {
  assessed: AssessedLot;
  verified: boolean;
  readyToShip: boolean;
}

export interface SlotConstraint {
  capacityKg: number;
  targetMoisturePct?: number | null;
}

export interface CapacityEstimate {
  cycles: number;
  hours: number;
  days: number;
}

export interface TurnExplanation {
  rank: number;
  total: number;
  sentences: string[];
  text: string;
}
