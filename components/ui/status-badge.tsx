import {
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileText,
  Gauge,
  Hourglass,
  PackageCheck,
  PlayCircle,
  Send,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  getStatusMeta,
  TIMELINE_STEPS,
  type RequestStatus,
  type StatusTone,
} from "@/lib/domain/status";

const toneStyles: Record<StatusTone, string> = {
  neutral: "bg-waiting-bg text-waiting",
  muted: "bg-waiting-bg text-[#6B6B6B]",
  info: "bg-scheduled-bg text-scheduled",
  warning: "bg-risk-med-bg text-risk-med",
  danger: "bg-risk-high-bg text-risk-high",
  success: "bg-success-bg text-green-900",
  scheduled: "bg-scheduled-bg text-scheduled",
  running: "bg-risk-low-bg text-risk-low",
};

const icons: Record<RequestStatus, ReactNode> = {
  draft: <FileText className="size-4" aria-hidden="true" />,
  diajukan: <Send className="size-4" aria-hidden="true" />,
  menunggu_penerimaan: <Clock className="size-4" aria-hidden="true" />,
  diterima: <PackageCheck className="size-4" aria-hidden="true" />,
  dinilai: <Gauge className="size-4" aria-hidden="true" />,
  terjadwal: <CalendarCheck className="size-4" aria-hidden="true" />,
  terkonfirmasi: <BadgeCheck className="size-4" aria-hidden="true" />,
  daftar_tunggu: <Hourglass className="size-4" aria-hidden="true" />,
  berjalan: <PlayCircle className="size-4" aria-hidden="true" />,
  selesai: <CheckCircle2 className="size-4" aria-hidden="true" />,
  terlewati: <TriangleAlert className="size-4" aria-hidden="true" />,
  dibatalkan: <XCircle className="size-4" aria-hidden="true" />,
};

export function StatusBadge({
  status,
  size = "md",
}: {
  status: RequestStatus;
  size?: "sm" | "md";
}) {
  const meta = getStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${toneStyles[meta.tone]} ${
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm"
      }`}
    >
      {icons[status]}
      {meta.label}
    </span>
  );
}

export function StatusTimeline({ status }: { status: RequestStatus }) {
  const meta = getStatusMeta(status);
  const currentStep = meta.step;

  if (status === "dibatalkan") {
    return (
      <div className="rounded-card border border-line bg-waiting-bg p-4">
        <p className="flex items-center gap-2 font-semibold text-ink-900">
          <XCircle className="size-5" aria-hidden="true" />
          Permohonan dibatalkan
        </p>
        <p className="mt-1 text-sm text-ink-600">
          Giliran dilepas agar dapat ditawarkan kepada pemohon lain.
        </p>
      </div>
    );
  }

  return (
    <ol className="space-y-0">
      {TIMELINE_STEPS.map((step, index) => {
        const reached = currentStep != null && step.step <= currentStep;
        const isCurrent = currentStep === step.step;
        return (
          <li key={step.step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold ${
                  reached
                    ? "border-green-700 bg-green-700 text-paper"
                    : "border-line bg-paper text-ink-600"
                }`}
                aria-hidden="true"
              >
                {reached ? "✓" : step.step + 1}
              </span>
              {index < TIMELINE_STEPS.length - 1 ? (
                <span
                  className={`h-8 w-0.5 ${reached ? "bg-green-700" : "bg-line"}`}
                  aria-hidden="true"
                />
              ) : null}
            </div>
            <div className="pb-5">
              <p
                className={`text-sm font-semibold ${
                  isCurrent ? "text-green-900" : "text-ink-900"
                }`}
              >
                {step.label}
                {isCurrent ? (
                  <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-[0.68rem] text-green-900">
                    sekarang
                  </span>
                ) : null}
              </p>
              {isCurrent ? (
                <p className="mt-0.5 text-sm text-ink-600">{meta.description}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
