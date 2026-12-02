/** Formatowanie dat i liczb dla locale pl-PL (SRS: i18n; MK-4.2). */
const LOCALE = 'pl-PL';

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

/**
 * Daty z API są lokalne i bez strefy (WIL-2, `2026-11-26T08:00`). Składamy je ręcznie jako UTC,
 * żeby przeglądarka niczego nie przesuwała o strefę czasową.
 */
function parseLocal(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(value);
  if (!m) throw new RangeError(`Nieprawidłowa data: ${value}`);
  const [, y, mo, d, h = '0', mi = '0'] = m;
  return new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi));
}

/** `2026-11-26T08:00` → „26 listopada 2026”. */
export function formatDate(value: string): string {
  return dateFormat.format(parseLocal(value));
}

/** `2026-11-26T08:00` → „08:00”. */
export function formatTime(value: string): string {
  return timeFormat.format(parseLocal(value));
}

/** `2026-11-26T08:00` → „26 listopada 2026, 08:00”. */
export function formatDateTime(value: string): string {
  return `${formatDate(value)}, ${formatTime(value)}`;
}

/** 10420 → „10 420”; `digits` — maks. liczba miejsc po przecinku. */
export function formatNumber(value: number | string, digits = 0): string {
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: digits }).format(Number(value));
}

/** „645 kcal”. */
export function formatKcal(value: number | string): string {
  return `${formatNumber(value, 0)} kcal`;
}

/** 12.5 → „12,5 km”. */
export function formatDistance(km: number | string): string {
  return `${formatNumber(km, 2)} km`;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Sekundy → „h:mm:ss” (lub „m:ss” poniżej godziny). */
export function formatDuration(totalSeconds: number): string {
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

/** Stoper „GG:MM:SS” (MK-2.3). */
export function formatStopwatch(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

/** 330 s/km → „5:30 /km”. */
export function formatPace(secondsPerKm: number): string {
  const s = Math.round(secondsPerKm);
  return `${Math.floor(s / 60)}:${pad(s % 60)} /km`;
}
