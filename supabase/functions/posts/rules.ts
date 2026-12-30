import { z } from "npm:zod@3.25.76";

export const MAX_MEDIA_BYTES = 100 * 1024 * 1024;
export const PAGE_SIZE = 30;

const contentType = z.enum(["video/mp4", "video/webm", "audio/mpeg"]);
const pieceId = z.number().int().positive();
const before = z.string().datetime({ offset: true }).optional();

const postId = z.string().uuid();
const listSchema = z.discriminatedUnion("scope", [
  z.object({ action: z.literal("list"), scope: z.enum(["recent", "mine", "following", "liked", "saved"]), before }),
  z.object({ action: z.literal("list"), scope: z.literal("piece"), pieceId, before }),
  z.object({ action: z.literal("list"), scope: z.literal("post"), postId, before }),
]);
export type ListRequest = z.infer<typeof listSchema>;

export const requestSchema = z.union([
  listSchema,
  z.object({ action: z.literal("start-upload"), contentType, sizeBytes: z.number().int().positive().max(MAX_MEDIA_BYTES) }),
  z.object({
    action: z.literal("publish"),
    uploadId: z.string().uuid(),
    contentType,
    pieceId,
    caption: z.string().trim().max(300),
    // Recordings and uploaded files run 5 to 30 seconds; the extra half second covers rounding.
    durationMs: z.number().int().min(5000).max(30500),
  }),
  z.object({ action: z.literal("delete"), postId }),
  z.object({ action: z.enum(["like", "save"]), postId, on: z.boolean() }),
  z.object({ action: z.literal("comments"), postId, before }),
  z.object({ action: z.literal("comment"), postId, body: z.string().trim().min(1).max(500) }),
  z.object({ action: z.literal("delete-comment"), commentId: z.string().uuid() }),
]);

const extensions: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "audio/mpeg": "mp3" };
export const mediaKey = (userId: string, uploadId: string, type: string) => `${type === "audio/mpeg" ? "audio" : "videos"}/${userId}/${uploadId}.${extensions[type]}`;
export const mediaKind = (key: string) => (key.endsWith(".mp3") ? "audio" : "video");

const signatures: Record<string, (head: Uint8Array) => boolean> = {
  "video/mp4": (head) => String.fromCharCode(...head.slice(4, 8)) === "ftyp",
  "video/webm": (head) => [0x1a, 0x45, 0xdf, 0xa3].every((byte, i) => head[i] === byte),
  // An MP3 starts with an ID3 tag or an MPEG audio frame.
  "audio/mpeg": (head) => String.fromCharCode(...head.slice(0, 3)) === "ID3" || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0),
};

/** Why an uploaded file can't be posted, or null when it is a real video or MP3 of an allowed size. */
export const mediaProblem = (file: { size: number; contentType: string; head: Uint8Array } | null, type: string) => {
  if (!file || file.size === 0) return "Your file didn't finish uploading. Please try again.";
  if (file.size > MAX_MEDIA_BYTES) return "That file is too large to post.";
  if (file.contentType !== type || !signatures[type]?.(file.head)) return "That file isn't an MP4 or MP3 Musie can play.";
  return null;
};
