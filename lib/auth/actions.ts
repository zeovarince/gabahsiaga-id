"use server";

import { redirect } from "next/navigation";
import {
  DEMO_OTP,
  isValidPhone,
  normalizePhone,
  resolveDemoUser,
  roleHome,
} from "./demo-users";
import {
  clearPendingLogin,
  clearSession,
  readPendingLogin,
  safeNextPath,
  savePendingLogin,
  setSession,
} from "./session";

function withParam(path: string, key: string, value: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}${key}=${encodeURIComponent(value)}`;
}

/**
 * Langkah 1: validasi nomor HP, simpan sebagai pending login bertanda tangan,
 * lalu arahkan ke layar OTP. Nomor tidak ditaruh di URL agar tidak bocor ke log.
 */
export async function startLogin(formData: FormData): Promise<void> {
  const phoneRaw = String(formData.get("phone") ?? "");
  const next = safeNextPath(String(formData.get("next") ?? "")) ?? "";

  if (!isValidPhone(phoneRaw)) {
    redirect(withParam("/masuk", "error", "phone"));
  }

  await savePendingLogin(normalizePhone(phoneRaw), next);
  redirect(withParam("/verifikasi", "sent", "1"));
}

/**
 * Langkah 2: verifikasi OTP demo. Kode tetap `123456` selama mode demo;
 * pada produksi, verifikasi dilakukan Supabase Auth + penyedia SMS.
 */
export async function verifyOtp(formData: FormData): Promise<void> {
  const pending = await readPendingLogin();
  if (!pending) {
    redirect(withParam("/masuk", "error", "expired"));
  }

  const otp = String(formData.get("otp") ?? "").trim();
  if (otp !== DEMO_OTP) {
    redirect(withParam("/verifikasi", "error", "otp"));
  }

  const user = resolveDemoUser(pending.phone);
  await setSession(user);
  await clearPendingLogin();

  const next = safeNextPath(pending.next);
  redirect(next ?? roleHome(user.role));
}

export async function resendOtp(): Promise<void> {
  const pending = await readPendingLogin();
  if (!pending) {
    redirect(withParam("/masuk", "error", "expired"));
  }
  await savePendingLogin(pending.phone, pending.next);
  redirect(withParam("/verifikasi", "sent", "2"));
}

export async function cancelLogin(): Promise<void> {
  await clearPendingLogin();
  redirect("/masuk");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  await clearPendingLogin();
  redirect("/");
}
