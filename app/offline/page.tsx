import Link from "next/link";
import { CloudOff, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <section className="w-full max-w-lg rounded-card border border-line bg-paper p-7 text-center shadow-soft sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-green-100 text-green-900">
          <CloudOff className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-green-700">Mode offline</p>
        <h1 className="mt-2 text-3xl text-green-900">Koneksi sedang terputus</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">
          Draf pengajuan yang tersimpan di perangkat tetap aman. Sambungkan kembali internet untuk membuka halaman dan mengirim perubahan.
        </p>
        <Link href="/" className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-5 font-semibold text-paper hover:bg-green-700">
          <RefreshCw className="size-4" aria-hidden="true" />
          Coba lagi
        </Link>
      </section>
    </main>
  );
}
