"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, GripVertical, Play, Save, Weight } from "lucide-react";
import { RiskChip, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { StatusBadge } from "@/components/ui/status-badge";
import { useDemoCycles, useDemoRequests } from "@/components/portal/demo-hooks";
import { useSessionUser } from "@/components/portal/session-context";
import { formatDateTime, formatKg } from "@/lib/domain/requests";
import { ACTIVE_STATUSES } from "@/lib/domain/status";
import {
  assessLots,
  DEFAULT_PLANNING_CONFIG,
  planCycles,
  rankLots,
} from "@/lib/scheduling";
import type { Lot } from "@/lib/scheduling";
import { DEMO_MACHINES } from "@/lib/demo/operations";
import { loadAdminSettings } from "@/lib/demo/admin";
import { finishDrying, markRequestSkipped, saveOperatorSchedule, startDrying } from "@/lib/demo/store";

interface CycleDraft {
  id: string;
  machineId: string;
  machineName: string;
  startAt: string;
  endAt: string;
  capacityKg: number;
  minimumLoadKg: number;
  maxMoistureGapPct: number;
}

function whatsappPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function OperatorSchedule() {
  const requests = useDemoRequests();
  const cycles = useDemoCycles();
  const operator = useSessionUser();
  const [manualCycleByRequest, setManualCycleByRequest] = useState<Record<string, string>>({});
  const [deviationReason, setDeviationReason] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finishId, setFinishId] = useState<string | null>(null);
  const [finalWeight, setFinalWeight] = useState("");
  const [finalMoisture, setFinalMoisture] = useState("");

  const planner = useMemo(() => {
    if (!requests || !cycles) return null;
    const now = new Date();
    const settings = loadAdminSettings();
    const machines = Array.from({ length: Math.max(1, settings.machineCount) }, (_, index) => ({
      ...DEMO_MACHINES[index % DEMO_MACHINES.length],
      id: `dryer-${index + 1}`,
      name: `Pengering ${index + 1}`,
      capacityKg: settings.machineCapacityKg,
      cycleHours: settings.cycleHours,
    }));
    const reserved = cycles.filter((cycle) => ["terjadwal", "berjalan"].includes(cycle.status));
    const machineFreeAt = new Map<string, Date>();
    for (const machine of machines) {
      const latest = reserved.filter((cycle) => cycle.machineId === machine.id).reduce<number>((value, cycle) => Math.max(value, new Date(cycle.endAt).getTime()), 0);
      machineFreeAt.set(machine.id, new Date(Math.max(latest, now.getTime() + 12 * 60 * 60_000)));
    }
    const lots: Lot[] = requests.flatMap((request) => {
      if (!ACTIVE_STATUSES.includes(request.status) || !["dinilai", "daftar_tunggu"].includes(request.status) || request.moisturePct == null) return [];
      const harvestDoneAt = new Date(request.harvestDoneAt ?? request.harvestPlanAt);
      const arrivedAt = new Date(request.arrivedAt ?? request.createdAt);
      if (!Number.isFinite(harvestDoneAt.getTime()) || !Number.isFinite(arrivedAt.getTime())) return [];
      return [{
        id: request.id,
        code: request.code,
        farmerName: request.farmerName,
        moisturePct: request.moisturePct,
        harvestDoneAt,
        arrivedAt,
        isSmallFarmer: request.isSmallFarmer,
        weightKg: request.actualWeightKg ?? request.estWeightKg,
        readyToShip: true,
        traceable: true,
      }];
    });
    const assessed = assessLots(lots, {
      version: settings.version,
      moistHighPct: settings.risk.moistHighPct,
      moistMedPct: settings.risk.moistMedPct,
      hoursHigh: settings.risk.hoursHigh,
      hoursMed: settings.risk.hoursMed,
    }, now);
    const ranked = rankLots(assessed.assessed);
    const plan = planCycles(
      ranked,
      machines.map((machine) => ({ ...machine, freeAt: machineFreeAt.get(machine.id) })),
      DEFAULT_PLANNING_CONFIG,
      now,
    );
    const drafts: CycleDraft[] = plan.cycles.map((cycle) => {
      const machine = machines.find((item) => item.id === cycle.machineId)!;
      const roundedStart = new Date(cycle.plannedStart);
      roundedStart.setMinutes(0, 0, 0);
      return {
        id: `rec-${cycle.machineId}-${roundedStart.toISOString().slice(0, 13)}`,
        machineId: cycle.machineId,
        machineName: cycle.machineName ?? machine.name ?? cycle.machineId,
        startAt: cycle.plannedStart.toISOString(),
        endAt: cycle.plannedEnd.toISOString(),
        capacityKg: machine.capacityKg,
        minimumLoadKg: machine.minLoadKg,
        maxMoistureGapPct: machine.maxMoistureGapPct,
      };
    });
    const recommendationByRequest = new Map<string, string>();
    plan.cycles.forEach((cycle, index) => cycle.items.forEach((item) => recommendationByRequest.set(item.lot.id, drafts[index].id)));
    return { ranked, plan, drafts, recommendationByRequest, requestById: new Map(requests.map((request) => [request.id, request])) };
  }, [requests, cycles]);

  const readyPlanner = planner;
  if (!requests || !cycles || !readyPlanner) return <div className="h-96 animate-pulse rounded-card border border-line bg-paper" aria-hidden="true" />;

  const requestIds = planner.ranked.map((item) => item.lot.id);
  const assignedCycle = (requestId: string) => manualCycleByRequest[requestId] ?? planner.recommendationByRequest.get(requestId) ?? "";
  const hasDeviation = requestIds.some((id) => assignedCycle(id) !== planner.recommendationByRequest.get(id));
  const assignmentsFor = (cycleId: string) => requestIds.filter((id) => assignedCycle(id) === cycleId);
  const totalFor = (cycleId: string) => assignmentsFor(cycleId).reduce((sum, id) => {
    const request = planner.requestById.get(id);
    return sum + (request?.actualWeightKg ?? request?.estWeightKg ?? 0);
  }, 0);
  const overCapacity = planner.drafts.some((cycle) => totalFor(cycle.id) > cycle.capacityKg);
  const avgMoisture = (cycleId: string) => {
    const values = assignmentsFor(cycleId).flatMap((id) => {
      const value = planner.requestById.get(id)?.moisturePct;
      return value == null ? [] : [value];
    });
    return values.length ? { min: Math.min(...values), max: Math.max(...values), gap: Math.max(...values) - Math.min(...values) } : null;
  };

  function dropOnCycle(event: React.DragEvent<HTMLDivElement>, cycleId: string) {
    event.preventDefault();
    const requestId = event.dataTransfer.getData("text/request-id");
    if (requestId) setManualCycleByRequest((current) => ({ ...current, [requestId]: cycleId }));
  }

  function saveSchedule() {
    if (!planner) return;
    if (hasDeviation && !deviationReason.trim()) {
      setFeedback("Alasan penyimpangan wajib ditulis sebelum jadwal disahkan.");
      return;
    }
    const assignments = planner.drafts.flatMap((cycle) => assignmentsFor(cycle.id).map((requestId) => ({
      requestId,
      cycleId: cycle.id,
      machineId: cycle.machineId,
      machineName: cycle.machineName,
      startAt: cycle.startAt,
      endAt: cycle.endAt,
      capacityKg: cycle.capacityKg,
    })));
    saveOperatorSchedule(assignments, hasDeviation ? deviationReason : "", operator.name);
    setFeedback(`${assignments.length} permohonan masuk jadwal. Petani dapat melihat perubahan dan mengonfirmasi gilirannya.`);
  }

  function finishRequest(requestId: string) {
    try {
      finishDrying(requestId, { finalWeightKg: Number(finalWeight), finalMoisturePct: Number(finalMoisture) }, operator.name);
      setFinishId(null);
      setFinalWeight("");
      setFinalMoisture("");
      setFeedback("Hasil pengeringan tersimpan di riwayat permohonan.");
    } catch (caught) {
      setFeedback(caught instanceof Error ? caught.message : "Hasil belum dapat disimpan.");
    }
  }

  const requestLabels = new Map(requests.map((request) => [request.id, request]));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-sm font-semibold uppercase tracking-wide text-green-700">Operator · jadwal</p><h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Papan penjadwalan mesin</h1><p className="mt-1 max-w-2xl text-sm text-ink-600">Seret lot ke siklus lain untuk menyusun ulang. Sistem memberi rekomendasi; operator mengesahkan jadwal.</p></div>
        <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-900">Simulasi 2 mesin · 3.500 kg/siklus</span>
      </header>

      {feedback ? <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-900">{feedback}</p> : null}

      <div className="grid gap-4 lg:grid-cols-[0.75fr_1.5fr]">
        <aside className="space-y-3 rounded-card border border-line bg-paper p-4">
          <h2 className="text-lg text-green-900">Urutan rekomendasi</h2>
          <p className="text-xs text-ink-600">Risiko → petani kecil → lama sejak panen → waktu tiba.</p>
          {planner.ranked.length === 0 ? <p className="rounded-xl bg-green-50 p-3 text-sm text-ink-600">Belum ada lot terukur yang siap dijadwalkan. Terima dan ukur gabah lebih dulu.</p> : (
            <ol className="space-y-2">{planner.ranked.map((item) => {
              const request = planner.requestById.get(item.lot.id)!;
              return <li key={item.lot.id} draggable onDragStart={(event) => event.dataTransfer.setData("text/request-id", item.lot.id)} className="cursor-grab rounded-xl border border-line bg-paper p-3 active:cursor-grabbing">
                <div className="flex items-start gap-2"><GripVertical className="mt-0.5 size-4 shrink-0 text-ink-600" aria-hidden="true" /><div className="min-w-0 flex-1"><p className="font-mono text-xs font-semibold text-green-800">#{item.rank} · {request.code}</p><p className="mt-1 truncate text-sm font-semibold text-ink-900">{request.farmerName}</p><p className="mt-1 text-xs text-ink-600">{formatKg(item.lot.weightKg)} · KA {item.lot.moisturePct}%</p><div className="mt-2 flex flex-wrap gap-1.5"><RiskChip risk={item.risk} size="sm" />{item.lot.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}</div><p className="mt-2 text-xs text-ink-600">{item.reasons.join("; ")}</p></div></div>
              </li>;
            })}</ol>
          )}
        </aside>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg text-green-900">Siklus yang direkomendasikan</h2><span className="text-xs text-ink-600">Pindahkan lot dengan drag and drop atau pilihan siklus.</span></div>
          {planner.drafts.length === 0 ? <p className="rounded-card border border-line bg-paper p-4 text-sm text-ink-600">Siklus baru muncul setelah ada lot terukur.</p> : (
            <div className="grid gap-3 xl:grid-cols-2">{planner.drafts.map((cycle) => {
              const total = totalFor(cycle.id);
              const moisture = avgMoisture(cycle.id);
              const tooHeavy = total > cycle.capacityKg;
              const moistureGap = (moisture?.gap ?? 0) > cycle.maxMoistureGapPct;
              const belowMinimum = total > 0 && total < cycle.minimumLoadKg;
              return <div key={cycle.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropOnCycle(event, cycle.id)} className="rounded-card border border-line bg-paper p-4">
                <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-green-700">{cycle.machineName} · siklus</p><h3 className="mt-1 text-lg text-green-900">{formatDateTime(cycle.startAt)}</h3><p className="text-xs text-ink-600">Selesai {formatDateTime(cycle.endAt)}</p></div><span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-900">{assignmentsFor(cycle.id).length} lot</span></div>
                <div className="mt-3"><div className="flex justify-between text-xs text-ink-600"><span>Muatan</span><span className="font-semibold">{formatKg(total)} / {formatKg(cycle.capacityKg)}</span></div><div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-green-100"><div className={`h-full rounded-full ${tooHeavy ? "bg-risk-high" : "bg-green-700"}`} style={{ width: `${Math.min(100, (total / cycle.capacityKg) * 100)}%` }} /></div></div>
                {tooHeavy || moistureGap || belowMinimum ? <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl bg-waiting-bg p-3 text-xs font-semibold text-waiting"><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{tooHeavy ? "Muatan melebihi kapasitas mesin." : moistureGap ? `Selisih kadar air ${moisture?.gap.toLocaleString("id-ID")}% melewati batas ${cycle.maxMoistureGapPct}%.` : `Muatan di bawah batas operasi ${formatKg(cycle.minimumLoadKg)}; perlu konsolidasi.`}</p> : null}
                <ul className="mt-3 min-h-16 space-y-2 rounded-xl border border-dashed border-line bg-green-50 p-2">
                  {assignmentsFor(cycle.id).length === 0 ? <li className="p-3 text-center text-xs text-ink-600">Lepaskan lot di sini untuk memindahkannya.</li> : assignmentsFor(cycle.id).map((requestId) => {
                    const request = requestLabels.get(requestId);
                    if (!request) return null;
                    return <li key={requestId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper p-2.5"><span><strong className="font-mono text-xs text-green-800">{request.code}</strong><span className="ml-2 text-xs text-ink-800">{request.farmerName}</span></span><select aria-label={`Siklus ${request.code}`} value={assignedCycle(requestId)} onChange={(event) => setManualCycleByRequest((current) => ({ ...current, [requestId]: event.target.value }))} className="min-h-10 max-w-44 rounded-button border border-line bg-paper px-2 text-xs"><option value="">Belum dijadwalkan</option>{planner.drafts.map((item) => <option key={item.id} value={item.id}>{item.machineName} · {formatDateTime(item.startAt)}</option>)}</select></li>;
                  })}
                </ul>
              </div>;
            })}</div>
          )}
          {hasDeviation ? <div className="rounded-card border border-orange-200 bg-orange-50 p-4"><label htmlFor="deviation-reason" className="text-sm font-semibold text-orange-950">Alasan wajib karena susunan berbeda dari rekomendasi</label><textarea id="deviation-reason" value={deviationReason} onChange={(event) => setDeviationReason(event.target.value)} rows={3} className="mt-2 w-full rounded-button border border-orange-300 bg-paper p-3 text-sm" placeholder="Contoh: mesin 1 sedang perawatan; lot dipindahkan ke mesin 2." /></div> : null}
          <button type="button" onClick={saveSchedule} disabled={planner.ranked.length === 0 || overCapacity} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"><Save className="size-5" aria-hidden="true" />Sahkan dan beri tahu petani</button>
        </section>
      </div>

      {planner.plan.skipped.length ? <section className="rounded-card border border-orange-200 bg-orange-50 p-4"><h2 className="font-semibold text-orange-950">Belum dapat dijadwalkan</h2><ul className="mt-2 space-y-2">{planner.plan.skipped.map((item) => { const request = planner.requestById.get(item.ranked.lot.id); return <li key={item.ranked.lot.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-paper p-3"><span className="text-sm"><strong className="font-mono">{request?.code}</strong> · {item.reasons.join("; ")}</span><button type="button" onClick={() => { markRequestSkipped(item.ranked.lot.id, item.reasons.join("; "), operator.name); setFeedback(`${request?.code} ditandai terlewati beserta alasannya.`); }} className="min-h-10 rounded-button border border-line px-3 text-xs font-semibold text-green-900">Catat terlewati</button></li>; })}</ul></section> : null}

      {cycles.some((cycle) => ["terjadwal", "berjalan"].includes(cycle.status)) ? <section className="rounded-card border border-line bg-paper p-5"><h2 className="text-xl text-green-900">Siklus yang sedang berjalan</h2><div className="mt-3 grid gap-3 md:grid-cols-2">{cycles.filter((cycle) => ["terjadwal", "berjalan"].includes(cycle.status)).map((cycle) => <div key={cycle.id} className="rounded-xl border border-line p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-green-900">{cycle.machineName}</h3><span className="text-xs text-ink-600">{formatDateTime(cycle.startAt)}</span></div><ul className="mt-2 space-y-2">{cycle.requestIds.map((id) => { const request = requestLabels.get(id); if (!request) return null; const waText = encodeURIComponent(`Halo ${request.farmerName}, giliran permohonan ${request.code} dijadwalkan ${formatDateTime(request.cycleStartAt)} di ${cycle.machineName}. ${request.scheduleReason ? `Catatan operator: ${request.scheduleReason}` : "Silakan konfirmasi giliran melalui portal GABAHSIAGA-ID."}`); return <li key={id} className="rounded-lg bg-green-50 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><span><strong className="font-mono text-xs">{request.code}</strong><span className="ml-2 text-xs">{request.farmerName}</span></span><StatusBadge status={request.status} size="sm" /></div><a href={`https://wa.me/${whatsappPhone(request.phone)}?text=${waText}`} target="_blank" rel="noreferrer noopener" className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-button border border-line bg-paper px-3 text-xs font-semibold text-green-900">Siapkan notifikasi WhatsApp</a>{request.status === "terkonfirmasi" ? <button type="button" onClick={() => { startDrying(request.id, operator.name); setFeedback(`${request.code}: pengeringan dimulai.`); }} className="mt-2 ml-2 inline-flex min-h-10 items-center gap-2 rounded-button bg-green-900 px-3 text-xs font-semibold text-white"><Play className="size-4" aria-hidden="true" />Mulai pengeringan</button> : null}{request.status === "berjalan" ? (finishId === request.id ? <div className="mt-3 grid gap-2 sm:grid-cols-2"><label className="text-xs">Berat akhir (kg)<input type="number" min="1" step="1" value={finalWeight} onChange={(event) => setFinalWeight(event.target.value)} className="mt-1 min-h-10 w-full rounded-button border border-line px-2" /></label><label className="text-xs">Kadar air akhir (%)<input type="number" min="0" max="100" step="0.1" value={finalMoisture} onChange={(event) => setFinalMoisture(event.target.value)} className="mt-1 min-h-10 w-full rounded-button border border-line px-2" /></label><button type="button" onClick={() => finishRequest(request.id)} className="min-h-10 rounded-button bg-green-900 px-3 text-xs font-semibold text-white sm:col-span-2">Simpan hasil akhir</button></div> : <button type="button" onClick={() => { setFinishId(request.id); setFinalWeight(String(request.actualWeightKg ?? request.estWeightKg)); }} className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-button border border-line px-3 text-xs font-semibold text-green-900"><CheckCircle2 className="size-4" aria-hidden="true" />Selesaikan pengeringan</button>) : null}</li>; })}</ul></div>)}</div></section> : null}

      <p className="flex items-start gap-2 rounded-card border border-line bg-green-100 p-4 text-xs text-ink-600"><Weight className="mt-0.5 size-4 shrink-0" aria-hidden="true" />Konfirmasi petani berlaku sampai 6 jam sebelum slot. Siklus yang lewat batas konfirmasi atau dibatalkan dibuka kembali untuk daftar tunggu.</p>
    </div>
  );
}
