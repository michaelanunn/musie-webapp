import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createR2 } from "./r2.ts";
import { mp3Problem, previewKey, requestSchema } from "./rules.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const bucketStorage = (envName: string, bucketName: string) => {
  const id = Deno.env.get("R2_ACCESS_KEY_ID");
  const secret = Deno.env.get("R2_SECRET_ACCESS_KEY");
  if (!id || !secret) return null;
  const explicit = Deno.env.get(envName);
  const base = Deno.env.get("R2_BUCKET_URL");
  const url = explicit || (base ? new URL(`/${bucketName}`, base).toString() : null);
  return url ? createR2(url, id, secret) : null;
};

/** Reads the role with the caller's own access, so the database rules decide, not this function. */
const isOwner = async (req: Request, token: string, userId: string) => {
  const caller = createClient(Deno.env.get("SUPABASE_URL")!, req.headers.get("apikey") ?? Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await caller.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (error) throw error;
  return !!data;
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
    if (!parsed.success) return json({ error: "That request isn't valid." }, 400);
    const input = parsed.data;

    const { data: me, error: meError } = await db.from("profiles").select("onboarding_completed, username").eq("id", user.id).maybeSingle();
    if (meError) throw meError;
    if (!me?.onboarding_completed) return json({ error: "Finish onboarding first." }, 403);

    const previewR2 = bucketStorage("R2_PREVIEW_BUCKET_URL", "musie-preview");

    if (input.action === "list-previews") {
      const { data, error } = await db.from("pieces").select("id, preview_key").in("id", input.pieceIds).not("preview_key", "is", null);
      if (error) throw error;
      const links = previewR2 ? await Promise.all(data.map(async (row) => [row.id, await previewR2.playbackUrl(row.preview_key)])) : [];
      return json({ previews: Object.fromEntries(links) });
    }

    const { data: piece, error: pieceError } = await db
      .from("pieces")
      .select("id, score_key, score_source, score_source_url, preview_key, preview_source")
      .eq("id", input.pieceId)
      .maybeSingle();
    if (pieceError) throw pieceError;
    if (!piece) return json({ error: "That song wasn't found." }, 404);

    const scoresR2 = bucketStorage("R2_SCORES_BUCKET_URL", "musie-scores");
    const owner = await isOwner(req, token, user.id);

    if (input.action === "get") {
      return json({
        scoreUrl: piece.score_key && scoresR2 ? await scoresR2.playbackUrl(piece.score_key) : null,
        scoreSource: piece.score_source,
        scoreSourceUrl: piece.score_source_url,
        previewUrl: piece.preview_key && previewR2 ? await previewR2.playbackUrl(piece.preview_key) : null,
        previewSource: piece.preview_source,
        canUploadPreview: owner,
        canDeletePreview: owner && !!piece.preview_key,
      });
    }

    // Everything below changes a song's clip, which only Musie's owner may do.
    if (!owner) return json({ error: "Only Musie's owner can change music clips." }, 403);
    if (!previewR2) return json({ error: "Preview storage isn't connected yet.", code: "preview_storage_not_connected" }, 503);

    if (input.action === "start-preview-upload") {
      const uploadId = crypto.randomUUID();
      return json({ uploadId, uploadUrl: await previewR2.uploadUrl(previewKey(input.pieceId, uploadId), "audio/mpeg") });
    }

    if (input.action === "save-preview") {
      const key = previewKey(input.pieceId, input.uploadId);
      const file = await previewR2.inspect(key);
      const problem = mp3Problem(file);
      if (problem) {
        if (file) await previewR2.remove(key);
        return json({ error: problem }, 400);
      }
      const previewSource = me.username ? `Clip by @${me.username}` : "Uploaded clip";
      let update = db.from("pieces").update({ preview_key: key, preview_source: previewSource, preview_uploaded_by: user.id }).eq("id", input.pieceId);
      update = piece.preview_key ? update.eq("preview_key", piece.preview_key) : update.is("preview_key", null);
      const { data: updated, error } = await update.select("id").maybeSingle();
      if (error) throw error;
      if (!updated) {
        await previewR2.remove(key);
        return json({ error: "That clip just changed. Reload and try again." }, 409);
      }
      if (piece.preview_key && piece.preview_key !== key) await previewR2.remove(piece.preview_key);
      return json({ previewUrl: await previewR2.playbackUrl(key), previewSource });
    }

    if (!piece.preview_key) return json({ error: "That clip is already gone." }, 404);
    const { data: cleared, error } = await db.from("pieces")
      .update({ preview_key: null, preview_source: null, preview_uploaded_by: null })
      .eq("id", input.pieceId)
      .eq("preview_key", piece.preview_key)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!cleared) return json({ error: "That preview clip has already changed." }, 409);
    await previewR2.remove(piece.preview_key);
    return json({ ok: true });
  } catch (error) {
    console.error("scores failed:", error instanceof Error ? error.message : JSON.stringify(error));
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});