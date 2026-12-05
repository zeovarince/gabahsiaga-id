"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CloudRain, RefreshCw } from "lucide-react";
import { DEMO_FACILITY } from "@/lib/demo/seed";
import type { DemoRequest } from "@/lib/domain/requests";
import { ACTIVE_STATUSES } from "@/lib/domain/status";
import { findVillageByName } from "@/lib/data/villages";
import {
  fetchWeatherSnapshot,
  loadReviewedWeatherAlerts,
  loadWeatherSnapshot,
  reviewWeatherAlert,
  subscribeWeather,
} from "@/lib/weather/browser-cache";
import type { WeatherSnapshot } from "@/lib/weather/types";
import { formatDateTime, formatKg } from "@/lib/domain/requests";
import { useDemoAdminSettings } from "@/components/portal/demo-hooks";

const SIX_HOURS = 6 * 60 * 60_000;

function adm4For(request: DemoRequest): string {
  return findVillageByName(request.village)?.adm4 ?? request.adm4;
}

function parseLocalDate(value: string): Date {
  if (/([zZ]|[+-]\d\d:\d\d)$/.test(value)) return new Date(value);
  return new Date(`${value.replace(" ", "T")}+07:00`);
}

interface WeatherAlert {
  id: string;
  request: DemoRequest;
  target: string;
  forecastAt: string;
}

function weatherAlerts(requests: DemoRequest[], snapshots: Map<string, WeatherSnapshot>): WeatherAlert[] {
  const active = requests.filter((request) => ACTIVE_STATUSES.includes(request.status));
  const alerts: WeatherAlert[] = [];
  for (const request of active) {
    const snapshot = snapshots.get(adm4For(request));
    if (!snapshot) continue;
    const targets = [
      { label: "rencana panen", at: request.harvestPlanAt },
      { label: "siap kirim", at: request.readyAt },
    ];
    for (const target of targets) {
      const targetAt = new Date(target.at).getTime();
      if (!Number.isFinite(targetAt)) continue;
      for (const forecast of snapshot.forecast) {
        if (!forecast.rain) continue;
        const forecastAt = parseLocalDate(forecast.localDatetime);
        if (Math.abs(forecastAt.getTime() - targetAt) > SIX_HOURS) continue;
        const id = `${request.id}:${target.label}:${forecast.localDatetime}`;
        alerts.push({ id, request, target: target.label, forecastAt: forecast.localDatetime });
      }
    }
  }
  return alerts;
}

export function OperatorWeather({ requests }: { requests: DemoRequest[] }) {
  const adminSettings = useDemoAdminSettings();
  const adm4s = useMemo(
    () => [...new Set([DEMO_FACILITY.adm4, ...requests.map(adm4For)])],
    [requests],
  );
  const [snapshots, setSnapshots] = useState<Map<string, WeatherSnapshot>>(new Map());
  const [selected, setSelected] = useState(DEMO_FACILITY.adm4);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [weatherError, setWeatherError] = useState(false);

  useEffect(() => {
    const cached = new Map<string, WeatherSnapshot>();
    for (const adm4 of adm4s) {
      const snapshot = loadWeatherSnapshot(adm4);
      if (snapshot) cached.set(adm4, snapshot);
    }
    // Loading browser cache is a synchronization step after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSnapshots(cached);
    setReviewed(loadReviewedWeatherAlerts());

    let cancelled = false;
    setLoading(true);
    void Promise.all(adm4s.map((adm4) => fetchWeatherSnapshot(adm4))).then((results) => {
      if (cancelled) return;
      const next = new Map(cached);
      let failed = false;
      for (const result of results) {
        if (result.snapshot) next.set(result.snapshot.adm4, result.snapshot);
        if (result.error) failed = true;
      }
      setSnapshots(next);
      setWeatherError(failed);
      setLoading(false);
    });
    const unsubscribe = subscribeWeather(() => setReviewed(loadReviewedWeatherAlerts()));
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [adm4s]);

  async function refreshWeather() {
    setRefreshing(true);
    const results = await Promise.all(adm4s.map((adm4) => fetchWeatherSnapshot(adm4, true)));
    setSnapshots((current) => {
      const next = new Map(current);
      for (const result of results) if (result.snapshot) next.set(result.snapshot.adm4, result.snapshot);
      return next;
    });
    setWeatherError(results.some((result) => Boolean(result.error)));
    setRefreshing(false);
  }

  const alerts = weatherAlerts(requests, snapshots);
  const dailyCapacityKg = (adminSettings.machineCount * adminSettings.machineCapacityKg * 24) / adminSettings.cycleHours;
  const openAlerts = alerts.filter((alert) => !reviewed.includes(alert.id));
  const activeRequests = requests.filter((request) => ACTIVE_STATUSES.includes(request.status));
  const supply = [0, 1, 2].map((dayOffset) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() + dayOffset);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const kilos = activeRequests
      .filter((request) => {
        const date = new Date(request.readyAt).getTime();
        return date >= start.getTime() && date < end.getTime();
      })
      .reduce((sum, request) => sum + (request.actualWeightKg ?? request.estWeightKg), 0);
    return { date: start, kilos };
  });
  const selectedSnapshot = snapshots.get(selected);
  const locations = [...snapshots.entries()];

  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-card border border-line bg-paper p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-green-700">Prakiraan BMKG</p>
              <h2 className="mt-1 text-xl text-green-900">Cuaca dan lokasi lahan</h2>
            </div>
            <button
              type="button"
              onClick={refreshWeather}
              disabled={refreshing}
              className="inline-flex min-h-11 items-center gap-2 rounded-button border border-line px-3 text-sm font-semibold text-green-800 hover:bg-green-50 disabled:opacity-60"
            >
              <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
              Perbarui
            </button>
          </div>
          <label className="mt-4 block text-sm font-semibold text-ink-800" htmlFor="weather-location">
            Wilayah
          </label>
          <select
            id="weather-location"
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-button border border-line bg-paper px-3 text-sm"
          >
            {adm4s.map((adm4) => {
              const location = snapshots.get(adm4)?.location;
              const label = location?.village ? `${location.village}, ${location.regency}` : adm4;
              return <option key={adm4} value={adm4}>{label}</option>;
            })}
          </select>
          {weatherError ? (
            <p className="mt-3 rounded-xl bg-waiting-bg p-3 text-sm text-waiting">
              Data cuaca terbaru belum berhasil dimuat. Prakiraan tersimpan tetap ditampilkan bila tersedia.
            </p>
          ) : null}
          {loading && !selectedSnapshot ? (
            <p className="mt-4 text-sm text-ink-600">Mengambil prakiraan terbaru…</p>
          ) : selectedSnapshot ? (
            <>
              <p className="mt-3 text-xs text-ink-600">
                {selectedSnapshot.location.village}, {selectedSnapshot.location.district} ·
                diperbarui {formatDateTime(selectedSnapshot.fetchedAt)}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {selectedSnapshot.forecast.slice(0, 8).map((period) => (
                  <div key={period.localDatetime} className={`rounded-xl border p-3 ${period.rain ? "border-orange-200 bg-orange-50" : "border-line bg-paper"}`}>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                      {period.rain ? <CloudRain className="size-3.5 text-orange-700" aria-hidden="true" /> : null}
                      {formatDateTime(parseLocalDate(period.localDatetime).toISOString())}
                    </p>
                    <p className="mt-1 font-semibold text-green-900">{period.description}</p>
                    <p className="mt-1 text-xs text-ink-600">
                      {period.temperatureC == null ? "—" : `${period.temperatureC}°C`}
                      {period.humidityPct == null ? "" : ` · kelembapan ${period.humidityPct}%`}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-ink-600">
              Belum ada prakiraan tersimpan untuk lokasi ini.
            </p>
          )}
          <p className="mt-3 text-xs text-ink-600">Sumber data: BMKG. Prakiraan dipakai untuk antisipasi, bukan penilaian risiko gabah.</p>
        </div>

        <div className="rounded-card border border-line bg-paper p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-green-700">Proyeksi 3 hari</p>
              <h2 className="mt-1 text-xl text-green-900">Pasokan siap kirim vs kapasitas</h2>
            </div>
            <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-900">Simulasi</span>
          </div>
          <p className="mt-2 text-xs text-ink-600">Kapasitas demo: {formatKg(dailyCapacityKg)} per hari ({adminSettings.machineCount} mesin, {adminSettings.cycleHours} jam/siklus).</p>
          <div className="mt-4 space-y-4">
            {supply.map(({ date, kilos }) => {
      const ratio = Math.min(100, (kilos / dailyCapacityKg) * 100);
              return (
                <div key={date.toISOString()}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="font-semibold text-ink-800">{new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "short", timeZone: "Asia/Jakarta" }).format(date)}</span>
                    <span className="tabular-nums text-ink-600">{formatKg(kilos)} / {formatKg(dailyCapacityKg)}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-green-100">
                    <div className={`h-full rounded-full ${ratio >= 100 ? "bg-orange-600" : "bg-green-700"}`} style={{ width: `${ratio}%` }} />
                  </div>
                  {kilos > dailyCapacityKg ? <p className="mt-1 text-xs font-semibold text-orange-800">Pasokan melebihi kapasitas harian.</p> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-card border border-orange-200 bg-orange-50 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-orange-900">
              <AlertTriangle className="size-4" aria-hidden="true" /> Peringatan hujan
            </p>
            <h2 className="mt-1 text-lg text-orange-950">{openAlerts.length} perlu ditinjau</h2>
          </div>
          <p className="max-w-xl text-xs leading-relaxed text-orange-900">
            Cocok bila prakiraan hujan berada dalam rentang 6 jam dari rencana panen atau waktu siap kirim.
          </p>
        </div>
        {openAlerts.length === 0 ? (
          <p className="mt-3 text-sm text-orange-900">Tidak ada peringatan terbuka pada data prakiraan yang tersedia.</p>
        ) : (
          <ul className="mt-3 divide-y divide-orange-200">
            {openAlerts.map((alert) => (
              <li key={alert.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <p className="text-sm text-orange-950">
                  <strong>{alert.request.code}</strong> · {alert.request.village} · {alert.target} sekitar {formatDateTime(parseLocalDate(alert.forecastAt).toISOString())}
                </p>
                <button
                  type="button"
                  onClick={() => { reviewWeatherAlert(alert.id); setReviewed(loadReviewedWeatherAlerts()); }}
                  className="min-h-11 rounded-button bg-orange-900 px-3 text-sm font-semibold text-white hover:bg-orange-800"
                >
                  Tandai ditinjau
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {locations.length === 0 ? null : <span className="sr-only">Cuaca dimuat untuk {locations.length} lokasi ADM4.</span>}
    </section>
  );
}
