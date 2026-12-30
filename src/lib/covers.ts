/** Cover inks and typefaces cycle at different lengths, so neighbouring books rarely share a look. */
export const coverColors = [
  "bg-cover-rose text-cover-rose-ink",
  "bg-cover-aqua text-cover-aqua-ink",
  "bg-cover-butter text-cover-butter-ink",
  "bg-cover-periwinkle text-cover-periwinkle-ink",
  "bg-cover-coral text-cover-coral-ink",
  "bg-cover-sage text-cover-sage-ink",
  "bg-cover-cream text-cover-cream-ink",
  "bg-cover-blue text-cover-blue-ink",
  "bg-cover-tangerine text-cover-tangerine-ink",
  "bg-cover-lilac text-cover-lilac-ink",
  "bg-cover-latte text-cover-latte-ink",
  "bg-cover-peach text-cover-peach-ink",
];

/** `advance` is the typeface's average capital width in ems, measured from the font files. */
export const coverFonts = [
  { className: "font-cover-londrina", advance: 0.5 },
  { className: "font-cover-shrikhand", advance: 0.77 },
  { className: "font-cover-ranchers", advance: 0.57 },
  { className: "font-cover-chango", advance: 0.96 },
  { className: "font-cover-chicle", advance: 0.46 },
  { className: "font-cover-slackey", advance: 0.84 },
  { className: "font-cover-bagel", advance: 0.7 },
];

/** Long words skip the widest typefaces, so they still come out large. */
export const coverFont = (title: string, index: number) => {
  const longest = Math.max(...splitTitle(title).map((line) => Array.from(line).length));
  const widest = longest >= 10 ? 0.75 : longest >= 8 ? 0.9 : 1;
  const choices = coverFonts.filter((font) => font.advance < widest);
  return choices[index % choices.length];
};

const LINE_WIDTH = 82; // percent of the cover's width
const TITLE_HEIGHT = 104;
const LARGEST = 46;
const MOST_STRETCH = 2.2;

const splitTitle = (title: string) => {
  const words = title.trim().split(/\s+|(?<=-)(?=\S)/u).filter(Boolean);
  const lines: string[] = [];
  for (const word of words) {
    const last = lines[lines.length - 1];
    const joined = last?.endsWith("-") ? `${last}${word}` : `${last} ${word}`;
    // Little words such as "in C" share a line instead of filling the cover alone.
    if (last && (word.length <= 2 || last.length <= 2) && joined.length <= 9) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
};

/** Sizes each line to fill the cover, in percent of its width, and stretches short titles into tall letters. */
export const coverTitle = (title: string, advance: number) => {
  const lines = splitTitle(title);
  const sizes = lines.map((line) => Math.min(LARGEST, LINE_WIDTH / (Array.from(line).length * advance)));
  const total = sizes.reduce((sum, size) => sum + size, 0);
  const shrink = Math.min(1, TITLE_HEIGHT / total);
  const stretch = Math.min(MOST_STRETCH, Math.max(1, (TITLE_HEIGHT * 0.85) / total));
  return { lines: lines.map((text, i) => ({ text, size: Math.round(sizes[i] * shrink * 10) / 10 })), stretch };
};
