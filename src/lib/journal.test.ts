import { bookDate, journalDate, journalDays, practiceBookSpreads } from "./journal";

it("labels journal dates as day month year", () => {
  expect(journalDate(new Date(2026, 0, 31))).toBe("31 January 2026");
});
it("groups only real entries into their calendar days", () => {
  const entries = [
    { created_at: new Date(2026, 0, 31, 15).toISOString(), piece: "First" },
    { created_at: new Date(2026, 0, 31, 10).toISOString(), piece: "Second" },
    { created_at: new Date(2026, 0, 30, 10).toISOString(), piece: "Third" },
  ];
  expect(journalDays(entries).map(day => [day.date, day.logs.length])).toEqual([["31 January 2026", 2], ["30 January 2026", 1]]);
  expect(journalDays([])).toEqual([]);
});
it("labels book pages as month day and short year", () => {
  expect(bookDate(new Date(2026, 11, 30))).toBe("December 30 '26");
});
it("opens an empty practice book with yesterday and today", () => {
  const spreads = practiceBookSpreads([], new Date(2026, 11, 31));
  expect(spreads).toHaveLength(2);
  const latest = spreads[spreads.length - 1];
  expect(latest.left.label).toBe("December 30 '26");
  expect(latest.right.label).toBe("December 31 '26");
  expect(latest.right.isToday).toBe(true);
  expect(latest.left.logs).toEqual([]);
});
it("keeps real entries on dated pages and pairs older days in reading order", () => {
  const entries = [
    { created_at: new Date(2026, 11, 29, 9).toISOString(), piece: "Older" },
    { created_at: new Date(2026, 11, 31, 9).toISOString(), piece: "Latest" },
  ];
  const spreads = practiceBookSpreads(entries, new Date(2026, 11, 31));
  expect(spreads.map(spread => [spread.left.label, spread.right.label])).toEqual([
    ["December 28 '26", "December 29 '26"],
    ["December 30 '26", "December 31 '26"],
  ]);
  expect(spreads[0].right.logs[0].piece).toBe("Older");
  expect(spreads[1].right.logs[0].piece).toBe("Latest");
});
