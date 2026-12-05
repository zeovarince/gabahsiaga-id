"use client";

import { useState } from "react";
import { BarChart3, Cog, Info, Timer, Users, Wheat } from "lucide-react";
import { SimBadge } from "@/components/ui/risk-chip";

interface PeriodData {
  key: string;
  label: string;
  note: string;
  driedKg: number;
  medianHighHours: number;
  smallFarmerPct: number;
  utilizationPct: number;
  slotsSaved: number;
  requests: number;
}

const PERIODS: PeriodData[] = [
  {
    key: "maret",
    label: "Maret 2026",
    note: "Contoh periode panen raya",
    driedKg: 70_000,
    medianHighHours: 8.5,
    smallFarmerPct: 75,
    utilizationPct: 62,
    slotsSaved: 4,
    requests: 43,
  },
  {
    key: "april",
    label: "April 2026",
    note: "Contoh periode setelah panen raya",
    driedKg: 52_500,
    medianHighHours: 11.2,
    smallFarmerPct: 71,
    utilizationPct: 54,
    slotsSaved: 2,
    requests: 31,
  },
  {
    key: "mei",
    label: "Mei 2026",
    note: "Contoh periode pasokan rendah",
    driedKg: 38_500,
    medianHighHours: 13.8,
    smallFarmerPct: 68,
    utilizationPct: 41,
    slotsSaved: 1,
    requests: 25,
  },
];

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function TransparencyDashboard() {
  const [activeKey, setActiveKey] = useState(PERIODS[0].key);
  const active = PERIODS.find((period) => period.key === activeKey) ?? PERIODS[0];
  const maxKg = Math.max(...PERIODS.map((period) => period.driedKg));

  const metrics = [
    {
      icon: Wheat,
      label: "Gabah dikeringkan",
      value: `${formatNumber(active.driedKg)} kg`,
      hint: `${active.requests} permohonan pada periode contoh`,
    },
    {
      icon: Timer,
      label: "Median tunggu risiko tinggi",
      value: `${active.medianHighHours.toLocaleString("id-ID")} jam`,
      hint: "Dari tiba sampai mulai dikeringkan",
    },
    {
      icon: Users,
      label: "Petani kecil terlayani",
      value: `${active.smallFarmerPct}%`,
      hint: "Dari seluruh petani kecil terverifikasi",
    },
    {
      icon: Cog,
      label: "Pemanfaatan mesin",
      value: `${active.utilizationPct}%`,
      hint: "Jam mesin terpakai dibanding jam tersedia",
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Pilih periode contoh"
          className="flex flex-wrap gap-1.5 rounded-card border border-line bg-paper p-1.5"
        >
          {PERIODS.map((period) => (
            <button
              key={period.key}
              type="button"
              onClick={() => setActiveKey(period.key)}
              aria-pressed={activeKey === period.key}
              className={`min-h-11 rounded-button px-4 py-2 text-sm font-semibold transition-colors ${
                activeKey === period.key
                  ? "bg-green-900 text-paper"
                  : "text-ink-600 hover:bg-green-50 hover:text-green-900"
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>
        <SimBadge label="Data contoh · bukan hasil uji" />
      </div>

      <p className="mt-3 text-sm text-ink-600" aria-live="polite">
        {active.label} — {active.note}.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article
              key={metric.label}
              className="rounded-card border border-line bg-paper p-5"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-green-100 text-green-900">
                <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <p className="mt-3 text-xs text-ink-600">{metric.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-green-900">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-ink-600">{metric.hint}</p>
            </article>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-card border border-line bg-paper p-5">
          <h2 className="flex items-center gap-2 text-lg text-green-900">
            <BarChart3 className="size-5 text-green-700" aria-hidden="true" />
            Gabah dikeringkan per periode contoh
          </h2>
          <div className="mt-5 space-y-4" aria-hidden="true">
            {PERIODS.map((period) => (
              <div key={period.key}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-ink-900">{period.label}</span>
                  <span className="tabular-nums text-ink-600">
                    {formatNumber(period.driedKg)} kg
                  </span>
                </div>
                <div className="mt-1 h-4 overflow-hidden rounded-full bg-green-100">
                  <div
                    className={`h-full rounded-full ${
                      period.key === activeKey ? "bg-green-900" : "bg-green-500"
                    }`}
                    style={{ width: `${Math.max(4, (period.driedKg / maxKg) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <table className="mt-6 w-full border-collapse text-sm">
            <caption className="sr-only">
              Tabel alternatif gabah dikeringkan per periode contoh
            </caption>
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-600">
                <th scope="col" className="py-2 pr-2 font-semibold">
                  Periode
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  Gabah (kg)
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  Permohonan
                </th>
              </tr>
            </thead>
            <tbody>
              {PERIODS.map((period) => (
                <tr key={period.key} className="border-b border-line/70 last:border-0">
                  <th scope="row" className="py-2 pr-2 text-left font-medium text-ink-900">
                    {period.label}
                  </th>
                  <td className="py-2 text-right tabular-nums text-ink-600">
                    {formatNumber(period.driedKg)}
                  </td>
                  <td className="py-2 text-right tabular-nums text-ink-600">
                    {period.requests}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="space-y-4">
          <div className="rounded-card border border-line bg-green-100 p-5">
            <p className="font-semibold text-green-900">Slot yang diselamatkan</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-green-900">
              {active.slotsSaved} slot
            </p>
            <p className="mt-1 text-sm text-ink-600">
              Giliran batal atau tidak dikonfirmasi yang berhasil ditawarkan
              kembali pada periode contoh.
            </p>
          </div>

          <div className="rounded-card border border-line bg-paper p-5">
            <p className="flex items-center gap-2 font-semibold text-green-900">
              <Info className="size-4 text-green-700" aria-hidden="true" />
              Cara membaca dasbor ini
            </p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-600">
              <li>Semua angka adalah contoh simulasi, bukan hasil uji lapangan.</li>
              <li>Tidak ada nama, nomor HP, atau lokasi presisi yang ditampilkan.</li>
              <li>
                Sel dengan jumlah sangat kecil akan disembunyikan agar tidak
                mengidentifikasi individu.
              </li>
              <li>
                Angka final menunggu periode uji coba dan definisi indikator
                M1–M11.
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
