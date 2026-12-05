import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  assessLots,
  rankByArrival,
  rankLots,
  table1Config,
  table1Lots,
  table1Now,
} from "@/lib/scheduling";
import { RiskChip, SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";

export function PriorityPreview() {
  const assessed = assessLots(table1Lots(), table1Config(), table1Now()).assessed;
  const fifo = rankByArrival(assessed);
  const gaba = rankLots(assessed);

  return (
    <div className="rounded-card border border-line bg-paper p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg text-green-900">Urutan yang sama, hasil berbeda</h3>
        <SimBadge label="Data Tabel 1 · Simulasi" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-600">
            Kedatangan (FIFO)
          </p>
          <ol className="mt-2 space-y-1.5">
            {fifo.map((item) => (
              <li
                key={item.lot.id}
                className="flex items-center gap-2 rounded-lg border border-line bg-white/60 px-2 py-1.5"
              >
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-waiting-bg text-xs font-bold text-waiting"
                >
                  {item.rank}
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold text-ink-900">
                  {item.lot.id}
                  <span className="block text-[0.68rem] font-normal text-ink-600">
                    {item.lot.weightKg.toLocaleString("id-ID")} kg
                  </span>
                </span>
                <RiskChip risk={item.risk} size="sm" />
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl bg-green-50 p-2 ring-1 ring-green-500/20">
          <p className="px-1 text-xs font-semibold uppercase tracking-wide text-green-700">
            GABAHSIAGA-ID
          </p>
          <ol className="mt-2 space-y-1.5">
            {gaba.map((item) => {
              const fifoRank = fifo.find((row) => row.lot.id === item.lot.id)?.rank ?? item.rank;
              const movement = fifoRank - item.rank;
              return (
                <li
                  key={item.lot.id}
                  className="flex items-center gap-2 rounded-lg border border-line bg-paper px-2 py-1.5"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center rounded-full bg-green-900 text-xs font-bold text-paper"
                  >
                    {item.rank}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-semibold text-ink-900">
                    {item.lot.id}
                    <span className="block text-[0.68rem] font-normal text-ink-600">
                      {movement === 0
                        ? "tetap"
                        : movement > 0
                          ? `naik ${movement}`
                          : `turun ${Math.abs(movement)}`}
                    </span>
                  </span>
                  <RiskChip risk={item.risk} size="sm" />
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <SmallFarmerBadge size="sm" />
        <p className="text-xs text-ink-600">
          F naik dari 6 ke 2; B bergeser dari 2 ke 4.
        </p>
        <Link
          href="/prioritas"
          className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
        >
          Buka simulator
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
