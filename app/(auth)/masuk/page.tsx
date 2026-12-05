import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { getSession, safeNextPath } from "@/lib/auth/session";
import { roleHome } from "@/lib/auth/demo-users";

export const instant = false;

export const metadata: Metadata = {
  title: "Masuk — GABAHSIAGA-ID",
  description: "Masuk ke portal petani, Gapoktan, operator, atau admin dengan nomor HP dan kode OTP.",
};

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next) ?? "";
  const session = await getSession();

  if (session) {
    redirect(nextPath || roleHome(session.role));
  }

  return (
    <div className="rounded-card border border-line bg-paper p-5 shadow-soft sm:p-7">
      <p className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-900">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        Masuk tanpa kata sandi
      </p>
      <h1 className="mt-3 text-3xl text-green-900">Masuk ke Portal</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-600">
        Masukkan nomor HP. Kami akan mengirim kode verifikasi. Satu akun dapat
        membuka portal sesuai peran yang terdaftar.
      </p>

      <div className="mt-6">
        <LoginForm nextPath={nextPath} error={params.error} />
      </div>

      <p className="mt-5 text-center text-sm text-ink-600">
        Belum punya akun?{" "}
        <Link href="/petani/ajukan" className="font-semibold text-green-700 hover:underline">
          Ajukan sebagai petani baru
        </Link>
      </p>
    </div>
  );
}
