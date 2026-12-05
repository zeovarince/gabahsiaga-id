"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Search, ShieldCheck, Sprout, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { useDemoMembers } from "@/components/portal/demo-hooks";
import { SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { maskPhone } from "@/lib/auth/demo-users";
import { formatDate } from "@/lib/domain/requests";
import { SMALL_FARMER_CRITERIA } from "@/lib/demo/seed";

export function GapoktanMembers() {
  const members = useDemoMembers();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!members) return [];
    const needle = query.trim().toLocaleLowerCase("id");
    if (!needle) return members;
    return members.filter((member) =>
      `${member.name} ${member.village} ${member.phone}`
        .toLocaleLowerCase("id")
        .includes(needle),
    );
  }, [members, query]);

  if (members === null) {
    return (
      <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-44 animate-pulse rounded-card border border-line bg-paper"
          />
        ))}
      </div>
    );
  }

  const smallCount = members.filter((member) => member.isSmallFarmer).length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-green-700">
            Anggota
          </p>
          <h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Daftar Anggota</h1>
          <p className="mt-1 text-sm text-ink-600">
            {members.length} anggota · {smallCount} petani kecil terverifikasi.
            Nomor HP ditampilkan sebagian.
          </p>
        </div>
        <SimBadge label="Data demo" />
      </header>

      <div className="rounded-card border border-line bg-green-100 p-4 text-sm text-ink-600">
        <p className="flex items-center gap-2 font-semibold text-green-900">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Kriteria periode {SMALL_FARMER_CRITERIA.period}
        </p>
        <p className="mt-1">
          Maksimum {SMALL_FARMER_CRITERIA.maxLandAreaHa} ha atau{" "}
          {SMALL_FARMER_CRITERIA.maxHarvestKg.toLocaleString("id-ID")} kg panen.
          Status diverifikasi Gapoktan, bukan operator. [ASUMSI]
        </p>
      </div>

      <div className="rounded-card border border-line bg-paper p-4">
        <label htmlFor="cari-anggota" className="block text-sm font-semibold text-ink-900">
          Cari anggota
        </label>
        <div className="relative mt-1.5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-600"
            aria-hidden="true"
          />
          <input
            id="cari-anggota"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nama, desa, atau nomor HP"
            className="min-h-12 w-full rounded-lg border border-line bg-green-50 py-2 pl-11 pr-3 text-base text-ink-900"
          />
        </div>
        <p className="mt-1.5 text-xs text-ink-600" aria-live="polite">
          {filtered.length} anggota ditampilkan.
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-card border border-line bg-paper p-6 text-center">
          <Users className="mx-auto size-8 text-ink-600" aria-hidden="true" />
          <p className="mt-2 font-semibold text-green-900">Anggota tidak ditemukan</p>
          <p className="mt-1 text-sm text-ink-600">
            Coba kata kunci lain atau kosongkan pencarian.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {filtered.map((member) => (
            <li key={member.phone} className="rounded-card border border-line bg-paper p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold text-ink-900">
                    {member.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-600">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {member.village} · {maskPhone(member.phone)}
                  </p>
                </div>
                {member.isSmallFarmer ? (
                  <SmallFarmerBadge size="sm" />
                ) : (
                  <span className="rounded-full bg-waiting-bg px-2.5 py-0.5 text-xs font-semibold text-waiting">
                    Di atas kriteria
                  </span>
                )}
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg bg-green-50 p-2.5">
                  <dt className="text-xs text-ink-600">Luas lahan</dt>
                  <dd className="font-semibold text-ink-900">
                    {member.landAreaHa.toLocaleString("id-ID")} ha
                  </dd>
                </div>
                <div className="rounded-lg bg-green-50 p-2.5">
                  <dt className="text-xs text-ink-600">Panen biasa</dt>
                  <dd className="font-semibold text-ink-900">
                    ±{member.typicalHarvestKg.toLocaleString("id-ID")} kg
                  </dd>
                </div>
              </dl>

              <p className="mt-3 flex items-start gap-1.5 text-xs text-ink-600">
                <Sprout className="mt-0.5 size-3.5 shrink-0 text-green-700" aria-hidden="true" />
                {member.note ?? "Belum ada catatan verifikasi."}
              </p>
              <p className="mt-1 text-xs text-ink-600">
                {member.verifiedAt
                  ? `Diverifikasi ${formatDate(member.verifiedAt)} · kriteria versi ${member.criteriaVersion}`
                  : "Perlu verifikasi petani kecil."}
              </p>

              <Link
                href={`/gapoktan/verifikasi?phone=${encodeURIComponent(member.phone)}`}
                className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
              >
                {member.verifiedAt ? "Perbarui verifikasi" : "Verifikasi sekarang"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
