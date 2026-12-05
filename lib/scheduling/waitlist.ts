import { compareAssessedLots } from "./rank";
import type { SlotConstraint, WaitlistEntry } from "./types";

const EPSILON = 1e-9;

function targetMatches(entry: WaitlistEntry, slot: SlotConstraint): boolean {
  const slotTarget = slot.targetMoisturePct;
  if (slotTarget == null) return true;
  const entryTarget = entry.assessed.lot.targetMoisturePct;
  if (entryTarget == null) return false;
  return Math.abs(entryTarget - slotTarget) < EPSILON;
}

/**
 * Kandidat daftar tunggu untuk slot yang baru dilepas (SCHEDULING_RULES.md §8).
 *
 * Syarat: sudah diverifikasi, siap kirim, dan cocok dengan kendala siklus.
 * Urutan memakai comparator resmi yang sama — tidak ada jalur prioritas lain.
 */
export function waitlistCandidates(
  waitlist: WaitlistEntry[],
  slot: SlotConstraint,
): WaitlistEntry[] {
  if (!Number.isFinite(slot.capacityKg) || slot.capacityKg <= 0) {
    throw new Error("Kapasitas slot harus lebih besar dari nol.");
  }

  return waitlist
    .filter(
      (entry) =>
        entry.verified &&
        entry.readyToShip &&
        entry.assessed.lot.weightKg <= slot.capacityKg + EPSILON &&
        targetMatches(entry, slot),
    )
    .sort((a, b) => compareAssessedLots(a.assessed, b.assessed));
}

/** Kandidat pertama yang ditawari slot, atau `null` bila tidak ada yang memenuhi syarat. */
export function nextOnWaitlist(
  waitlist: WaitlistEntry[],
  slot: SlotConstraint,
): WaitlistEntry | null {
  return waitlistCandidates(waitlist, slot)[0] ?? null;
}
