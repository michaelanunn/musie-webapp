import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";

const PAGE_SIZE = 30;
const time = z.string().datetime({ offset: true });
const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list"), before: time.optional() }),
  z.object({ action: z.literal("unread") }),
  z.object({ action: z.literal("seen"), through: time }),
]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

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
    const me = user.id;

    if (input.action === "seen") {
      const { error } = await db.from("notification_reads").upsert({ user_id: me, seen_at: input.through });
      if (error) throw error;
      return json({ ok: true });
    }

    const { data: read, error: readError } = await db.from("notification_reads").select("seen_at").eq("user_id", me).maybeSingle();
    if (readError) throw readError;
    const seenAt: string = read?.seen_at ?? "1970-01-01T00:00:00+00:00";

    if (input.action === "unread") {
      const results = await Promise.all([
        db.from("post_likes").select("post:posts!inner(user_id)", { count: "exact", head: true }).eq("post.user_id", me).neq("user_id", me).gt("created_at", seenAt),
        db.from("post_comments").select("post:posts!inner(user_id)", { count: "exact", head: true }).eq("post.user_id", me).neq("user_id", me).gt("created_at", seenAt),
        db.from("follows").select("follower_id", { count: "exact", head: true }).eq("following_id", me).gt("created_at", seenAt),
      ]);
      for (const { error } of results) if (error) throw error;
      return json({ unread: results.reduce((sum, { count }) => sum + (count ?? 0), 0) });
    }

    // Notifications are read from the likes, comments and follows themselves, so undoing one also removes its notification.
    const before = input.before ?? "9999-12-31T00:00:00+00:00";
    const post = "post:posts!inner(id, user_id, piece:pieces(title))";
    const newest = { ascending: false };
    const [likes, comments, follows] = await Promise.all([
      db.from("post_likes").select(`created_at, user_id, ${post}, actor:profiles!post_likes_user_id_fkey(username, emoji)`)
        .eq("post.user_id", me).neq("user_id", me).lt("created_at", before).order("created_at", newest).limit(PAGE_SIZE + 1),
      db.from("post_comments").select(`created_at, id, body, ${post}, actor:profiles!post_comments_user_id_fkey(username, emoji)`)
        .eq("post.user_id", me).neq("user_id", me).lt("created_at", before).order("created_at", newest).limit(PAGE_SIZE + 1),
      db.from("follows").select("created_at, follower_id, actor:profiles!follows_follower_id_fkey(username, emoji)")
        .eq("following_id", me).lt("created_at", before).order("created_at", newest).limit(PAGE_SIZE + 1),
    ]);
    const failed = likes.error ?? comments.error ?? follows.error;
    if (failed) throw failed;
    // deno-lint-ignore no-explicit-any
    const onPost = (row: any) => ({ id: row.post.id, title: row.post.piece.title });
    const all = [
      ...likes.data!.map((row) => ({ id: `like-${onPost(row).id}-${row.user_id}`, kind: "like", created_at: row.created_at, actor: row.actor, post: onPost(row), body: null })),
      ...comments.data!.map((row) => ({ id: `comment-${row.id}`, kind: "comment", created_at: row.created_at, actor: row.actor, post: onPost(row), body: row.body })),
      ...follows.data!.map((row) => ({ id: `follow-${row.follower_id}`, kind: "follow", created_at: row.created_at, actor: row.actor, post: null, body: null })),
    ].sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0));
    const notifications = all.slice(0, PAGE_SIZE).map((item) => ({ ...item, is_new: item.created_at > seenAt }));
    return json({ notifications, next: all.length > PAGE_SIZE ? notifications[notifications.length - 1].created_at : null });
  } catch (error) {
    console.error("notifications failed:", error instanceof Error ? error.message : JSON.stringify(error));
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
