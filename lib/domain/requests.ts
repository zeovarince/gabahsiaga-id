import type { Risk } from "@/lib/scheduling";
import type { RequestStatus } from "./status";

export interface TimelineEvent {
  id: string;
  at: string;
  type: string;
  label: string;
  actor: string;
  note?: string;
}

/**
 * Bentuk data demo untuk portal Petani/Gapoktan sebelum Supabase tersambung.
 * Setelah kredensial tersedia, field ini dipetakan ke tabel `requests`,
 * `receipts`, `risk_assessments`, `request_events`, dan `audit_log`.
 */
export interface DemoRequest {
  id: string;
  code: string;
  farmerName: string;
  phone: string;
  village: string;
  adm4: string;
  gapoktanName?: string;
  assistedBy?: string;
  createdBy: string;
  harvestPlanAt: string;
  estWeightKg: number;
  readyAt: string;
  serviceNeeds: string[];
  status: RequestStatus;
  estCostIdr: number;
  isSmallFarmer: boolean;
  moisturePct?: number | null;
  actualWeightKg?: number | null;
  finalWeightKg?: number | null;
  finalCostIdr?: number | null;
  arrivedAt?: string | null;
  harvestDoneAt?: string | null;
  cycleStartAt?: string | null;
  cycleEndAt?: string | null;
  cycleId?: string | null;
  machineId?: string | null;
  confirmBy?: string | null;
  offerId?: string | null;
  scheduleReason?: string | null;
  skippedReason?: string | null;
  risk?: Risk | null;
  riskReasons?: string[];
  finalMoisturePct?: number | null;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEvent[];
}

export interface DemoCycle {
  id: string;
  machineId: string;
  machineName: string;
  startAt: string;
  endAt: string;
  capacityKg: number;
  requestIds: string[];
  status: "terjadwal" | "ditawarkan" | "berjalan" | "selesai" | "kosong";
  deviationReason?: string;
}

export interface DemoSlotOffer {
  id: string;
  cycleId: string;
  requestId: string;
  offeredAt: string;
  deadlineAt: string;
  outcome: "menunggu" | "diterima" | "ditolak" | "kedaluwarsa";
}

export interface DemoVerification {
  farmerPhone: string;
  isSmall: boolean;
  criteriaVersion: number;
  note: string;
  verifiedBy: string;
  verifiedAt: string;
}

export interface DemoMember {
  phone: string;
  name: string;
  village: string;
  adm4: string;
  landAreaHa: number;
  typicalHarvestKg: number;
  isSmallFarmer: boolean;
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatKg(value: number): string {
  return `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value)} kg`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatTime(value: string | null | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return `${new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date)} WIB`;
}
