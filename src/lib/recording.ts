export const MIN_RECORDING_MS = 5_000;
export const MAX_RECORDING_MS = 30_000;

export const canStopRecording = (elapsedMs: number) => elapsedMs >= MIN_RECORDING_MS;
export const mustStopRecording = (elapsedMs: number) => elapsedMs >= MAX_RECORDING_MS;
export const formatSeconds = (ms: number) => `0:${String(Math.min(Math.floor(ms / 1000), MAX_RECORDING_MS / 1000)).padStart(2, "0")}`;

// MP4 plays everywhere, so prefer it over WebM when the browser can record it.
const formats = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
export const recordingFormat = () => formats.find((format) => MediaRecorder.isTypeSupported(format));

// MediaRecorder rarely writes MP3 directly; these formats are converted after recording.
const audioFormats = ["audio/mpeg", "audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
export const audioRecordingFormat = () => audioFormats.find((format) => MediaRecorder.isTypeSupported(format));

export const cameraMessage = (error: unknown) => {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "Musie can't use your camera and microphone. Allow both in your browser's site settings, then try again. If you're in a preview, open Musie in its own tab.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No camera and microphone were found on this device.";
  if (name === "NotReadableError") return "Another app is using your camera or microphone. Close it and try again.";
  return "Couldn't start the camera. Please try again.";
};

export const microphoneMessage = (error: unknown) => {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "Musie can't use your microphone. Allow it in your browser's site settings, then try again. If you're in a preview, open Musie in its own tab.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No microphone was found on this device.";
  if (name === "NotReadableError") return "Another app is using your microphone. Close it and try again.";
  return "Couldn't start the microphone. Please try again.";
};

export const MAX_MEDIA_BYTES = 100 * 1024 * 1024;
export type MediaType = "video/mp4" | "audio/mpeg";

/** Browsers name MP3s differently, so fall back to the file's extension. */
export const uploadType = (file: { name: string; type: string }): MediaType | null => {
  if (file.type === "video/mp4" || /\.mp4$/i.test(file.name)) return "video/mp4";
  if (["audio/mpeg", "audio/mp3"].includes(file.type) || /\.mp3$/i.test(file.name)) return "audio/mpeg";
  return null;
};

/** Why a chosen file can't be posted, or null when it can. */
export const uploadProblem = (file: { name: string; type: string; size: number }, durationMs?: number): string | null => {
  if (!uploadType(file)) return "Choose an MP4 video or an MP3.";
  if (file.size <= 0) return "That file is empty.";
  if (file.size > MAX_MEDIA_BYTES) return "That file is over 100 MB. Choose a smaller one.";
  if (durationMs === undefined) return null;
  if (!Number.isFinite(durationMs)) return "Couldn't read how long that file is. Try another one.";
  // Encoders pad files by a fraction of a second, so allow the same slack as the server.
  if (durationMs < MIN_RECORDING_MS || durationMs > MAX_RECORDING_MS + 500) {
    const seconds = Math.round(durationMs / 1000);
    return `Posts are 5 to 30 seconds. That file is ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}, so trim it first.`;
  }
  return null;
};
