import { Wheat } from "lucide-react";
import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 rounded-button focus-visible:outline-offset-4"
      aria-label="GABAHSIAGA-ID — Beranda"
    >
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-[13px] bg-green-900 text-paper"
      >
        <Wheat className="size-5" strokeWidth={1.75} />
      </span>
      <span className="leading-tight">
        <span className="block font-serif text-[1.05rem] font-semibold text-green-900">
          GABAHSIAGA-ID
        </span>
        <span className="hidden text-[0.68rem] text-ink-600 sm:block">
          Koordinasi Pengeringan Gabah
        </span>
      </span>
    </Link>
  );
}
