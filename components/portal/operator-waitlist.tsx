"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock3, MessageCircle, RefreshCw } from "lucide-react";
import { useDemoCycles, useDemoRequests, useDemoSlotOffers } from "@/components/portal/demo-hooks";
import { RiskChip, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { formatDateTime, formatKg } from "@/lib/domain/requests";
import { assessLots, rankLots } from "@/lib/scheduling";
import type { Lot } from "@/lib/scheduling";
import { offerCycleToWaitlist } from "@/lib/demo/store";
import { loadAdminSettings } from "@/lib/demo/admin";

function whatsappPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function OperatorWaitlist() {
  const requests = useDemoRequests();
  const cycles = useDemoCycles();
  const offers = useDemoSlotOffers();
  const [now, setNow] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date().getTime()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const ranked = useMemo(() => {
    if (!requests) return [];
    const lots: Lot[] = requests.flatMap((request) => {
      if (request.status !== "daftar_tunggu" || request.moisturePct == null) return [];
      const harvestDoneAt = new Date(request.harvestDoneAt ?? request.harvestPlanAt);
      const arrivedAt = new Date(request.arrivedAt ?? request.createdAt);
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
    const config = loadAdminSettings();
    return rankLots(assessLots(lots, {
      version: config.version,
      moistHighPct: config.risk.moistHighPct,
      moistMedPct: config.risk.moistMedPct,
      hoursHigh: config.risk.hoursHigh,
      hoursMed: config.risk.hoursMed,
    }, new Date(now)).assessed);
  }, [requests, now]);

  if (!requests || !cycles || !offers) return <div className="h-96 animate-pulse rounded-card border border-line bg-paper" aria-hidden="true" />;
  const waitingRequests = requests.filter((request) => request.status === "daftar_tunggu");
  const openOffers = offers.filter((offer) => offer.outcome === "menunggu");
  const openCycles = cycles.filter((cycle) => cycle.status === "kosong");
  const idToRequest = new Map(requests.map((request) => [request.id, request]));

  function createOffer(cycleId: string) {
    const offer = offerCycleToWaitlist(cycleId);
    setFeedback(offer ? `Slot ditawarkan kepada ${idToRequest.get(offer.requestId)?.code}. Batas jawab 30 menit.` : "Belum ada kandidat yang terverifikasi, siap kirim, dan cocok dengan kapasitas slot.");
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wide text-green-700">Operator · daftar tunggu</p><h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Slot kosong dan tawaran</h1><p className="mt-1 max-w-2xl text-sm text-ink-600">Slot yang dibatalkan atau tidak dikonfirmasi diteruskan sesuai urutan risiko, status verifikasi, kesiapan kirim, dan kapasitas.</p></div><span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-900">Batas jawab {loadAdminSettings().offerMinutes} menit</span></header>
      {feedback ? <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-900">{feedback}</p> : null}

      <section className="rounded-card border border-line bg-paper p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-xl text-green-900">Tawaran yang menunggu jawaban</h2><p className="mt-1 text-sm text-ink-600">Saat batas waktu habis, sistem demo meneruskan slot ke kandidat berikutnya.</p></div><span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-900">{openOffers.length} aktif</span></div>
        {openOffers.length === 0 ? <p className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-ink-600">Belum ada tawaran aktif.</p> : <ul className="mt-4 space-y-3">{openOffers.map((offer) => {
          const request = idToRequest.get(offer.requestId);
          const remaining = Math.max(0, new Date(offer.deadlineAt).getTime() - now);
          const minutes = Math.floor(remaining / 60_000);
          const seconds = Math.floor((remaining % 60_000) / 1_000);
          const waText = encodeURIComponent(`Halo ${request?.farmerName ?? "Bapak/Ibu"}, ada tawaran giliran pengeringan untuk ${request?.code ?? "permohonan Anda"} pada ${request?.cycleStartAt ? formatDateTime(request.cycleStartAt) : "jadwal yang tercantum di portal"}. Jawab melalui portal sebelum ${formatDateTime(offer.deadlineAt)}. Alasan: slot kosong diteruskan ke pemohon berikutnya sesuai urutan prioritas.`);
          return <li key={offer.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4"><div><p className="font-semibold text-orange-950">{request?.code} · {request?.farmerName}</p><p className="mt-1 text-sm text-orange-900">Tenggat {formatDateTime(offer.deadlineAt)}</p><p className="mt-1 flex items-center gap-1.5 text-sm font-bold tabular-nums text-orange-950"><Clock3 className="size-4" aria-hidden="true" />{minutes}:{String(seconds).padStart(2, "0")}</p></div><a href={`https://wa.me/${whatsappPhone(request?.phone ?? "")}?text=${waText}`} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center gap-2 rounded-button bg-green-900 px-3 text-sm font-semibold text-white"><MessageCircle className="size-4" aria-hidden="true" />Siapkan WhatsApp</a></li>;
        })}</ul>}
      </section>

      {openCycles.length ? <section className="rounded-card border border-line bg-paper p-5"><div className="flex items-center gap-2"><RefreshCw className="size-5 text-green-700" aria-hidden="true" /><h2 className="text-xl text-green-900">Slot yang baru dilepas</h2></div><p className="mt-1 text-sm text-ink-600">Pilih tawarkan bila daftar kandidat berubah atau belum ada kandidat yang siap sebelumnya.</p><ul className="mt-4 space-y-2">{openCycles.map((cycle) => <li key={cycle.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-green-50 p-3"><span><strong className="block text-sm text-green-950">{cycle.machineName} · {formatDateTime(cycle.startAt)}</strong><span className="text-xs text-ink-600">{formatKg(cycle.capacityKg)} · berakhir {formatDateTime(cycle.endAt)}</span></span><button type="button" onClick={() => createOffer(cycle.id)} className="min-h-11 rounded-button border border-line bg-paper px-3 text-sm font-semibold text-green-900">Tawarkan slot</button></li>)}</ul></section> : null}

      <section className="rounded-card border border-line bg-paper p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl text-green-900">Urutan daftar tunggu</h2><p className="mt-1 text-sm text-ink-600">Kandidat tanpa ukur kadar air belum dapat diperingkat atau menerima tawaran.</p></div><Link href="/operator/jadwal" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-800 hover:underline">Kembali ke jadwal <ArrowRight className="size-4" aria-hidden="true" /></Link></div>
        {waitingRequests.length === 0 ? <p className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-ink-600">Belum ada permohonan dalam daftar tunggu.</p> : <ol className="mt-4 space-y-2">{waitingRequests.map((request) => {
          const entry = ranked.find((item) => item.lot.id === request.id);
          const readiness = new Date(request.readyAt).getTime() <= now ? "Siap kirim" : `Siap ${formatDateTime(request.readyAt)}`;
          return <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3"><div><p className="font-mono text-xs font-semibold text-green-800">{entry ? `#${entry.rank} · ` : "Belum berperingkat · "}{request.code}</p><p className="mt-1 text-sm font-semibold text-ink-900">{request.farmerName} · {request.village}</p><p className="mt-1 text-xs text-ink-600">{formatKg(request.actualWeightKg ?? request.estWeightKg)} · {readiness}{request.moisturePct == null ? " · perlu ukur KA" : ` · KA ${request.moisturePct}%`}</p></div><div className="flex items-center gap-2">{request.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}{entry ? <RiskChip risk={entry.risk} size="sm" /> : null}</div></li>;
        })}</ol>}
      </section>

      <p className="rounded-card border border-line bg-green-100 p-4 text-xs leading-relaxed text-ink-600">Tawaran slot menyimpan pemohon, waktu ditawarkan, tenggat, serta hasil diterima/ditolak/kedaluwarsa pada riwayat demo. Operator menekan tombol WhatsApp untuk mengirim pesan.</p>
    </div>
  );
}
