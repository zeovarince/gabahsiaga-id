"use client";

import { useState } from "react";
import { AlertCircle, ArrowRight, Smartphone, UserRound } from "lucide-react";
import { startLogin } from "@/lib/auth/actions";
import { DEMO_ACCOUNTS, ROLE_LABEL } from "@/lib/auth/demo-users";

const ERROR_TEXT: Record<string, string> = {
  phone: "Nomor HP belum benar. Contoh: 081200000001.",
  expired: "Waktu verifikasi habis. Silakan masukkan nomor lagi.",
  otp: "Kode OTP belum cocok. Coba lagi.",
};

export function LoginForm({
  nextPath,
  error,
}: {
  nextPath: string;
  error?: string;
}) {
  const [phone, setPhone] = useState("");
  const errorText = error ? ERROR_TEXT[error] : null;

  return (
    <div>
      <form action={startLogin} className="space-y-5">
        <input type="hidden" name="next" value={nextPath} />

        {errorText ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-risk-high-bg p-3 text-sm font-medium text-risk-high"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errorText}
          </p>
        ) : null}

        <div>
          <label htmlFor="phone" className="block text-base font-semibold text-ink-900">
            Nomor HP / WhatsApp
          </label>
          <p id="phone-help" className="mt-1 text-sm text-ink-600">
            Pakai nomor yang terdaftar di Gapoktan atau yang biasa Anda pakai.
          </p>
          <div className="relative mt-2">
            <Smartphone
              className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-600"
              aria-hidden="true"
            />
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              aria-describedby="phone-help"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Contoh: 081200000001"
              className="min-h-14 w-full rounded-button border border-line bg-green-50 py-3 pl-11 pr-3 text-lg text-ink-900 placeholder:text-ink-600/60"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 text-lg font-semibold text-paper hover:bg-green-700"
        >
          Lanjut ke verifikasi
          <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-8 rounded-card border border-line bg-paper p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-green-900">
          <UserRound className="size-4" aria-hidden="true" />
          Akun demo
        </p>
        <p className="mt-1 text-xs text-ink-600">
          Ketuk salah satu akun untuk mengisi nomor. Kode OTP demo:{" "}
          <strong className="text-ink-900">123456</strong>.
        </p>
        <div className="mt-3 grid gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.phone}
              type="button"
              onClick={() => setPhone(account.phone)}
              className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line bg-green-50 px-3 py-2 text-left hover:border-green-500/50 hover:bg-green-100"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink-900">
                  {account.name}
                </span>
                <span className="block text-xs text-ink-600">
                  {ROLE_LABEL[account.role]} · {account.phone}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-green-700">
                Isi
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
