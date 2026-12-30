import { calendarDay, currentStreak } from './streak';
it('starts at zero without activity', () => expect(currentStreak([], '2026-12-28')).toBe(0));
it('a video or practice day counts only once', () => expect(currentStreak(['2026-12-28','2026-12-28'], '2026-12-28')).toBe(1));
it('keeps yesterday alive and breaks after a missed day', () => { expect(currentStreak(['2026-12-26','2026-12-27'], '2026-12-28')).toBe(2); expect(currentStreak(['2026-12-26'], '2026-12-28')).toBe(0); });
it('counts consecutive days over year boundaries', () => expect(currentStreak(['2026-12-31','2027-01-01'], '2027-01-01')).toBe(2));
it('uses the persons local date', () => expect(calendarDay(new Date('2026-12-28T03:00Z'), 'America/Chicago')).toBe('2026-12-27'));
