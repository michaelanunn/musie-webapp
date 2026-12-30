import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useBlocker, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Mic, Music2, Play, RotateCcw, Square, SwitchCamera, Timer, Upload, Video, X } from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { PiecePicker } from "@/components/PiecePicker";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { usePublishPost } from "@/hooks/use-posts";
import { useRecorder } from "@/hooks/use-recorder";
import { getPiece, type Piece } from "@/lib/pieces";
import { canStopRecording, formatSeconds, MAX_RECORDING_MS, MIN_RECORDING_MS } from "@/lib/recording";

const Record = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const pieceId = Number(params.get("piece"));
  const linked = useQuery({ queryKey: ["piece", pieceId], enabled: Number.isSafeInteger(pieceId) && pieceId > 0 && pieceId <= 2_147_483_647, queryFn: () => getPiece(pieceId) });
  const { phase, mode, stream, facing, canFlip, countdown, elapsed, recording, error, openCamera, openAudio, start, cancelCountdown, stop, reset, chooseFile, flip } = useRecorder();
  const publish = usePublishPost();
  const [timerDelay, setTimerDelay] = useState<3 | 10>(3);
  // undefined until the person picks, so a song opened from its own page stays selected.
  const [picked, setPicked] = useState<Piece[]>();
  const [caption, setCaption] = useState("");
  const preview = useRef<HTMLVideoElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const pieces = picked ?? (linked.data ? [linked.data] : []);

  const mounted = useRef(true);
  const posted = useRef(false);
  // Leaving drops the recording, so ask first.
  const leaving = useBlocker(({ currentLocation, nextLocation }) => !!recording && !posted.current && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { if (preview.current) preview.current.srcObject = stream; }, [stream]);

  const post = async () => {
    if (!recording || !pieces[0]) return;
    try {
      await publish.mutateAsync({ recording, piece: pieces[0], caption });
      posted.current = true;
      toast.success("Posted to your profile");
      if (mounted.current) navigate("/profile");
    } catch (failure) {
      // While this page is open, the message is shown above the buttons.
      if (!mounted.current) toast.error(failure instanceof Error ? failure.message : "Your post didn't go through.");
    }
  };

  return (
    <Layout showBranding={true}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <input ref={fileInput} type="file" accept="video/mp4,audio/mpeg,.mp4,.mp3" aria-label="Upload an MP4 or MP3" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void chooseFile(file); event.target.value = ""; }} />
        {!recording ? (
          <Card className="p-6">
            {linked.data && <p className="mb-4 text-center text-sm">Recording <span className="font-semibold">{linked.data.title}</span> · {linked.data.artist}</p>}
            <div className="relative mb-4 flex aspect-[3/4] max-h-[60vh] w-full items-center justify-center overflow-hidden rounded-lg bg-muted sm:aspect-video">
              {stream
                ? mode === "video"
                  ? <video ref={preview} autoPlay muted playsInline aria-label="Camera preview" className={`h-full w-full object-contain ${facing === "user" ? "-scale-x-100" : ""}`} />
                  : <div className="flex flex-col items-center gap-3 text-accent"><Mic className="h-16 w-16" /><p className="text-sm font-medium">Microphone ready</p></div>
                : mode === "audio" ? <Mic className="h-16 w-16 text-muted-foreground" /> : <Video className="h-16 w-16 text-muted-foreground" />}
              {phase === "countdown" && <p role="timer" aria-label={`Recording starts in ${countdown}`} className="absolute inset-0 flex items-center justify-center bg-background/40 text-8xl font-bold">{countdown}</p>}
              {phase === "recording" && <p className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-background/80 px-3 py-1 text-sm font-semibold tabular-nums"><span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />{formatSeconds(elapsed)} / {formatSeconds(MAX_RECORDING_MS)}</p>}
              {phase === "ready" && (
                <div className="absolute right-4 top-4 flex gap-2">
                  {canFlip && mode === "video" && <Button variant="outline" size="icon" className="h-9 w-9 bg-background" aria-label="Switch camera" onClick={() => void flip()}><SwitchCamera className="h-5 w-5" /></Button>}
                  <Button variant="outline" size="sm" className="bg-background" aria-label={`Countdown: ${timerDelay} seconds`} onClick={() => setTimerDelay(timerDelay === 3 ? 10 : 3)}><Timer className="h-4 w-4 mr-1" />{timerDelay}s</Button>
                </div>
              )}
            </div>

            {phase === "recording" && (
              <div className="relative mb-4 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-label="Recording length" aria-valuemin={0} aria-valuemax={30} aria-valuenow={Math.floor(elapsed / 1000)}>
                <div className="h-full bg-primary" style={{ width: `${(elapsed / MAX_RECORDING_MS) * 100}%` }} />
                <span className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${(MIN_RECORDING_MS / MAX_RECORDING_MS) * 100}%` }} />
              </div>
            )}
            {error && <p role="alert" className="mb-4 text-center text-sm text-destructive">{error}</p>}

            {(phase === "off" || phase === "starting") && (
              <div className="mb-4 grid grid-cols-2 gap-2">
                <Button size="lg" className="px-2" disabled={phase === "starting"} onClick={() => void openCamera()}><Video className="mr-2 h-5 w-5" />{phase === "starting" && mode === "video" ? "Turning on…" : "Record video"}</Button>
                <Button size="lg" className="px-2" disabled={phase === "starting"} onClick={() => void openAudio()}><Mic className="mr-2 h-5 w-5" />{phase === "starting" && mode === "audio" ? "Turning on…" : "Record audio"}</Button>
              </div>
            )}
            {phase === "off" && <Button size="lg" variant="outline" className="mb-4 w-full" onClick={() => fileInput.current?.click()}><Upload className="mr-2 h-5 w-5" />Upload an MP4 or MP3</Button>}
            {phase === "processing" && <Button size="lg" className="mb-4 w-full" disabled><Music2 className="mr-2 h-5 w-5" />Preparing your MP3…</Button>}
            {phase === "ready" && <Button size="lg" className="mb-4 w-full" onClick={() => start(timerDelay)}><Play className="mr-2 h-5 w-5" />{mode === "audio" ? "Start audio recording" : "Start video recording"}</Button>}
            {phase === "countdown" && <Button size="lg" variant="outline" className="mb-4 w-full" onClick={cancelCountdown}><X className="mr-2 h-5 w-5" />Cancel</Button>}
            {phase === "recording" && <Button size="lg" variant="destructive" className="mb-4 w-full" disabled={!canStopRecording(elapsed)} onClick={stop}><Square className="mr-2 h-5 w-5" />{canStopRecording(elapsed) ? "Stop Recording" : `Keep playing · ${Math.ceil((MIN_RECORDING_MS - elapsed) / 1000)}s`}</Button>}
            <p className="text-sm text-muted-foreground text-center">Record video or audio, or upload 5 to 30 seconds of your playing. Audio recordings are saved as MP3.</p>
          </Card>
        ) : (
          <Card className="space-y-6 p-6">
            {recording.blob.type.startsWith("audio/")
              ? <div className="rounded-lg bg-muted px-4 py-8"><Music2 aria-hidden="true" className="mx-auto mb-6 h-10 w-10 text-accent" /><audio src={recording.url} controls aria-label="Your recording" className="w-full" /></div>
              : <video src={recording.url} controls playsInline aria-label="Your recording" className="max-h-[60vh] w-full rounded-lg bg-muted" />}
            <div>
              <h2 className="mb-3 text-sm font-medium">What song is this?</h2>
              <PiecePicker selected={pieces} onChange={setPicked} max={1} disabled={publish.isPending} />
            </div>
            <div>
              <div className="mb-2 flex justify-between"><label htmlFor="post-caption" className="text-sm font-medium">Caption (optional)</label><span className="text-xs text-muted-foreground">{caption.length}/300</span></div>
              <Textarea id="post-caption" maxLength={300} value={caption} disabled={publish.isPending} placeholder="Add a caption for this performance…" onChange={(event) => setCaption(event.target.value)} />
            </div>
            <div className="sticky bottom-16 z-10 -mx-6 -mb-6 space-y-3 rounded-b-lg border-t border-border bg-card px-6 py-4">
              {publish.isError && <p role="alert" className="text-sm text-destructive">{publish.error.message}</p>}
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" disabled={publish.isPending} onClick={() => { publish.reset(); if (recording.uploaded) reset(); else if (recording.blob.type.startsWith("audio/")) void openAudio(); else void openCamera(facing); }}><RotateCcw className="mr-2 h-5 w-5" />{recording.uploaded ? "Start over" : "Retake"}</Button>
                <Button className="flex-1" disabled={!pieces[0] || publish.isPending} onClick={() => void post()}>{pieces[0] && <Check className="mr-2 h-5 w-5" />}{publish.isPending ? `Posting… ${publish.progress}%` : pieces[0] ? "Post to Profile" : "Choose a song to post"}</Button>
              </div>
            </div>
          </Card>
        )}
      </div>
      <AlertDialog open={leaving.state === "blocked"} onOpenChange={(open) => { if (!open && leaving.state === "blocked") leaving.reset(); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{publish.isPending ? "Your post is still uploading" : "This isn't posted yet"}</AlertDialogTitle>
            <AlertDialogDescription>{publish.isPending ? "Stay here until it finishes so you don't lose it." : "If you leave now, it will be lost."}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={buttonVariants()}>Stay</AlertDialogCancel>
            <AlertDialogAction className={`${buttonVariants({ variant: "outline" })} text-foreground`} onClick={(event) => { event.preventDefault(); leaving.proceed?.(); }}>Leave anyway</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Record;
