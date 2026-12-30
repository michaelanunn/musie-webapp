import { useCallback, useEffect, useRef, useState } from "react";
import { audioRecordingFormat, cameraMessage, canStopRecording, MAX_RECORDING_MS, microphoneMessage, mustStopRecording, recordingFormat, uploadProblem, uploadType } from "@/lib/recording";
import { encodeMp3 } from "@/lib/mp3";

type Phase = "off" | "starting" | "ready" | "countdown" | "recording" | "processing" | "done";
export type RecorderMode = "video" | "audio";
export interface Recording { blob: Blob; url: string; durationMs: number; uploaded?: boolean }

const readDuration = (url: string, type: string) => new Promise<number>((resolve, reject) => {
  const isVideo = type === "video/mp4";
  const media = document.createElement(isVideo ? "video" : "audio");
  const unreadable = () => reject(new Error(isVideo ? "This browser can't play that video. Try exporting it as a standard MP4." : "Couldn't read that MP3. Try another file."));
  media.preload = "metadata";
  // A video with no picture size uses a format this browser can't show.
  media.onloadedmetadata = () => (isVideo && !(media as HTMLVideoElement).videoWidth ? unreadable() : resolve(media.duration * 1000));
  media.onerror = unreadable;
  media.src = url;
});
type Facing = "user" | "environment";

export const useRecorder = () => {
  const [phase, setPhase] = useState<Phase>("off");
  const [mode, setMode] = useState<RecorderMode>("video");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facing, setFacing] = useState<Facing>("user");
  const [canFlip, setCanFlip] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [error, setError] = useState<string | null>(null);
  const live = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<number>();
  const request = useRef(0);
  const objectUrl = useRef<string | null>(null);

  const closeCamera = useCallback(() => {
    live.current?.getTracks().forEach((track) => track.stop());
    live.current = null;
    setStream(null);
  }, []);
  const discard = useCallback(() => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
    setRecording(null);
  }, []);

  const openMedia = useCallback(async (nextFacing: Facing, nextMode: RecorderMode) => {
    const current = ++request.current;
    setError(null); setPhase("starting"); setElapsed(0); setMode(nextMode);
    discard(); closeCamera();
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error("unsupported");
      const next = await navigator.mediaDevices.getUserMedia({
        ...(nextMode === "video" ? { video: { facingMode: nextFacing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } } } : {}),
        // Speech clean-up muffles instruments, so record the room as it sounds.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (request.current !== current) { next.getTracks().forEach((track) => track.stop()); return; }
      live.current = next;
      setStream(next); setFacing(nextFacing); setPhase("ready");
      if (nextMode === "video") {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (request.current === current) setCanFlip(devices.filter((device) => device.kind === "videoinput").length > 1);
      } else setCanFlip(false);
    } catch (failure) {
      if (request.current !== current) return;
      setPhase("off");
      setError(failure instanceof Error && failure.message === "unsupported"
        ? `This browser can't record ${nextMode === "audio" ? "audio" : "video"}. Try the latest Chrome or Safari.`
        : nextMode === "audio" ? microphoneMessage(failure) : cameraMessage(failure));
    }
  }, [closeCamera, discard]);
  const openCamera = useCallback((nextFacing: Facing = "user") => openMedia(nextFacing, "video"), [openMedia]);
  const openAudio = useCallback(() => openMedia("user", "audio"), [openMedia]);

  const stop = useCallback(() => { if (recorder.current?.state === "recording") recorder.current.stop(); }, []);

  const begin = useCallback(() => {
    const source = live.current;
    if (!source) return;
    const current = request.current;
    try {
      const chunks: Blob[] = [];
      const mimeType = mode === "audio" ? audioRecordingFormat() : recordingFormat();
      const options: MediaRecorderOptions = { audioBitsPerSecond: 160_000 };
      if (mimeType) options.mimeType = mimeType;
      if (mode === "video") options.videoBitsPerSecond = 2_500_000;
      const next = new MediaRecorder(source, options);
      let startedAt = performance.now();
      next.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      next.onstart = () => {
        startedAt = performance.now();
        window.clearInterval(timer.current);
        timer.current = window.setInterval(() => {
          const passed = performance.now() - startedAt;
          setElapsed(Math.min(passed, MAX_RECORDING_MS));
          if (mustStopRecording(passed)) stop();
        }, 100);
      };
      next.onstop = () => {
        const passed = performance.now() - startedAt;
        window.clearInterval(timer.current);
        if (request.current !== current) return;
        closeCamera();
        if (!canStopRecording(passed)) {
          setPhase("off"); setElapsed(0);
          setError("That recording stopped before 5 seconds. Please try again.");
          return;
        }
        const blob = new Blob(chunks, { type: next.mimeType.split(";")[0] });
        const finish = (finished: Blob) => {
          if (request.current !== current) return;
          const url = URL.createObjectURL(finished);
          objectUrl.current = url;
          setRecording({ blob: finished, url, durationMs: Math.round(Math.min(passed, MAX_RECORDING_MS)) });
          setPhase("done");
        };
        if (mode === "video") finish(blob);
        else {
          setPhase("processing");
          void encodeMp3(blob).then(finish).catch((failure) => {
            if (request.current !== current) return;
            setPhase("off"); setElapsed(0);
            setError(failure instanceof Error ? failure.message : "Couldn't prepare that MP3. Please try again.");
          });
        }
      };
      recorder.current = next;
      next.start(1000);
      setElapsed(0); setPhase("recording");
    } catch { closeCamera(); setPhase("off"); setError("Couldn't start recording. Please try again."); }
  }, [closeCamera, mode, stop]);

  const start = useCallback((delaySeconds: number) => {
    let left = delaySeconds;
    setCountdown(left); setPhase("countdown");
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      left -= 1;
      setCountdown(left);
      if (left <= 0) { window.clearInterval(timer.current); begin(); }
    }, 1000);
  }, [begin]);
  const cancelCountdown = useCallback(() => { window.clearInterval(timer.current); setPhase("ready"); }, []);

  const reset = useCallback(() => { discard(); setElapsed(0); setError(null); setMode("video"); setPhase("off"); }, [discard]);
  const chooseFile = useCallback(async (file: File) => {
    const current = ++request.current;
    setError(null);
    const type = uploadType(file);
    const problem = uploadProblem(file);
    if (problem || !type) { setError(problem); return; }
    const blob = file.slice(0, file.size, type);
    const url = URL.createObjectURL(blob);
    try {
      const durationMs = await readDuration(url, type);
      const lengthProblem = uploadProblem(file, durationMs);
      if (lengthProblem) throw new Error(lengthProblem);
      if (request.current !== current) { URL.revokeObjectURL(url); return; }
      discard();
      objectUrl.current = url;
      setRecording({ blob, url, durationMs: Math.round(durationMs), uploaded: true });
      setPhase("done");
    } catch (failure) {
      URL.revokeObjectURL(url);
      if (request.current === current) setError(failure instanceof Error ? failure.message : "Couldn't open that file.");
    }
  }, [discard]);

  // Leaving the page turns the camera off and drops the unposted video.
  useEffect(() => () => {
    request.current += 1;
    window.clearInterval(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
    live.current?.getTracks().forEach((track) => track.stop());
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  return { phase, mode, stream, facing, canFlip, countdown, elapsed, recording, error, openCamera, openAudio, start, cancelCountdown, stop, reset, chooseFile, flip: () => openCamera(facing === "user" ? "environment" : "user") };
};
