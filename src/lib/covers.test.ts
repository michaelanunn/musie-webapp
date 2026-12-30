import { coverFont, coverFonts, coverTitle } from "./covers";

it("keeps every title inside its cover in every typeface", () => {
  const titles = ["Für Elise", "Prelude in C Major", "Fantaisie-Impromptu", "Rêverie", "I", "Supercalifragilisticexpialidocious", "a ".repeat(60), "The Well-Tempered Clavier Book One Prelude and Fugue Number Twenty Four"];
  for (const { advance } of coverFonts) for (const title of titles) {
    const { lines, stretch } = coverTitle(title, advance);
    expect(lines.reduce((sum, line) => sum + line.size * stretch, 0)).toBeLessThanOrEqual(106);
    for (const line of lines) expect(line.text.length * advance * line.size).toBeLessThanOrEqual(86);
  }
});
it("never drops a word", () => {
  expect(coverTitle("Prelude in C Major", 0.5).lines.map((line) => line.text).join(" ")).toBe("Prelude in C Major");
  expect(coverTitle("Fantaisie-Impromptu", 0.5).lines.map((line) => line.text)).toEqual(["Fantaisie-", "Impromptu"]);
});
it("keeps long words out of the widest typefaces so they stay large", () => {
  for (let index = 0; index < 7; index++) expect(coverTitle("Experience", coverFont("Experience", index).advance).lines[0].size).toBeGreaterThan(11);
});
