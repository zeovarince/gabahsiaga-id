import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowRight, Info, KeyRound, MessageSquareText } from "lucide-react";
import { cancelLogin, resendOtp, verifyOtp } from "@/lib/auth/actions";
import { DEMO_OTP } from "@/lib/auth/demo-users";
import { maskPhone } from "@/lib/auth/demo-users";
import { readPendingLogin } from "@/lib/auth/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Verifikasi Kode — GABAHSIAGA-ID",
  description: "Masukkan kode OTP untuk melanjutkan ke portal GABAHSIAGA-ID.",
};

const ERROR_TEXT: Record<string, string> = {
  otp: "Kode belum cocok. Periksa enam angka lalu coba lagi.",
  expired: "Sesi verifikasi habis. Silakan masuk lagi.",
};

export default async function VerifikasiPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const params = await searchParams;
  const pending = await readPendingLogin();

  if (!pending) {
    redirect("/masuk?error=expired");
  }

  const errorText = params.error ? ERROR_TEXT[params.error] : null;

  return (
    <div className="rounded-card border border-line bg-paper p-5 shadow-soft sm:p-7">
      <p className="inline-flex items-center gap-2 rounded-full bg-scheduled-bg px-3 py-1 text-xs font-semibold text-scheduled">
        <MessageSquareText className="size-3.5" aria-hidden="true" />
        Langkah 2 dari 2
      </p>
      <h1 className="mt-3 text-3xl text-green-900">Masukkan Kode Verifikasi</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-600">
        Kode dikirim ke nomor <strong className="text-ink-900">{maskPhone(pending.phone)}</strong>.
        Masukkan enam angka untuk melanjutkan.
      </p>

      {params.sent ? (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-green-100 p-3 text-sm text-ink-600">
          <Info className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
          Mode demo tidak mengirim SMS. Gunakan kode demo di bawah.
        </p>
      ) : null}

      {errorText ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl bg-risk-high-bg p-3 text-sm font-medium text-risk-high"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {errorText}
        </p>
      ) : null}

      <form action={verifyOtp} className="mt-5 space-y-4">
        <div>
          <label htmlFor="otp" className="block text-base font-semibold text-ink-900">
            Kode verifikasi
          </label>
          <div className="relative mt-2">
            <KeyRound
              className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-600"
              aria-hidden="true"
            />
            <input
              id="otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              aria-describedby="otp-help"
              placeholder="______"
              className="min-h-14 w-full rounded-button border border-line bg-green-50 py-3 pl-11 pr-3 text-2xl font-semibold tracking-[0.4em] text-ink-900 placeholder:text-ink-600/40"
            />
          </div>
          <p id="otp-help" className="mt-2 text-sm text-ink-600">
            Kode demo: <strong className="text-ink-900">{DEMO_OTP}</strong>. Pada
            produksi, kode berlaku terbatas dan dikirim lewat SMS.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 text-lg font-semibold text-paper hover:bg-green-700"
        >
          Verifikasi dan masuk
          <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <form action={resendOtp}>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-button px-2 text-sm font-semibold text-green-700 hover:underline"
          >
            Kirim ulang kode
          </button>
        </form>
        <form action={cancelLogin}>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-button px-2 text-sm font-semibold text-ink-600 hover:underline"
          >
            Ganti nomor
          </button>
        </form>
      </div>

      <p className="mt-4 text-center text-xs text-ink-600">
        Salah nomor?{" "}
        <Link href="/masuk" className="font-semibold text-green-700 hover:underline">
          Kembali ke halaman masuk
        </Link>
      </p>
    </div>
  );
}
