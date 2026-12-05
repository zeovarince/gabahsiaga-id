import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { roleHome, type DemoUser, type Role } from "./demo-users";

export interface SessionUser extends DemoUser {
  mode: "demo";
  iat: number;
}

const COOKIE_NAME = "gsi_session";
const PENDING_COOKIE = "gsi_pending_login";
const MAX_AGE_SECONDS = 60 * 60 * 8;
const PENDING_MAX_AGE_SECONDS = 60 * 10;

function sessionSecret(): string {
  return process.env.SESSION_SECRET ?? "gabahsiaga-demo-secret-change-me";
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

function encode(user: DemoUser): string {
  const session: SessionUser = { ...user, mode: "demo", iat: Date.now() };
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decode(raw: string | undefined): SessionUser | null {
  if (!raw) return null;
  const [payload, signature] = raw.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionUser;
    if (!parsed?.phone || !parsed?.role) return null;
    if (Date.now() - parsed.iat > MAX_AGE_SECONDS * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface PendingLogin {
  phone: string;
  next: string;
  iat: number;
}

interface PendingPayload {
  phone: string;
  next: string;
  iat: number;
}

function encodePending(pending: PendingPayload): string {
  const payload = Buffer.from(JSON.stringify(pending), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decodePending(raw: string | undefined): PendingPayload | null {
  if (!raw) return null;
  const [payload, signature] = raw.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as PendingPayload;
    if (!parsed?.phone) return null;
    if (Date.now() - parsed.iat > PENDING_MAX_AGE_SECONDS * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function savePendingLogin(phone: string, next: string): Promise<void> {
  const store = await cookies();
  store.set(
    PENDING_COOKIE,
    encodePending({ phone, next, iat: Date.now() }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: PENDING_MAX_AGE_SECONDS,
    },
  );
}

export async function readPendingLogin(): Promise<PendingLogin | null> {
  // `io()` menandai pembacaan waktu (expiry cookie) sebagai request-time,
  // sehingga tidak dianggap nilai tak stabil saat prerender Next 16.
  await io();
  const store = await cookies();
  return decodePending(store.get(PENDING_COOKIE)?.value);
}

export async function clearPendingLogin(): Promise<void> {
  const store = await cookies();
  store.delete(PENDING_COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  // Lihat catatan pada readPendingLogin: expiry memakai Date.now().
  await io();
  const store = await cookies();
  return decode(store.get(COOKIE_NAME)?.value);
}

export async function setSession(user: DemoUser): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encode(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function requireRole(roles: Role[], nextPath = "/"): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    redirect(`/masuk?next=${encodeURIComponent(nextPath)}`);
  }
  if (!roles.includes(session.role)) {
    redirect(roleHome(session.role));
  }
  return session;
}

export function safeNextPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}
