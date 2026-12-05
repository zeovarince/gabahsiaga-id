"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  ClipboardCheck,
  FileSpreadsheet,
  FilePlus2,
  Gauge,
  Home,
  ListChecks,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { logoutAction } from "@/lib/auth/actions";
import { ROLE_LABEL, type DemoUser, type Role } from "@/lib/auth/demo-users";

interface NavItem {
  href: string;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
}

const NAV: Record<Role, NavItem[]> = {
  petani: [
    { href: "/petani", label: "Beranda", icon: Home },
    { href: "/petani/ajukan", label: "Ajukan", icon: FilePlus2 },
    { href: "/petani/permohonan", label: "Permohonan", icon: ClipboardList },
  ],
  gapoktan: [
    { href: "/gapoktan", label: "Ringkasan", icon: Home },
    { href: "/gapoktan/anggota", label: "Anggota", shortLabel: "Anggota", icon: Users },
    { href: "/gapoktan/verifikasi", label: "Verifikasi", shortLabel: "Verifikasi", icon: UserCheck },
    { href: "/gapoktan/ajukan", label: "Ajukan", icon: FilePlus2 },
    { href: "/gapoktan/permohonan", label: "Permohonan", shortLabel: "Permohonan", icon: ClipboardList },
  ],
  operator: [
    { href: "/operator", label: "Ikhtisar", icon: Gauge },
    { href: "/operator/penerimaan", label: "Penerimaan", icon: ClipboardCheck },
    { href: "/operator/jadwal", label: "Jadwal", icon: CalendarDays },
    { href: "/operator/daftar-tunggu", label: "Daftar tunggu", shortLabel: "Tunggu", icon: ListChecks },
    { href: "/operator/cadangan", label: "Cadangan", icon: FileSpreadsheet },
    { href: "/dasbor", label: "Dasbor Publik", shortLabel: "Dasbor", icon: BarChart3 },
  ],
  admin: [
    { href: "/admin", label: "Aturan & Evaluasi", shortLabel: "Aturan", icon: SlidersHorizontal },
    { href: "/dasbor", label: "Dasbor Publik", shortLabel: "Dasbor", icon: BarChart3 },
  ],
  pemantau: [{ href: "/dasbor", label: "Dasbor Transparansi", icon: Gauge }],
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/petani" || href === "/gapoktan") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PortalShell({
  user,
  children,
}: {
  user: DemoUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const items = NAV[user.role];
  const home = items[0]?.href ?? "/";
  const mobileItems = items.slice(0, 4);

  return (
    <div className="min-h-screen bg-green-50 pb-24 md:pb-0">
      <a
        href="#konten-portal"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-button focus:bg-green-900 focus:px-4 focus:py-2 focus:text-paper"
      >
        Lewati ke konten
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Brand href={home} />

          <nav aria-label="Navigasi portal" className="hidden items-center gap-1 md:flex">
            {items.map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-button px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-green-100 text-green-900"
                      : "text-ink-600 hover:bg-green-50 hover:text-green-900"
                  }`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="max-w-40 truncate text-sm font-semibold text-ink-900">
                {user.name}
              </p>
              <p className="text-xs text-ink-600">{ROLE_LABEL[user.role]}</p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button border border-line px-3 text-sm font-semibold text-ink-700 hover:bg-green-50 hover:text-green-900"
                aria-label="Keluar dari akun"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-line bg-green-900">
          <p className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-1.5 text-[0.7rem] leading-relaxed text-green-100 sm:px-6">
            <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Mode demo. Data contoh tersimpan di perangkat ini, bukan di server.</span>
          </p>
        </div>
      </header>

      <main id="konten-portal" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div
          className={`mx-auto grid max-w-md ${
            mobileItems.length >= 4
              ? "grid-cols-4"
              : mobileItems.length === 3
                ? "grid-cols-3"
                : "grid-cols-2"
          }`}
        >
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[0.7rem] font-semibold ${
                  active ? "text-green-900" : "text-ink-600"
                }`}
              >
                <span
                  className={`grid size-7 place-items-center rounded-full ${
                    active ? "bg-green-100" : ""
                  }`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {item.shortLabel ?? item.label}
              </Link>
            );
          })}
          {mobileItems.length < 4 ? (
            <div className="flex min-h-14 items-center justify-center px-1 py-2 text-[0.7rem] text-ink-600">
              <span className="text-center">{ROLE_LABEL[user.role]}</span>
            </div>
          ) : null}
        </div>
      </nav>
    </div>
  );
}
