import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { RequestWizard } from "@/components/forms/request-wizard";
import { requireRole } from "@/lib/auth/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Ajukan untuk Anggota — GABAHSIAGA-ID",
  description: "Formulir pendampingan Gapoktan untuk mengajukan pengeringan atas nama anggota.",
};

export default async function GapoktanAjukanPage() {
  const session = await requireRole(["gapoktan"], "/gapoktan/ajukan");

  return (
    <div>
      <header className="mb-5">
        <Link
          href="/gapoktan"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-green-700 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Ringkasan Gapoktan
        </Link>
        <h1 className="mt-2 text-2xl text-green-900 sm:text-3xl">
          Ajukan untuk Anggota
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-600">
          Isi data anggota. Pengajuan tercatat sebagai pendampingan tanpa tahapan
          persetujuan tambahan.
        </p>
        <p className="mt-3 flex items-start gap-2 rounded-card border border-line bg-scheduled-bg p-3 text-sm text-scheduled">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Nomor HP anggota hanya dipakai untuk layanan dan tidak ditampilkan di
          halaman publik.
        </p>
      </header>

      <RequestWizard
        mode="gapoktan"
        actorName={session.name}
        actorPhone={session.phone}
        basePath="/gapoktan"
      />
    </div>
  );
}
