"use client";

import Link from "next/link";
import { ClipboardList, FilePlus2 } from "lucide-react";
import { useSessionUser } from "@/components/portal/session-context";
import { useDemoMembers, useDemoRequests } from "@/components/portal/demo-hooks";
import { RequestCard } from "@/components/portal/request-card";
import { normalizePhone } from "@/lib/auth/demo-users";
import { ACTIVE_STATUSES } from "@/lib/domain/status";
import type { DemoRequest } from "@/lib/domain/requests";

export function RequestList({
  scope,
  basePath,
}: {
  scope: "petani" | "gapoktan";
  basePath: string;
}) {
  const user = useSessionUser();
  const requests = useDemoRequests();
  const members = useDemoMembers();

  if (requests === null || members === null) {
    return <ListSkeleton />;
  }

  const visible = requests.filter((request) => {
    if (scope === "petani") {
      return (
        request.createdBy === user.name ||
        normalizePhone(request.phone) === normalizePhone(user.phone)
      );
    }
    return (
      Boolean(request.assistedBy) ||
      members.some(
        (member) => normalizePhone(member.phone) === normalizePhone(request.phone),
      )
    );
  });

  const active = visible.filter((request) => ACTIVE_STATUSES.includes(request.status));
  const history = visible.filter((request) => !ACTIVE_STATUSES.includes(request.status));

  if (visible.length === 0) {
    return (
      <div className="rounded-card border border-line bg-paper p-6 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-green-100 text-green-900">
          <ClipboardList className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl text-green-900">Belum ada permohonan</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
          {scope === "petani"
            ? "Mulai dengan mencatat rencana panen. Anda akan mendapat nomor permohonan yang bisa dipantau."
            : "Belum ada permohonan anggota yang tercatat di perangkat ini."}
        </p>
        <Link
          href={`${basePath}/ajukan`}
          className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700"
        >
          <FilePlus2 className="size-5" aria-hidden="true" />
          Ajukan pengeringan
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="aktif-heading">
        <div className="flex items-center justify-between gap-2">
          <h2 id="aktif-heading" className="text-xl text-green-900">
            Sedang berjalan
          </h2>
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-900">
            {active.length} permohonan
          </span>
        </div>
        {active.length > 0 ? (
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {active.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                href={`${basePath}/permohonan/${request.id}`}
                showFarmer={scope === "gapoktan"}
              />
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-card border border-line bg-paper p-4 text-sm text-ink-600">
            Tidak ada permohonan aktif. Riwayat tetap tersimpan di bawah.
          </p>
        )}
      </section>

      {history.length > 0 ? (
        <section aria-labelledby="riwayat-heading">
          <h2 id="riwayat-heading" className="text-xl text-green-900">
            Riwayat
          </h2>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {history.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                href={`${basePath}/permohonan/${request.id}`}
                showFarmer={scope === "gapoktan"}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export function countActive(requests: DemoRequest[]): number {
  return requests.filter((request) => ACTIVE_STATUSES.includes(request.status)).length;
}

function ListSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-3 lg:grid-cols-2">
      {[0, 1, 2, 3].map((index) => (
        <div
          key={index}
          className="h-36 animate-pulse rounded-card border border-line bg-paper"
        />
      ))}
    </div>
  );
}
