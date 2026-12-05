import Link from "next/link";
import { ArrowRight, CalendarClock, MapPin, Scale } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { RiskChip, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { formatKg, formatDate, type DemoRequest } from "@/lib/domain/requests";

export function RequestCard({
  request,
  href,
  showFarmer = false,
}: {
  request: DemoRequest;
  href: string;
  showFarmer?: boolean;
}) {
  return (
    <Link
      href={href}
      className="block rounded-card border border-line bg-paper p-4 transition-colors hover:border-green-500/50 hover:bg-green-50 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
            {request.code}
          </p>
          <p className="mt-1 truncate text-lg font-semibold text-ink-900">
            {showFarmer ? request.farmerName : `Permohonan ${request.village}`}
          </p>
        </div>
        <StatusBadge status={request.status} size="sm" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-600">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden="true" />
          {request.village}
        </span>
        <span className="inline-flex items-center gap-1">
          <Scale className="size-3.5" aria-hidden="true" />
          ±{formatKg(request.estWeightKg)}
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          Diajukan {formatDate(request.createdAt)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {request.risk ? <RiskChip risk={request.risk} size="sm" /> : null}
          {request.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}
          {!request.risk && !request.isSmallFarmer ? (
            <span className="text-xs text-ink-600">Menunggu pemeriksaan operator</span>
          ) : null}
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-green-700">
          Lihat status
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
