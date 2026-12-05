import { NextResponse } from "next/server";
import type { WeatherSnapshot } from "@/lib/weather/types";

interface RawForecast {
  local_datetime?: unknown;
  utc_datetime?: unknown;
  weather_desc?: unknown;
  t?: unknown;
  hu?: unknown;
}

interface RawBmkg {
  lokasi?: {
    adm4?: unknown;
    desa?: unknown;
    kecamatan?: unknown;
    kotkab?: unknown;
    provinsi?: unknown;
  };
  data?: Array<{ cuaca?: RawForecast[][] }>;
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function numberOrNull(value: unknown): number | null {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

export async function GET(request: Request) {
  const adm4 = new URL(request.url).searchParams.get("adm4")?.trim() ?? "";
  if (!/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(adm4)) {
    return NextResponse.json({ error: "Kode ADM4 tidak valid." }, { status: 400 });
  }

  const apiBase = (process.env.BMKG_API_BASE_URL ?? "https://api.bmkg.go.id").replace(/\/$/, "");
  const url = new URL(`${apiBase}/publik/prakiraan-cuaca`);
  url.searchParams.set("adm4", adm4);

  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      next: { revalidate: 6 * 60 * 60 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: "Prakiraan BMKG belum bisa diambil." }, { status: 502 });
    }

    const raw = (await response.json()) as RawBmkg;
    const location = raw.lokasi;
    const forecast = (raw.data ?? [])
      .flatMap((day) => day.cuaca ?? [])
      .flat()
      .flatMap((item) => {
        const localDatetime = text(item.local_datetime);
        const description = text(item.weather_desc);
        if (!localDatetime || !description) return [];
        return [{
          localDatetime,
          utcDatetime: text(item.utc_datetime),
          description,
          temperatureC: numberOrNull(item.t),
          humidityPct: numberOrNull(item.hu),
          rain: /hujan|gerimis/i.test(description),
        }];
      });

    if (!location || forecast.length === 0) {
      return NextResponse.json({ error: "Format prakiraan BMKG tidak dikenali." }, { status: 502 });
    }

    const result: WeatherSnapshot = {
      adm4: text(location.adm4) || adm4,
      location: {
        village: text(location.desa),
        district: text(location.kecamatan),
        regency: text(location.kotkab),
        province: text(location.provinsi),
      },
      fetchedAt: new Date().toISOString(),
      forecast,
    };
    return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Koneksi cuaca gagal. Data terakhir tetap dapat dipakai." }, { status: 502 });
  }
}
