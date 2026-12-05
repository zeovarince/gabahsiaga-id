"use client";

import Link from "next/link";
import { ArrowRight, FileClock, Gauge, Info, Scale, ShieldCheck, Sprout } from "lucide-react";
import { SimBadge } from "@/components/ui/risk-chip";
import { DEFAULT_RISK_CONFIG } from "@/lib/scheduling";
import { DEMO_TARIFF, SMALL_FARMER_CRITERIA } from "@/lib/demo/seed";

export function AdminOverview() {
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-green-700">
            Portal admin
          </p>
          <h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Aturan & Evaluasi</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-600">
            Ringkasan konfigurasi berjalan. Pengaturan interaktif, evaluasi
            M1–M11, ekspor CSV, dan audit log dikerjakan pada Tahap 6.
          </p>
        </div>
        <SimBadge label="Pratinjau tahap 6" />
      </header>

      <div className="rounded-card border border-scheduled/20 bg-scheduled-bg p-4 text-sm text-scheduled">
        <p className="flex items-center gap-2 font-semibold">
          <Info className="size-4" aria-hidden="true" />
          Konfigurasi masih baca-saja
        </p>
        <p className="mt-1">
          Setiap penilaian risiko harus menyimpan versi konfigurasi yang dipakai.
          Perubahan ambang, kriteria, dan tarif akan dibuat ber-versi agar hasil
          lama tetap dapat diaudit.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-card border border-line bg-paper p-5">
          <h2 className="flex items-center gap-2 text-xl text-green-900">
            <Gauge className="size-5 text-green-700" aria-hidden="true" />
            Ambang risiko
          </h2>
          <p className="mt-1 text-xs text-ink-600">
            Versi {DEFAULT_RISK_CONFIG.version} · nilai awal [ASUMSI]
          </p>
          <dl className="mt-4 grid gap-2 sm:grid-cols-2">
            {[
              { label: "Kadar air Tinggi", value: `≥ ${DEFAULT_RISK_CONFIG.moistHighPct}%` },
              { label: "Kadar air Sedang", value: `≥ ${DEFAULT_RISK_CONFIG.moistMedPct}%` },
              { label: "Jam Tinggi", value: `≥ ${DEFAULT_RISK_CONFIG.hoursHigh} jam` },
              { label: "Jam Sedang", value: `≥ ${DEFAULT_RISK_CONFIG.hoursMed} jam` },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-green-50 p-3">
                <dt className="text-xs text-ink-600">{item.label}</dt>
                <dd className="mt-0.5 text-lg font-bold text-green-900">{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-ink-600">
            Risiko memakai nilai tertinggi dari kadar air dan jam sejak panen.
            Cuaca tidak masuk rumus risiko.
          </p>
        </section>

        <section className="rounded-card border border-line bg-paper p-5">
          <h2 className="flex items-center gap-2 text-xl text-green-900">
            <Sprout className="size-5 text-green-700" aria-hidden="true" />
            Kriteria petani kecil
          </h2>
          <p className="mt-1 text-xs text-ink-600">
            Periode {SMALL_FARMER_CRITERIA.period} · versi {SMALL_FARMER_CRITERIA.version}
          </p>
          <dl className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-green-50 p-3">
              <dt className="text-xs text-ink-600">Luas maksimum</dt>
              <dd className="mt-0.5 text-lg font-bold text-green-900">
                {SMALL_FARMER_CRITERIA.maxLandAreaHa} ha
              </dd>
            </div>
            <div className="rounded-xl bg-green-50 p-3">
              <dt className="text-xs text-ink-600">Panen maksimum</dt>
              <dd className="mt-0.5 text-lg font-bold text-green-900">
                {SMALL_FARMER_CRITERIA.maxHarvestKg.toLocaleString("id-ID")} kg
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-ink-600">
            Ditetapkan oleh {SMALL_FARMER_CRITERIA.decidedBy}. Status diverifikasi
            Gapoktan, bukan operator.
          </p>
        </section>

        <section className="rounded-card border border-line bg-paper p-5">
          <h2 className="flex items-center gap-2 text-xl text-green-900">
            <Scale className="size-5 text-green-700" aria-hidden="true" />
            Tarif layanan
          </h2>
          <p className="mt-3 text-3xl font-bold text-green-900">
            Rp{DEMO_TARIFF.perKgIdr.toLocaleString("id-ID")}
            <span className="text-base font-normal text-ink-600">/kg</span>
          </p>
          <p className="mt-1 text-xs text-ink-600">
            Versi {DEMO_TARIFF.version}. {DEMO_TARIFF.note}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink-600">
            Estimasi muncul saat pengajuan; biaya final setelah penimbangan.
            Tidak ada pembayaran online pada MVP.
          </p>
        </section>

        <section className="rounded-card border border-line bg-green-100 p-5">
          <h2 className="flex items-center gap-2 text-xl text-green-900">
            <FileClock className="size-5 text-green-700" aria-hidden="true" />
            Audit & evaluasi
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-600">
            <li>Audit log bersifat append-only; operator tidak dapat menghapus riwayat.</li>
            <li>Evaluasi M1–M11 memakai definisi METRICS.md dengan filter periode dan mesin.</li>
            <li>Perbandingan FIFO vs periode uji ditampilkan untuk M1 dan M3.</li>
            <li>Ekspor CSV dan survei petani menyusul pada Tahap 6.</li>
          </ul>
          <Link
            href="/dasbor"
            className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
          >
            Buka dasbor transparansi publik
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>

      <p className="flex items-start gap-2 rounded-card border border-line bg-paper p-4 text-xs leading-relaxed text-ink-600">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
        Pada produksi, halaman admin dilindungi RLS dan RBAC per peran. Kunci
        service role hanya dipakai di server, tidak pernah di browser.
      </p>
    </div>
  );
}
