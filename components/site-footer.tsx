import Link from "next/link";
import { Wheat } from "lucide-react";

const NAV = [
  { href: "/tentang", label: "Tentang" },
  { href: "/solusi", label: "Solusi" },
  { href: "/cara-kerja", label: "Cara Kerja" },
  { href: "/prioritas", label: "Prioritas" },
  { href: "/kalkulator", label: "Kalkulator" },
  { href: "/dasbor", label: "Dasbor Transparansi" },
];

const BANTUAN = [
  { href: "/faq", label: "Pertanyaan umum" },
  { href: "/lacak", label: "Lacak permohonan" },
  { href: "/referensi", label: "Referensi" },
  { href: "/masuk", label: "Masuk ke portal" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-[13px] bg-green-900 text-paper"
            >
              <Wheat className="size-5" strokeWidth={1.75} />
            </span>
            <p className="font-serif text-lg font-semibold text-green-900">GABAHSIAGA-ID</p>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-600">
            Platform koordinasi pascapanen gabah berbasis risiko. Sistem
            merekomendasikan urutan; operator tetap memeriksa gabah dan
            mengesahkan giliran.
          </p>
          <p className="mt-4 text-xs text-ink-600">
            Prototipe fungsional. Data contoh selalu berlabel “Simulasi”.
          </p>
        </div>

        <nav aria-label="Tautan situs">
          <p className="text-sm font-semibold text-green-900">Jelajahi</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-600">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-green-900 hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Bantuan">
          <p className="text-sm font-semibold text-green-900">Bantuan</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-600">
            {BANTUAN.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-green-900 hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-ink-600">
            Butuh bantuan mengisi? Datangi koordinator Gapoktan setempat.
          </p>
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-ink-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 GABAHSIAGA-ID. Data prakiraan cuaca: BMKG.</p>
          <p>
            Nomor HP dan lokasi lahan tidak ditampilkan di halaman publik.
          </p>
        </div>
      </div>
    </footer>
  );
}
