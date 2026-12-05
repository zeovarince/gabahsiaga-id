import type { WeatherSnapshot } from "./types";

const SNAPSHOT_PREFIX = "gsi.weather.v1.";
const REVIEWED_KEY = "gsi.weather-reviewed.v1";
const CHANGE_EVENT = "gsi:weather";
const SIX_HOURS = 6 * 60 * 60_000;

function storageAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadWeatherSnapshot(adm4: string): WeatherSnapshot | null {
  if (!storageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(`${SNAPSHOT_PREFIX}${adm4}`);
    return raw ? (JSON.parse(raw) as WeatherSnapshot) : null;
  } catch {
    return null;
  }
}

export function saveWeatherSnapshot(snapshot: WeatherSnapshot): void {
  if (!storageAvailable()) return;
  window.localStorage.setItem(`${SNAPSHOT_PREFIX}${snapshot.adm4}`, JSON.stringify(snapshot));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export async function fetchWeatherSnapshot(
  adm4: string,
  force = false,
): Promise<{ snapshot: WeatherSnapshot | null; stale: boolean; error?: string }> {
  const previous = loadWeatherSnapshot(adm4);
  const age = previous ? Date.now() - new Date(previous.fetchedAt).getTime() : Number.POSITIVE_INFINITY;
  if (!force && previous && age < SIX_HOURS) return { snapshot: previous, stale: false };

  try {
    const response = await fetch(`/api/weather?adm4=${encodeURIComponent(adm4)}`);
    const body = (await response.json()) as WeatherSnapshot | { error?: string };
    if (!response.ok || !("forecast" in body) || body.forecast.length === 0) {
      return { snapshot: previous, stale: Boolean(previous), error: "Prakiraan baru belum tersedia." };
    }
    saveWeatherSnapshot(body);
    return { snapshot: body, stale: false };
  } catch {
    return { snapshot: previous, stale: Boolean(previous), error: "Koneksi cuaca gagal." };
  }
}

export function loadReviewedWeatherAlerts(): string[] {
  if (!storageAvailable()) return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(REVIEWED_KEY) ?? "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function reviewWeatherAlert(id: string): void {
  if (!storageAvailable()) return;
  const reviewed = new Set(loadReviewedWeatherAlerts());
  reviewed.add(id);
  window.localStorage.setItem(REVIEWED_KEY, JSON.stringify([...reviewed]));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeWeather(callback: () => void): () => void {
  if (!storageAvailable()) return () => undefined;
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
