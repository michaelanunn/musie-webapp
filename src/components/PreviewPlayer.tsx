import { useEffect, useRef, useState } from "react";
import { Pause, Play, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeletePreview, useUploadPreview, type PieceMedia } from "@/hooks/use-score-media";
import { MAX_PREVIEW_SECONDS } from "@/lib/scores";

const formatSec = (seconds: number) => `0:0${Math.min(MAX_PREVIEW_SECONDS, Math.max(0, Math.floor(seconds)))}`;

export const PreviewPlayer = ({ pieceId, media }: { pieceId: number; media?: PieceMedia }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(MAX_PREVIEW_SECONDS);
  const [playError, setPlayError] = useState("");
  const upload = useUploadPreview(pieceId);
  const remove = useDeletePreview(pieceId);

  useEffect(() => {
    setPlaying(false); setElapsed(0); setPlayError("");
    setDuration(MAX_PREVIEW_SECONDS);
  }, [media?.previewUrl, pieceId]);

  const toggle = async () => {
    const el = audioRef.current;
    if (!el || !media?.previewUrl) return;
    setPlayError("");
    if (playing) { el.pause(); setPlaying(false); return; }
    if (el.currentTime >= MAX_PREVIEW_SECONDS) el.currentTime = 0;
    try {
      await el.play();
      setPlaying(true);
    } catch {
      setPlayError("Couldn't play this MP3 clip.");
    }
  };

  const errorText = playError || (upload.error instanceof Error ? upload.error.message : "") || (remove.error instanceof Error ? remove.error.message : "");
  const progressPct = duration > 0 ? Math.min(100, (elapsed / duration) * 100) : 0;

  if (!media?.previewUrl && !media?.canUploadPreview) return null;

  return (
    <section aria-label="8-second audio preview" className="mb-6 rounded-xl border border-border bg-card p-4">
      <input
        ref={inputRef}
        aria-label="Upload 8-second MP3 preview"
        type="file"
        accept="audio/mpeg,.mp3"
        className="hidden"
        onChange={(e) => {
          const chosen = e.target.files?.[0];
          if (chosen) upload.mutate(chosen);
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        {media?.previewUrl ? (
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Button type="button" size="icon" variant="outline" aria-label={playing ? "Pause preview" : "Play 8-second preview"} onClick={() => void toggle()}>
              {playing ? <Pause className="h-4 w-4 text-accent" /> : <Play className="h-4 w-4 text-accent" />}
            </Button>
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="truncate">{media.previewSource ?? "8-second preview"}</span>
                <span className="shrink-0 tabular-nums">{formatSec(elapsed)} / {formatSec(duration)}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            <audio
              ref={audioRef}
              src={media.previewUrl}
              preload="metadata"
              onLoadedMetadata={(e) => setDuration(Math.min(MAX_PREVIEW_SECONDS, e.currentTarget.duration || MAX_PREVIEW_SECONDS))}
              onTimeUpdate={(e) => {
                const t = e.currentTarget.currentTime;
                if (t >= MAX_PREVIEW_SECONDS) { e.currentTarget.pause(); e.currentTarget.currentTime = 0; setPlaying(false); setElapsed(0); }
                else setElapsed(t);
              }}
              onEnded={() => { setPlaying(false); setElapsed(0); }}
              onError={() => { setPlaying(false); setPlayError("Couldn't load this MP3 clip."); }}
            />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Add an 8-second MP3 for this song. Only you can see this.</p>
        )}

        <div className="flex items-center gap-2">
          {media?.canUploadPreview && (
            <Button type="button" variant="outline" size="sm" disabled={upload.isPending} onClick={() => inputRef.current?.click()}>
              <Upload className="h-4 w-4" />
              {upload.isPending ? `Uploading ${upload.progress}%` : media.previewUrl ? "Replace MP3" : "Upload 8s MP3"}
            </Button>
          )}
          {media?.canDeletePreview && (
            <Button type="button" variant="ghost" size="icon" aria-label="Remove preview clip" disabled={remove.isPending} onClick={() => remove.mutate()}>
              <Trash2 className="h-4 w-4 text-muted-foreground" />
            </Button>
          )}
        </div>
      </div>
      {errorText && <p role="alert" className="mt-3 text-sm text-destructive">{errorText}</p>}
    </section>
  );
};