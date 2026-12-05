"use client";

import { useMemo, useState } from "react";
import { Download, FileClock, Gauge, Save, Sprout } from "lucide-react";
import { SimBadge } from "@/components/ui/risk-chip";
import { useDemoRequests, useDemoSlotOffers } from "@/components/portal/demo-hooks";
import { useSessionUser } from "@/components/portal/session-context";
import { formatDateTime } from "@/lib/domain/requests";
import {
  loadAdminSettingHistory,
  loadAdminSettings,
  loadDemoSurveys,
  saveAdminSettings,
  saveDemoSurvey,
  type DemoAdminSettings,
} from "@/lib/demo/admin";
import { loadReviewedWeatherAlerts } from "@/lib/weather/browser-cache";

const ROLES = ["petani", "gapoktan", "operator", "admin", "pemantau"] as const;
type Metric = { id: string; label: string; value: string; note: string };
const median = (values: number[]) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const pct = (a: number, b: number) => b ? `${Math.round((a / b) * 100)}%` : "—";

function toCsv(metrics: Metric[]): string {
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return ["Indikator,Nilai,Catatan", ...metrics.map((item) => [item.id, item.value, item.note].map(escape).join(","))].join("\n");
}

export function AdminOverview() {
  const requests = useDemoRequests();
  const offers = useDemoSlotOffers();
  const user = useSessionUser();
  const [settings, setSettings] = useState<DemoAdminSettings>(() => loadAdminSettings());
  const [period, setPeriod] = useState("semua");
  const [machine, setMachine] = useState("semua");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [surveyMinutes, setSurveyMinutes] = useState("10");
  const [surveyVisits, setSurveyVisits] = useState("2");
  const [surveyAssisted, setSurveyAssisted] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const filtered = useMemo(() => (requests ?? []).filter((request) =>
    (period === "semua" || request.createdAt.slice(0, 7) === period) &&
    (machine === "semua" || request.machineId === machine),
  ), [requests, period, machine]);

  if (requests === null || offers === null) return <div className="h-96 animate-pulse rounded-card border border-line bg-paper" aria-hidden="true" />;

  const started = filtered.filter((request) => request.timeline.some((event) => event.type === "berjalan"));
  const highWait = started.filter((request) => request.risk === "TINGGI").flatMap((request) => {
    const event = request.timeline.find((item) => item.type === "berjalan");
    const from = new Date(request.harvestDoneAt ?? request.harvestPlanAt).getTime();
    if (!event || !Number.isFinite(from)) return [];
    return [Math.max(0, (new Date(event.at).getTime() - from) / 3_600_000)];
  });
  const eligibleFarmers = new Map(filtered.filter((request) => request.status !== "dibatalkan").map((request) => [request.phone, request.isSmallFarmer]));
  const servedPhones = new Set(started.map((request) => request.phone));
  const smallFarmers = [...eligibleFarmers].filter(([, isSmall]) => isSmall).map(([phone]) => phone);
  const nonSmallFarmers = [...eligibleFarmers].filter(([, isSmall]) => !isSmall).map(([phone]) => phone);
  const complete = filtered.filter((request) => request.status === "selesai");
  const driedHours = complete.reduce((sum, request) => {
    const start = new Date(request.cycleStartAt ?? "").getTime();
    const end = new Date(request.cycleEndAt ?? "").getTime();
    return sum + (Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, end - start) / 3_600_000 : 0);
  }, 0);
  const maxPeriodDays = period === "semua" ? 30 : 31;
  const availableHours = maxPeriodDays * 24 * Math.max(1, settings.machineCount);
  const availableSlots = Math.floor(availableHours / Math.max(1, settings.cycleHours));
  const usedSlots = filtered.filter((request) => request.cycleId || ["berjalan", "selesai"].includes(request.status)).length;
  const finishedWithMoisture = complete.filter((request) => request.finalMoisturePct != null);
  const alertReviews = loadReviewedWeatherAlerts();
  const surveys = loadDemoSurveys();
  const surveyMedian = median(surveys.map((survey) => survey.minutes));
  const unreviewedMetric = "Belum cukup data";

  const metrics: Metric[] = [
    { id: "M1", label: "Median tunggu risiko tinggi", value: highWait.length ? `${median(highWait)!.toLocaleString("id-ID", { maximumFractionDigits: 1 })} jam` : "Belum ada data", note: `${highWait.length} lot risiko tinggi mulai dikeringkan` },
    { id: "M2", label: `Mulai ≤ ${settings.risk.hoursHigh} jam sejak panen`, value: pct(started.filter((request) => { const event = request.timeline.find((item) => item.type === "berjalan"); return event && (new Date(event.at).getTime() - new Date(request.harvestDoneAt ?? request.harvestPlanAt).getTime()) / 3_600_000 <= settings.risk.hoursHigh; }).length, started.length), note: `${started.length} lot mulai dikeringkan` },
    { id: "M3", label: "Petani kecil terlayani", value: pct(smallFarmers.filter((phone) => servedPhones.has(phone)).length, smallFarmers.length), note: `Non-kecil: ${pct(nonSmallFarmers.filter((phone) => servedPhones.has(phone)).length, nonSmallFarmers.length)}` },
    { id: "M4", label: "Pemanfaatan mesin", value: pct(Math.round(driedHours), Math.round(availableHours)), note: `${driedHours.toLocaleString("id-ID", { maximumFractionDigits: 1 })} jam / ${availableHours} jam tersedia (estimasi demo)` },
    { id: "M5", label: "Penggunaan slot", value: pct(usedSlots, availableSlots), note: `${usedSlots} slot terpakai dari ${availableSlots} slot estimasi` },
    { id: "M6", label: "Pengalihan slot batal", value: pct(offers.filter((offer) => offer.outcome === "diterima").length, offers.length), note: `${offers.filter((offer) => offer.outcome === "diterima").length} tawaran diterima / ${offers.length} tawaran` },
    { id: "M7", label: "KA akhir ≤ 14%", value: pct(finishedWithMoisture.filter((request) => (request.finalMoisturePct ?? 100) <= 14).length, finishedWithMoisture.length), note: `${finishedWithMoisture.length} hasil selesai memiliki pengukuran KA akhir` },
    { id: "M8", label: "Mutu fisik hasil", value: unreviewedMetric, note: "Input sampel beras belum tersedia pada demo" },
    { id: "M9", label: "Tindak lanjut cuaca", value: alertReviews.length ? `${alertReviews.length} ditinjau` : unreviewedMetric, note: "Persentase perlu data total peringatan relevan" },
    { id: "M10", label: "Beban pengurusan", value: surveyMedian == null ? unreviewedMetric : `${surveyMedian} menit median`, note: `${surveys.length} survei · median ${median(surveys.map((survey) => survey.visits)) ?? "—"} kunjungan` },
    { id: "M11", label: "Selisih hasil bersih", value: unreviewedMetric, note: "Perlu input harga lokal dan biaya jalur GKP/GKG" },
  ];

  function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (settings.risk.moistHighPct <= settings.risk.moistMedPct || settings.risk.hoursHigh <= settings.risk.hoursMed) {
      setError("Ambang Tinggi harus lebih besar daripada ambang Sedang.");
      return;
    }
    if (settings.tariffPerKg < 0 || settings.machineCount < 1 || settings.machineCapacityKg < 1 || settings.cycleHours < 1) {
      setError("Tarif dan kapasitas harus valid; fasilitas memerlukan minimal satu mesin.");
      return;
    }
    const next = saveAdminSettings({
      risk: settings.risk,
      smallFarmer: settings.smallFarmer,
      tariffPerKg: settings.tariffPerKg,
      confirmHours: settings.confirmHours,
      offerMinutes: settings.offerMinutes,
      facilityName: settings.facilityName,
      machineCount: settings.machineCount,
      machineCapacityKg: settings.machineCapacityKg,
      cycleHours: settings.cycleHours,
      demoRoles: settings.demoRoles,
    }, user.name);
    setSettings(next);
    setNotice(`Versi aturan ${next.version} tersimpan di perangkat demo.`);
    setRefresh((value) => value + 1);
  }

  function exportCsv() {
    const blob = new Blob(["\uFEFF", toCsv(metrics)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `gabahsiaga-m1-m11-${period}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function submitSurvey(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveDemoSurvey({ minutes: Number(surveyMinutes), visits: Number(surveyVisits), assisted: surveyAssisted });
    setNotice("Jawaban survei demo tersimpan tanpa nama atau nomor HP.");
    setRefresh((value) => value + 1);
  }

  const auditEvents = filtered.flatMap((request) => request.timeline.map((event) => ({ ...event, code: request.code })))
    .sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12);
  const settingHistory = loadAdminSettingHistory();
  const periods = [...new Set(requests.map((request) => request.createdAt.slice(0, 7)))].sort().reverse();

  return (
    <div className="space-y-5" key={refresh}>
      <header className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wide text-green-700">Portal admin</p><h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Pengaturan & Evaluasi</h1><p className="mt-1 max-w-2xl text-sm text-ink-600">Atur nilai demo, lihat indikator, dan ekspor ringkasan presentasi.</p></div><SimBadge label="Mode demo" /></header>
      {notice ? <p role="status" className="rounded-xl bg-success-bg p-3 text-sm text-green-900">{notice}</p> : null}
      {error ? <p role="alert" className="rounded-xl bg-risk-high-bg p-3 text-sm text-risk-high">{error}</p> : null}

      <form onSubmit={saveSettings} className="rounded-card border border-line bg-paper p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 text-xl text-green-900"><Gauge className="size-5 text-green-700" aria-hidden="true" />Aturan dan fasilitas</h2><p className="mt-1 text-xs text-ink-600">Versi aktif {settings.version} · diubah {settings.updatedAt === new Date(0).toISOString() ? "belum pernah" : formatDateTime(settings.updatedAt)}</p></div><button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-button bg-green-900 px-4 text-sm font-semibold text-white"><Save className="size-4" aria-hidden="true" />Simpan versi baru</button></div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <fieldset className="space-y-2 rounded-xl bg-green-50 p-3"><legend className="px-1 text-sm font-semibold text-green-950">Ambang risiko</legend>{([["moistHighPct", "KA tinggi (%)"], ["moistMedPct", "KA sedang (%)"], ["hoursHigh", "Jam tinggi"], ["hoursMed", "Jam sedang"]] as const).map(([key, label]) => <label key={key} className="block text-xs text-ink-700">{label}<input type="number" step="0.1" value={settings.risk[key]} onChange={(event) => setSettings((current) => ({ ...current, risk: { ...current.risk, [key]: Number(event.target.value) } }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label>)}</fieldset>
          <fieldset className="space-y-2 rounded-xl bg-green-50 p-3"><legend className="px-1 text-sm font-semibold text-green-950">Petani kecil & tarif</legend><label className="block text-xs text-ink-700">Periode<input value={settings.smallFarmer.period} onChange={(event) => setSettings((current) => ({ ...current, smallFarmer: { ...current.smallFarmer, period: event.target.value } }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label><label className="block text-xs text-ink-700">Luas maksimum (ha)<input type="number" step="0.1" value={settings.smallFarmer.maxLandAreaHa} onChange={(event) => setSettings((current) => ({ ...current, smallFarmer: { ...current.smallFarmer, maxLandAreaHa: Number(event.target.value) } }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label><label className="block text-xs text-ink-700">Panen maksimum (kg)<input type="number" value={settings.smallFarmer.maxHarvestKg} onChange={(event) => setSettings((current) => ({ ...current, smallFarmer: { ...current.smallFarmer, maxHarvestKg: Number(event.target.value) } }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label><label className="block text-xs text-ink-700">Tarif (Rp/kg)<input type="number" value={settings.tariffPerKg} onChange={(event) => setSettings((current) => ({ ...current, tariffPerKg: Number(event.target.value) }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label></fieldset>
          <fieldset className="space-y-2 rounded-xl bg-green-50 p-3"><legend className="px-1 text-sm font-semibold text-green-950">Jadwal dan tawaran</legend><label className="block text-xs text-ink-700">Konfirmasi sebelum slot (jam)<input type="number" value={settings.confirmHours} onChange={(event) => setSettings((current) => ({ ...current, confirmHours: Number(event.target.value) }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label><label className="block text-xs text-ink-700">Batas jawab tawaran (menit)<input type="number" value={settings.offerMinutes} onChange={(event) => setSettings((current) => ({ ...current, offerMinutes: Number(event.target.value) }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label><p className="rounded-lg bg-paper p-2 text-xs text-ink-600">Konfigurasi tersimpan sebagai versi untuk jejak demo.</p></fieldset>
          <fieldset className="space-y-2 rounded-xl bg-green-50 p-3"><legend className="px-1 text-sm font-semibold text-green-950">Fasilitas & mesin demo</legend><label className="block text-xs text-ink-700">Nama fasilitas<input value={settings.facilityName} onChange={(event) => setSettings((current) => ({ ...current, facilityName: event.target.value }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label><label className="block text-xs text-ink-700">Jumlah mesin<input type="number" min="1" value={settings.machineCount} onChange={(event) => setSettings((current) => ({ ...current, machineCount: Number(event.target.value) }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label><label className="block text-xs text-ink-700">Kapasitas per siklus (kg)<input type="number" value={settings.machineCapacityKg} onChange={(event) => setSettings((current) => ({ ...current, machineCapacityKg: Number(event.target.value) }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label><label className="block text-xs text-ink-700">Lama siklus (jam)<input type="number" value={settings.cycleHours} onChange={(event) => setSettings((current) => ({ ...current, cycleHours: Number(event.target.value) }))} className="mt-1 min-h-10 w-full rounded-button border border-line bg-paper px-2 text-sm" /></label></fieldset>
          <fieldset className="space-y-2 rounded-xl bg-green-50 p-3"><legend className="px-1 text-sm font-semibold text-green-950">Akun peran demo</legend><p className="text-xs text-ink-600">Simulasi pengaktifan akun; belum mengubah autentikasi.</p>{ROLES.map((role) => <label key={role} className="flex min-h-9 items-center gap-2 text-sm capitalize"><input type="checkbox" checked={settings.demoRoles[role] ?? true} onChange={(event) => setSettings((current) => ({ ...current, demoRoles: { ...current.demoRoles, [role]: event.target.checked } }))} className="size-4 accent-green-800" />{role}</label>)}</fieldset>
        </div>
        <p className="mt-3 text-xs text-ink-600">Peran demo dapat dicoba melalui akun pada halaman masuk: {ROLES.join(" · ")}.</p>
      </form>

      <section className="rounded-card border border-line bg-paper p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl text-green-900">Evaluasi M1–M11</h2><p className="mt-1 text-sm text-ink-600">Rumus mengikuti METRICS.md. Angka M8, M10, M11 diberi tanda bila data demo belum cukup.</p></div><button type="button" onClick={exportCsv} className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line px-3 text-sm font-semibold text-green-900"><Download className="size-4" aria-hidden="true" />Ekspor CSV</button></div>
        <div className="mt-4 flex flex-wrap gap-3"><label className="text-xs font-semibold text-ink-700">Periode<select value={period} onChange={(event) => setPeriod(event.target.value)} className="ml-2 min-h-10 rounded-button border border-line bg-paper px-2 text-sm"><option value="semua">Semua data</option>{periods.map((value) => <option key={value} value={value}>{value}</option>)}</select></label><label className="text-xs font-semibold text-ink-700">Mesin<select value={machine} onChange={(event) => setMachine(event.target.value)} className="ml-2 min-h-10 rounded-button border border-line bg-paper px-2 text-sm"><option value="semua">Semua mesin</option><option value="dryer-1">Pengering 1</option><option value="dryer-2">Pengering 2</option></select></label></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <article key={metric.id} className="rounded-xl border border-line bg-green-50 p-4"><p className="text-xs font-bold text-green-700">{metric.id}</p><h3 className="mt-1 text-sm font-semibold text-ink-900">{metric.label}</h3><p className="mt-2 text-xl font-bold text-green-900">{metric.value}</p><p className="mt-1 text-xs text-ink-600">{metric.note}</p></article>)}</div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2"><div className="rounded-card border border-line bg-paper p-5"><h2 className="text-xl text-green-900">Pembanding FIFO vs GABAHSIAGA</h2><p className="mt-1 text-xs text-ink-600">Baseline berikut hanya angka ilustrasi demo, bukan data pra-uji coba.</p><table className="mt-4 w-full border-collapse text-sm"><thead><tr className="border-b border-line text-left text-xs text-ink-600"><th className="py-2">Indikator</th><th className="py-2 text-right">FIFO contoh</th><th className="py-2 text-right">GABAHSIAGA demo</th></tr></thead><tbody><tr className="border-b border-line"><th className="py-2 text-left font-medium">M1 · tunggu risiko tinggi</th><td className="py-2 text-right">24 jam</td><td className="py-2 text-right">{metrics[0].value}</td></tr><tr><th className="py-2 text-left font-medium">M3 · petani kecil</th><td className="py-2 text-right">25%</td><td className="py-2 text-right">{metrics[2].value}</td></tr></tbody></table></div>
        <div className="rounded-card border border-line bg-paper p-5"><h2 className="text-xl text-green-900">Kelengkapan data antrean</h2><p className="mt-1 text-xs text-ink-600">Persentase permohonan dengan isian yang dibutuhkan.</p><div className="mt-4 space-y-3">{[{ label: "Tanpa kadar air", count: filtered.filter((request) => request.moisturePct == null).length }, { label: "Tanpa waktu panen selesai", count: filtered.filter((request) => !request.harvestDoneAt).length }, { label: "Tanpa hasil akhir", count: filtered.filter((request) => request.status === "selesai" && request.finalMoisturePct == null).length }].map((item) => <div key={item.label} className="flex items-center justify-between rounded-xl bg-green-50 p-3 text-sm"><span>{item.label}</span><strong>{filtered.length ? `${Math.round(((filtered.length - item.count) / filtered.length) * 100)}% lengkap` : "—"} · {item.count} perlu dilengkapi</strong></div>)}</div></div></section>

      <section className="grid gap-4 lg:grid-cols-2"><form onSubmit={submitSurvey} className="rounded-card border border-line bg-paper p-5"><h2 className="flex items-center gap-2 text-xl text-green-900"><Sprout className="size-5 text-green-700" aria-hidden="true" />Survei singkat petani</h2><p className="mt-1 text-xs text-ink-600">Catat durasi dan kunjungan tanpa menyimpan nama atau nomor HP.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-xs">Waktu mengurus (menit)<input type="number" min="0" value={surveyMinutes} onChange={(event) => setSurveyMinutes(event.target.value)} className="mt-1 min-h-11 w-full rounded-button border border-line px-3" /></label><label className="text-xs">Jumlah kunjungan<input type="number" min="0" value={surveyVisits} onChange={(event) => setSurveyVisits(event.target.value)} className="mt-1 min-h-11 w-full rounded-button border border-line px-3" /></label></div><label className="mt-3 flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={surveyAssisted} onChange={(event) => setSurveyAssisted(event.target.checked)} className="size-5 accent-green-800" />Didampingi Gapoktan</label><button type="submit" className="mt-3 min-h-11 rounded-button bg-green-900 px-4 text-sm font-semibold text-white">Simpan jawaban demo</button><p className="mt-2 text-xs text-ink-600">{surveys.length} jawaban · median {surveyMedian ?? "—"} menit</p></form>
        <div className="rounded-card border border-line bg-paper p-5"><h2 className="flex items-center gap-2 text-xl text-green-900"><FileClock className="size-5 text-green-700" aria-hidden="true" />Riwayat perubahan</h2><p className="mt-1 text-xs text-ink-600">Riwayat lokal demo: status permohonan dan versi aturan terbaru.</p><ol className="mt-3 max-h-72 space-y-2 overflow-auto">{[...settingHistory.slice(0, 5).map((item) => ({ at: item.updatedAt, label: `Versi aturan ${item.version} disimpan`, actor: item.updatedBy, code: item.facilityName })), ...auditEvents.map((item) => ({ at: item.at, label: item.label, actor: item.actor, code: item.code }))].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 15).map((item, index) => <li key={`${item.at}-${index}`} className="rounded-xl bg-green-50 p-3"><p className="text-sm font-semibold text-ink-900">{item.label} · {item.code}</p><p className="mt-1 text-xs text-ink-600">{formatDateTime(item.at)} · {item.actor}</p></li>)}</ol>{!auditEvents.length && !settingHistory.length ? <p className="mt-3 text-sm text-ink-600">Belum ada perubahan tersimpan.</p> : null}<p className="mt-3 text-xs text-ink-600">Audit log produksi tetap harus dipindahkan ke Supabase agar append-only dan lintas perangkat.</p></div></section>

      <p className="rounded-card border border-line bg-green-100 p-4 text-xs leading-relaxed text-ink-600">Dasbor transparansi publik sudah tersedia di menu Dasbor. Angka publik tetap berlabel simulasi dan anonim. Pengaturan, survei, metrik, dan riwayat pada halaman ini disimpan di perangkat demo.</p>
    </div>
  );
}
