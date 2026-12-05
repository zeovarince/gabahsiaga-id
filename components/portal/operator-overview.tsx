"use client";

import Link from "next/link";
import { ArrowRight, CloudSun, Gauge, Info, Scale, Users } from "lucide-react";
import { useDemoRequests } from "@/components/portal/demo-hooks";
import { RiskChip, SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatKg } from "@/lib/domain/requests";
import { ACTIVE_STATUSES } from "@/lib/domain/status";
import type { Risk } from "@/lib/scheduling";

const RISK_ORDER: Record<Risk, number> = { TINGGI: 0, SEDANG: 1, RENDAH: 2 };

export function OperatorOverview() {
  const requests = useDemoRequests();

  if (requests === null) {
    return (
      <div className="h-96 animate-pulse rounded-card border border-line bg-paper" aria-hidden="true" />
    );
  }

  const active = requests
    .filter((request) => ACTIVE_STATUSES.includes(request.status))
    .sort((a, b) => {
      const riskA = a.risk ? RISK_ORDER[a.risk] : 9;
      const riskB = b.risk ? RISK_ORDER[b.risk] : 9;
      if (riskA !== riskB) return riskA - riskB;
      return a.createdAt.localeCompare(b.createdAt);
    });

  const highRisk = active.filter((request) => request.risk === "TINGGI").length;
  const needMeasurement = active.filter((request) => !request.moisturePct).length;
  const small = active.filter((request) => request.isSmallFarmer).length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-green-700">
            Portal operator
          </p>
          <h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Ikhtisar Antrean</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-600">
            Pratinjau baca-saja. Penerimaan gabah, pengukuran kadar air, dan
            penjadwalan interaktif dikerjakan pada Tahap 4–5.
          </p>
        </div>
        <SimBadge label="Pratinjau tahap 4" />
      </header>

      <div className="rounded-card border border-scheduled/20 bg-scheduled-bg p-4 text-sm text-scheduled">
        <p className="flex items-center gap-2 font-semibold">
          <Info className="size-4" aria-hidden="true" />
          Belum ada tindakan operator di mode ini
        </p>
        <p className="mt-1">
          Mesin penilaian risiko dan peringkat sudah aktif. Alur “Terima → Ukur →
          Sahkan Jadwal” akan ditambahkan pada tahap berikutnya. Cuaca hanya
          untuk antisipasi, tidak masuk rumus risiko.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Antrean aktif", value: active.length, icon: Gauge },
          { label: "Risiko tinggi", value: highRisk, icon: CloudSun },
          { label: "Perlu ukur KA", value: needMeasurement, icon: Scale },
          { label: "Petani kecil", value: small, icon: Users },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-card border border-line bg-paper p-4">
              <p className="flex items-center gap-1.5 text-xs text-ink-600">
                <Icon className="size-3.5" aria-hidden="true" />
                {stat.label}
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-green-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-card border border-line bg-paper p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl text-green-900">Antrean rekomendasi</h2>
          <Link
            href="/kalkulator"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
          >
            Hitung kapasitas
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {active.length === 0 ? (
          <p className="mt-3 rounded-xl bg-green-50 p-4 text-sm text-ink-600">
            Tidak ada antrean aktif di perangkat ini.
          </p>
        ) : (
          <>
            <div className="mt-3 hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">
                  Antrean permohonan aktif berdasarkan risiko dan waktu
                </caption>
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-600">
                    <th scope="col" className="py-2 pr-2 font-semibold">No. GS</th>
                    <th scope="col" className="py-2 pr-2 font-semibold">Pemohon</th>
                    <th scope="col" className="py-2 pr-2 font-semibold">Desa</th>
                    <th scope="col" className="py-2 pr-2 text-right font-semibold">Volume</th>
                    <th scope="col" className="py-2 pr-2 text-right font-semibold">KA</th>
                    <th scope="col" className="py-2 pr-2 font-semibold">Risiko</th>
                    <th scope="col" className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {active.map((request) => (
                    <tr key={request.id} className="border-b border-line/70 last:border-0">
                      <th scope="row" className="py-2.5 pr-2 text-left font-mono text-xs font-semibold text-green-700">
                        {request.code}
                      </th>
                      <td className="py-2.5 pr-2">
                        <span className="font-medium text-ink-900">{request.farmerName}</span>
                        {request.isSmallFarmer ? (
                          <span className="mt-0.5 block">
                            <SmallFarmerBadge size="sm" />
                          </span>
                        ) : null}
                      </td>
                      <td className="py-2.5 pr-2 text-ink-600">{request.village}</td>
                      <td className="py-2.5 pr-2 text-right tabular-nums text-ink-600">
                        {formatKg(request.estWeightKg)}
                      </td>
                      <td className="py-2.5 pr-2 text-right tabular-nums text-ink-600">
                        {request.moisturePct
                          ? `${request.moisturePct.toLocaleString("id-ID")}%`
                          : "—"}
                      </td>
                      <td className="py-2.5 pr-2">
                        {request.risk ? (
                          <RiskChip risk={request.risk} size="sm" />
                        ) : (
                          <span className="text-xs text-ink-600">Belum diukur</span>
                        )}
                      </td>
                      <td className="py-2.5">
                        <StatusBadge status={request.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="mt-3 space-y-2 md:hidden">
              {active.map((request) => (
                <li key={request.id} className="rounded-xl border border-line bg-green-50 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-green-700">
                        {request.code}
                      </p>
                      <p className="font-semibold text-ink-900">{request.farmerName}</p>
                      <p className="text-xs text-ink-600">
                        {request.village} · {formatKg(request.estWeightKg)}
                      </p>
                    </div>
                    <StatusBadge status={request.status} size="sm" />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {request.risk ? <RiskChip risk={request.risk} size="sm" /> : null}
                    {request.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}
                    {!request.moisturePct ? (
                      <span className="rounded-full bg-waiting-bg px-2.5 py-0.5 text-xs font-semibold text-waiting">
                        Perlu ukur KA
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <p className="rounded-card border border-line bg-green-100 p-4 text-xs leading-relaxed text-ink-600">
        Pratinjau ini memakai data demo yang sama dengan portal petani. Pada
        produksi, operator hanya melihat permohonan fasilitasnya melalui RLS
        Supabase, dan setiap perubahan status masuk audit log.
      </p>
    </div>
  );
}
