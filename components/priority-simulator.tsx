"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Info,
  Minus,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  assessLots,
  rankByArrival,
  rankLots,
  table1Config,
  table1Lots,
  table1Now,
} from "@/lib/scheduling";
import type { Lot, RankedLot } from "@/lib/scheduling";
import { RiskChip, SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { formatPercent } from "@/lib/scheduling";

const BASE_DATE = "2026-03-04";
const ROW_HEIGHT = 112;

interface EditableRow {
  id: string;
  name: string;
  moisture: string;
  small: boolean;
  harvestTime: string;
  arrivedTime: string;
  weightKg: number;
}

function wibTime(date: Date): string {
  const wib = new Date(date.getTime() + 7 * 3_600_000);
  const hours = String(wib.getUTCHours()).padStart(2, "0");
  const minutes = String(wib.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function initialRows(): EditableRow[] {
  return table1Lots().map((lot) => ({
    id: lot.id,
    name: lot.farmerName ?? lot.id,
    moisture: lot.moisturePct == null ? "" : String(lot.moisturePct).replace(".", ","),
    small: lot.isSmallFarmer,
    harvestTime: wibTime(lot.harvestDoneAt),
    arrivedTime: wibTime(lot.arrivedAt),
    weightKg: lot.weightKg,
  }));
}

function toDate(time: string): Date {
  return new Date(`${BASE_DATE}T${time}:00+07:00`);
}

function buildLots(rows: EditableRow[]): Lot[] {
  return rows.map((row) => {
    const parsed = Number.parseFloat(row.moisture.replace(",", "."));
    return {
      id: row.id,
      farmerName: row.name,
      moisturePct: Number.isFinite(parsed) ? parsed : null,
      harvestDoneAt: toDate(row.harvestTime),
      arrivedAt: toDate(row.arrivedTime),
      isSmallFarmer: row.small,
      weightKg: row.weightKg,
      readyToShip: true,
      targetMoisturePct: 14,
    };
  });
}

function OrderColumn({
  title,
  subtitle,
  items,
  fifoRanks,
  accent,
}: {
  title: string;
  subtitle: string;
  items: RankedLot[];
  fifoRanks: Map<string, number>;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-card border p-4 ${
        accent ? "border-green-500/30 bg-green-50" : "border-line bg-paper"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg text-green-900">{title}</h3>
          <p className="text-xs text-ink-600">{subtitle}</p>
        </div>
        {accent ? <SimBadge label="Urutan baru" /> : null}
      </div>

      <div className="relative" style={{ height: items.length * ROW_HEIGHT }}>
        {items.map((item, index) => {
          const fifoRank = fifoRanks.get(item.lot.id) ?? item.rank;
          const movement = fifoRank - item.rank;
          return (
            <div
              key={item.lot.id}
              className="absolute inset-x-0 h-[104px] transition-[top] duration-500 ease-out"
              style={{ top: index * ROW_HEIGHT }}
            >
              <div className="flex h-full items-center gap-2.5 rounded-xl border border-line bg-paper px-3 shadow-soft">
                <span
                  aria-hidden="true"
                  className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    accent ? "bg-green-900 text-paper" : "bg-waiting-bg text-waiting"
                  }`}
                >
                  {item.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900">
                    {item.lot.id} · {item.lot.farmerName}
                  </p>
                  <p className="text-xs text-ink-600">
                    {item.lot.weightKg.toLocaleString("id-ID")} kg ·{" "}
                    {formatPercent(item.lot.moisturePct ?? 0)}
                  </p>
                  {accent ? (
                    <p
                      className={`mt-0.5 inline-flex items-center gap-1 text-[0.68rem] font-semibold ${
                        movement > 0
                          ? "text-risk-low"
                          : movement < 0
                            ? "text-risk-high"
                            : "text-ink-600"
                      }`}
                    >
                      {movement > 0 ? (
                        <ArrowUp className="size-3" aria-hidden="true" />
                      ) : movement < 0 ? (
                        <ArrowDown className="size-3" aria-hidden="true" />
                      ) : (
                        <Minus className="size-3" aria-hidden="true" />
                      )}
                      {movement === 0
                        ? "tetap"
                        : movement > 0
                          ? `naik ${movement}`
                          : `turun ${Math.abs(movement)}`}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <RiskChip risk={item.risk} size="sm" />
                  {item.lot.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PrioritySimulator() {
  const [rows, setRows] = useState<EditableRow[]>(initialRows);

  const result = useMemo(() => {
    const lots = buildLots(rows);
    const { assessed, needsMeasurement } = assessLots(lots, table1Config(), table1Now());
    const fifo = rankByArrival(assessed);
    const ranked = rankLots(assessed);
    const fifoRanks = new Map(fifo.map((item) => [item.lot.id, item.rank]));
    return { fifo, ranked, fifoRanks, needsMeasurement };
  }, [rows]);

  function updateRow(id: string, patch: Partial<EditableRow>) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  }

  const summary = result.ranked.map((item) => `${item.rank}. ${item.lot.id}`).join(" · ");

  return (
    <div>
      <div className="rounded-card border border-line bg-paper p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-5 text-green-700" aria-hidden="true" />
            <h2 className="text-xl text-green-900">Ubah data uji</h2>
          </div>
          <button
            type="button"
            onClick={() => setRows(initialRows())}
            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Kembalikan data awal
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-600">
          Ubah kadar air, status petani kecil, atau waktu panen selesai. Kedua
          urutan dihitung ulang saat itu juga. Waktu tiba tetap sesuai Tabel 1.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <fieldset
              key={row.id}
              className="rounded-xl border border-line bg-green-50 p-3"
            >
              <legend className="px-1 text-sm font-semibold text-green-900">
                {row.id} · {row.name}
              </legend>
              <div className="mt-2 grid gap-2">
                <label className="grid gap-1 text-sm text-ink-600" htmlFor={`ka-${row.id}`}>
                  Kadar air (%)
                  <input
                    id={`ka-${row.id}`}
                    type="number"
                    inputMode="decimal"
                    min={10}
                    max={40}
                    step={0.1}
                    value={row.moisture}
                    onChange={(event) => updateRow(row.id, { moisture: event.target.value })}
                    className="min-h-11 rounded-lg border border-line bg-paper px-3 py-2 text-base text-ink-900"
                    placeholder="Belum diukur"
                  />
                </label>
                <label className="grid gap-1 text-sm text-ink-600" htmlFor={`panen-${row.id}`}>
                  Panen selesai (WIB)
                  <input
                    id={`panen-${row.id}`}
                    type="time"
                    value={row.harvestTime}
                    onChange={(event) =>
                      updateRow(row.id, { harvestTime: event.target.value })
                    }
                    className="min-h-11 rounded-lg border border-line bg-paper px-3 py-2 text-base text-ink-900"
                  />
                </label>
                <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-ink-900">
                  <input
                    type="checkbox"
                    checked={row.small}
                    onChange={(event) => updateRow(row.id, { small: event.target.checked })}
                    className="size-5 accent-[#123d2b]"
                  />
                  Petani kecil terverifikasi
                </label>
              </div>
            </fieldset>
          ))}
        </div>

        {result.needsMeasurement.length > 0 ? (
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-risk-med-bg p-3 text-sm text-risk-med">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {result.needsMeasurement.map((item) => item.lot.id).join(", ")} belum
            masuk peringkat karena kadar air belum diukur.
          </p>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        Urutan GABAHSIAGA-ID: {summary}. Urutan kedatangan:{" "}
        {result.fifo.map((item) => item.lot.id).join(", ")}.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2" aria-hidden="true">
        <OrderColumn
          title="Urutan kedatangan (FIFO)"
          subtitle="Siapa datang lebih dulu, dilayani lebih dulu."
          items={result.fifo}
          fifoRanks={result.fifoRanks}
        />
        <OrderColumn
          title="Urutan GABAHSIAGA-ID"
          subtitle="Risiko → petani kecil → lama menunggu → waktu tiba."
          items={result.ranked}
          fifoRanks={result.fifoRanks}
          accent
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-card border border-line bg-paper p-5">
          <h2 className="text-xl text-green-900">Mengapa urutan ini?</h2>
          <ol className="mt-4 space-y-3">
            {[
              ["Risiko mutu", "Tinggi didahulukan dari Sedang, Sedang dari Rendah."],
              [
                "Petani kecil",
                "Pada risiko yang sama, petani kecil terverifikasi didahulukan. Tidak ada kuota atau slot tetap.",
              ],
              [
                "Lama sejak panen selesai",
                "Yang lebih lama menunggu didahulukan agar mutunya tidak terus turun.",
              ],
              ["Waktu tiba", "Jika masih sama, yang datang lebih dulu didahulukan."],
            ].map(([title, body], index) => (
              <li key={title} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-green-100 text-xs font-bold text-green-900"
                >
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold text-ink-900">{title}</p>
                  <p className="text-sm text-ink-600">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-card border border-line bg-green-100 p-5">
          <h2 className="text-xl text-green-900">Hasil Tabel 1</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">
            Tiga peringkat teratas FIFO hanya memuat dua gabah berisiko tinggi.
            Dengan GABAHSIAGA-ID, ada tiga. F naik dari peringkat 6 ke 2; B
            bergeser dari 2 ke 4.
          </p>
          <p className="mt-3 rounded-xl bg-paper p-3 text-sm text-ink-600">
            Data hipotetis. Peringkat adalah rekomendasi; operator mengesahkan
            giliran dengan mempertimbangkan kapasitas dan kecocokan muatan.
          </p>
        </div>
      </div>
    </div>
  );
}
