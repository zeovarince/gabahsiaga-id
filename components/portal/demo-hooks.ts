"use client";

import { useEffect, useState } from "react";
import type { DemoMember, DemoRequest } from "@/lib/domain/requests";
import type { DemoCycle, DemoSlotOffer } from "@/lib/domain/requests";
import { normalizePhone } from "@/lib/auth/demo-users";
import { DEFAULT_ADMIN_SETTINGS, loadAdminSettings, subscribeAdminSettings, type DemoAdminSettings } from "@/lib/demo/admin";
import {
  loadMembers,
  loadCycles,
  loadRequests,
  loadSlotOffers,
  expireDemoDeadlines,
  subscribeStore,
  type DemoMemberView,
} from "@/lib/demo/store";

/** `null` = belum selesai membaca localStorage (hindari hydration mismatch). */
export function useDemoRequests(): DemoRequest[] | null {
  const [requests, setRequests] = useState<DemoRequest[] | null>(null);

  useEffect(() => {
    const sync = () => {
      expireDemoDeadlines();
      setRequests(loadRequests());
    };
    sync();
    const unsubscribe = subscribeStore(sync);
    const timer = window.setInterval(sync, 15_000);
    return () => {
      unsubscribe();
      window.clearInterval(timer);
    };
  }, []);

  return requests;
}

export function useDemoCycles(): DemoCycle[] | null {
  const [cycles, setCycles] = useState<DemoCycle[] | null>(null);
  useEffect(() => {
    const sync = () => setCycles(loadCycles());
    sync();
    return subscribeStore(sync);
  }, []);
  return cycles;
}

export function useDemoSlotOffers(): DemoSlotOffer[] | null {
  const [offers, setOffers] = useState<DemoSlotOffer[] | null>(null);
  useEffect(() => {
    const sync = () => setOffers(loadSlotOffers());
    sync();
    return subscribeStore(sync);
  }, []);
  return offers;
}

export function useDemoMembers(): DemoMemberView[] | null {
  const [members, setMembers] = useState<DemoMemberView[] | null>(null);

  useEffect(() => {
    const sync = () => setMembers(loadMembers());
    sync();
    return subscribeStore(sync);
  }, []);

  return members;
}

export function useDemoAdminSettings(): DemoAdminSettings {
  const [settings, setSettings] = useState(DEFAULT_ADMIN_SETTINGS);

  useEffect(() => {
    const sync = () => setSettings(loadAdminSettings());
    sync();
    return subscribeAdminSettings(sync);
  }, []);

  return settings;
}

/**
 * `undefined` = masih memuat, `null` = tidak ditemukan.
 * Membedakan keduanya penting agar halaman detail tidak menampilkan
 * "tidak ditemukan" sebelum data selesai dibaca.
 */
export function useDemoRequest(id: string): DemoRequest | null | undefined {
  const requests = useDemoRequests();
  if (requests === null) return undefined;
  return requests.find((request) => request.id === id) ?? null;
}

/** Helper kecil untuk pemakaian di luar hook bila data sudah tersedia. */
export function isRequestVisibleToGapoktan(
  request: DemoRequest,
  members: DemoMember[],
): boolean {
  if (request.assistedBy) return true;
  return members.some(
    (member) => normalizePhone(member.phone) === normalizePhone(request.phone),
  );
}
