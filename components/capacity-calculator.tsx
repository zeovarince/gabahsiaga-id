"use client";

import { useMemo, useState } from "react";
import { Calculator, RotateCcw, TriangleAlert } from "lucide-react";
import { capacityEstimate, formatDecimal, KARANGPETIR_PRESET } from "@/lib/scheduling";

interface FormState {
  tons: string;
  capacity: string;
  hours: string;
  machines: string;
}

const PRESET: FormState = {
  tons: String(KARANGPETIR_PRESET.tons),
  capacity: String(KARANGPETIR_PRESET.capacityPerCycleTons).replace(".", ","),
  hours: String(KARANGPETIR_PRESET.hoursPerCycle),
  machines: "1",
};

function parseNumber(value: string): number {
  return Number.parseFloat(value.replace(",", "."));
}

export function CapacityCalculator() {
  const [form, setForm] = useState<FormState>({
    tons: "",
    capacity: "",
    hours: "",
    machines: "1",
  });

  const calculation = useMemo(() => {
    const tons = parseNumber(form.tons);
    const capacity = parseNumber(form.capacity);
    const hours = parseNumber(form.hours);
    const machines = parseNumber(form.machines);

    if (
      ![tons, capacity, hours, machines].every((value) => Number.isFinite(value)) ||
      tons < 0 ||
      capacity <= 0 ||
      hours <= 0 ||
      machines < 1
    ) {
      return null;
    }

    try {
      const estimate = capacityEstimate(tons, capacity, hours);
      const wallHours = estimate.hours / Math.floor(machines);
      return {
        ...estimate,
        wallHours,
        wallDays: wallHours / 24,
        machines: Math.floor(machines),
      };
    } catch {
      return null;
    }
  }, [form]);

  function update(key: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-card border border-line bg-paper p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calculator className="size-5 text-green-700" aria-hidden="true" />
            <h2 className="text-xl text-green-900">Masukkan kapasitas</h2>
          </div>
          <button
            type="button"
            onClick={() => setForm(PRESET)}
            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line px-3 py-2 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Preset Karangpetir
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium text-ink-900" htmlFor="calc-tons">
            Total gabah (ton)
            <input
              id="calc-tons"
              type="number"
              inputMode="decimal"
              min={0}
              step={0.1}
              value={form.tons}
              onChange={(event) => update("tons", event.target.value)}
              placeholder="Contoh: 70"
              className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg text-ink-900"
            />
          </label>

          <label
            className="grid gap-1.5 text-sm font-medium text-ink-900"
            htmlFor="calc-capacity"
          >
            Kapasitas per siklus (ton)
            <input
              id="calc-capacity"
              type="number"
              inputMode="decimal"
              min={0.1}
              step={0.1}
              value={form.capacity}
              onChange={(event) => update("capacity", event.target.value)}
              placeholder="Contoh: 3,5"
              className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg text-ink-900"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-medium text-ink-900" htmlFor="calc-hours">
            Durasi per siklus (jam)
            <input
              id="calc-hours"
              type="number"
              inputMode="decimal"
              min={0.5}
              step={0.5}
              value={form.hours}
              onChange={(event) => update("hours", event.target.value)}
              placeholder="Contoh: 12"
              className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg text-ink-900"
            />
          </label>

          <label
            className="grid gap-1.5 text-sm font-medium text-ink-900"
            htmlFor="calc-machines"
          >
            Jumlah mesin
            <input
              id="calc-machines"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={form.machines}
              onChange={(event) => update("machines", event.target.value)}
              className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg text-ink-900"
            />
          </label>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-ink-600">
          Perhitungan belum termasuk bongkar-muat dan persiapan mesin. Jumlah
          mesin &gt; 1 mengasumsikan mesin bekerja paralel dengan kapasitas sama.
        </p>
      </div>

      <div className="rounded-card border border-line bg-green-100 p-5 sm:p-6">
        <h2 className="text-xl text-green-900">Perkiraan hasil</h2>

        {calculation ? (
          <div aria-live="polite">
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-ink-600">Jumlah siklus</p>
                <p className="mt-1 text-3xl font-bold text-green-900">
                  {calculation.cycles}
                </p>
                <p className="text-xs text-ink-600">siklus</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-ink-600">Total jam mesin</p>
                <p className="mt-1 text-3xl font-bold text-green-900">
                  {formatDecimal(calculation.hours)}
                </p>
                <p className="text-xs text-ink-600">jam</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-ink-600">Perkiraan selesai</p>
                <p className="mt-1 text-3xl font-bold text-green-900">
                  ±{formatDecimal(calculation.wallDays)}
                </p>
                <p className="text-xs text-ink-600">hari nonstop</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-paper p-4 text-sm text-ink-600">
              <p>
                <strong className="text-ink-900">{calculation.cycles} siklus</strong> ×{" "}
                {formatDecimal(parseNumber(form.hours))} jam ={" "}
                {formatDecimal(calculation.hours)} jam mesin.
              </p>
              <p className="mt-1">
                Dengan {calculation.machines} mesin paralel, waktu kalender ±
                {formatDecimal(calculation.wallHours)} jam atau ±
                {formatDecimal(calculation.wallDays)} hari nonstop.
              </p>
            </div>
            {calculation.cycles === KARANGPETIR_PRESET.expectedCycles &&
            calculation.machines === 1 &&
            parseNumber(form.tons) === KARANGPETIR_PRESET.tons &&
            parseNumber(form.capacity) === KARANGPETIR_PRESET.capacityPerCycleTons &&
            parseNumber(form.hours) === KARANGPETIR_PRESET.hoursPerCycle ? (
              <p className="mt-3 rounded-xl bg-success-bg p-3 text-sm font-semibold text-green-900">
                Cocok dengan kasus Karangpetir: 20 siklus · 240 jam · ±10 hari.
              </p>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-line bg-paper p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-risk-med">
              <TriangleAlert className="size-4" aria-hidden="true" />
              Isi angka yang valid untuk melihat hasil.
            </p>
            <p className="mt-2 text-sm text-ink-600">
              Total gabah boleh nol. Kapasitas, durasi, dan jumlah mesin harus
              lebih besar dari nol.
            </p>
          </div>
        )}

        <div className="mt-5 rounded-xl border border-green-500/20 bg-paper p-4">
          <p className="text-sm font-semibold text-green-900">Kasus Karangpetir 2026</p>
          <p className="mt-1 text-sm text-ink-600">
            70 ton ÷ 3,5 ton/siklus = 20 siklus × 12 jam = 240 jam ≈ 10 hari
            nonstop.
          </p>
        </div>
      </div>
    </div>
  );
}
