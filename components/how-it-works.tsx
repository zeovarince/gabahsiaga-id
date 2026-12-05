"use client";

import { useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CloudSun,
  Gauge,
  Scale,
} from "lucide-react";

type RoleKey = "semua" | "petani" | "gapoktan" | "operator";

interface Step {
  number: number;
  title: string;
  description: string;
  roles: Array<Exclude<RoleKey, "semua"> | "sistem">;
  recorded: string;
  snippet: { label: string; value: string; note: string };
  icon: typeof ClipboardList;
}

const STEPS: Step[] = [
  {
    number: 1,
    title: "Catat Rencana Panen",
    description:
      "Petani atau Gapoktan mengisi formulir sekali per rencana panen dan mendapat nomor permohonan.",
    roles: ["petani", "gapoktan"],
    recorded: "Nama, kontak, desa (ADM4), perkiraan waktu panen, estimasi berat, dan waktu siap kirim.",
    snippet: {
      label: "Nomor permohonan",
      value: "GS-2026-0042",
      note: "Pengajuan diterima · menunggu penerimaan",
    },
    icon: ClipboardList,
  },
  {
    number: 2,
    title: "Siapkan Kapasitas",
    description:
      "Rencana panen dipadukan dengan prakiraan cuaca BMKG agar operator bisa menyiapkan mesin lebih awal.",
    roles: ["operator"],
    recorded: "Prakiraan 3 hari/3 jam per ADM4, proyeksi pasokan, dan kapasitas mesin yang tersedia.",
    snippet: {
      label: "Peringatan cuaca",
      value: "Potensi hujan · 3 permohonan",
      note: "Tinjau proyeksi pasokan sebelum gabah tiba",
    },
    icon: CloudSun,
  },
  {
    number: 3,
    title: "Terima & Ukur Kadar Air",
    description:
      "Gabah ditimbang, kadar air diukur dengan grain moisture meter, dan waktu panen selesai dicatat.",
    roles: ["operator"],
    recorded: "Berat aktual, waktu tiba, waktu panen selesai, kadar air sampel, dan catatan alat ukur.",
    snippet: {
      label: "Hasil ukur",
      value: "KA 25,8% · 1.180 kg",
      note: "Risiko Tinggi · alasan: KA ≥ 24%",
    },
    icon: Scale,
  },
  {
    number: 4,
    title: "Nilai Risiko & Prioritas",
    description:
      "Sistem mengelompokkan risiko Tinggi, Sedang, atau Rendah. Petani kecil didahulukan di risiko yang sama.",
    roles: ["sistem", "gapoktan"],
    recorded: "Kategori risiko, alasan, versi ambang yang dipakai, dan peringkat rekomendasi.",
    snippet: {
      label: "Rekomendasi",
      value: "Peringkat 1 · C",
      note: "Risiko sama? Petani kecil terverifikasi lebih dulu",
    },
    icon: Gauge,
  },
  {
    number: 5,
    title: "Atur Giliran",
    description:
      "Operator menyusun giliran sesuai kapasitas mesin, lalu mengesahkan. Giliran batal ditawarkan ke pemohon berikutnya.",
    roles: ["operator"],
    recorded: "Siklus mesin, muatan, selisih kadar air, alasan bila menyimpang dari rekomendasi.",
    snippet: {
      label: "Siklus mesin",
      value: "14.00–02.00 · 3.200 kg",
      note: "Operator mengesahkan rekomendasi",
    },
    icon: CalendarCheck,
  },
  {
    number: 6,
    title: "Catat Hasil",
    description:
      "Waktu, berat akhir, dan kadar air akhir dicatat sebagai bahan evaluasi musim berikutnya.",
    roles: ["operator"],
    recorded: "Waktu mulai/selesai, berat akhir, kadar air akhir, dan target kadar air.",
    snippet: {
      label: "Hasil pengeringan",
      value: "Selesai · KA 13,8%",
      note: "Biaya final dikonfirmasi setelah penimbangan",
    },
    icon: CheckCircle2,
  },
];

const TABS: Array<{ key: RoleKey; label: string }> = [
  { key: "semua", label: "Semua" },
  { key: "petani", label: "Petani" },
  { key: "gapoktan", label: "Gapoktan" },
  { key: "operator", label: "Operator" },
];

const ROLE_LABELS: Record<string, string> = {
  petani: "Petani",
  gapoktan: "Gapoktan",
  operator: "Operator",
  sistem: "Sistem",
};

export function HowItWorks() {
  const [activeRole, setActiveRole] = useState<RoleKey>("semua");

  return (
    <div>
      <div
        role="group"
        aria-label="Sorot langkah menurut peran"
        className="flex flex-wrap gap-2 rounded-card border border-line bg-paper p-2"
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveRole(tab.key)}
            aria-pressed={activeRole === tab.key}
            className={`min-h-11 rounded-button px-4 py-2 text-sm font-semibold transition-colors ${
              activeRole === tab.key
                ? "bg-green-900 text-paper"
                : "text-ink-600 hover:bg-green-50 hover:text-green-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm text-ink-600" aria-live="polite">
        {activeRole === "semua"
          ? "Menampilkan enam langkah alur utama."
          : `Menyorot langkah yang paling relevan untuk ${ROLE_LABELS[activeRole]}.`}
      </p>

      <ol className="mt-6 space-y-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const highlighted =
            activeRole === "semua" ||
            step.roles.includes(activeRole) ||
            step.roles.includes("sistem");
          return (
            <li
              key={step.number}
              className={`rounded-card border bg-paper p-5 transition-colors sm:p-6 ${
                highlighted
                  ? "border-green-500/50 ring-1 ring-green-500/20"
                  : "border-line opacity-75"
              }`}
            >
              <div className="flex flex-wrap items-start gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-12 shrink-0 place-items-center rounded-2xl bg-green-900 text-lg font-bold text-paper"
                >
                  {step.number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl text-green-900 sm:text-2xl">{step.title}</h2>
                    {activeRole !== "semua" && highlighted && step.roles.includes(activeRole) ? (
                      <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-900">
                        Untuk peran Anda
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600 sm:text-base">
                    {step.description}
                  </p>

                  <div className="mt-4 grid gap-3 md:grid-cols-[1fr_0.9fr]">
                    <div className="rounded-xl bg-green-50 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                        Yang dicatat
                      </p>
                      <p className="mt-1 text-sm text-ink-600">{step.recorded}</p>
                      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-green-700">
                        Pelaku
                      </p>
                      <p className="mt-1 flex flex-wrap gap-1.5">
                        {step.roles.map((role) => (
                          <span
                            key={role}
                            className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-ink-900"
                          >
                            {ROLE_LABELS[role]}
                          </span>
                        ))}
                      </p>
                    </div>

                    <div className="rounded-xl border border-line bg-paper p-3">
                      <p className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wide text-ink-600">
                        <Icon className="size-3.5" aria-hidden="true" />
                        Contoh antarmuka
                      </p>
                      <p className="mt-1 text-xs text-ink-600">{step.snippet.label}</p>
                      <p className="mt-1 font-semibold text-green-900">
                        {step.snippet.value}
                      </p>
                      <p className="mt-1 text-xs text-ink-600">{step.snippet.note}</p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
