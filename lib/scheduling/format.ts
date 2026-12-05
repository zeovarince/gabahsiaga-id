const decimalFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

/** Angka gaya Indonesia: 25,8 */
export function formatDecimal(value: number): string {
  if (!Number.isFinite(value)) return "-";
  return decimalFormatter.format(value);
}

/** Persentase gaya Indonesia: 25,8% */
export function formatPercent(value: number): string {
  return `${formatDecimal(value)}%`;
}

/** Jam dengan satu desimal bila perlu: 6 jam, 12,5 jam */
export function formatHours(value: number): string {
  return `${formatDecimal(value)} jam`;
}

/** Format jam lokal WIB untuk teks "Perkiraan baru: 18.30 WIB". */
export function formatClockWIB(date: Date): string {
  const parts = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).formatToParts(date);
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour}.${minute} WIB`;
}
