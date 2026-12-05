"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  FilePlus2,
  ShieldCheck,
  Sprout,
  UserCheck,
  Users,
} from "lucide-react";
import { useDemoMembers, useDemoRequests } from "@/components/portal/demo-hooks";
import { useSessionUser } from "@/components/portal/session-context";
import { RequestCard } from "@/components/portal/request-card";
import { SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { normalizePhone } from "@/lib/auth/demo-users";
import { ACTIVE_STATUSES } from "@/lib/domain/status";
import { SMALL_FARMER_CRITERIA } from "@/lib/demo/seed";

export function GapoktanDashboard() {
  const user = useSessionUser();
  const members = useDemoMembers();
  const requests = useDemoRequests();

  if (members === null || requests === null) {
    return (
      <div className="space-y-3" aria-hidden="true">
        <div className="h-28 animate-pulse rounded-card border border-line bg-paper" />
        <div className="h-56 animate-pulse rounded-card border border-line bg-paper" />
      </div>
    );
  }

  const memberPhones = new Set(members.map((member) => normalizePhone(member.phone)));
  const visible = requests
    .filter(
      (request) =>
        Boolean(request.assistedBy) || memberPhones.has(normalizePhone(request.phone)),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const active = visible.filter((request) => ACTIVE_STATUSES.includes(request.status));
  const smallCount = members.filter((member) => member.isSmallFarmer).length;
  const verifiedCount = members.filter((member) => member.verifiedAt).length;

  const quickActions = [
    {
      href: "/gapoktan/anggota",
      label: "Daftar anggota",
      body: "Lihat data, status petani kecil, dan verifikasi terakhir.",
      icon: Users,
    },
    {
      href: "/gapoktan/verifikasi",
      label: "Verifikasi petani kecil",
      body: "Catat keputusan berdasarkan kriteria periode berjalan.",
      icon: UserCheck,
    },
    {
      href: "/gapoktan/ajukan",
      label: "Ajukan untuk anggota",
      body: "Isi formulir pendampingan tanpa persetujuan tambahan.",
      icon: FilePlus2,
    },
    {
      href: "/gapoktan/permohonan",
      label: "Permohonan anggota",
      body: "Pantau status dan tindak lanjut permohonan.",
      icon: ClipboardList,
    },
  ];

  return (
    <div className="space-y-5">
      <section className="rounded-card border border-line bg-paper p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-ink-600">Portal pendamping</p>
            <h1 className="mt-1 text-3xl text-green-900">{user.name}</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600">
              Bantu anggota mengajukan, verifikasi status petani kecil, dan pantau
              permohonan. Mode demo memakai data perangkat ini.
            </p>
          </div>
          <SimBadge label="Mode demo" />
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/gapoktan/ajukan"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700"
          >
            <FilePlus2 className="size-5" aria-hidden="true" />
            Ajukan untuk anggota
          </Link>
          <Link
            href="/gapoktan/verifikasi"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-green-50 px-5 py-3 font-semibold text-green-900 hover:bg-green-100"
          >
            <UserCheck className="size-5" aria-hidden="true" />
            Verifikasi petani kecil
          </Link>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Anggota", value: members.length, icon: Users },
          { label: "Petani kecil", value: smallCount, icon: Sprout },
          { label: "Permohonan aktif", value: active.length, icon: ClipboardList },
          {
            label: "Sudah diverifikasi",
            value: `${verifiedCount}/${members.length}`,
            icon: BadgeCheck,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-card border border-line bg-paper p-4">
              <p className="flex items-center gap-1.5 text-xs text-ink-600">
                <Icon className="size-3.5" aria-hidden="true" />
                {stat.label}
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-green-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <section aria-labelledby="aksi-heading">
        <h2 id="aksi-heading" className="text-xl text-green-900">
          Tindakan cepat
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group rounded-card border border-line bg-paper p-4 hover:border-green-500/50 hover:bg-green-50"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-green-100 text-green-900">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <p className="mt-3 font-semibold text-green-900">{action.label}</p>
                <p className="mt-1 text-sm text-ink-600">{action.body}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-green-700 group-hover:underline">
                  Buka
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.85fr]">
        <section aria-labelledby="permohonan-heading" className="rounded-card border border-line bg-paper p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 id="permohonan-heading" className="text-xl text-green-900">
              Permohonan terbaru
            </h2>
            <Link
              href="/gapoktan/permohonan"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
            >
              Semua
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {visible.length > 0 ? (
            <div className="mt-3 space-y-3">
              {visible.slice(0, 3).map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  href={`/gapoktan/permohonan/${request.id}`}
                  showFarmer
                />
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-xl border border-line bg-green-50 p-4 text-sm text-ink-600">
              Belum ada permohonan anggota di perangkat ini.
            </p>
          )}
        </section>

        <section className="space-y-4">
          <div className="rounded-card border border-line bg-green-100 p-5">
            <p className="flex items-center gap-2 font-semibold text-green-900">
              <ShieldCheck className="size-5" aria-hidden="true" />
              Kriteria petani kecil
            </p>
            <p className="mt-2 text-sm text-ink-600">
              Periode {SMALL_FARMER_CRITERIA.period} · versi{" "}
              {SMALL_FARMER_CRITERIA.version}
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-ink-600">
              <li>Luas lahan maksimum {SMALL_FARMER_CRITERIA.maxLandAreaHa} ha, atau</li>
              <li>Panen maksimum {SMALL_FARMER_CRITERIA.maxHarvestKg.toLocaleString("id-ID")} kg.</li>
            </ul>
            <p className="mt-3 text-xs text-ink-600">
              [ASUMSI] Nilai contoh. Kriteria final ditetapkan terbuka bersama
              pengelola, Gapoktan, dan penyuluh.
            </p>
          </div>

          <div className="rounded-card border border-line bg-paper p-5">
            <p className="font-semibold text-green-900">Anggota terbaru</p>
            <ul className="mt-3 space-y-2">
              {members.slice(0, 3).map((member) => (
                <li
                  key={member.phone}
                  className="flex items-center justify-between gap-2 rounded-xl bg-green-50 px-3 py-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink-900">
                      {member.name}
                    </span>
                    <span className="block text-xs text-ink-600">{member.village}</span>
                  </span>
                  {member.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}
                </li>
              ))}
            </ul>
            <Link
              href="/gapoktan/anggota"
              className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
            >
              Lihat semua anggota
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
