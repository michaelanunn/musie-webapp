import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ScoreCover } from "@/components/ScoreCover";
import { usePreviews } from "@/hooks/use-score-media";
import type { Piece } from "@/lib/pieces";
import { MAX_PREVIEW_SECONDS } from "@/lib/scores";

/** A shelf of covers that share one player, so only one clip sounds at a time. `first` sits before every score. */
export const ScoreGrid = ({ pieces, first }: { pieces: Piece[]; first?: ReactNode }) => {
  const { clipFor, refetch } = usePreviews(pieces);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const onShelf = pieces.some((piece) => piece.id === playing);

  // Removing an audio element from the page doesn't silence it.
  useEffect(() => { const player = audio.current; return () => player?.pause(); }, []);
  useEffect(() => { if (playing !== null && !onShelf) { audio.current?.pause(); setPlaying(null); } }, [playing, onShelf]);

  const stop = () => { audio.current?.pause(); setPlaying(null); };
  const toggle = async (id: number, url: string) => {
    const player = audio.current;
    if (!player) return;
    if (playing === id) return stop();
    player.src = url;
    setPlaying(id);
    try { await player.play(); }
    catch (error) {
      // Tapping another cover interrupts this one, which isn't a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setPlaying((current) => (current === id ? null : current));
      toast.error("Couldn't play that clip. Please try again.");
      void refetch();
    }
  };

  return (
    <>
      <audio ref={audio} className="hidden" onEnded={() => setPlaying(null)} onTimeUpdate={(event) => { if (event.currentTarget.currentTime >= MAX_PREVIEW_SECONDS) stop(); }} />
      <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-4">
        {first}
        {pieces.map((piece, index) => {
          const url = clipFor(piece);
          return <ScoreCover key={piece.id} piece={piece} index={index} playing={playing === piece.id} onTogglePreview={url ? () => void toggle(piece.id, url) : undefined} />;
        })}
      </div>
    </>
  );
};
