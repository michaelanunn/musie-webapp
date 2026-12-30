import { Pause, Play } from "lucide-react";
import { BookCover } from "@/components/BookCover";
import { coverColors } from "@/lib/covers";
import type { Piece } from "@/lib/pieces";

interface ScoreCoverProps { piece: Piece; index: number; playing: boolean; onTogglePreview?: () => void }

export const ScoreCover = ({ piece, index, playing, onTogglePreview }: ScoreCoverProps) => (
  <BookCover to={`/score/${piece.id}`} label={`Open score: ${piece.title} by ${piece.artist}`} title={piece.title} index={index} color={coverColors[index % coverColors.length]}>
    <p className="line-clamp-2 min-w-0 flex-1 break-words text-xs font-bold leading-snug sm:text-sm">{piece.artist}</p>
    {onTogglePreview && (
      <button type="button" onClick={onTogglePreview} aria-label={playing ? `Pause ${piece.title}` : `Play 8 seconds of ${piece.title}`}
        className={`pointer-events-auto -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${playing ? "opacity-100" : "opacity-25"}`}>
        {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
      </button>
    )}
  </BookCover>
);
