import { z } from "npm:zod@3.25.76";

export const MAX_PREVIEW_BYTES = 2 * 1024 * 1024;
export const MIN_PREVIEW_MS = 1000;
export const MAX_PREVIEW_MS = 8500;

const pieceId = z.number().int().positive();

export const requestSchema = z.union([
  z.object({ action: z.literal("get"), pieceId }),
  z.object({ action: z.literal("list-previews"), pieceIds: z.array(pieceId).min(1).max(50) }),
  z.object({ action: z.literal("start-preview-upload"), pieceId, sizeBytes: z.number().int().positive().max(MAX_PREVIEW_BYTES) }),
  z.object({ action: z.literal("save-preview"), pieceId, uploadId: z.string().uuid(), durationMs: z.number().int().min(MIN_PREVIEW_MS).max(MAX_PREVIEW_MS) }),
  z.object({ action: z.literal("delete-preview"), pieceId }),
]);

export const previewKey = (id: number, uploadId: string) => `previews/${id}/${uploadId}.mp3`;

/** Why an uploaded MP3 preview can't be saved, or null when it is a valid MP3 within the size limit. */
export const mp3Problem = (file: { size: number; contentType: string; head: Uint8Array } | null) => {
  if (!file || file.size === 0) return "The MP3 clip didn't finish uploading. Please try again.";
  if (file.size > MAX_PREVIEW_BYTES) return "That MP3 clip is too large (max 2 MB).";
  const isId3 = file.head[0] === 0x49 && file.head[1] === 0x44 && file.head[2] === 0x33;
  const isMpegFrame = file.head[0] === 0xff && (file.head[1] & 0xe0) === 0xe0;
  const mimeOk = file.contentType.toLowerCase().startsWith("audio/mpeg");
  if (!mimeOk || !(isId3 || isMpegFrame)) return "That file isn't an MP3 Musie can play.";
  return null;
};