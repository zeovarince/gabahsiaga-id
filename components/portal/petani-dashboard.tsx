"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ClipboardList,
  FilePlus2,
  HelpCircle,
  Search,
  Sprout,
  Timer,
  Wheat,
} from "lucide-react";
import { useDemoMembers, useDemoRequests } from "@/components/portal/demo-hooks";
import { useSessionUser } from "@/components/portal/session-context";
import { RequestCard } from "@/components/portal/request-card";
import { SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { StatusBadge } from "@/components/ui/status-badge";
import { normalizePhone } from "@/lib/auth/demo-users";
import { ACTIVE_STATUSES } from "@/lib/domain/status";
import { formatDateTime, formatKg, formatRupiah } from "@/lib/domain/requests";

export function PetaniDashboard() {
  const user = useSessionUser();
  const requests = useDemoRequests();
  const members = useDemoMembers();

  if (requests === null || members === null) {
    return (
      <div className="space-y-3" aria-hidden="true">
        <div className="h-28 animate-pulse rounded-card border border-line bg-paper" />
        <div className="h-56 animate-pulse rounded-card border border-line bg-paper" />
      </div>
    );
  }

  const mine = requests.filter(
    (request) =>
      request.createdBy === user.name ||
      normalizePhone(request.phone) === normalizePhone(user.phone),
  );
  const active = mine.filter((request) => ACTIVE_STATUSES.includes(request.status));
  const history = mine.filter((request) => !ACTIVE_STATUSES.includes(request.status));
  const next =
    active.find((request) =>
      ["terjadwal", "terkonfirmasi", "berjalan"].includes(request.status),
    ) ?? active[0];
  const member = members.find(
    (item) => normalizePhone(item.phone) === normalizePhone(user.phone),
  );
  const firstName = user.name.split(" ")[0];

  return (
    <div className="space-y-5">
      <section className="rounded-card border border-line bg-paper p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-ink-600">Halo,</p>
            <h1 className="mt-1 text-3xl text-green-900">{firstName}</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600">
              Pantau giliran pengeringan dan ajukan rencana panen berikutnya dari
              HP. Data demo tersimpan di perangkat ini.
            </p>
          </div>
          <SimBadge label="Mode demo" />
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Link
            href="/petani/ajukan"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 text-lg font-semibold text-paper hover:bg-green-700"
          >
            <FilePlus2 className="size-5" aria-hidden="true" />
            Ajukan Pengeringan
          </Link>
          <Link
            href="/petani/permohonan"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-button border border-line bg-green-50 px-5 py-3 text-lg font-semibold text-green-900 hover:bg-green-100"
          >
            <ClipboardList className="size-5" aria-hidden="true" />
            Permohonan Saya
          </Link>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-card border border-line bg-paper p-4">
          <p className="flex items-center gap-1.5 text-xs text-ink-600">
            <Timer className="size-3.5" aria-hidden="true" />
            Permohonan aktif
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-green-900">
            {active.length}
          </p>
        </div>
        <div className="rounded-card border border-line bg-paper p-4">
          <p className="flex items-center gap-1.5 text-xs text-ink-600">
            <Wheat className="size-3.5" aria-hidden="true" />
            Riwayat selesai
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-green-900">
            {history.filter((request) => request.status === "selesai").length}
          </p>
        </div>
        <div className="rounded-card border border-line bg-paper p-4">
          <p className="flex items-center gap-1.5 text-xs text-ink-600">
            <Sprout className="size-3.5" aria-hidden="true" />
            Status petani kecil
          </p>
          <div className="mt-2">
            {member?.isSmallFarmer ? (
              <SmallFarmerBadge size="sm" />
            ) : (
              <span className="rounded-full bg-waiting-bg px-2.5 py-1 text-xs font-semibold text-waiting">
                Belum terverifikasi
              </span>
            )}
          </div>
        </div>
      </div>

      {next ? (
        <section aria-labelledby="giliran-heading" className="rounded-card border border-line bg-paper p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="giliran-heading" className="text-xl text-green-900">
              Permohonan terdekat
            </h2>
            <StatusBadge status={next.status} size="sm" />
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-green-50 p-3">
              <dt className="text-xs text-ink-600">Nomor</dt>
              <dd className="font-mono text-sm font-semibold text-ink-900">{next.code}</dd>
            </div>
            <div className="rounded-xl bg-green-50 p-3">
              <dt className="text-xs text-ink-600">Desa</dt>
              <dd className="text-sm font-semibold text-ink-900">{next.village}</dd>
            </div>
            <div className="rounded-xl bg-green-50 p-3">
              <dt className="text-xs text-ink-600">Perkiraan berat</dt>
              <dd className="text-sm font-semibold text-ink-900">
                {formatKg(next.estWeightKg)}
              </dd>
            </div>
            <div className="rounded-xl bg-green-50 p-3">
              <dt className="text-xs text-ink-600">Perkiraan biaya</dt>
              <dd className="text-sm font-semibold text-ink-900">
                {formatRupiah(next.estCostIdr)}
              </dd>
            </div>
          </dl>
          {next.cycleStartAt ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-scheduled-bg p-3 text-sm text-scheduled">
              <CalendarClock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Giliran diperkirakan mulai {formatDateTime(next.cycleStartAt)}.
            </p>
          ) : (
            <p className="mt-3 text-sm text-ink-600">
              Giliran belum disusun. Status akan berubah setelah gabah diterima
              dan diukur operator.
            </p>
          )}
          <Link
            href={`/petani/permohonan/${next.id}`}
            className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
          >
            Buka detail permohonan
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <section className="rounded-card border border-dashed border-green-500/40 bg-paper p-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-green-100 text-green-900">
            <Sprout className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-xl text-green-900">Belum ada permohonan aktif</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
            Catat rencana panen sekali. Anda akan mendapat nomor permohonan dan
            bisa memantau status dari halaman ini.
          </p>
          <Link
            href="/petani/ajukan"
            className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700"
          >
            <FilePlus2 className="size-5" aria-hidden="true" />
            Mulai ajukan
          </Link>
        </section>
      )}

      {mine.length > 0 ? (
        <section aria-labelledby="terbaru-heading">
          <div className="flex items-center justify-between gap-2">
            <h2 id="terbaru-heading" className="text-xl text-green-900">
              Permohonan terbaru
            </h2>
            <Link
              href="/petani/permohonan"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
            >
              Lihat semua
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {mine.slice(0, 2).map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                href={`/petani/permohonan/${request.id}`}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-card border border-line bg-paper p-5">
          <p className="flex items-center gap-2 font-semibold text-green-900">
            <Search className="size-5 text-green-700" aria-hidden="true" />
            Lacak tanpa akun
          </p>
          <p className="mt-2 text-sm text-ink-600">
            Punya nomor GS dari petugas? Lacak status tanpa masuk.
          </p>
          <Link
            href="/lacak"
            className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
          >
            Buka halaman lacak
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="rounded-card border border-line bg-green-100 p-5">
          <p className="flex items-center gap-2 font-semibold text-green-900">
            <HelpCircle className="size-5" aria-hidden="true" />
            Kesulitan mengisi?
          </p>
          <p className="mt-2 text-sm text-ink-600">
            Gapoktan dapat mengisi formulir untuk Anda tanpa tahapan persetujuan
            tambahan. Datangi koordinator kelompok tani.
          </p>
          <Link
            href="/faq"
            className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
          >
            Baca pertanyaan umum
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
