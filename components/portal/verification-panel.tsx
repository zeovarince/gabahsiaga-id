"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Info,
  MapPin,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useDemoMembers } from "@/components/portal/demo-hooks";
import { useSessionUser } from "@/components/portal/session-context";
import { SimBadge, SmallFarmerBadge } from "@/components/ui/risk-chip";
import { maskPhone } from "@/lib/auth/demo-users";
import { formatDateTime } from "@/lib/domain/requests";
import { verifyMember } from "@/lib/demo/store";
import { SMALL_FARMER_CRITERIA } from "@/lib/demo/seed";

function defaultNote(member: {
  landAreaHa: number;
  typicalHarvestKg: number;
}): string {
  return `Diperiksa berdasarkan luas ${member.landAreaHa} ha dan perkiraan panen ${member.typicalHarvestKg} kg.`;
}

export function VerificationPanel({ initialPhone = "" }: { initialPhone?: string }) {
  const user = useSessionUser();
  const members = useDemoMembers();
  const [selectedPhone, setSelectedPhone] = useState(initialPhone);
  const [decision, setDecision] = useState<{
    phone: string;
    isSmall: boolean;
    note: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  /**
   * Anggota pertama dipakai sebagai pilihan awal tanpa setState di effect.
   * Keputusan pengguna disimpan terpisah dan hanya berlaku untuk anggota
   * yang sedang dipilih.
   */
  const selected =
    members?.find((member) => member.phone === selectedPhone) ??
    members?.[0] ??
    null;
  const isSmall =
    decision && selected && decision.phone === selected.phone
      ? decision.isSmall
      : selected?.isSmallFarmer ?? null;
  const note =
    decision && selected && decision.phone === selected.phone
      ? decision.note
      : selected
        ? defaultNote(selected)
        : "";

  function chooseMember(phone: string) {
    const member = members?.find((item) => item.phone === phone);
    setSelectedPhone(phone);
    setDecision(
      member
        ? { phone, isSmall: member.isSmallFarmer, note: defaultNote(member) }
        : null,
    );
    setFeedback(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || isSmall === null) {
      setFeedback("Pilih anggota dan tentukan status petani kecil.");
      return;
    }
    verifyMember(
      selected.phone,
      isSmall,
      note.trim() || "Diverifikasi oleh Gapoktan.",
      user.name,
    );
    setFeedback(
      `Verifikasi ${selected.name} tersimpan: ${
        isSmall ? "petani kecil" : "di atas kriteria"
      }.`,
    );
  }

  if (members === null) {
    return (
      <div className="h-96 animate-pulse rounded-card border border-line bg-paper" aria-hidden="true" />
    );
  }

  const verifiedMembers = [...members]
    .filter((member) => member.verifiedAt)
    .sort((a, b) => (b.verifiedAt ?? "").localeCompare(a.verifiedAt ?? ""));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-green-700">
            Verifikasi
          </p>
          <h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">
            Verifikasi Petani Kecil
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-600">
            Status petani kecil diverifikasi Gapoktan, bukan operator. Keputusan
            memakai kriteria periode yang ditetapkan terbuka.
          </p>
        </div>
        <SimBadge label="Data demo" />
      </header>

      <div className="rounded-card border border-line bg-green-100 p-5">
        <p className="flex items-center gap-2 font-semibold text-green-900">
          <ShieldCheck className="size-5" aria-hidden="true" />
          Kriteria berlaku · periode {SMALL_FARMER_CRITERIA.period} (versi{" "}
          {SMALL_FARMER_CRITERIA.version})
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-paper p-3 text-sm">
            <p className="text-xs text-ink-600">Luas lahan maksimum</p>
            <p className="font-semibold text-ink-900">
              {SMALL_FARMER_CRITERIA.maxLandAreaHa} ha
            </p>
          </div>
          <div className="rounded-xl bg-paper p-3 text-sm">
            <p className="text-xs text-ink-600">Panen maksimum</p>
            <p className="font-semibold text-ink-900">
              {SMALL_FARMER_CRITERIA.maxHarvestKg.toLocaleString("id-ID")} kg
            </p>
          </div>
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs text-ink-600">
          <Info className="mt-0.5 size-3.5 shrink-0 text-green-700" aria-hidden="true" />
          {SMALL_FARMER_CRITERIA.note}
        </p>
      </div>

      {feedback ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-card border border-green-500/30 bg-success-bg p-3 text-sm font-medium text-green-900"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {feedback}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr] lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-card border border-line bg-paper p-5"
        >
          <label htmlFor="anggota" className="block text-sm font-semibold text-ink-900">
            Pilih anggota
          </label>
          <select
            id="anggota"
            value={selected?.phone ?? ""}
            onChange={(event) => chooseMember(event.target.value)}
            className="mt-1.5 min-h-12 w-full rounded-lg border border-line bg-green-50 px-3 py-2 text-base text-ink-900"
          >
            {members.map((member) => (
              <option key={member.phone} value={member.phone}>
                {member.name} — {member.village} ({maskPhone(member.phone)})
              </option>
            ))}
          </select>

          {selected ? (
            <>
              <div className="mt-4 rounded-xl border border-line bg-green-50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-semibold text-ink-900">{selected.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-600">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {selected.village} · {maskPhone(selected.phone)}
                    </p>
                  </div>
                  {selected.isSmallFarmer ? <SmallFarmerBadge size="sm" /> : null}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-ink-600">Luas lahan</dt>
                    <dd className="font-semibold text-ink-900">
                      {selected.landAreaHa.toLocaleString("id-ID")} ha
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-600">Panen biasa</dt>
                    <dd className="font-semibold text-ink-900">
                      ±{selected.typicalHarvestKg.toLocaleString("id-ID")} kg
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-ink-600">
                  {selected.verifiedAt
                    ? `Terakhir diverifikasi ${formatDateTime(selected.verifiedAt)} oleh Gapoktan.`
                    : "Belum pernah diverifikasi di perangkat ini."}
                </p>
              </div>

              <fieldset className="mt-4">
                <legend className="text-sm font-semibold text-ink-900">
                  Keputusan verifikasi
                </legend>
                <div className="mt-2 grid gap-2">
                  <label className="flex min-h-12 items-center gap-2.5 rounded-xl border border-line bg-paper px-3 py-2.5 text-sm">
                    <input
                      type="radio"
                      name="status-kecil"
                      checked={isSmall === true}
                      onChange={() => {
                        if (!selected) return;
                        setDecision({ phone: selected.phone, isSmall: true, note });
                        setFeedback(null);
                      }}
                      className="size-5 accent-[#123d2b]"
                    />
                    <span>
                      <span className="block font-semibold text-ink-900">
                        Memenuhi kriteria petani kecil
                      </span>
                      <span className="block text-xs text-ink-600">
                        Luas ≤ {SMALL_FARMER_CRITERIA.maxLandAreaHa} ha atau panen ≤{" "}
                        {SMALL_FARMER_CRITERIA.maxHarvestKg.toLocaleString("id-ID")} kg.
                      </span>
                    </span>
                  </label>
                  <label className="flex min-h-12 items-center gap-2.5 rounded-xl border border-line bg-paper px-3 py-2.5 text-sm">
                    <input
                      type="radio"
                      name="status-kecil"
                      checked={isSmall === false}
                      onChange={() => {
                        if (!selected) return;
                        setDecision({ phone: selected.phone, isSmall: false, note });
                        setFeedback(null);
                      }}
                      className="size-5 accent-[#123d2b]"
                    />
                    <span>
                      <span className="block font-semibold text-ink-900">
                        Di atas kriteria
                      </span>
                      <span className="block text-xs text-ink-600">
                        Tidak mendapat prioritas tambahan saat risiko sama.
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              <label htmlFor="catatan" className="mt-4 block text-sm font-semibold text-ink-900">
                Catatan pemeriksaan
              </label>
              <textarea
                id="catatan"
                value={note}
                onChange={(event) => {
                  if (!selected) return;
                  setDecision({
                    phone: selected.phone,
                    isSmall: isSmall ?? false,
                    note: event.target.value,
                  });
                }}
                rows={3}
                placeholder="Contoh: diperiksa berdasarkan luas lahan dan perkiraan panen."
                className="mt-1.5 w-full rounded-lg border border-line bg-green-50 px-3 py-2 text-base text-ink-900"
              />
              <p className="mt-1 text-xs text-ink-600">
                Catatan membantu pemeriksaan berikutnya. Jangan menulis nomor HP
                lengkap atau alamat presisi.
              </p>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-waiting-bg p-3 text-xs text-waiting">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Verifikasi disimpan sebagai catatan demo di perangkat ini. Pada
                produksi, catatan masuk ke tabel verifikasi dengan pelaku dan
                waktu.
              </div>

              <button
                type="submit"
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700"
              >
                <UserCheck className="size-5" aria-hidden="true" />
                Simpan verifikasi
              </button>
            </>
          ) : (
            <p className="mt-4 rounded-xl bg-waiting-bg p-3 text-sm text-ink-600">
              Pilih anggota untuk memulai verifikasi.
            </p>
          )}
        </form>

        <section className="rounded-card border border-line bg-paper p-5">
          <h2 className="flex items-center gap-2 text-xl text-green-900">
            <BadgeCheck className="size-5 text-green-700" aria-hidden="true" />
            Verifikasi terakhir
          </h2>
          {verifiedMembers.length > 0 ? (
            <ul className="mt-3 space-y-3">
              {verifiedMembers.slice(0, 6).map((member) => (
                <li
                  key={member.phone}
                  className="rounded-xl border border-line bg-green-50 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-ink-900">{member.name}</p>
                    {member.isSmallFarmer ? (
                      <SmallFarmerBadge size="sm" />
                    ) : (
                      <span className="rounded-full bg-waiting-bg px-2.5 py-0.5 text-xs font-semibold text-waiting">
                        Di atas kriteria
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-ink-600">{member.note}</p>
                  <p className="mt-1 text-xs text-ink-600">
                    {formatDateTime(member.verifiedAt)} · versi {member.criteriaVersion}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-600">
              Belum ada verifikasi tercatat di perangkat ini.
            </p>
          )}
          <p className="mt-4 text-xs leading-relaxed text-ink-600">
            Status petani kecil hanya menentukan urutan saat risiko gabah sama.
            Gabah berisiko lebih tinggi selalu didahulukan.
          </p>
        </section>
      </div>
    </div>
  );
}
