"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, QrCode, Scale } from "lucide-react";
import { useDemoRequests } from "@/components/portal/demo-hooks";
import { RiskChip, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { StatusBadge } from "@/components/ui/status-badge";
import { useSessionUser } from "@/components/portal/session-context";
import { formatKg } from "@/lib/domain/requests";
import { ACTIVE_STATUSES } from "@/lib/domain/status";
import {
  isDemoFacilityFull,
  markWaitingReception,
  receiveAndAssessRequest,
  setDemoFacilityFull,
} from "@/lib/demo/store";
import { loadAdminSettings } from "@/lib/demo/admin";

function localDateTimeInput(value: string): string {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function OperatorIntake() {
  const requests = useDemoRequests();
  const operator = useSessionUser();
  const [code, setCode] = useState("");
  const [weight, setWeight] = useState("");
  const [moisture, setMoisture] = useState("");
  const [harvestDoneAt, setHarvestDoneAt] = useState(() => localDateTimeInput(new Date().toISOString()));
  const [facilityFull, setFacilityFull] = useState(() => isDemoFacilityFull());
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedRequest = requests?.find((request) => request.code.toUpperCase() === code.trim().toUpperCase());
  const toReceive = requests?.filter((request) => ACTIVE_STATUSES.includes(request.status) && ["diajukan", "menunggu_penerimaan"].includes(request.status)) ?? [];
  const activeKg = requests?.filter((request) => ["diterima", "dinilai", "terjadwal", "terkonfirmasi", "berjalan"].includes(request.status))
    .reduce((sum, request) => sum + (request.actualWeightKg ?? 0), 0) ?? 0;
  const adminSettings = loadAdminSettings();
  const facilityCapacity = adminSettings.machineCount * adminSettings.machineCapacityKg;
  const intakeBlocked = facilityFull || activeKg >= facilityCapacity;

  const eligible = useMemo(() => {
    if (!requests) return [];
    return requests
      .filter((request) => ACTIVE_STATUSES.includes(request.status))
      .sort((a, b) => (b.risk ? ({ TINGGI: 3, SEDANG: 2, RENDAH: 1 }[b.risk]) : 0) - (a.risk ? ({ TINGGI: 3, SEDANG: 2, RENDAH: 1 }[a.risk]) : 0) || a.createdAt.localeCompare(b.createdAt));
  }, [requests]);

  function chooseRequest(nextCode: string) {
    setCode(nextCode);
    const request = requests?.find((item) => item.code === nextCode);
    if (request) {
      setWeight(String(request.estWeightKg));
      setMoisture(request.moisturePct == null ? "" : String(request.moisturePct));
      setHarvestDoneAt(localDateTimeInput(request.harvestDoneAt ?? request.harvestPlanAt));
    }
    setError(null);
    setFeedback(null);
  }

  function submitIntake(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    if (!selectedRequest) return setError("Nomor GS tidak ditemukan. Periksa kembali nomor permohonan.");
    if (intakeBlocked) return setError("Penerimaan ditahan karena fasilitas penuh. Tandai permohonan menunggu penerimaan.");
    try {
      const saved = receiveAndAssessRequest(selectedRequest.id, {
        actualWeightKg: Number(weight),
        moisturePct: Number(moisture),
        harvestDoneAt: new Date(harvestDoneAt).toISOString(),
      }, operator.name);
      if (!saved) throw new Error("Permohonan tidak ditemukan.");
      setFeedback(`${saved.code} diterima. Risiko ${saved.risk?.toLocaleLowerCase("id-ID")} dan alasannya tersimpan.`);
      setCode("");
      setWeight("");
      setMoisture("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Data penerimaan belum dapat disimpan.");
    }
  }

  function markWaiting() {
    if (!selectedRequest) return setError("Pilih permohonan yang akan ditahan.");
    markWaitingReception(selectedRequest.id, "Fasilitas penuh; menunggu ruang penerimaan tersedia.", operator.name);
    setFeedback(`${selectedRequest.code} masuk status menunggu penerimaan.`);
    setError(null);
  }

  if (requests === null) return <div className="h-96 animate-pulse rounded-card border border-line bg-paper" aria-hidden="true" />;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-green-700">Operator · penerimaan</p>
        <h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Terima dan ukur gabah</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-600">Masukkan nomor GS, berat timbang, kadar air, dan waktu panen selesai. Risiko serta alasan akan dihitung saat disimpan.</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-card border border-line bg-paper p-4">
          <p className="text-xs text-ink-600">Beban aktif</p>
          <p className="mt-1 text-xl font-bold text-green-900">{formatKg(activeKg)}</p>
        </div>
        <div className="rounded-card border border-line bg-paper p-4">
          <p className="text-xs text-ink-600">Kapasitas demo</p>
          <p className="mt-1 text-xl font-bold text-green-900">{formatKg(facilityCapacity)}</p>
        </div>
        <div className={`rounded-card border p-4 ${intakeBlocked ? "border-orange-200 bg-orange-50" : "border-line bg-paper"}`}>
          <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-ink-900">
            <span>{facilityFull ? "Fasilitas penuh" : "Fasilitas dapat menerima"}</span>
            <input type="checkbox" checked={facilityFull} onChange={(event) => { setFacilityFull(event.target.checked); setDemoFacilityFull(event.target.checked); }} className="size-5 accent-green-800" />
          </label>
          <p className="mt-1 text-xs text-ink-600">Tombol ini menyimulasikan perubahan kapasitas fasilitas.</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <form onSubmit={submitIntake} className="space-y-4 rounded-card border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-xl text-green-900">Penerimaan satu layar</h2><p className="mt-1 text-sm text-ink-600">Sampel dan berat dicatat oleh operator.</p></div>
            <span className="grid size-11 place-items-center rounded-full bg-green-100 text-green-900"><Scale className="size-5" aria-hidden="true" /></span>
          </div>
          <div>
            <label htmlFor="request-code" className="text-sm font-semibold text-ink-900">Nomor permohonan GS</label>
            <div className="mt-1 flex gap-2">
              <input id="request-code" list="request-codes" value={code} onChange={(event) => chooseRequest(event.target.value)} placeholder="GS-2026-0044" className="min-h-12 w-full rounded-button border border-line px-3 font-mono text-base" required />
              <span className="grid size-12 shrink-0 place-items-center rounded-button bg-green-100 text-green-800"><QrCode className="size-5" aria-hidden="true" /></span>
            </div>
            <datalist id="request-codes">{toReceive.map((request) => <option key={request.id} value={request.code}>{request.farmerName} · {request.village}</option>)}</datalist>
            {selectedRequest ? <p className="mt-2 rounded-xl bg-green-50 p-3 text-sm text-green-900">{selectedRequest.farmerName} · {selectedRequest.village} · perkiraan {formatKg(selectedRequest.estWeightKg)}</p> : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="intake-weight" className="text-sm font-semibold text-ink-900">Berat aktual (kg)</label><input id="intake-weight" type="number" min="1" step="1" value={weight} onChange={(event) => setWeight(event.target.value)} className="mt-1 min-h-12 w-full rounded-button border border-line px-3" required /></div>
            <div><label htmlFor="intake-moisture" className="text-sm font-semibold text-ink-900">Kadar air (%)</label><input id="intake-moisture" type="number" min="0" max="100" step="0.1" value={moisture} onChange={(event) => setMoisture(event.target.value)} className="mt-1 min-h-12 w-full rounded-button border border-line px-3" required /></div>
          </div>
          <div><label htmlFor="harvest-done" className="text-sm font-semibold text-ink-900">Waktu panen selesai</label><input id="harvest-done" type="datetime-local" value={harvestDoneAt} onChange={(event) => setHarvestDoneAt(event.target.value)} className="mt-1 min-h-12 w-full rounded-button border border-line px-3" required /><p className="mt-1 text-xs text-ink-600">Bisa dikoreksi dari laporan petani.</p></div>
          {error ? <p role="alert" className="rounded-xl bg-risk-high-bg p-3 text-sm text-risk-high">{error}</p> : null}
          {feedback ? <p role="status" className="flex items-start gap-2 rounded-xl bg-success-bg p-3 text-sm text-green-900"><CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{feedback}</p> : null}
          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="submit" disabled={intakeBlocked} className="min-h-12 flex-1 rounded-button bg-green-900 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">Simpan & nilai risiko</button>
            {intakeBlocked ? <button type="button" onClick={markWaiting} className="min-h-12 rounded-button border border-orange-300 bg-orange-50 px-4 py-3 font-semibold text-orange-950 hover:bg-orange-100">Tandai menunggu</button> : null}
          </div>
        </form>

        <section className="rounded-card border border-line bg-paper p-5 sm:p-6">
          <h2 className="text-xl text-green-900">Siap diterima</h2>
          <p className="mt-1 text-sm text-ink-600">Pengajuan masuk dan permohonan yang menunggu fasilitas.</p>
          {toReceive.length === 0 ? <p className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-ink-600">Tidak ada permohonan yang menunggu penerimaan.</p> : (
            <ul className="mt-4 space-y-2">{toReceive.map((request) => (
              <li key={request.id}>
                <button type="button" onClick={() => chooseRequest(request.code)} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-line p-3 text-left hover:bg-green-50">
                  <span><strong className="block font-mono text-xs text-green-800">{request.code}</strong><span className="mt-0.5 block text-sm font-semibold text-ink-900">{request.farmerName}</span><span className="block text-xs text-ink-600">{request.village} · {formatKg(request.estWeightKg)}</span></span>
                  <StatusBadge status={request.status} size="sm" />
                </button>
              </li>
            ))}</ul>
          )}
          <h3 className="mt-6 text-base font-semibold text-green-900">Antrean setelah pengukuran</h3>
          <ul className="mt-3 space-y-2">{eligible.filter((request) => request.moisturePct != null).map((request) => (
            <li key={request.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-green-50 p-3">
              <span><strong className="font-mono text-xs text-green-800">{request.code}</strong><span className="block text-xs text-ink-600">{request.farmerName} · {request.riskReasons?.join("; ")}</span></span>
              <span className="flex items-center gap-2">{request.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}{request.risk ? <RiskChip risk={request.risk} size="sm" /> : null}</span>
            </li>
          ))}</ul>
          <p className="mt-4 text-xs text-ink-600">Tarif akhir demo dihitung dari berat timbang. Status dan alasan masuk riwayat permohonan.</p>
        </section>
      </div>
      <Link href="/operator/jadwal" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-green-800 hover:underline">Lanjut ke papan penjadwalan <span aria-hidden="true">→</span></Link>
    </div>
  );
}
