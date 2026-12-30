import { MAX_PREVIEW_BYTES, previewFileProblem, scoreForPiece } from "./scores";

it("attaches public-domain scores only to their matching title and composer", () => {
  expect(scoreForPiece({ id: 2, title: "Fur Elise", artist: "Ludwig van Beethoven" })?.url).toContain("fur-elise.pdf");
  expect(scoreForPiece({ id: 23, title: "Fantaisie-Impromptu", artist: "Frédéric Chopin" })?.url).toContain("fantaisie-impromptu.pdf");
  expect(scoreForPiece({ id: 33, title: "Reverie", artist: "Claude Debussy" })?.url).toContain("reverie.pdf");
  expect(scoreForPiece({ id: 126, title: "Experience", artist: "Ludovico Einaudi" })).toBeUndefined();
  expect(scoreForPiece({ id: 2, title: "Für Elise", artist: "Someone Else" })).toBeUndefined();
  expect(scoreForPiece({ id: 8, title: "Prelude in C Minor", artist: "Johann Sebastian Bach" })).toBeUndefined();
});

it("validates 8-second MP3 preview clips", () => {
  expect(previewFileProblem({ name: "clip.mp3", type: "audio/mpeg", size: 120_000 }, 8)).toBeNull();
  expect(previewFileProblem({ name: "clip.wav", type: "audio/wav", size: 120_000 }, 6)).toMatch(/MP3/i);
  expect(previewFileProblem({ name: "clip.mp3", type: "audio/mpeg", size: MAX_PREVIEW_BYTES + 1 }, 6)).toMatch(/2 MB/i);
  expect(previewFileProblem({ name: "clip.mp3", type: "audio/mpeg", size: 120_000 }, 9)).toMatch(/8 seconds/i);
  expect(previewFileProblem({ name: "clip.mp3", type: "audio/mpeg", size: 120_000 }, 0.4)).toMatch(/1 second/i);
});
