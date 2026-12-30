import { assert, assertEquals } from "jsr:@std/assert@1";
import { MAX_MEDIA_BYTES, requestSchema, mediaProblem } from "./rules.ts";

const publish = { action: "publish", uploadId: crypto.randomUUID(), contentType: "video/mp4", pieceId: 1, caption: "", durationMs: 12000 };
Deno.test("videos must be 5 to 30 seconds", () => {
  assert(requestSchema.safeParse(publish).success);
  assert(requestSchema.safeParse({ ...publish, durationMs: 5000 }).success);
  assertEquals(requestSchema.safeParse({ ...publish, durationMs: 4900 }).success, false);
  assertEquals(requestSchema.safeParse({ ...publish, durationMs: 31000 }).success, false);
});
Deno.test("a post must be linked to a song", () => {
  const { pieceId: _, ...withoutPiece } = publish;
  assertEquals(requestSchema.safeParse(withoutPiece).success, false);
});
Deno.test("only real videos of an allowed size can be posted", () => {
  const mp4 = new Uint8Array([0, 0, 0, 32, 0x66, 0x74, 0x79, 0x70]);
  assertEquals(mediaProblem({ size: 900, contentType: "video/mp4", head: mp4 }, "video/mp4"), null);
  assert(mediaProblem(null, "video/mp4"));
  assert(mediaProblem({ size: MAX_MEDIA_BYTES + 1, contentType: "video/mp4", head: mp4 }, "video/mp4"));
  assert(mediaProblem({ size: 900, contentType: "video/mp4", head: new TextEncoder().encode("<html></html>") }, "video/mp4"));
});
Deno.test("MP3 recordings can be posted too, other sound files can't", () => {
  assert(requestSchema.safeParse({ ...publish, contentType: "audio/mpeg" }).success);
  assertEquals(requestSchema.safeParse({ ...publish, contentType: "audio/wav" }).success, false);
  const id3 = new TextEncoder().encode("ID3\u0004");
  assertEquals(mediaProblem({ size: 900, contentType: "audio/mpeg", head: id3 }, "audio/mpeg"), null);
  assertEquals(mediaProblem({ size: 900, contentType: "audio/mpeg", head: new Uint8Array([0xff, 0xfb, 0x90, 0]) }, "audio/mpeg"), null);
  assert(mediaProblem({ size: 900, contentType: "audio/mpeg", head: new TextEncoder().encode("RIFF") }, "audio/mpeg"));
  assert(mediaProblem({ size: 900, contentType: "audio/mpeg", head: id3 }, "video/mp4"));
});
Deno.test("comments need words and stay under 500 characters", () => {
  const comment = { action: "comment", postId: crypto.randomUUID(), body: "Lovely phrasing" };
  assert(requestSchema.safeParse(comment).success);
  assertEquals(requestSchema.safeParse({ ...comment, body: "   " }).success, false);
  assertEquals(requestSchema.safeParse({ ...comment, body: "a".repeat(501) }).success, false);
});
