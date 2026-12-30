import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createR2 } from "./r2.ts";
import { listPosts } from "./feed.ts";
import { requestSchema, mediaKey, mediaProblem } from "./rules.ts";
import { addComment, deleteComment, listComments, setMark } from "./social.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const storage = () => {
  const [url, id, secret] = ["R2_BUCKET_URL", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"].map((name) => Deno.env.get(name));
  return url && id && secret ? createR2(url, id, secret) : null;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? "";
    const { data: { user } } = token ? await db.auth.getUser(token) : { data: { user: null } };
    if (!user) return json({ error: "Please sign in again." }, 401);

    const parsed = requestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "That request isn't valid.", details: parsed.error.flatten() }, 400);
    const input = parsed.data;

    const { data: me, error: meError } = await db.from("profiles").select("onboarding_completed").eq("id", user.id).maybeSingle();
    if (meError) throw meError;
    if (!me?.onboarding_completed) return json({ error: "Finish onboarding first." }, 403);

    const r2 = storage();

    if (input.action === "list") return json(await listPosts(db, user.id, input, r2 ? r2.playbackUrl : null));

    if (input.action === "like" || input.action === "save") {
      const { body, status } = await setMark(db, input.action === "like" ? "post_likes" : "post_saves", user.id, input.postId, input.on);
      return json(body, status);
    }
    if (input.action === "comments") {
      const { body, status } = await listComments(db, user.id, input.postId, input.before);
      return json(body, status);
    }
    if (input.action === "comment") {
      const { body, status } = await addComment(db, user.id, input.postId, input.body);
      return json(body, status);
    }
    if (input.action === "delete-comment") {
      const { body, status } = await deleteComment(db, user.id, input.commentId);
      return json(body, status);
    }

    if (!r2) return json({ error: "Video storage isn't connected yet.", code: "storage_not_connected" }, 503);

    if (input.action === "start-upload") {
      const uploadId = crypto.randomUUID();
      return json({ uploadId, uploadUrl: await r2.uploadUrl(mediaKey(user.id, uploadId, input.contentType), input.contentType) });
    }

    if (input.action === "publish") {
      // The key is rebuilt from the verified user, so nobody can publish someone else's upload.
      const key = mediaKey(user.id, input.uploadId, input.contentType);
      const { data: piece, error: pieceError } = await db.from("pieces").select("id").eq("id", input.pieceId).maybeSingle();
      if (pieceError) throw pieceError;
      if (!piece) return json({ error: "Choose a song before posting." }, 400);
      const file = await r2.inspect(key);
      const problem = mediaProblem(file, input.contentType);
      if (problem) {
        if (file) await r2.remove(key);
        return json({ error: problem }, 400);
      }
      const { error } = await db.from("posts").insert({ id: input.uploadId, user_id: user.id, piece_id: input.pieceId, caption: input.caption, video_key: key, duration_ms: input.durationMs });
      // A repeated request for the same upload has already been posted.
      if (error && error.code !== "23505") throw error;
      return json({ id: input.uploadId });
    }

    const { data: post, error: postError } = await db.from("posts").select("video_key").eq("id", input.postId).eq("user_id", user.id).maybeSingle();
    if (postError) throw postError;
    if (!post) return json({ error: "That post is already gone." }, 404);
    await r2.remove(post.video_key);
    const { error } = await db.from("posts").delete().eq("id", input.postId).eq("user_id", user.id);
    if (error) throw error;
    return json({ ok: true });
  } catch (error) {
    console.error("posts failed:", error instanceof Error ? error.message : JSON.stringify(error));
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
