"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardCheck, CloudSun, FileSpreadsheet, Gauge, ListChecks, Scale, Users } from "lucide-react";
import { OperatorWeather } from "@/components/portal/operator-weather";
import { useDemoRequests } from "@/components/portal/demo-hooks";
import { RiskChip, SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatKg } from "@/lib/domain/requests";
import { ACTIVE_STATUSES } from "@/lib/domain/status";
import type { Risk } from "@/lib/scheduling";

const RISK_ORDER: Record<Risk, number> = { TINGGI: 0, SEDANG: 1, RENDAH: 2 };
const OPERATOR_LINKS = [
  { href: "/operator/penerimaan", label: "Penerimaan & ukur", icon: ClipboardCheck },
  { href: "/operator/jadwal", label: "Papan penjadwalan", icon: CalendarDays },
  { href: "/operator/daftar-tunggu", label: "Daftar tunggu", icon: ListChecks },
  { href: "/operator/cadangan", label: "Formulir cadangan", icon: FileSpreadsheet },
];

export function OperatorOverview() {
  const requests = useDemoRequests();
  if (requests === null) {
    return <div className="h-96 animate-pulse rounded-card border border-line bg-paper" aria-hidden="true" />;
  }

  const active = requests
    .filter((request) => ACTIVE_STATUSES.includes(request.status))
    .sort((a, b) => {
      const riskA = a.risk ? RISK_ORDER[a.risk] : 9;
      const riskB = b.risk ? RISK_ORDER[b.risk] : 9;
      return riskA - riskB || a.createdAt.localeCompare(b.createdAt);
    });
  const stats = [
    { label: "Antrean aktif", value: active.length, icon: Gauge },
    { label: "Risiko tinggi", value: active.filter((request) => request.risk === "TINGGI").length, icon: CloudSun },
    { label: "Perlu ukur KA", value: active.filter((request) => request.moisturePct == null).length, icon: Scale },
    { label: "Petani kecil", value: active.filter((request) => request.isSmallFarmer).length, icon: Users },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-green-700">Portal operator</p>
          <h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Ikhtisar Antrean</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-600">Terima dan ukur gabah, pantau prakiraan, lalu susun giliran mesin dari portal ini.</p>
        </div>
        <SimBadge label="Demo operator" />
      </header>

      <nav aria-label="Alur kerja operator" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {OPERATOR_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="flex min-h-14 items-center justify-between gap-2 rounded-card border border-line bg-paper px-4 py-3 text-sm font-semibold text-green-900 hover:border-green-700 hover:bg-green-50">
              <span className="flex items-center gap-2"><Icon className="size-4 text-green-700" aria-hidden="true" />{item.label}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          );
        })}
      </nav>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-card border border-line bg-paper p-4">
              <p className="flex items-center gap-1.5 text-xs text-ink-600"><Icon className="size-3.5" aria-hidden="true" />{stat.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-green-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <OperatorWeather requests={active} />

      <section className="rounded-card border border-line bg-paper p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl text-green-900">Antrean rekomendasi</h2>
          <Link href="/operator/penerimaan" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline">
            Buka penerimaan <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        {active.length === 0 ? (
          <p className="mt-3 rounded-xl bg-green-50 p-4 text-sm text-ink-600">Belum ada antrean aktif di perangkat ini.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">Antrean permohonan aktif berdasarkan risiko dan waktu</caption>
              <thead><tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-600">
                <th scope="col" className="py-2 pr-2">No. GS</th><th scope="col" className="py-2 pr-2">Pemohon</th><th scope="col" className="py-2 pr-2">Desa</th><th scope="col" className="py-2 pr-2 text-right">Berat</th><th scope="col" className="py-2 pr-2 text-right">KA</th><th scope="col" className="py-2 pr-2">Risiko</th><th scope="col" className="py-2">Status</th>
              </tr></thead>
              <tbody>{active.map((request) => (
                <tr key={request.id} className="border-b border-line/70 last:border-0">
                  <th scope="row" className="py-2.5 pr-2 text-left font-mono text-xs font-semibold text-green-700">{request.code}</th>
                  <td className="py-2.5 pr-2"><span className="font-medium text-ink-900">{request.farmerName}</span>{request.isSmallFarmer ? <span className="mt-0.5 block"><SmallFarmerBadge size="sm" /></span> : null}</td>
                  <td className="py-2.5 pr-2 text-ink-600">{request.village}</td>
                  <td className="py-2.5 pr-2 text-right tabular-nums text-ink-600">{formatKg(request.actualWeightKg ?? request.estWeightKg)}</td>
                  <td className="py-2.5 pr-2 text-right tabular-nums text-ink-600">{request.moisturePct == null ? "—" : `${request.moisturePct.toLocaleString("id-ID")}%`}</td>
                  <td className="py-2.5 pr-2">{request.risk ? <RiskChip risk={request.risk} size="sm" /> : <span className="text-xs text-ink-600">Belum diukur</span>}</td>
                  <td className="py-2.5"><StatusBadge status={request.status} size="sm" /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      <p className="rounded-card border border-line bg-green-100 p-4 text-xs leading-relaxed text-ink-600">
        Demo ini menyimpan perubahan pada perangkat ini. Supabase belum dihubungkan ke alur operator. Prakiraan BMKG ditampilkan untuk antisipasi; operator tetap memeriksa gabah dan mengesahkan giliran.
      </p>
    </div>
  );
}
