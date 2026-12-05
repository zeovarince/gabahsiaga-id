export interface WeatherForecastItem {
  localDatetime: string;
  utcDatetime: string;
  description: string;
  temperatureC: number | null;
  humidityPct: number | null;
  rain: boolean;
}

export interface WeatherSnapshot {
  adm4: string;
  location: { village: string; district: string; regency: string; province: string };
  fetchedAt: string;
  forecast: WeatherForecastItem[];
}
