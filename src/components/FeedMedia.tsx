import { useEffect, useRef, useState } from "react";
import { Music2, Play, VideoOff, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Post } from "@/hooks/use-posts";

interface FeedMediaProps {
  post: Post;
  focused: boolean;
  soundOn: boolean;
  onSoundChange: (on: boolean) => void;
  onPlay: () => void;
}

/** Attempts audible playback first; falls back when the browser blocks autoplay. */
export const FeedMedia = ({ post, focused, soundOn, onSoundChange, onPlay }: FeedMediaProps) => {
  const media = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [soundBlocked, setSoundBlocked] = useState(false);
  const isAudio = post.kind === "audio";

  useEffect(() => {
    const player = media.current;
    if (!player) return;
    if (!focused) { player.pause(); return; }
    if (!isAudio) player.muted = !soundOn;
    // A silent sound recording has nothing to show, so it waits for sound.
    if ((isAudio && !soundOn) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let active = true;
    player.play().catch((error) => { if (active && soundOn && error instanceof DOMException && error.name === "NotAllowedError") { setSoundBlocked(true); onSoundChange(false); } });
    return () => { active = false; player.pause(); };
  }, [focused, soundOn, isAudio, post.video_url, onSoundChange]);

  if (!post.video_url) return <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground"><VideoOff className="h-5 w-5" />This post isn't available right now.</p>;
  if (isAudio) return (
    <div className="flex items-center gap-3 px-4 py-6">
      <Music2 aria-hidden="true" className="h-8 w-8 shrink-0 text-accent" />
      <audio ref={media} src={post.video_url} controls onPlay={() => { onPlay(); onSoundChange(true); }} aria-label={`Audio post: ${post.piece.title}`} className="w-full" />
    </div>
  );
  const toggle = () => {
    const player = media.current;
    if (!player) return;
    if (player.paused) { onPlay(); void player.play().catch(() => undefined); } else player.pause();
  };
  return (
    <div className="relative">
      <video ref={media} src={post.video_url} loop muted={!soundOn} playsInline preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label={`Video post: ${post.piece.title}`} className="max-h-[75vh] w-full object-contain" />
      <button type="button" onClick={toggle} aria-label={playing ? "Pause video" : "Play video"} className="absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        {!playing && <span className="rounded-full bg-background/60 p-4"><Play className="h-8 w-8 fill-current" /></span>}
      </button>
      {soundBlocked && !soundOn && <p className="pointer-events-none absolute bottom-5 right-16 rounded-full bg-background/80 px-3 py-1 text-xs">Tap for sound</p>}
      <Button variant="ghost" size="icon" onClick={() => { const next = !soundOn; onSoundChange(next); if (next && media.current) { media.current.muted = false; onPlay(); void media.current.play().catch(() => undefined); } }} aria-label={soundOn ? "Turn sound off" : "Turn sound on"} className="absolute bottom-3 right-3 h-11 w-11 rounded-full bg-background/60">
        {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
      </Button>
    </div>
  );
};
