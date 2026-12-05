import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { RequestWizard } from "@/components/forms/request-wizard";
import { requireRole } from "@/lib/auth/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Ajukan Pengeringan — GABAHSIAGA-ID",
  description:
    "Formulir empat langkah untuk mencatat rencana panen dan mengajukan pengeringan gabah.",
};

export default async function PetaniAjukanPage() {
  const session = await requireRole(["petani"], "/petani/ajukan");

  return (
    <div>
      <header className="mb-5">
        <Link
          href="/petani"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-green-700 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Beranda petani
        </Link>
        <h1 className="mt-2 text-2xl text-green-900 sm:text-3xl">
          Ajukan Pengeringan
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-600">
          Empat langkah singkat. Draf tersimpan di HP dan terkirim otomatis saat
          sinyal kembali.
        </p>
        <p className="mt-3 flex items-start gap-2 rounded-card border border-line bg-scheduled-bg p-3 text-sm text-scheduled">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Data tersimpan di perangkat ini selama mode demo. Jangan gunakan data
          pribadi nyata.
        </p>
      </header>

      <RequestWizard
        mode="petani"
        actorName={session.name}
        actorPhone={session.phone}
        basePath="/petani"
      />
    </div>
  );
}
