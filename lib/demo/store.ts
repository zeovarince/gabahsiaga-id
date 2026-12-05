import type {
  DemoMember,
  DemoRequest,
  DemoVerification,
  TimelineEvent,
} from "@/lib/domain/requests";
import { normalizePhone } from "@/lib/auth/demo-users";
import {
  DEMO_GAPOKTAN,
  DEMO_MEMBERS,
  DEMO_TARIFF,
  seedRequests,
  seedVerifications,
  SMALL_FARMER_CRITERIA,
} from "./seed";

const STORE_KEY = "gsi.demo.v1";
const DRAFT_PREFIX = "gsi.draft.v1.";
const PENDING_PREFIX = "gsi.pending.v1.";
const EVENT_NAME = "gsi:store";

interface DemoState {
  requests: DemoRequest[];
  verifications: DemoVerification[];
}

export interface DemoMemberView extends DemoMember {
  verifiedAt?: string;
  note?: string;
  criteriaVersion: number;
}

export interface CreateRequestInput {
  farmerName: string;
  phone: string;
  village: string;
  adm4: string;
  harvestPlanAt: string;
  estWeightKg: number;
  readyAt: string;
  serviceNeeds: string[];
  isSmallFarmer: boolean;
  gapoktanName?: string;
  assistedBy?: string;
  createdBy: string;
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readState(): DemoState {
  if (!canUseStorage()) {
    return { requests: seedRequests(), verifications: seedVerifications() };
  }

  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoState>;
      if (Array.isArray(parsed.requests) && Array.isArray(parsed.verifications)) {
        return {
          requests: parsed.requests,
          verifications: parsed.verifications,
        };
      }
    }
  } catch {
    // Data rusak: mulai ulang dari seed, jangan blokir alur.
  }

  const state = { requests: seedRequests(), verifications: seedVerifications() };
  writeState(state);
  return state;
}

function writeState(state: DemoState): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function resetDemoData(): void {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(STORE_KEY);
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function loadRequests(): DemoRequest[] {
  return readState().requests;
}

export function loadVerifications(): DemoVerification[] {
  return readState().verifications;
}

export function getRequestById(id: string): DemoRequest | null {
  return loadRequests().find((request) => request.id === id) ?? null;
}

export function getRequestByCode(code: string, phone: string): DemoRequest | null {
  const normalizedCode = code.trim().toUpperCase();
  const normalizedPhone = normalizePhone(phone);
  return (
    loadRequests().find(
      (request) =>
        request.code.toUpperCase() === normalizedCode &&
        normalizePhone(request.phone) === normalizedPhone,
    ) ?? null
  );
}

export function requestsForPhone(phone: string): DemoRequest[] {
  const normalized = normalizePhone(phone);
  return loadRequests()
    .filter((request) => normalizePhone(request.phone) === normalized)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function requestsForGapoktan(): DemoRequest[] {
  const memberPhones = new Set(DEMO_MEMBERS.map((member) => normalizePhone(member.phone)));
  return loadRequests()
    .filter(
      (request) =>
        memberPhones.has(normalizePhone(request.phone)) ||
        Boolean(request.assistedBy),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function generateRequestCode(requests: DemoRequest[]): string {
  const year = new Date().getFullYear();
  const prefix = `GS-${year}-`;
  const highest = requests.reduce((max, request) => {
    if (!request.code.startsWith(prefix)) return max;
    const sequence = Number.parseInt(request.code.slice(prefix.length), 10);
    return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
  }, 0);
  return `${prefix}${String(highest + 1).padStart(4, "0")}`;
}

export function createRequest(input: CreateRequestInput): DemoRequest {
  const state = readState();
  const now = new Date().toISOString();
  const request: DemoRequest = {
    id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    code: generateRequestCode(state.requests),
    farmerName: input.farmerName,
    phone: normalizePhone(input.phone),
    village: input.village,
    adm4: input.adm4,
    gapoktanName: input.gapoktanName ?? DEMO_GAPOKTAN.name,
    assistedBy: input.assistedBy,
    createdBy: input.createdBy,
    harvestPlanAt: input.harvestPlanAt,
    estWeightKg: input.estWeightKg,
    readyAt: input.readyAt,
    serviceNeeds: input.serviceNeeds,
    status: "diajukan",
    estCostIdr: Math.round(input.estWeightKg * DEMO_TARIFF.perKgIdr),
    isSmallFarmer: input.isSmallFarmer,
    createdAt: now,
    updatedAt: now,
    timeline: [
      {
        id: `req-evt-${Date.now()}`,
        at: now,
        type: "diajukan",
        label: input.assistedBy
          ? "Pengajuan diterima (pendampingan Gapoktan)"
          : "Pengajuan diterima",
        actor: input.createdBy,
        note: "Data tersimpan di perangkat (mode demo).",
      },
    ],
  };

  state.requests.unshift(request);
  writeState(state);
  return request;
}

function patchRequest(
  id: string,
  patch: Partial<DemoRequest>,
  event?: Omit<TimelineEvent, "id" | "at">,
): DemoRequest | null {
  const state = readState();
  const index = state.requests.findIndex((request) => request.id === id);
  if (index < 0) return null;

  const current = state.requests[index];
  const updated: DemoRequest = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
    timeline: event
      ? [
          ...current.timeline,
          {
            ...event,
            id: `evt-${Date.now()}-${current.timeline.length + 1}`,
            at: new Date().toISOString(),
          },
        ]
      : current.timeline,
  };
  state.requests[index] = updated;
  writeState(state);
  return updated;
}

export function confirmRequest(id: string, actor: string): DemoRequest | null {
  const request = getRequestById(id);
  if (!request || request.status !== "terjadwal") return request;
  return patchRequest(
    id,
    { status: "terkonfirmasi" },
    {
      type: "terkonfirmasi",
      label: "Giliran dikonfirmasi petani",
      actor,
    },
  );
}

export function cancelRequest(id: string, reason: string, actor: string): DemoRequest | null {
  const request = getRequestById(id);
  if (!request || request.status === "selesai" || request.status === "dibatalkan") {
    return request;
  }
  return patchRequest(
    id,
    { status: "dibatalkan" },
    {
      type: "dibatalkan",
      label: "Permohonan dibatalkan",
      actor,
      note: reason,
    },
  );
}

export function loadMembers(): DemoMemberView[] {
  const verifications = loadVerifications();
  return DEMO_MEMBERS.map((member) => {
    const verification = verifications.find(
      (item) => normalizePhone(item.farmerPhone) === normalizePhone(member.phone),
    );
    return {
      ...member,
      isSmallFarmer: verification?.isSmall ?? member.isSmallFarmer,
      verifiedAt: verification?.verifiedAt,
      note: verification?.note,
      criteriaVersion: verification?.criteriaVersion ?? SMALL_FARMER_CRITERIA.version,
    };
  });
}

export function verifyMember(
  farmerPhone: string,
  isSmall: boolean,
  note: string,
  actor: string,
): void {
  const state = readState();
  const normalized = normalizePhone(farmerPhone);
  const record: DemoVerification = {
    farmerPhone: normalized,
    isSmall,
    criteriaVersion: SMALL_FARMER_CRITERIA.version,
    note,
    verifiedBy: actor,
    verifiedAt: new Date().toISOString(),
  };
  state.verifications = [
    ...state.verifications.filter(
      (item) => normalizePhone(item.farmerPhone) !== normalized,
    ),
    record,
  ];
  writeState(state);
}

export function saveDraft(phone: string, draft: unknown): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(`${DRAFT_PREFIX}${normalizePhone(phone)}`, JSON.stringify(draft));
}

export function loadDraft<T>(phone: string): T | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(`${DRAFT_PREFIX}${normalizePhone(phone)}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function clearDraft(phone: string): void {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(`${DRAFT_PREFIX}${normalizePhone(phone)}`);
}

export function savePending(phone: string, payload: CreateRequestInput): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(
    `${PENDING_PREFIX}${normalizePhone(phone)}`,
    JSON.stringify(payload),
  );
}

export function loadPending(phone: string): CreateRequestInput | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(`${PENDING_PREFIX}${normalizePhone(phone)}`);
    return raw ? (JSON.parse(raw) as CreateRequestInput) : null;
  } catch {
    return null;
  }
}

export function clearPending(phone: string): void {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(`${PENDING_PREFIX}${normalizePhone(phone)}`);
}

export function subscribeStore(callback: () => void): () => void {
  if (!canUseStorage()) return () => undefined;
  const handler = () => callback();
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
}
