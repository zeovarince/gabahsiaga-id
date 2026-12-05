"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, LogOut, Menu, Plus, X } from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/brand";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import { logoutAction } from "@/lib/auth/actions";
import { ROLE_LABEL, type DemoUser } from "@/lib/auth/demo-users";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
  { href: "/solusi", label: "Solusi" },
  { href: "/cara-kerja", label: "Cara Kerja" },
  { href: "/prioritas", label: "Prioritas" },
  { href: "/dasbor", label: "Dasbor" },
  { href: "/faq", label: "FAQ" },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader({ user }: { user: DemoUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Brand />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={`rounded-button px-3 py-2 text-sm font-medium transition-colors ${
                isActive(pathname, item.href)
                  ? "bg-green-100 text-green-900"
                  : "text-ink-600 hover:bg-green-50 hover:text-green-900"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <InstallAppButton className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-line px-3 py-2 text-sm font-semibold text-green-900 hover:bg-green-50" />
          {user ? (
            <>
              <span className="max-w-44 truncate text-right text-xs text-ink-600">
                {user.name} · {ROLE_LABEL[user.role]}
              </span>
              <form action={logoutAction}>
                <button type="submit" className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-line px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-50">
                  <LogOut className="size-4" aria-hidden="true" />
                  Keluar
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/masuk"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-line px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-50"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Masuk
            </Link>
          )}
          <Link
            href="/ajukan"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-button bg-green-900 px-4 py-2 text-sm font-semibold text-paper hover:bg-green-700"
          >
            <Plus className="size-4" aria-hidden="true" />
            Ajukan Pengeringan
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className="inline-grid size-12 place-items-center rounded-button border border-line text-green-900 lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div id="menu-mobile" className="border-t border-line bg-paper lg:hidden">
          <nav aria-label="Navigasi utama (mobile)" className="mx-auto grid max-w-6xl gap-1 px-4 py-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={`min-h-12 rounded-button px-3 py-3 text-base font-medium ${
                  isActive(pathname, item.href)
                    ? "bg-green-100 text-green-900"
                    : "text-ink-900 hover:bg-green-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid gap-2 border-t border-line pt-4">
              <InstallAppButton className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line px-4 py-3 font-semibold text-green-900" />
              {user ? (
                <>
                  <p className="px-2 text-center text-sm text-ink-600">{user.name} · {ROLE_LABEL[user.role]}</p>
                  <form action={logoutAction}>
                    <button type="submit" onClick={() => setOpen(false)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button border border-line px-4 py-3 font-semibold text-green-900">
                      <LogOut className="size-4" aria-hidden="true" />
                      Keluar
                    </button>
                  </form>
                </>
              ) : (
                <Link
                  href="/masuk"
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line px-4 py-3 font-semibold text-green-900"
                >
                  <LogIn className="size-4" aria-hidden="true" />
                  Masuk
                </Link>
              )}
              <Link
                href="/ajukan"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-4 py-3 font-semibold text-paper"
              >
                <Plus className="size-4" aria-hidden="true" />
                Ajukan Pengeringan
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
