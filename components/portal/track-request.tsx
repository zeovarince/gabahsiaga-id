"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Info,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge, StatusTimeline } from "@/components/ui/status-badge";
import { RiskChip, SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { getRequestByCode } from "@/lib/demo/store";
import {
  formatDateTime,
  formatKg,
  formatRupiah,
  type DemoRequest,
} from "@/lib/domain/requests";

export function TrackRequest() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DemoRequest | null>(null);
  const [searched, setSearched] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setSearched(true);

    if (!code.trim() || !phone.trim()) {
      setError("Isi nomor permohonan dan nomor HP yang dipakai saat mengajukan.");
      return;
    }

    const found = getRequestByCode(code, phone);
    if (!found) {
      setError(
        "Permohonan tidak ditemukan. Periksa nomor GS dan nomor HP. Data demo hanya tersedia di perangkat ini.",
      );
      return;
    }
    setResult(found);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
      <form
        onSubmit={handleSubmit}
        className="rounded-card border border-line bg-paper p-5 shadow-soft sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl text-green-900">Lacak permohonan</h2>
          <SimBadge label="Data demo" />
        </div>
        <p className="mt-1 text-sm text-ink-600">
          Tanpa akun. Cukup nomor permohonan dan nomor HP yang dipakai saat
          mengajukan.
        </p>

        {error ? (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl bg-risk-high-bg p-3 text-sm text-risk-high"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <div className="mt-4 grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold text-ink-900" htmlFor="lacak-kode">
            Nomor permohonan (GS)
            <input
              id="lacak-kode"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Contoh: GS-2026-0037"
              autoComplete="off"
              className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 font-mono text-lg font-normal uppercase text-ink-900"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-ink-900" htmlFor="lacak-hp">
            Nomor HP
            <input
              id="lacak-hp"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Contoh: 081200000001"
              autoComplete="tel"
              className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg font-normal text-ink-900"
            />
          </label>
        </div>

        <button
          type="submit"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700"
        >
          <Search className="size-5" aria-hidden="true" />
          Lacak status
        </button>

        <p className="mt-4 flex items-start gap-2 rounded-xl bg-scheduled-bg p-3 text-xs text-scheduled">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Contoh nomor demo: GS-2026-0037 dengan HP 081200000001. Data hanya ada
          di perangkat yang membuka mode demo ini.
        </p>
      </form>

      <div aria-live="polite">
        {result ? (
          <section className="rounded-card border border-line bg-paper p-5 shadow-soft sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-mono text-sm font-semibold text-green-700">
                  {result.code}
                </p>
                <h2 className="mt-1 text-2xl text-green-900">Status Permohonan</h2>
                <p className="mt-1 flex items-center gap-1 text-sm text-ink-600">
                  <MapPin className="size-4" aria-hidden="true" />
                  {result.farmerName} · {result.village}
                </p>
              </div>
              <StatusBadge status={result.status} />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {result.risk ? <RiskChip risk={result.risk} /> : null}
              {result.isSmallFarmer ? <SmallFarmerBadge /> : null}
            </div>

            <dl className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-green-50 p-3">
                <dt className="text-xs text-ink-600">Perkiraan berat</dt>
                <dd className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-ink-900">
                  <Scale className="size-4 text-green-700" aria-hidden="true" />
                  {formatKg(result.estWeightKg)}
                </dd>
              </div>
              <div className="rounded-xl bg-green-50 p-3">
                <dt className="text-xs text-ink-600">Perkiraan biaya</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink-900">
                  {formatRupiah(result.estCostIdr)}
                </dd>
              </div>
              <div className="rounded-xl bg-green-50 p-3 sm:col-span-2">
                <dt className="text-xs text-ink-600">Giliran</dt>
                <dd className="mt-0.5 flex items-start gap-1 text-sm font-semibold text-ink-900">
                  <CalendarClock className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
                  {result.cycleStartAt
                    ? `${formatDateTime(result.cycleStartAt)} — ${formatDateTime(result.cycleEndAt)}`
                    : "Belum dijadwalkan. Menunggu penerimaan dan pengukuran kadar air."}
                </dd>
              </div>
            </dl>

            <div className="mt-4 border-t border-line pt-4">
              <p className="text-sm font-semibold text-green-900">Perjalanan status</p>
              <div className="mt-3">
                <StatusTimeline status={result.status} />
              </div>
            </div>

            <p className="mt-3 flex items-start gap-2 rounded-xl bg-green-100 p-3 text-xs text-ink-600">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-green-700" aria-hidden="true" />
              Halaman lacak tidak menampilkan nomor HP lengkap atau lokasi
              presisi. Untuk tindakan konfirmasi atau pembatalan, masuk ke portal.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/masuk?next=%2Fpetani%2Fpermohonan"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-button bg-green-900 px-4 py-2.5 text-sm font-semibold text-paper hover:bg-green-700"
              >
                Masuk untuk tindakan
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/prioritas"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-line px-4 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
              >
                Lihat aturan prioritas
              </Link>
            </div>
          </section>
        ) : searched ? (
          <div className="rounded-card border border-dashed border-line bg-paper p-8 text-center">
            <Search className="mx-auto size-8 text-ink-600" aria-hidden="true" />
            <p className="mt-3 font-semibold text-green-900">Belum ada hasil</p>
            <p className="mt-1 text-sm text-ink-600">
              Periksa kembali nomor permohonan dan nomor HP, lalu coba lagi.
            </p>
          </div>
        ) : (
          <div className="rounded-card border border-line bg-green-100 p-6">
            <h2 className="text-xl text-green-900">Apa yang bisa dilihat?</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">
              <li>Status permohonan dan perjalanannya.</li>
              <li>Perkiraan berat dan biaya.</li>
              <li>Jadwal giliran bila sudah disusun operator.</li>
              <li>Alasan risiko yang tercatat.</li>
            </ul>
            <p className="mt-4 border-t border-green-500/20 pt-3 text-xs leading-relaxed text-ink-600">
              Tindakan seperti konfirmasi atau pembatalan memerlukan akun agar
              tidak ada orang lain yang mengubah permohonan Anda.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
