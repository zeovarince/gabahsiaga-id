"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CloudOff,
  FileText,
  Info,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  Scale,
  Send,
  Sprout,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useDemoAdminSettings, useDemoMembers } from "@/components/portal/demo-hooks";
import { SimBadge } from "@/components/ui/risk-chip";
import { isValidPhone, normalizePhone } from "@/lib/auth/demo-users";
import {
  createRequest,
  clearDraft,
  clearPending,
  loadDraft,
  loadMembers,
  loadPending,
  saveDraft,
  savePending,
  type CreateRequestInput,
} from "@/lib/demo/store";
import { DEMO_GAPOKTAN } from "@/lib/demo/seed";
import {
  findVillageByName,
  VILLAGES,
  villageLabel,
  type Village,
} from "@/lib/data/villages";
import {
  formatDateTime,
  formatKg,
  formatRupiah,
  type DemoRequest,
} from "@/lib/domain/requests";

interface FormState {
  farmerName: string;
  farmerPhone: string;
  villageQuery: string;
  villageName: string;
  adm4: string;
  harvestAt: string;
  weight: string;
  sacks: string;
  readyAt: string;
  services: string[];
  consent: boolean;
}

interface DraftShape {
  form: FormState;
  step: number;
}

const STEPS = [
  { title: "Siapa Anda", short: "Identitas" },
  { title: "Lahan", short: "Lahan" },
  { title: "Panen", short: "Panen" },
  { title: "Periksa & kirim", short: "Kirim" },
] as const;

const SERVICES = [
  { id: "Pengeringan gabah", label: "Pengeringan gabah", locked: true },
  { id: "Bantuan angkut", label: "Bantuan angkut", locked: false },
  { id: "Pemeriksaan kadar air", label: "Pemeriksaan kadar air", locked: false },
];

/** [ASUMSI] 1 karung = 50 kg, hanya pintasan bantu isi berat. */
const KG_PER_SACK = 50;

/**
 * Status koneksi dibaca lewat useSyncExternalStore agar tidak ada
 * setState langsung di dalam effect dan aman saat hidrasi SSR.
 */
function getConnectionSnapshot(): boolean {
  return navigator.onLine;
}

function getServerConnectionSnapshot(): boolean {
  return true;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toLocalInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

function defaultDates(): { harvestAt: string; readyAt: string } {
  const harvest = new Date();
  harvest.setDate(harvest.getDate() + 1);
  harvest.setHours(8, 0, 0, 0);
  const ready = new Date(harvest);
  ready.setHours(ready.getHours() + 6);
  return { harvestAt: toLocalInput(harvest), readyAt: toLocalInput(ready) };
}

function emptyForm(actorName: string, actorPhone: string, mode: "petani" | "gapoktan"): FormState {
  return {
    farmerName: mode === "petani" ? actorName : "",
    farmerPhone: mode === "petani" ? actorPhone : "",
    villageQuery: "",
    villageName: "",
    adm4: "",
    harvestAt: "",
    weight: "",
    sacks: "",
    readyAt: "",
    services: ["Pengeringan gabah"],
    consent: false,
  };
}

function parseKg(value: string): number {
  return Number.parseFloat(value.replace(",", "."));
}

function selectedVillage(form: FormState): Village | undefined {
  if (!form.villageName) return undefined;
  return findVillageByName(form.villageName);
}

export function RequestWizard({
  mode,
  actorName,
  actorPhone,
  basePath,
}: {
  mode: "petani" | "gapoktan";
  actorName: string;
  actorPhone: string;
  basePath: "/petani" | "/gapoktan";
}) {
  const members = useDemoMembers();
  const adminSettings = useDemoAdminSettings();
  const [form, setForm] = useState<FormState>(() =>
    emptyForm(actorName, actorPhone, mode),
  );
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [loadedDraft, setLoadedDraft] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState<CreateRequestInput | null>(null);
  const [success, setSuccess] = useState<DemoRequest | null>(null);

  const village = selectedVillage(form);

  const matches = useMemo(() => {
    const needle = form.villageQuery.trim().toLocaleLowerCase("id");
    if (!needle) return VILLAGES.slice(0, 4);
    return VILLAGES.filter((item) => {
      const text =
        `${item.name} ${item.district} ${item.regency} ${item.province}`.toLocaleLowerCase("id");
      return text.includes(needle);
    }).slice(0, 5);
  }, [form.villageQuery]);

  const estimate = useMemo(() => {
    const weight = parseKg(form.weight);
    if (!Number.isFinite(weight) || weight <= 0) return null;
    return Math.round(weight * adminSettings.tariffPerKg);
  }, [form.weight, adminSettings.tariffPerKg]);

  const submitNow = useCallback(
    (payload: CreateRequestInput) => {
      const created = createRequest(payload);
      clearDraft(actorPhone);
      clearPending(actorPhone);
      setPending(null);
      setSuccess(created);
    },
    [actorPhone],
  );

  /**
   * Saat sinyal kembali, kirim draf yang tertunda. Pengiriman berjalan di
   * event handler browser (bukan body effect), jadi aman dari cascading render.
   */
  const subscribeConnection = useCallback(
    (onStoreChange: () => void) => {
      const handleOnline = () => {
        onStoreChange();
        const stored = loadPending(actorPhone);
        if (stored) submitNow(stored);
      };
      const handleOffline = () => onStoreChange();

      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    },
    [actorPhone, submitNow],
  );
  const online = useSyncExternalStore(
    subscribeConnection,
    getConnectionSnapshot,
    getServerConnectionSnapshot,
  );

  /* Sinkronisasi sekali dengan localStorage (sistem eksternal). Tidak bisa
     dipindah ke render awal karena akan menyebabkan hydration mismatch. */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const dates = defaultDates();
    const draft = loadDraft<DraftShape>(actorPhone);
    if (draft?.form) {
      setForm({ ...emptyForm(actorName, actorPhone, mode), ...dates, ...draft.form });
      setStep(Math.min(Math.max(draft.step ?? 0, 0), STEPS.length - 1));
      setLoadedDraft(true);
    } else {
      setForm({ ...emptyForm(actorName, actorPhone, mode), ...dates });
    }

    const storedPending = loadPending(actorPhone);
    if (storedPending) {
      setPending(storedPending);
      if (typeof navigator !== "undefined" && navigator.onLine) {
        submitNow(storedPending);
      }
    }

    setReady(true);
  }, [actorName, actorPhone, mode, submitNow]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => {
      if (!success && !pending) {
        saveDraft(actorPhone, { form, step } satisfies DraftShape);
      }
    }, 500);
    return () => window.clearTimeout(id);
  }, [form, step, ready, success, pending, actorPhone]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors.length > 0) setErrors([]);
  }

  function chooseVillage(item: Village) {
    setForm((current) => ({
      ...current,
      villageQuery: item.name,
      villageName: item.name,
      adm4: item.adm4,
    }));
    if (errors.length > 0) setErrors([]);
  }

  function fillFromMember(phone: string) {
    const member = members?.find((item) => item.phone === phone);
    if (!member) return;
    const vill = findVillageByName(member.village);
    setForm((current) => ({
      ...current,
      farmerName: member.name,
      farmerPhone: member.phone,
      villageQuery: vill?.name ?? member.village,
      villageName: vill?.name ?? member.village,
      adm4: member.adm4,
    }));
    if (errors.length > 0) setErrors([]);
  }

  function validate(currentStep: number): string[] {
    const list: string[] = [];
    if (currentStep === 0) {
      if (form.farmerName.trim().length < 2) {
        list.push("Nama perlu diisi minimal 2 huruf.");
      }
      if (!isValidPhone(form.farmerPhone)) {
        list.push("Nomor HP belum benar. Contoh: 081200000001.");
      }
    }
    if (currentStep === 1) {
      if (!form.adm4 || !form.villageName) {
        list.push("Pilih desa dari daftar agar prakiraan cuaca bisa dipakai.");
      }
    }
    if (currentStep === 2) {
      const harvest = new Date(form.harvestAt);
      const ready = new Date(form.readyAt);
      const weight = parseKg(form.weight);
      if (Number.isNaN(harvest.getTime())) {
        list.push("Waktu panen selesai perlu diisi.");
      }
      if (Number.isNaN(ready.getTime())) {
        list.push("Waktu siap dikirim perlu diisi.");
      }
      if (!Number.isFinite(weight) || weight <= 0) {
        list.push("Perkiraan berat gabah perlu diisi dalam kilogram, misalnya 1200.");
      } else if (weight > 50_000) {
        list.push("Berat melebihi 50.000 kg. Hubungi operator untuk pengajuan khusus.");
      }
      if (
        !Number.isNaN(harvest.getTime()) &&
        !Number.isNaN(ready.getTime()) &&
        ready.getTime() < harvest.getTime()
      ) {
        list.push("Waktu siap dikirim tidak boleh sebelum waktu panen selesai.");
      }
    }
    if (currentStep === 3 && !form.consent) {
      list.push("Centang persetujuan sebelum mengirim.");
    }
    return list;
  }

  function goNext() {
    const found = validate(step);
    if (found.length > 0) {
      setErrors(found);
      return;
    }
    setErrors([]);
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setErrors([]);
    setStep((current) => Math.max(current - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildPayload(): CreateRequestInput {
    const member = loadMembers().find(
      (item) => normalizePhone(item.phone) === normalizePhone(form.farmerPhone),
    );
    return {
      farmerName: form.farmerName.trim(),
      phone: normalizePhone(form.farmerPhone),
      village: form.villageName,
      adm4: form.adm4,
      harvestPlanAt: new Date(form.harvestAt).toISOString(),
      estWeightKg: Math.round(parseKg(form.weight)),
      readyAt: new Date(form.readyAt).toISOString(),
      serviceNeeds: form.services,
      isSmallFarmer: member?.isSmallFarmer ?? false,
      gapoktanName: DEMO_GAPOKTAN.name,
      assistedBy: mode === "gapoktan" ? actorName : undefined,
      createdBy: actorName,
    };
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const allErrors = STEPS.flatMap((_, index) => validate(index));
    if (allErrors.length > 0) {
      setErrors(allErrors);
      const firstInvalid = [0, 1, 2, 3].find((index) => validate(index).length > 0) ?? 0;
      setStep(firstInvalid);
      return;
    }

    const payload = buildPayload();
    saveDraft(actorPhone, { form, step } satisfies DraftShape);

    if (!navigator.onLine) {
      savePending(actorPhone, payload);
      setPending(payload);
      setErrors([]);
      return;
    }

    submitNow(payload);
  }

  function resetWizard() {
    setSuccess(null);
    setPending(null);
    setStep(0);
    setLoadedDraft(false);
    setErrors([]);
    setForm({ ...emptyForm(actorName, actorPhone, mode), ...defaultDates() });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!ready) {
    return (
      <div className="space-y-3" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-card border border-line bg-paper" />
        <div className="h-80 animate-pulse rounded-card border border-line bg-paper" />
      </div>
    );
  }

  if (success) {
    return (
      <SuccessScreen
        request={success}
        basePath={basePath}
        actorName={actorName}
        onReset={resetWizard}
      />
    );
  }

  if (pending) {
    return (
      <OfflineScreen
        payload={pending}
        online={online}
        onRetry={() => submitNow(pending)}
        basePath={basePath}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="rounded-card border border-line bg-paper p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-green-900">
            Langkah {step + 1} dari {STEPS.length}: {STEPS[step].title}
          </p>
          {!online ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-risk-med-bg px-2.5 py-1 text-xs font-semibold text-risk-med">
              <WifiOff className="size-3.5" aria-hidden="true" />
              Offline
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-900">
              <Wifi className="size-3.5" aria-hidden="true" />
              Tersimpan di HP
            </span>
          )}
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-green-100">
          <div
            className="h-full rounded-full bg-green-700 transition-[width] duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <ol className="mt-3 hidden grid-cols-4 gap-1 sm:grid">
          {STEPS.map((item, index) => (
            <li
              key={item.title}
              aria-current={index === step ? "step" : undefined}
              className={`rounded-lg px-2 py-1 text-center text-xs font-semibold ${
                index === step
                  ? "bg-green-900 text-paper"
                  : index < step
                    ? "bg-green-100 text-green-900"
                    : "bg-waiting-bg text-waiting"
              }`}
            >
              {index < step ? "✓ " : ""}
              {item.short}
            </li>
          ))}
        </ol>
      </div>

      {loadedDraft ? (
        <p className="mt-3 flex items-start gap-2 rounded-card border border-line bg-scheduled-bg p-3 text-sm text-scheduled">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Draf tersimpan di HP dimuat. Periksa lagi sebelum mengirim.
        </p>
      ) : null}

      {errors.length > 0 ? (
        <div
          role="alert"
          className="mt-3 rounded-card border border-risk-high/20 bg-risk-high-bg p-4 text-sm text-risk-high"
        >
          <p className="flex items-center gap-2 font-semibold">
            <AlertCircle className="size-4" aria-hidden="true" />
            Periksa isian berikut
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-4 rounded-card border border-line bg-paper p-5 sm:p-6">
        {step === 0 ? (
          <StepIdentity
            form={form}
            mode={mode}
            members={members}
            onChange={update}
            onFillMember={fillFromMember}
          />
        ) : null}

        {step === 1 ? (
          <StepVillage
            form={form}
            village={village}
            matches={matches}
            onChange={update}
            onChoose={chooseVillage}
          />
        ) : null}

        {step === 2 ? (
          <StepHarvest form={form} estimate={estimate} tariffPerKg={adminSettings.tariffPerKg} onChange={update} />
        ) : null}

        {step === 3 ? (
          <StepReview
            form={form}
            village={village}
            estimate={estimate}
            tariffPerKg={adminSettings.tariffPerKg}
            onChange={update}
          />
        ) : null}
      </div>

      <div className="sticky bottom-16 z-10 mt-4 flex flex-col-reverse gap-2 rounded-card border border-line bg-paper/95 p-3 backdrop-blur sm:static sm:flex-row sm:items-center sm:justify-between sm:border-0 sm:bg-transparent sm:p-0">
        {step > 0 ? (
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-paper px-5 py-3 font-semibold text-green-900 hover:bg-green-50"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
            Kembali
          </button>
        ) : (
          <Link
            href={basePath}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-paper px-5 py-3 font-semibold text-green-900 hover:bg-green-50"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
            Batal
          </Link>
        )}

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-6 py-3 font-semibold text-paper hover:bg-green-700"
          >
            Lanjut
            <ArrowRight className="size-5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-6 py-3 font-semibold text-paper hover:bg-green-700"
          >
            <Send className="size-5" aria-hidden="true" />
            Kirim pengajuan
          </button>
        )}
      </div>
    </form>
  );
}

function StepIdentity({
  form,
  mode,
  members,
  onChange,
  onFillMember,
}: {
  form: FormState;
  mode: "petani" | "gapoktan";
  members: ReturnType<typeof useDemoMembers>;
  onChange: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  onFillMember: (phone: string) => void;
}) {
  return (
    <div>
      <h2 className="text-2xl text-green-900">Siapa yang mengajukan?</h2>
      <p className="mt-1 text-sm text-ink-600">
        Data ini dipakai untuk menghubungi Anda soal giliran. Tidak ditampilkan
        di halaman publik.
      </p>

      {mode === "gapoktan" ? (
        <div className="mt-4 rounded-xl border border-line bg-green-50 p-3">
          <p className="text-sm font-semibold text-green-900">
            Mode pendampingan Gapoktan
          </p>
          <p className="mt-0.5 text-xs text-ink-600">
            Isi data anggota. Pendampingan tercatat atas nama Anda, tanpa
            tahapan persetujuan tambahan.
          </p>
          {members && members.length > 0 ? (
            <label className="mt-3 block text-sm font-medium text-ink-900">
              Isi cepat dari anggota
              <select
                value=""
                onChange={(event) => onFillMember(event.target.value)}
                className="mt-1 min-h-12 w-full rounded-lg border border-line bg-paper px-3 py-2 text-base"
              >
                <option value="">Pilih anggota…</option>
                {members.map((member) => (
                  <option key={member.phone} value={member.phone}>
                    {member.name} — {member.village}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 grid gap-4">
        <label className="grid gap-1.5 text-sm font-semibold text-ink-900" htmlFor="nama">
          Nama lengkap
          <input
            id="nama"
            name="farmerName"
            autoComplete="name"
            value={form.farmerName}
            onChange={(event) => onChange("farmerName", event.target.value)}
            placeholder="Contoh: Slamet Riyadi"
            className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg font-normal text-ink-900"
          />
        </label>

        <label className="grid gap-1.5 text-sm font-semibold text-ink-900" htmlFor="hp">
          Nomor HP / WhatsApp
          <input
            id="hp"
            name="farmerPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.farmerPhone}
            onChange={(event) => onChange("farmerPhone", event.target.value)}
            placeholder="Contoh: 081200000001"
            className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg font-normal text-ink-900"
          />
          <span className="text-xs font-normal text-ink-600">
            Dipakai untuk kabar penerimaan dan perubahan giliran.
          </span>
        </label>
      </div>
    </div>
  );
}

function StepVillage({
  form,
  village,
  matches,
  onChange,
  onChoose,
}: {
  form: FormState;
  village: Village | undefined;
  matches: Village[];
  onChange: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  onChoose: (village: Village) => void;
}) {
  return (
    <div>
      <h2 className="text-2xl text-green-900">Gabah Anda di desa mana?</h2>
      <p className="mt-1 text-sm text-ink-600">
        Desa dipakai untuk melihat prakiraan cuaca. Kode ADM4 diisi otomatis.
        Alamat detail tidak diperlukan.
      </p>

      <div className="mt-5">
        <label htmlFor="desa" className="block text-sm font-semibold text-ink-900">
          Cari nama desa
        </label>
        <div className="relative mt-1.5">
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-600"
            aria-hidden="true"
          />
          <input
            id="desa"
            name="village"
            autoComplete="off"
            value={form.villageQuery}
            onChange={(event) => {
              onChange("villageQuery", event.target.value);
              onChange("villageName", "");
              onChange("adm4", "");
            }}
            placeholder="Ketik, misalnya Karangpetir"
            aria-describedby="desa-help"
            className="min-h-12 w-full rounded-lg border border-line bg-green-50 py-2 pl-11 pr-3 text-lg text-ink-900"
          />
        </div>
        <p id="desa-help" className="mt-1.5 text-xs text-ink-600">
          Data desa masih contoh prototipe. Dataset resmi ADM4 menyusul.
        </p>

        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-600">
            {form.villageQuery ? "Hasil pencarian" : "Contoh desa"}
          </p>
          {matches.length > 0 ? (
            <ul className="mt-2 grid gap-2">
              {matches.map((item) => {
                const active = form.adm4 === item.adm4;
                return (
                  <li key={item.adm4}>
                    <button
                      type="button"
                      onClick={() => onChoose(item)}
                      aria-pressed={active}
                      className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left ${
                        active
                          ? "border-green-700 bg-green-100"
                          : "border-line bg-paper hover:border-green-500/50"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink-900">{item.name}</span>
                        <span className="block text-xs text-ink-600">
                          {item.district}, {item.regency}
                        </span>
                      </span>
                      {active ? (
                        <Check className="size-5 shrink-0 text-green-700" aria-hidden="true" />
                      ) : (
                        <span className="shrink-0 text-xs font-semibold text-green-700">
                          Pilih
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 rounded-xl border border-line bg-waiting-bg p-3 text-sm text-ink-600">
              Desa belum ada di data contoh. Hubungi Gapoktan atau operator untuk
              pencatatan manual.
            </p>
          )}
        </div>

        {village ? (
          <div className="mt-4 rounded-xl border border-green-500/30 bg-green-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-green-900">
              <MapPin className="size-4" aria-hidden="true" />
              Desa terpilih
            </p>
            <p className="mt-1 font-semibold text-ink-900">{villageLabel(village)}</p>
            <p className="mt-1 text-xs text-ink-600">
              Kode ADM4 {village.adm4} disimpan otomatis.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function StepHarvest({
  form,
  estimate,
  tariffPerKg,
  onChange,
}: {
  form: FormState;
  estimate: number | null;
  tariffPerKg: number;
  onChange: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}) {
  function setSacks(value: string) {
    onChange("sacks", value);
    const sacks = Number.parseFloat(value.replace(",", "."));
    if (Number.isFinite(sacks) && sacks > 0) {
      onChange("weight", String(Math.round(sacks * KG_PER_SACK)));
    }
  }

  return (
    <div>
      <h2 className="text-2xl text-green-900">Kapan panen dan berapa beratnya?</h2>
      <p className="mt-1 text-sm text-ink-600">
        Perkiraan boleh kasar. Operator akan menimbang berat aktual saat gabah
        tiba.
      </p>

      <div className="mt-5 grid gap-4">
        <label className="grid gap-1.5 text-sm font-semibold text-ink-900" htmlFor="panen">
          Perkiraan panen selesai
          <input
            id="panen"
            type="datetime-local"
            value={form.harvestAt}
            onChange={(event) => onChange("harvestAt", event.target.value)}
            className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-base font-normal text-ink-900"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold text-ink-900" htmlFor="berat">
            Perkiraan berat (kg)
            <input
              id="berat"
              type="number"
              inputMode="decimal"
              min={1}
              step={10}
              value={form.weight}
              onChange={(event) => onChange("weight", event.target.value)}
              placeholder="Contoh: 1200"
              className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg font-normal text-ink-900"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-ink-900" htmlFor="karung">
            Bantuan: jumlah karung
            <input
              id="karung"
              type="number"
              inputMode="decimal"
              min={0}
              step={1}
              value={form.sacks}
              onChange={(event) => setSacks(event.target.value)}
              placeholder="Opsional"
              className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-lg font-normal text-ink-900"
            />
            <span className="text-xs font-normal text-ink-600">
              [ASUMSI] 1 karung = {KG_PER_SACK} kg, hanya pintasan bantu isi.
            </span>
          </label>
        </div>

        <label className="grid gap-1.5 text-sm font-semibold text-ink-900" htmlFor="siap">
          Kapan siap dikirim ke pengering?
          <input
            id="siap"
            type="datetime-local"
            value={form.readyAt}
            onChange={(event) => onChange("readyAt", event.target.value)}
            className="min-h-12 rounded-lg border border-line bg-green-50 px-3 py-2 text-base font-normal text-ink-900"
          />
        </label>

        <fieldset className="rounded-xl border border-line bg-green-50 p-4">
          <legend className="px-1 text-sm font-semibold text-ink-900">
            Layanan yang dibutuhkan
          </legend>
          <div className="mt-2 grid gap-2">
            {SERVICES.map((service) => {
              const checked = form.services.includes(service.id);
              return (
                <label
                  key={service.id}
                  className="flex min-h-11 items-center gap-2.5 text-sm text-ink-900"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={service.locked}
                    onChange={(event) => {
                      const next = event.target.checked
                        ? [...form.services, service.id]
                        : form.services.filter((item) => item !== service.id);
                      onChange("services", next);
                    }}
                    className="size-5 accent-[#123d2b]"
                  />
                  {service.label}
                  {service.locked ? (
                    <span className="text-xs text-ink-600">(wajib)</span>
                  ) : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-paper p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-green-900">
          <Scale className="size-4" aria-hidden="true" />
          Perkiraan biaya
        </p>
        {estimate ? (
          <p className="mt-1 text-lg font-bold text-green-900">
            {formatRupiah(estimate)}{" "}
            <span className="text-sm font-normal text-ink-600">
              (tarif simulasi {formatRupiah(tariffPerKg)}/kg)
            </span>
          </p>
        ) : (
          <p className="mt-1 text-sm text-ink-600">
            Isi berat untuk melihat perkiraan biaya.
          </p>
        )}
        <p className="mt-1 text-xs text-ink-600">
          Biaya final dikonfirmasi setelah penimbangan dan pemeriksaan.
        </p>
      </div>
    </div>
  );
}

function StepReview({
  form,
  village,
  estimate,
  tariffPerKg,
  onChange,
}: {
  form: FormState;
  village: Village | undefined;
  estimate: number | null;
  tariffPerKg: number;
  onChange: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl text-green-900">Periksa sebelum kirim</h2>
        <SimBadge label="Data contoh" />
      </div>
      <p className="mt-1 text-sm text-ink-600">
        Pastikan nama, desa, dan waktu panen sudah benar.
      </p>

      <dl className="mt-5 divide-y divide-line rounded-xl border border-line">
        {[
          { label: "Nama", value: form.farmerName || "-" },
          { label: "Nomor HP", value: form.farmerPhone || "-" },
          { label: "Desa", value: village ? villageLabel(village) : "-" },
          { label: "Kode ADM4", value: village?.adm4 ?? "-" },
          { label: "Perkiraan panen selesai", value: formatDateTime(form.harvestAt) },
          { label: "Perkiraan berat", value: form.weight ? formatKg(parseKg(form.weight)) : "-" },
          { label: "Siap dikirim", value: formatDateTime(form.readyAt) },
          { label: "Layanan", value: form.services.join(", ") || "-" },
        ].map((row) => (
          <div key={row.label} className="grid gap-0.5 px-4 py-3 sm:grid-cols-[0.6fr_1fr]">
            <dt className="text-xs text-ink-600">{row.label}</dt>
            <dd className="text-sm font-semibold text-ink-900">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 rounded-xl bg-green-100 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-green-900">
          <Package className="size-4" aria-hidden="true" />
          Perkiraan biaya
        </p>
        <p className="mt-1 text-2xl font-bold text-green-900">
          {estimate ? formatRupiah(estimate) : "-"}
        </p>
        <p className="mt-1 text-xs text-ink-600">
          Perkiraan, bukan tagihan final. Tarif simulasi {formatRupiah(tariffPerKg)}/kg.
        </p>
      </div>

      <label className="mt-5 flex items-start gap-3 rounded-xl border border-line bg-green-50 p-4 text-sm text-ink-900">
        <input
          type="checkbox"
          checked={form.consent}
          onChange={(event) => onChange("consent", event.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-[#123d2b]"
        />
        <span>
          Saya setuju data ini dipakai untuk layanan pengeringan dan evaluasi
          anonim. Saya memahami perkiraan biaya belum final dan giliran dapat
          berubah bila ada gabah berisiko lebih tinggi.
        </span>
      </label>
    </div>
  );
}

function SuccessScreen({
  request,
  basePath,
  actorName,
  onReset,
}: {
  request: DemoRequest;
  basePath: "/petani" | "/gapoktan";
  actorName: string;
  onReset: () => void;
}) {
  const message = encodeURIComponent(
    `Halo, saya ${actorName}. Saya mengajukan pengeringan gabah dengan nomor ${request.code} untuk ${request.village}, perkiraan ${formatKg(request.estWeightKg)}. Mohon dibantu.`,
  );

  return (
    <div className="rounded-card border border-green-500/30 bg-paper p-6 text-center sm:p-8">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-bg text-green-900">
        <CheckCircle2 className="size-9" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-2xl text-green-900 sm:text-3xl">
        Pengajuan terkirim
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm text-ink-600">
        Nomor Anda{" "}
        <strong className="rounded-lg bg-green-100 px-2 py-0.5 font-mono text-base text-green-900">
          {request.code}
        </strong>
        . Simpan nomor ini untuk melihat status.
      </p>

      <div className="mx-auto mt-5 max-w-sm rounded-xl border border-line bg-green-50 p-4 text-left text-sm">
        <p className="flex justify-between gap-2">
          <span className="text-ink-600">Desa</span>
          <span className="font-semibold text-ink-900">{request.village}</span>
        </p>
        <p className="mt-1.5 flex justify-between gap-2">
          <span className="text-ink-600">Perkiraan berat</span>
          <span className="font-semibold text-ink-900">{formatKg(request.estWeightKg)}</span>
        </p>
        <p className="mt-1.5 flex justify-between gap-2">
          <span className="text-ink-600">Siap dikirim</span>
          <span className="text-right font-semibold text-ink-900">
            {formatDateTime(request.readyAt)}
          </span>
        </p>
        <p className="mt-1.5 flex justify-between gap-2">
          <span className="text-ink-600">Perkiraan biaya</span>
          <span className="font-semibold text-ink-900">{formatRupiah(request.estCostIdr)}</span>
        </p>
      </div>

      <p className="mt-4 flex items-start justify-center gap-2 text-xs text-ink-600">
        <Info className="mt-0.5 size-3.5 shrink-0 text-green-700" aria-hidden="true" />
        Mode demo: data tersimpan di perangkat ini, belum masuk ke server
        Supabase.
      </p>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <Link
          href={`${basePath}/permohonan/${request.id}`}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700"
        >
          <FileText className="size-5" aria-hidden="true" />
          Lihat permohonan
        </Link>
        <a
          href={`https://wa.me/?text=${message}`}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-paper px-5 py-3 font-semibold text-green-900 hover:bg-green-50"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          Kirim lewat WhatsApp
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-paper px-5 py-3 font-semibold text-green-900 hover:bg-green-50"
        >
          <Printer className="size-5" aria-hidden="true" />
          Simpan / cetak bukti
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button px-5 py-3 font-semibold text-green-700 hover:bg-green-50"
        >
          <Sprout className="size-5" aria-hidden="true" />
          Ajukan rencana lain
        </button>
      </div>
      <p className="mt-3 text-xs text-ink-600">
        Tautan WhatsApp membuka aplikasi; pilih kontak Gapoktan atau operator
        yang Anda kenal.
      </p>
    </div>
  );
}

function OfflineScreen({
  payload,
  online,
  onRetry,
  basePath,
}: {
  payload: CreateRequestInput;
  online: boolean;
  onRetry: () => void;
  basePath: "/petani" | "/gapoktan";
}) {
  return (
    <div className="rounded-card border border-risk-med/30 bg-paper p-6 text-center sm:p-8">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-risk-med-bg text-risk-med">
        <CloudOff className="size-9" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-2xl text-green-900 sm:text-3xl">
        Tidak ada sinyal
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-600">
        Data Anda aman tersimpan di HP dan akan terkirim saat sinyal kembali.
        Anda boleh menutup halaman ini.
      </p>

      <div className="mx-auto mt-5 max-w-sm rounded-xl border border-line bg-green-50 p-4 text-left text-sm">
        <p className="flex justify-between gap-2">
          <span className="text-ink-600">Nama</span>
          <span className="font-semibold text-ink-900">{payload.farmerName}</span>
        </p>
        <p className="mt-1.5 flex justify-between gap-2">
          <span className="text-ink-600">Desa</span>
          <span className="font-semibold text-ink-900">{payload.village}</span>
        </p>
        <p className="mt-1.5 flex justify-between gap-2">
          <span className="text-ink-600">Perkiraan berat</span>
          <span className="font-semibold text-ink-900">{formatKg(payload.estWeightKg)}</span>
        </p>
        <p className="mt-1.5 flex justify-between gap-2">
          <span className="text-ink-600">Status</span>
          <span className="inline-flex items-center gap-1 font-semibold text-risk-med">
            <WifiOff className="size-3.5" aria-hidden="true" />
            Menunggu sinyal
          </span>
        </p>
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={onRetry}
          disabled={!online}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-paper hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="size-5" aria-hidden="true" />
          Coba kirim sekarang
        </button>
        <Link
          href={basePath}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-paper px-5 py-3 font-semibold text-green-900 hover:bg-green-50"
        >
          Kembali ke beranda
        </Link>
      </div>
      <p className="mt-3 text-xs text-ink-600">
        {online
          ? "Sinyal terdeteksi. Tekan “Coba kirim sekarang”."
          : "Halaman ini akan mencoba mengirim otomatis saat sinyal kembali."}
      </p>
    </div>
  );
}
