/** Consecutive active calendar days; yesterday still counts until today's day ends. */
export const currentStreak = (days: string[], today: string) => {
  const active = new Set(days);
  const previous = (day: string) => new Date(Date.parse(`${day}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
  let cursor = active.has(today) ? today : previous(today), count = 0;
  while (active.has(cursor)) { count++; cursor = previous(cursor); }
  return count;
};
export const calendarDay = (date: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  return ['year','month','day'].map(type => parts.find(p => p.type === type)!.value).join('-');
};
