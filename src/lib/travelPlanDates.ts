const DAY_MS = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const LABEL_DATE = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/;

function parseDate(value?: string | null): number | null {
  const raw = value?.trim();
  if (!raw) return null;
  let year: number, month: number, day: number;
  const iso = raw.match(ISO_DATE);
  const label = raw.match(LABEL_DATE);
  if (iso) {
    year = Number(iso[1]); month = Number(iso[2]); day = Number(iso[3]);
  } else if (label) {
    year = Number(label[3]);
    month = MONTHS.findIndex(m => m.toLowerCase() === label[2].toLowerCase()) + 1;
    day = Number(label[1]);
    if (!month) return null;
  } else return null;
  const time = Date.UTC(year, month - 1, day);
  const date = new Date(time);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return time;
}

const formatIso = (time: number) => new Date(time).toISOString().slice(0, 10);
const formatLabel = (time: number) => {
  const date = new Date(time);
  return `${String(date.getUTCDate()).padStart(2, '0')} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};
const formatLike = (original: string, time: number) => ISO_DATE.test(original.trim()) ? formatIso(time) : formatLabel(time);

export const toTravelPlanDateIso = (value?: string | null): string | null => {
  const time = parseDate(value);
  return time === null ? null : formatIso(time);
};

export const travelPlanDateAtIndex = (startDate: string | null | undefined, index: number): string => {
  const start = parseDate(startDate);
  return start === null ? '' : formatLabel(start + index * DAY_MS);
};

/** A new day follows the previous dated day, rather than assuming consecutive tour days. */
export function nextTravelPlanDayDate<T extends { date?: string }>(days: T[], startDate?: string | null): string {
  for (let i = days.length - 1; i >= 0; i--) {
    const raw = days[i].date?.trim();
    const time = parseDate(raw);
    if (raw && time !== null) return formatLike(raw, time + DAY_MS);
  }
  return travelPlanDateAtIndex(startDate, days.length);
}

function hasConsecutiveDates<T extends { date?: string }>(days: T[]): boolean {
  let previousTime: number | null = null;
  let previousIndex = 0;
  for (let i = 0; i < days.length; i++) {
    const raw = days[i].date?.trim();
    if (!raw) continue;
    const time = parseDate(raw);
    if (time === null) return false;
    if (previousTime !== null && time !== previousTime + (i - previousIndex) * DAY_MS) return false;
    previousTime = time;
    previousIndex = i;
  }
  return true;
}

function fillMissingDates<T extends { date?: string }>(days: T[], start: number): T[] {
  let changed = false;
  const next = days.map((day, i) => {
    if (day.date?.trim()) return day;
    changed = true;
    return { ...day, date: formatLabel(start + i * DAY_MS) };
  });
  return changed ? next : days;
}

/**
 * Reconciles dates only when the trip start changes. Existing gaps are kept;
 * legacy consecutive plans without an anchor retain the old alignment behaviour.
 */
export function syncTravelPlanDates<T extends { date?: string }>(
  days: T[],
  startDate?: string | null,
  anchorDate?: string | null,
): T[] {
  const start = parseDate(startDate);
  if (start === null || !days.length) return days;
  const anchor = parseDate(anchorDate);

  if (anchor === null && !hasConsecutiveDates(days)) return fillMissingDates(days, start);

  const delta = anchor === null ? null : Math.round((start - anchor) / DAY_MS);
  let changed = false;
  const next = days.map((day, i) => {
    const raw = day.date?.trim();
    if (!raw) {
      changed = true;
      return { ...day, date: formatLabel(start + i * DAY_MS) };
    }
    if (delta === 0) return day;
    const current = parseDate(raw);
    if (current === null) return day;
    const time = delta === null ? start + i * DAY_MS : current + delta * DAY_MS;
    const date = formatLike(raw, time);
    if (date === day.date) return day;
    changed = true;
    return { ...day, date };
  });
  return changed ? next : days;
}

export function removeTravelPlanDay<T extends { day_number: number; date?: string }>(days: T[], index: number): T[] {
  return days.filter((_, i) => i !== index).map((day, i) => ({ ...day, day_number: i + 1 }));
}

/** Reorders content while leaving each position's date untouched. */
export function moveTravelPlanDay<T extends { date?: string }>(days: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= days.length) return days;
  const dates = days.map(day => day.date);
  const next = [...days];
  const [moved] = next.splice(from, 1);
  next.splice(Math.min(Math.max(to, 0), next.length), 0, moved);
  return next.map((day, i) => day.date === dates[i] ? day : { ...day, date: dates[i] });
}
