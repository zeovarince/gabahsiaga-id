import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/brand";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-green-50">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Brand />
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-button px-3 py-2 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Beranda
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <footer className="border-t border-line bg-paper">
        <p className="mx-auto max-w-5xl px-4 py-4 text-xs leading-relaxed text-ink-600 sm:px-6">
          Mode demo. Autentikasi produksi memakai Supabase Auth + OTP SMS.
          Jangan gunakan nomor atau data pribadi nyata di lingkungan demo.
        </p>
      </footer>
    </div>
  );
}
