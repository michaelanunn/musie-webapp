import elise from "@/assets/fur-elise.pdf.asset.json";
import prelude from "@/assets/prelude-c-major.pdf.asset.json";
import gymnopedie from "@/assets/gymnopedie-1.pdf.asset.json";
import fantaisie from "@/assets/fantaisie-impromptu.pdf.asset.json";
import reverie from "@/assets/reverie.pdf.asset.json";
import eliseClip from "@/assets/fur-elise-clip.mp3.asset.json";
import preludeClip from "@/assets/prelude-c-major-clip.mp3.asset.json";
import gymnopedieClip from "@/assets/gymnopedie-1-clip.mp3.asset.json";
import fantaisieClip from "@/assets/fantaisie-impromptu-clip.mp3.asset.json";
import { pieceKey, type Piece } from "./pieces";

export interface ScoreAsset {
  url: string;
  source: string;
  sourceUrl?: string | null;
  /** Eight seconds of a public-domain recording, used until the owner adds a clip. */
  clip?: { url: string; source: string };
}

export const MAX_PREVIEW_SECONDS = 8;
export const MAX_PREVIEW_BYTES = 2 * 1024 * 1024;

export const publicDomainScores: (ScoreAsset & { id: number; title: string; artist: string })[] = [
  { id: 2, title: "Für Elise", artist: "Ludwig van Beethoven", url: elise.url, source: "Mutopia Project", sourceUrl: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=931", clip: { url: eliseClip.url, source: "Public-domain recording · V. Gao" } },
  { id: 8, title: "Prelude in C Major", artist: "Johann Sebastian Bach", url: prelude.url, source: "Mutopia Project", sourceUrl: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=5", clip: { url: preludeClip.url, source: "Public-domain recording · Kimiko Ishizaka" } },
  { id: 16, title: "Gymnopédie No. 1", artist: "Erik Satie", url: gymnopedie.url, source: "Mutopia Project", sourceUrl: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=37", clip: { url: gymnopedieClip.url, source: "Public-domain recording · Robin Alciatore, Musopen" } },
  { id: 23, title: "Fantaisie-Impromptu", artist: "Frédéric Chopin", url: fantaisie.url, source: "Mutopia Project", sourceUrl: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1693", clip: { url: fantaisieClip.url, source: "Public-domain recording · Wilhelm Backhaus, 1908" } },
  { id: 33, title: "Rêverie", artist: "Claude Debussy", url: reverie.url, source: "IMSLP · Fromont 1905", sourceUrl: "https://imslp.org/wiki/R%C3%AAverie,_CD_76_(Debussy,_Claude)" },
];

/** Match both title and composer, never substitute a score for a different song. */
export const scoreForPiece = (piece: Piece) => publicDomainScores.find(score =>
  pieceKey(score.title) === pieceKey(piece.title) && pieceKey(score.artist) === pieceKey(piece.artist));

/** Validate an MP3 preview clip before uploading to musie-preview. */
export const previewFileProblem = (file: { name: string; type: string; size: number }, durationSeconds?: number): string | null => {
  const isMp3 = file.type === "audio/mpeg" || file.name.toLowerCase().endsWith(".mp3");
  if (!isMp3) return "Choose an MP3 file (.mp3).";
  if (file.size <= 0) return "That MP3 file is empty.";
  if (file.size > MAX_PREVIEW_BYTES) return "Keep preview clips under 2 MB.";
  if (durationSeconds !== undefined) {
    if (!Number.isFinite(durationSeconds) || durationSeconds < 1) return "Clip must be at least 1 second long.";
    if (durationSeconds > MAX_PREVIEW_SECONDS + 0.5) return "Keep preview clips to 8 seconds or under.";
  }
  return null;
};
