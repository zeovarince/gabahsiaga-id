"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  CircleHelp,
  Clock,
  FileText,
  Info,
  MapPin,
  MessageCircle,
  Scale,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useDemoMembers, useDemoRequests } from "@/components/portal/demo-hooks";
import { useSessionUser } from "@/components/portal/session-context";
import { RiskChip, SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { StatusBadge, StatusTimeline } from "@/components/ui/status-badge";
import { normalizePhone } from "@/lib/auth/demo-users";
import { cancelRequest, confirmRequest, respondToSlotOffer } from "@/lib/demo/store";
import {
  formatDate,
  formatDateTime,
  formatKg,
  formatRupiah,
  formatTime,
} from "@/lib/domain/requests";
import { ACTIVE_STATUSES, getStatusMeta } from "@/lib/domain/status";
import { assessLots, explainTurn, rankLots } from "@/lib/scheduling";
import { loadAdminSettings } from "@/lib/demo/admin";

export function RequestDetail({
  requestId,
  role,
  basePath,
}: {
  requestId: string;
  role: "petani" | "gapoktan";
  basePath: "/petani" | "/gapoktan";
}) {
  const user = useSessionUser();
  const requests = useDemoRequests();
  const request = requests === null ? undefined : requests.find((item) => item.id === requestId) ?? null;
  const members = useDemoMembers();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (requests === null || members === null) {
    return (
      <div className="space-y-3" aria-hidden="true">
        <div className="h-24 animate-pulse rounded-card border border-line bg-paper" />
        <div className="h-72 animate-pulse rounded-card border border-line bg-paper" />
      </div>
    );
  }

  if (request == null) {
    return <RequestNotFound basePath={basePath} />;
  }

  const allowed =
    role === "gapoktan"
      ? Boolean(request.assistedBy) ||
        members.some(
          (member) => normalizePhone(member.phone) === normalizePhone(request.phone),
        )
      : request.createdBy === user.name ||
        normalizePhone(request.phone) === normalizePhone(user.phone);

  if (!allowed) {
    return <RequestNotFound basePath={basePath} />;
  }

  const meta = getStatusMeta(request.status);
  const canConfirm = request.status === "terjadwal";
  const canCancel = !["selesai", "dibatalkan", "berjalan"].includes(request.status);
  const actions = request.timeline;
  // Simpan sebagai const baru agar TypeScript mempertahankan narrowing
  // di dalam handler yang dideklarasikan belakangan.
  const currentRequest = request;
  const rankable = requests.flatMap((item) => {
    if (!ACTIVE_STATUSES.includes(item.status) || item.moisturePct == null) return [];
    const harvestDoneAt = new Date(item.harvestDoneAt ?? item.harvestPlanAt);
    const arrivedAt = new Date(item.arrivedAt ?? item.createdAt);
    if (!Number.isFinite(harvestDoneAt.getTime()) || !Number.isFinite(arrivedAt.getTime())) return [];
    const lot = {
      id: item.id,
      code: item.code,
      farmerName: item.farmerName,
      moisturePct: item.moisturePct,
      harvestDoneAt,
      arrivedAt,
      isSmallFarmer: item.isSmallFarmer,
      weightKg: item.actualWeightKg ?? item.estWeightKg,
      traceable: true,
    };
    return [{ lot, isSmallFarmer: item.isSmallFarmer }];
  });
  const activeConfig = loadAdminSettings();
  const assessed = assessLots(rankable.map((item) => item.lot), {
    version: activeConfig.version,
    moistHighPct: activeConfig.risk.moistHighPct,
    moistMedPct: activeConfig.risk.moistMedPct,
    hoursHigh: activeConfig.risk.hoursHigh,
    hoursMed: activeConfig.risk.hoursMed,
  }, new Date()).assessed;
  const turn = explainTurn(request.id, rankLots(assessed));

  function handleConfirm() {
    const updated = confirmRequest(currentRequest.id, user.name);
    setFeedback(
      updated?.status === "terkonfirmasi"
        ? "Giliran berhasil dikonfirmasi. Datang sesuai jadwal."
        : "Permohonan ini tidak menunggu konfirmasi.",
    );
  }

  function handleCancel() {
    const updated = cancelRequest(
      currentRequest.id,
      "Dibatalkan oleh pemohon dari portal.",
      user.name,
    );
    setConfirmCancel(false);
    setFeedback(
      updated ? "Permohonan dibatalkan. Giliran akan ditawarkan ke pemohon lain." : null,
    );
  }

  function handleOfferResponse(accepted: boolean) {
    if (!currentRequest.offerId) return;
    const updated = respondToSlotOffer(currentRequest.offerId, accepted, user.name);
    setFeedback(accepted
      ? "Tawaran giliran diterima. Jadwal Anda sudah dikonfirmasi."
      : "Tawaran giliran dilepas dan akan diteruskan ke pemohon berikutnya.");
    if (!updated) setFeedback("Tawaran sudah berakhir. Periksa status terbaru atau hubungi operator.");
  }

  const waMessage = encodeURIComponent(
    `Halo, saya ${user.name}. Saya ingin menanyakan permohonan ${request.code} untuk ${request.village}. Terima kasih.`,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`${basePath}/permohonan`}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-green-700 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Semua permohonan
        </Link>
        <SimBadge label="Data demo" />
      </div>

      {feedback ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-card border border-green-500/30 bg-success-bg p-3 text-sm font-medium text-green-900"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {feedback}
        </p>
      ) : null}

      <section className="rounded-card border border-line bg-paper p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-sm font-semibold text-green-700">{request.code}</p>
            <h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">
              Status Permohonan
            </h1>
            <p className="mt-1 text-sm text-ink-600">
              {role === "gapoktan" ? `${request.farmerName} · ` : ""}
              {request.village} · diajukan {formatDate(request.createdAt)}
            </p>
          </div>
          <StatusBadge status={request.status} />
        </div>
        <p className="mt-3 rounded-xl bg-green-50 p-3 text-sm text-ink-600">
          {meta.description}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-paper p-4">
            <p className="text-xs text-ink-600">Perkiraan berat</p>
            <p className="mt-1 text-lg font-bold text-green-900">
              {formatKg(request.estWeightKg)}
            </p>
            {request.actualWeightKg ? (
              <p className="mt-1 text-xs text-ink-600">
                Berat aktual {formatKg(request.actualWeightKg)}
              </p>
            ) : null}
          </div>
          <div className="rounded-xl border border-line bg-paper p-4">
            <p className="text-xs text-ink-600">{request.finalCostIdr != null ? "Biaya hasil timbang" : "Perkiraan biaya"}</p>
            <p className="mt-1 text-lg font-bold text-green-900">
              {formatRupiah(request.finalCostIdr ?? request.estCostIdr)}
            </p>
            <p className="mt-1 text-xs text-ink-600">{request.finalCostIdr != null ? "Dihitung dari berat aktual." : "Dikonfirmasi setelah timbang."}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {request.risk ? <RiskChip risk={request.risk} /> : null}
          {request.isSmallFarmer ? <SmallFarmerBadge /> : null}
          {request.assistedBy ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-900">
              <UserRound className="size-4" aria-hidden="true" />
              Didampingi {request.assistedBy}
            </span>
          ) : null}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.85fr]">
        <section className="rounded-card border border-line bg-paper p-5">
          <h2 className="text-xl text-green-900">Perjalanan permohonan</h2>
          <div className="mt-4">
            <StatusTimeline status={request.status} />
          </div>
          <p className="mt-2 rounded-xl bg-green-50 p-3 text-xs text-ink-600">
            Setiap perubahan status dicatat sebagai riwayat. Pada produksi,
            catatan ini masuk ke audit log yang tidak dapat diubah.
          </p>
        </section>

        <div className="space-y-4">
          <section className="rounded-card border border-line bg-paper p-5">
            <h2 className="flex items-center gap-2 text-lg text-green-900">
              <Clock className="size-5 text-green-700" aria-hidden="true" />
              Giliran Anda
            </h2>
            {request.cycleStartAt ? (
              <div className="mt-3 space-y-2 text-sm">
                <p className="flex items-start gap-2">
                  <CalendarClock className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
                  <span>
                    <span className="block text-xs text-ink-600">Mulai</span>
                    <strong className="text-ink-900">{formatDateTime(request.cycleStartAt)}</strong>
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
                  <span>
                    <span className="block text-xs text-ink-600">Perkiraan selesai</span>
                    <strong className="text-ink-900">{formatDateTime(request.cycleEndAt)}</strong>
                  </span>
                </p>
                <p className="text-xs text-ink-600">
                  Datang sekitar 30 menit sebelum jadwal. Bila berubah, operator
                  wajib memberi alasan.
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-ink-600">
                Giliran belum disusun. Operator akan mengukur kadar air dan
                menetapkan urutan setelah gabah tiba.
              </p>
            )}
          </section>

          <section className="rounded-card border border-line bg-paper p-5">
            <h2 className="flex items-center gap-2 text-lg text-green-900">
              <Scale className="size-5 text-green-700" aria-hidden="true" />
              Kondisi gabah
            </h2>
            {request.risk ? (
              <>
                <div className="mt-3">
                  <RiskChip risk={request.risk} />
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-ink-600">
                  {(request.riskReasons ?? []).map((reason) => (
                    <li key={reason} className="flex items-start gap-2">
                      <span aria-hidden="true" className="mt-0.5 text-green-700">
                        •
                      </span>
                      {reason}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink-600">
                  Kadar air terukur: {request.moisturePct?.toLocaleString("id-ID")}%.
                </p>
              </>
            ) : (
              <p className="mt-2 flex items-start gap-2 text-sm text-ink-600">
                <Info className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
                Kadar air belum diukur. Risiko baru bisa dinilai setelah operator
                menerima gabah.
              </p>
            )}
            {request.finalMoisturePct ? (
              <div className="mt-3 rounded-xl bg-success-bg p-3 text-sm text-green-900">
                <p className="font-semibold">
                  Kadar air akhir {request.finalMoisturePct.toLocaleString("id-ID")}%
                </p>
                <p className="mt-0.5 text-xs">
                  Selesai {formatDateTime(request.cycleEndAt)}.
                </p>
              </div>
            ) : null}
          </section>
        </div>
      </div>

      <section className="rounded-card border border-line bg-green-100 p-5">
        <h2 className="flex items-center gap-2 text-xl text-green-900">
          <CircleHelp className="size-5" aria-hidden="true" />
          Mengapa giliran saya?
        </h2>
        <p className="mt-2 text-sm text-ink-600">
          Urutan ditentukan berurutan: risiko mutu, status petani kecil pada
          risiko yang sama, lama sejak panen selesai, lalu waktu tiba. Cuaca
          tidak masuk penilaian ini.
        </p>
        <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {[
            "Risiko Tinggi didahulukan dari Sedang dan Rendah.",
            "Pada risiko sama, petani kecil terverifikasi lebih dulu.",
            "Yang lebih lama menunggu sejak panen didahulukan.",
            "Jika masih sama, yang tiba lebih dulu didahulukan.",
          ].map((item, index) => (
            <li key={item} className="flex items-start gap-2 rounded-xl bg-paper p-3">
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full bg-green-900 text-xs font-bold text-paper"
              >
                {index + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>
        {request.riskReasons && request.riskReasons.length > 0 ? (
          <p className="mt-3 rounded-xl bg-paper p-3 text-sm text-ink-600">
            <strong className="text-ink-900">Alasan risiko saat ini: </strong>
            {request.riskReasons.join("; ")}.
          </p>
        ) : null}
        {turn ? (
          <p className="mt-3 rounded-xl border border-green-200 bg-paper p-3 text-sm text-ink-800">
            <strong>Posisi antrean saat ini: {turn.rank} dari {turn.total} lot terukur.</strong>
            <span className="mt-1 block">{turn.text}</span>
          </p>
        ) : request.skippedReason ? (
          <p className="mt-3 rounded-xl border border-orange-200 bg-paper p-3 text-sm text-orange-950">
            <strong>Giliran ditunda.</strong> {request.skippedReason}
          </p>
        ) : null}
        <p className="mt-3 text-xs text-ink-600">
          Peringkat adalah rekomendasi. Operator mengesahkan giliran dengan
          mempertimbangkan kapasitas mesin dan kecocokan muatan.
        </p>
      </section>

      {canConfirm || canCancel ? (
        <section className="rounded-card border border-line bg-paper p-5">
          <h2 className="text-xl text-green-900">Tindakan</h2>
          <p className="mt-1 text-sm text-ink-600">
            Konfirmasi bila Anda bisa datang. Batalkan bila tidak bisa agar
            giliran bisa dipakai pemohon lain.
          </p>

          {canConfirm && request.offerId ? (
            <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-4">
              <p className="font-semibold text-orange-950">Ada tawaran slot pengganti</p>
              <p className="mt-1 text-sm text-orange-900">Batas jawaban {formatDateTime(request.confirmBy)}. Bila tidak dijawab, tawaran diteruskan otomatis.</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button type="button" onClick={() => handleOfferResponse(true)} className="min-h-12 rounded-button bg-green-900 px-4 py-3 font-semibold text-white">Ambil giliran</button>
                <button type="button" onClick={() => handleOfferResponse(false)} className="min-h-12 rounded-button border border-line bg-paper px-4 py-3 font-semibold text-ink-900">Lepas slot</button>
              </div>
            </div>
          ) : canConfirm ? (
            <button
              type="button"
              onClick={handleConfirm}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700 sm:w-auto"
            >
              <BadgeCheck className="size-5" aria-hidden="true" />
              Konfirmasi giliran
            </button>
          ) : null}

          {canCancel ? (
            <div className="mt-4 border-t border-line pt-4">
              {!confirmCancel ? (
                <button
                  type="button"
                  onClick={() => setConfirmCancel(true)}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button border border-risk-high/30 bg-paper px-5 py-3 font-semibold text-risk-high hover:bg-risk-high-bg sm:w-auto"
                >
                  <XCircle className="size-5" aria-hidden="true" />
                  Batalkan / tidak bisa hadir
                </button>
              ) : (
                <div
                  role="group"
                  aria-label="Konfirmasi pembatalan"
                  className="rounded-xl border border-risk-high/30 bg-risk-high-bg p-4"
                >
                  <p className="flex items-center gap-2 font-semibold text-risk-high">
                    <AlertTriangle className="size-5" aria-hidden="true" />
                    Batalkan giliran?
                  </p>
                  <p className="mt-1 text-sm text-risk-high/90">
                    Slot Anda akan ditawarkan ke pemohon lain. Tindakan ini
                    tercatat di riwayat.
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-risk-high px-5 py-3 font-semibold text-paper hover:opacity-90"
                    >
                      Ya, batalkan
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCancel(false)}
                      className="inline-flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-5 py-3 font-semibold text-ink-900 hover:bg-green-50"
                    >
                      Tidak, kembali
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="rounded-card border border-line bg-paper p-5">
        <h2 className="text-xl text-green-900">Riwayat catatan</h2>
        <ol className="mt-4 space-y-4">
          {actions.map((event) => (
            <li key={event.id} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-1.5 grid size-7 shrink-0 place-items-center rounded-full bg-green-100 text-xs font-bold text-green-900"
              >
                •
              </span>
              <div className="min-w-0 border-b border-line pb-3 last:border-0 last:pb-0">
                <p className="text-sm font-semibold text-ink-900">{event.label}</p>
                <p className="text-xs text-ink-600">
                  {formatDateTime(event.at)} · {event.actor}
                </p>
                {event.note ? (
                  <p className="mt-1 rounded-lg bg-green-50 px-2.5 py-1.5 text-xs text-ink-600">
                    {event.note}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3 rounded-card border border-line bg-green-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-green-900">Butuh bantuan?</p>
          <p className="mt-1 text-sm text-ink-600">
            Hubungi koordinator Gapoktan atau operator pengering di lokasi.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <a
            href={`https://wa.me/?text=${waMessage}`}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-paper px-4 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Tanya lewat WhatsApp
          </a>
          <Link
            href="/faq"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            Baca FAQ
          </Link>
        </div>
      </section>

      <p className="flex items-start gap-2 px-1 text-xs leading-relaxed text-ink-600">
        <MapPin className="mt-0.5 size-3.5 shrink-0 text-green-700" aria-hidden="true" />
        Lokasi presisi dan nomor HP tidak ditampilkan di halaman publik. Halaman
        portal ini hanya untuk pemohon dan pendamping.
      </p>
      <p className="text-xs text-ink-600">
        Terakhir diperbarui {formatTime(request.updatedAt)} · {formatDate(request.updatedAt)}
      </p>
    </div>
  );
}

function RequestNotFound({ basePath }: { basePath: "/petani" | "/gapoktan" }) {
  return (
    <div className="rounded-card border border-line bg-paper p-6 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-waiting-bg text-waiting">
        <FileText className="size-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl text-green-900">Permohonan tidak ditemukan</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
        Permohonan mungkin tersimpan di perangkat lain, atau nomor permohonan
        tidak cocok dengan akun ini.
      </p>
      <Link
        href={`${basePath}/permohonan`}
        className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
        Kembali ke daftar
      </Link>
    </div>
  );
}
