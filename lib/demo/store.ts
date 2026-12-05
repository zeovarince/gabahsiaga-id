import type {
  DemoCycle,
  DemoMember,
  DemoRequest,
  DemoSlotOffer,
  DemoVerification,
  TimelineEvent,
} from "@/lib/domain/requests";
import { normalizePhone } from "@/lib/auth/demo-users";
import {
  assessRisk,
  waitlistCandidates,
  type Lot,
  type WaitlistEntry,
} from "@/lib/scheduling";
import { loadAdminSettings } from "./admin";
import {
  DEMO_GAPOKTAN,
  DEMO_MEMBERS,
  seedRequests,
  seedVerifications,
} from "./seed";

const STORE_KEY = "gsi.demo.v1";
const DRAFT_PREFIX = "gsi.draft.v1.";
const PENDING_PREFIX = "gsi.pending.v1.";
const EVENT_NAME = "gsi:store";

interface DemoState {
  requests: DemoRequest[];
  verifications: DemoVerification[];
  cycles: DemoCycle[];
  offers: DemoSlotOffer[];
  facilityFull: boolean;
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
    return { requests: seedRequests(), verifications: seedVerifications(), cycles: [], offers: [], facilityFull: false };
  }

  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoState>;
      if (Array.isArray(parsed.requests) && Array.isArray(parsed.verifications)) {
        return {
          requests: parsed.requests,
          verifications: parsed.verifications,
          cycles: Array.isArray(parsed.cycles) ? parsed.cycles : [],
          offers: Array.isArray(parsed.offers) ? parsed.offers : [],
          facilityFull: Boolean(parsed.facilityFull),
        };
      }
    }
  } catch {
    // Data rusak: mulai ulang dari seed, jangan blokir alur.
  }

  const state = { requests: seedRequests(), verifications: seedVerifications(), cycles: [], offers: [], facilityFull: false };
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

export function loadCycles(): DemoCycle[] {
  return readState().cycles;
}

export function loadSlotOffers(): DemoSlotOffer[] {
  return readState().offers;
}

export function isDemoFacilityFull(): boolean {
  return readState().facilityFull;
}

export function setDemoFacilityFull(full: boolean): void {
  const state = readState();
  state.facilityFull = full;
  writeState(state);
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
    estCostIdr: Math.round(input.estWeightKg * loadAdminSettings().tariffPerKg),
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

export function recordLateEntry(id: string, eventAt: string, actor: string): DemoRequest | null {
  const original = new Date(eventAt);
  if (!Number.isFinite(original.getTime())) throw new Error("Waktu kejadian asli tidak valid.");
  return patchRequest(id, {}, {
    type: "entri_susulan",
    label: "Permohonan dimasukkan susulan",
    actor,
    note: `Kejadian dicatat pada ${original.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB; entri dibuat ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB.`,
  });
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

function addEvent(
  request: DemoRequest,
  type: string,
  label: string,
  actor: string,
  note?: string,
): DemoRequest {
  const at = new Date().toISOString();
  return {
    ...request,
    updatedAt: at,
    timeline: [
      ...request.timeline,
      { id: `evt-${Date.now()}-${request.timeline.length + 1}`, at, type, label, actor, note },
    ],
  };
}

function updateRequestInState(
  state: DemoState,
  id: string,
  update: (request: DemoRequest) => DemoRequest,
): DemoRequest | null {
  const index = state.requests.findIndex((request) => request.id === id);
  if (index < 0) return null;
  state.requests[index] = update(state.requests[index]);
  return state.requests[index];
}

function buildLot(request: DemoRequest, now: Date): Lot | null {
  if (request.moisturePct == null) return null;
  const harvestDoneAt = new Date(request.harvestDoneAt ?? request.harvestPlanAt);
  const arrivedAt = new Date(request.arrivedAt ?? request.createdAt);
  if (!Number.isFinite(harvestDoneAt.getTime()) || !Number.isFinite(arrivedAt.getTime())) return null;
  return {
    id: request.id,
    code: request.code,
    farmerName: request.farmerName,
    moisturePct: request.moisturePct,
    harvestDoneAt,
    arrivedAt,
    isSmallFarmer: request.isSmallFarmer,
    weightKg: request.actualWeightKg ?? request.estWeightKg,
    readyToShip: new Date(request.readyAt).getTime() <= now.getTime(),
    traceable: true,
  };
}

function offerNextCandidate(state: DemoState, cycleId: string, now = new Date()): DemoSlotOffer | null {
  const cycle = state.cycles.find((item) => item.id === cycleId);
  if (!cycle || cycle.status !== "kosong") return null;

  const verificationPhones = new Set(state.verifications.map((item) => normalizePhone(item.farmerPhone)));
  const slotStart = new Date(cycle.startAt).getTime();
  const waitlist: WaitlistEntry[] = state.requests.flatMap((request) => {
    if (request.status !== "daftar_tunggu" || !verificationPhones.has(normalizePhone(request.phone))) return [];
    if (new Date(request.readyAt).getTime() > slotStart) return [];
    const lot = buildLot(request, now);
    if (!lot) return [];
    const settings = loadAdminSettings();
    return [{ assessed: { lot, ...assessRisk(lot, {
      version: settings.version,
      moistHighPct: settings.risk.moistHighPct,
      moistMedPct: settings.risk.moistMedPct,
      hoursHigh: settings.risk.hoursHigh,
      hoursMed: settings.risk.hoursMed,
    }, now) }, verified: true, readyToShip: true }];
  });
  const candidate = waitlistCandidates(waitlist, { capacityKg: cycle.capacityKg })[0];
  if (!candidate) return null;

  const request = state.requests.find((item) => item.id === candidate.assessed.lot.id);
  if (!request) return null;
  const offeredAt = now.toISOString();
  const deadlineAt = new Date(now.getTime() + loadAdminSettings().offerMinutes * 60_000).toISOString();
  const offer: DemoSlotOffer = {
    id: `offer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    cycleId,
    requestId: request.id,
    offeredAt,
    deadlineAt,
    outcome: "menunggu",
  };
  state.offers.unshift(offer);
  cycle.status = "ditawarkan";
  cycle.requestIds = [request.id];
  const scheduled = addEvent(
    {
      ...request,
      status: "terjadwal",
      cycleId,
      machineId: cycle.machineId,
      cycleStartAt: cycle.startAt,
      cycleEndAt: cycle.endAt,
      confirmBy: deadlineAt,
      offerId: offer.id,
      scheduleReason: "Tawaran slot pengganti sesuai urutan prioritas.",
    },
    "slot_ditawarkan",
    "Tawaran giliran pengganti dikirim",
    "Sistem demo",
    `Jawab sebelum ${new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(deadlineAt))} WIB.`,
  );
  state.requests[state.requests.findIndex((item) => item.id === request.id)] = scheduled;
  return offer;
}

export function offerCycleToWaitlist(cycleId: string): DemoSlotOffer | null {
  const state = readState();
  const offer = offerNextCandidate(state, cycleId);
  if (offer) writeState(state);
  return offer;
}

function releaseCycle(
  state: DemoState,
  cycleId: string | null | undefined,
  releasedRequestId?: string,
): DemoCycle | null {
  if (!cycleId) return null;
  const cycle = state.cycles.find((item) => item.id === cycleId);
  if (!cycle) return null;
  const remaining = releasedRequestId
    ? cycle.requestIds.filter((requestId) => requestId !== releasedRequestId)
    : [];
  if (remaining.length) {
    cycle.requestIds = remaining;
    const request = state.requests.find((item) => item.id === releasedRequestId);
    const releasedKg = request?.actualWeightKg ?? request?.estWeightKg ?? cycle.capacityKg;
    const freed: DemoCycle = {
      ...cycle,
      id: `${cycle.id}-released-${Date.now()}`,
      capacityKg: Math.min(cycle.capacityKg, releasedKg),
      requestIds: [],
      status: "kosong",
    };
    state.cycles.push(freed);
    return freed;
  }
  cycle.status = "kosong";
  cycle.requestIds = [];
  return cycle;
}

export function markWaitingReception(id: string, reason: string, actor: string): DemoRequest | null {
  const state = readState();
  const request = updateRequestInState(state, id, (current) =>
    addEvent(
      { ...current, status: "menunggu_penerimaan" },
      "menunggu_penerimaan",
      "Menunggu penerimaan",
      actor,
      reason,
    ),
  );
  if (request) writeState(state);
  return request;
}

export function receiveAndAssessRequest(
  id: string,
  input: { actualWeightKg: number; moisturePct: number; harvestDoneAt: string },
  actor: string,
): DemoRequest | null {
  if (!Number.isFinite(input.actualWeightKg) || input.actualWeightKg <= 0) {
    throw new Error("Berat aktual harus lebih besar dari nol.");
  }
  if (!Number.isFinite(input.moisturePct) || input.moisturePct < 0 || input.moisturePct > 100) {
    throw new Error("Kadar air harus berada di antara 0 dan 100%.");
  }
  const harvestDoneAt = new Date(input.harvestDoneAt);
  if (!Number.isFinite(harvestDoneAt.getTime())) throw new Error("Waktu panen selesai tidak valid.");

  const state = readState();
  const current = state.requests.find((request) => request.id === id);
  if (!current) return null;
  const now = new Date();
  const lot: Lot = {
    id: current.id,
    code: current.code,
    farmerName: current.farmerName,
    moisturePct: input.moisturePct,
    harvestDoneAt,
    arrivedAt: now,
    isSmallFarmer: current.isSmallFarmer,
    weightKg: input.actualWeightKg,
    readyToShip: true,
    traceable: true,
  };
  const activeSettings = loadAdminSettings();
  const assessment = assessRisk(lot, {
    version: activeSettings.version,
    moistHighPct: activeSettings.risk.moistHighPct,
    moistMedPct: activeSettings.risk.moistMedPct,
    hoursHigh: activeSettings.risk.hoursHigh,
    hoursMed: activeSettings.risk.hoursMed,
  }, now);
  const received = addEvent(
    {
      ...current,
      status: "dinilai",
      actualWeightKg: input.actualWeightKg,
      moisturePct: input.moisturePct,
      harvestDoneAt: harvestDoneAt.toISOString(),
      arrivedAt: now.toISOString(),
      finalCostIdr: Math.round(input.actualWeightKg * activeSettings.tariffPerKg),
      risk: assessment.risk,
      riskReasons: assessment.reasons,
      cycleId: null,
      cycleStartAt: null,
      cycleEndAt: null,
      machineId: null,
      confirmBy: null,
      offerId: null,
    },
    "diterima",
    "Gabah diterima dan ditimbang",
    actor,
    `Berat aktual ${input.actualWeightKg.toLocaleString("id-ID")} kg.`,
  );
  const assessed = addEvent(
    received,
    "dinilai",
    `Risiko ${assessment.risk.toLocaleLowerCase("id-ID")}`,
    actor,
    assessment.reasons.join("; "),
  );
  state.requests[state.requests.findIndex((request) => request.id === id)] = assessed;
  writeState(state);
  return assessed;
}

export interface ScheduleAssignment {
  requestId: string;
  cycleId: string;
  machineId: string;
  machineName: string;
  startAt: string;
  endAt: string;
  capacityKg: number;
}

export function saveOperatorSchedule(
  assignments: ScheduleAssignment[],
  deviationReason: string,
  actor: string,
): DemoCycle[] {
  const state = readState();
  const grouped = new Map<string, ScheduleAssignment[]>();
  for (const assignment of assignments) {
    const group = grouped.get(assignment.cycleId) ?? [];
    group.push(assignment);
    grouped.set(assignment.cycleId, group);
  }
  const nextCycles: DemoCycle[] = [...state.cycles];
  for (const [cycleId, group] of grouped) {
    const first = group[0];
    nextCycles.push({
      id: cycleId,
      machineId: first.machineId,
      machineName: first.machineName,
      startAt: first.startAt,
      endAt: first.endAt,
      capacityKg: first.capacityKg,
      requestIds: group.map((item) => item.requestId),
      status: "terjadwal",
      deviationReason: deviationReason.trim() || undefined,
    });
    for (const assignment of group) {
      updateRequestInState(state, assignment.requestId, (current) =>
        addEvent(
          {
            ...current,
            status: "terjadwal",
            cycleId,
            machineId: first.machineId,
            cycleStartAt: first.startAt,
            cycleEndAt: first.endAt,
            confirmBy: new Date(new Date(first.startAt).getTime() - loadAdminSettings().confirmHours * 60 * 60_000).toISOString(),
            offerId: null,
            scheduleReason: deviationReason.trim() || undefined,
          },
          "terjadwal",
          "Giliran disusun operator",
          actor,
          deviationReason.trim() || "Susunan mengikuti rekomendasi sistem.",
        ),
      );
    }
  }
  const assignedIds = new Set(assignments.map((item) => item.requestId));
  for (const request of state.requests) {
    if (request.status !== "dinilai" || assignedIds.has(request.id)) continue;
    const index = state.requests.findIndex((item) => item.id === request.id);
    state.requests[index] = addEvent(
      { ...request, status: "daftar_tunggu", cycleId: null, machineId: null, cycleStartAt: null, cycleEndAt: null, confirmBy: null },
      "daftar_tunggu",
      "Masuk daftar tunggu",
      actor,
      "Belum ada siklus mesin yang dapat menampung lot ini.",
    );
  }
  state.cycles = nextCycles;
  writeState(state);
  return nextCycles;
}

export function markRequestSkipped(id: string, reason: string, actor: string): DemoRequest | null {
  if (!reason.trim()) throw new Error("Alasan giliran ditunda wajib diisi.");
  const state = readState();
  const request = updateRequestInState(state, id, (current) =>
    addEvent(
      { ...current, status: "terlewati", skippedReason: reason.trim() },
      "terlewati",
      "Giliran ditunda",
      actor,
      reason.trim(),
    ),
  );
  if (request) writeState(state);
  return request;
}

export function startDrying(id: string, actor: string): DemoRequest | null {
  const state = readState();
  const current = state.requests.find((request) => request.id === id);
  if (!current || current.status !== "terkonfirmasi") return current ?? null;
  const updated = updateRequestInState(state, id, (request) =>
    addEvent({ ...request, status: "berjalan" }, "berjalan", "Pengeringan dimulai", actor),
  );
  const cycle = state.cycles.find((item) => item.id === current.cycleId);
  if (cycle) cycle.status = "berjalan";
  writeState(state);
  return updated;
}

export function finishDrying(
  id: string,
  input: { finalWeightKg: number; finalMoisturePct: number },
  actor: string,
): DemoRequest | null {
  if (!Number.isFinite(input.finalWeightKg) || input.finalWeightKg <= 0) throw new Error("Berat akhir harus lebih besar dari nol.");
  if (!Number.isFinite(input.finalMoisturePct) || input.finalMoisturePct < 0 || input.finalMoisturePct > 100) {
    throw new Error("Kadar air akhir harus berada di antara 0 dan 100%.");
  }
  const state = readState();
  const current = state.requests.find((request) => request.id === id);
  if (!current || current.status !== "berjalan") return current ?? null;
  const updated = updateRequestInState(state, id, (request) =>
    addEvent(
      {
        ...request,
        status: "selesai",
        cycleEndAt: new Date().toISOString(),
        finalWeightKg: input.finalWeightKg,
        finalMoisturePct: input.finalMoisturePct,
      },
      "selesai",
      "Pengeringan selesai",
      actor,
      `Berat akhir ${input.finalWeightKg.toLocaleString("id-ID")} kg; kadar air ${input.finalMoisturePct.toLocaleString("id-ID")}% .`,
    ),
  );
  const cycle = state.cycles.find((item) => item.id === current.cycleId);
  if (cycle && cycle.requestIds.every((requestId) => state.requests.find((request) => request.id === requestId)?.status === "selesai")) {
    cycle.status = "selesai";
  }
  writeState(state);
  return updated;
}

export function respondToSlotOffer(offerId: string, accepted: boolean, actor: string): DemoRequest | null {
  const state = readState();
  const offer = state.offers.find((item) => item.id === offerId && item.outcome === "menunggu");
  if (!offer) return null;
  const cycle = state.cycles.find((item) => item.id === offer.cycleId);
  const request = state.requests.find((item) => item.id === offer.requestId);
  if (!cycle || !request) return null;
  if (new Date(offer.deadlineAt).getTime() <= Date.now()) {
    expireDemoDeadlines();
    return getRequestById(offer.requestId);
  }

  offer.outcome = accepted ? "diterima" : "ditolak";
  let updated: DemoRequest;
  if (accepted) {
    cycle.status = "terjadwal";
    updated = addEvent({ ...request, status: "terkonfirmasi", confirmBy: null, offerId: null }, "terkonfirmasi", "Tawaran giliran diterima", actor);
  } else {
    cycle.status = "kosong";
    cycle.requestIds = [];
    updated = addEvent(
      { ...request, status: "daftar_tunggu", cycleId: null, machineId: null, cycleStartAt: null, cycleEndAt: null, confirmBy: null, offerId: null },
      "tawaran_ditolak",
      "Tawaran giliran dilepas",
      actor,
      "Petani memilih tidak mengambil slot ini.",
    );
  }
  state.requests[state.requests.findIndex((item) => item.id === request.id)] = updated;
  if (!accepted) offerNextCandidate(state, cycle.id);
  writeState(state);
  return updated;
}

export function expireDemoDeadlines(now = new Date()): void {
  const state = readState();
  let changed = false;
  for (const offer of state.offers) {
    if (offer.outcome !== "menunggu" || new Date(offer.deadlineAt).getTime() > now.getTime()) continue;
    offer.outcome = "kedaluwarsa";
    const request = state.requests.find((item) => item.id === offer.requestId);
    const cycle = releaseCycle(state, offer.cycleId);
    if (request) {
      const updated = addEvent(
        { ...request, status: "daftar_tunggu", cycleId: null, machineId: null, cycleStartAt: null, cycleEndAt: null, confirmBy: null, offerId: null },
        "tawaran_kedaluwarsa",
        "Batas jawab tawaran berakhir",
        "Sistem demo",
        "Slot ditawarkan ke pemohon berikutnya.",
      );
      state.requests[state.requests.findIndex((item) => item.id === request.id)] = updated;
    }
    if (cycle) offerNextCandidate(state, cycle.id, now);
    changed = true;
  }
  for (const request of state.requests) {
    if (request.status !== "terjadwal" || request.offerId || !request.confirmBy) continue;
    if (new Date(request.confirmBy).getTime() > now.getTime()) continue;
    const cycle = releaseCycle(state, request.cycleId, request.id);
    const updated = addEvent(
      { ...request, status: "daftar_tunggu", cycleId: null, machineId: null, cycleStartAt: null, cycleEndAt: null, confirmBy: null },
      "konfirmasi_kedaluwarsa",
      "Batas konfirmasi giliran berakhir",
      "Sistem demo",
      "Slot dilepas dan ditawarkan ke pemohon berikutnya.",
    );
    state.requests[state.requests.findIndex((item) => item.id === request.id)] = updated;
    if (cycle) offerNextCandidate(state, cycle.id, now);
    changed = true;
  }
  if (changed) writeState(state);
}

export function confirmRequest(id: string, actor: string): DemoRequest | null {
  const state = readState();
  const request = state.requests.find((item) => item.id === id);
  if (!request || request.status !== "terjadwal") return request ?? null;
  if (request.offerId) return respondToSlotOffer(request.offerId, true, actor);
  if (request.confirmBy && new Date(request.confirmBy).getTime() <= Date.now()) {
    expireDemoDeadlines();
    return getRequestById(id);
  }
  const updated = updateRequestInState(state, id, (current) =>
    addEvent({ ...current, status: "terkonfirmasi", confirmBy: null }, "terkonfirmasi", "Giliran dikonfirmasi petani", actor),
  );
  const cycle = state.cycles.find((item) => item.id === request.cycleId);
  if (cycle) cycle.status = "terjadwal";
  writeState(state);
  return updated;
}

export function cancelRequest(id: string, reason: string, actor: string): DemoRequest | null {
  const state = readState();
  const request = state.requests.find((item) => item.id === id);
  if (!request || request.status === "selesai" || request.status === "dibatalkan" || request.status === "berjalan") return request ?? null;
  const cycle = releaseCycle(state, request.cycleId, request.id);
  if (request.offerId) {
    const offer = state.offers.find((item) => item.id === request.offerId);
    if (offer?.outcome === "menunggu") offer.outcome = "ditolak";
  }
  const updated = updateRequestInState(state, id, (current) =>
    addEvent({ ...current, status: "dibatalkan", cycleId: null, machineId: null, cycleStartAt: null, cycleEndAt: null, confirmBy: null, offerId: null }, "dibatalkan", "Permohonan dibatalkan", actor, reason),
  );
  if (cycle) offerNextCandidate(state, cycle.id);
  writeState(state);
  return updated;
}

export function loadMembers(): DemoMemberView[] {
  const verifications = loadVerifications();
  const criteriaVersion = loadAdminSettings().version;
  return DEMO_MEMBERS.map((member) => {
    const verification = verifications.find(
      (item) => normalizePhone(item.farmerPhone) === normalizePhone(member.phone),
    );
    return {
      ...member,
      isSmallFarmer: verification?.isSmall ?? member.isSmallFarmer,
      verifiedAt: verification?.verifiedAt,
      note: verification?.note,
      criteriaVersion: verification?.criteriaVersion ?? criteriaVersion,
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
  const criteriaVersion = loadAdminSettings().version;
  const record: DemoVerification = {
    farmerPhone: normalized,
    isSmall,
    criteriaVersion,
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
