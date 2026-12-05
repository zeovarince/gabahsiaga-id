import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { RequestList } from "@/components/portal/request-list";

export const metadata: Metadata = {
  title: "Permohonan Anggota — GABAHSIAGA-ID",
  description: "Permohonan pengeringan anggota Gapoktan beserta statusnya.",
};

export default function GapoktanPermohonanPage() {
  return (
    <div>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl text-green-900 sm:text-3xl">Permohonan Anggota</h1>
          <p className="mt-1 text-sm text-ink-600">
            Semua permohonan anggota dan yang diajukan dengan pendampingan.
          </p>
        </div>
        <Link
          href="/gapoktan/ajukan"
          className="inline-flex min-h-11 items-center gap-2 rounded-button bg-green-900 px-4 py-2.5 text-sm font-semibold text-paper hover:bg-green-700"
        >
          <FilePlus2 className="size-4" aria-hidden="true" />
          Ajukan baru
        </Link>
      </header>
      <RequestList scope="gapoktan" basePath="/gapoktan" />
    </div>
  );
}
