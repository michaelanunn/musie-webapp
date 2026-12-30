export const journalDate = (date: Date) => `${date.getDate()} ${date.toLocaleString("en-GB", { month: "long" })} ${date.getFullYear()}`;

export const journalDays = <T extends { created_at: string }>(entries: T[]) => {
  const days = new Map<string, T[]>();
  for (const entry of entries) {
    const day = journalDate(new Date(entry.created_at));
    days.set(day, [...(days.get(day) ?? []), entry]);
  }
  return [...days].map(([date, logs]) => ({ date, logs }));
};

export const journalDayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** Book pages use the owner's requested month-day-short-year style. */
export const bookDate = (date: Date) => `${date.toLocaleString("en-US", { month: "long" })} ${date.getDate()} '${String(date.getFullYear()).slice(-2)}`;

export interface BookDay<T> {
  key: string;
  date: Date;
  label: string;
  logs: T[];
  isToday: boolean;
}

export interface BookSpread<T> {
  left: BookDay<T>;
  right: BookDay<T>;
}

const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const practiceBookDays = <T extends { created_at: string }>(entries: T[], now = new Date()): BookDay<T>[] => {
  const days = new Map<string, BookDay<T>>();
  const ensure = (date: Date) => {
    const normalized = dayStart(date);
    const key = journalDayKey(normalized);
    const existing = days.get(key);
    if (existing) return existing;
    const day: BookDay<T> = { key, date: normalized, label: bookDate(normalized), logs: [], isToday: false };
    days.set(key, day);
    return day;
  };

  for (const entry of entries) ensure(new Date(entry.created_at)).logs.push(entry);
  const today = ensure(now);
  ensure(new Date(today.date.getFullYear(), today.date.getMonth(), today.date.getDate() - 1));
  const todayKey = journalDayKey(now);
  return [...days.values()]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map(day => ({ ...day, isToday: day.key === todayKey }));
};

/** Pair days in reading order and always finish with yesterday/today on the latest spread. */
export const practiceBookSpreads = <T extends { created_at: string }>(entries: T[], now = new Date()): BookSpread<T>[] => {
  const days = practiceBookDays(entries, now);
  while (days.length < 4 || days.length % 2 === 1) {
    const first = days[0].date;
    const previous = new Date(first.getFullYear(), first.getMonth(), first.getDate() - 1);
    days.unshift({ key: journalDayKey(previous), date: previous, label: bookDate(previous), logs: [], isToday: false });
  }
  const spreads: BookSpread<T>[] = [];
  for (let index = 0; index < days.length; index += 2) spreads.push({ left: days[index], right: days[index + 1] });
  return spreads;
};
