"use client";

import { useEffect, useState } from "react";
import type { DemoMember, DemoRequest } from "@/lib/domain/requests";
import { normalizePhone } from "@/lib/auth/demo-users";
import {
  loadMembers,
  loadRequests,
  subscribeStore,
  type DemoMemberView,
} from "@/lib/demo/store";

/** `null` = belum selesai membaca localStorage (hindari hydration mismatch). */
export function useDemoRequests(): DemoRequest[] | null {
  const [requests, setRequests] = useState<DemoRequest[] | null>(null);

  useEffect(() => {
    const sync = () => setRequests(loadRequests());
    sync();
    return subscribeStore(sync);
  }, []);

  return requests;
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
