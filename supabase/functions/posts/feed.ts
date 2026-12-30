import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { mediaKind, PAGE_SIZE, type ListRequest } from "./rules.ts";

// Likes and comments also connect posts to profiles, so the author link is named explicitly.
const fields = (authorExtra = "") => `id, user_id, caption, video_key, duration_ms, created_at,
  piece:pieces(id, title, artist),
  author:profiles!posts_user_id_fkey${authorExtra ? "!inner" : ""}(id, username, emoji, avatar_path${authorExtra}),
  likes:post_likes(count), comments:post_comments(count)`;

// deno-lint-ignore no-explicit-any
type Row = Record<string, any>;

/** One page of posts and the cursor for the next. Liked and saved posts follow the order they were liked or saved in. */
const page = async (db: SupabaseClient, me: string, input: ListRequest): Promise<{ rows: Row[]; next: string | null }> => {
  const marked = input.scope === "liked" ? "post_likes" : input.scope === "saved" ? "post_saves" : null;
  if (marked) {
    let query = db.from(marked).select(`created_at, post:posts!inner(${fields()})`).eq("user_id", me)
      .order("created_at", { ascending: false }).limit(PAGE_SIZE + 1);
    if (input.before) query = query.lt("created_at", input.before);
    const { data, error } = await query;
    if (error) throw error;
    const marks = (data as Row[]).slice(0, PAGE_SIZE);
    return { rows: marks.map((mark) => mark.post), next: data.length > PAGE_SIZE ? marks[marks.length - 1].created_at : null };
  }
  let query = db.from("posts").select(fields(input.scope === "following" ? ", followed:follows!follows_following_id_fkey!inner(follower_id)" : ""))
    .order("created_at", { ascending: false }).limit(PAGE_SIZE + 1);
  if (input.scope === "mine") query = query.eq("user_id", me);
  if (input.scope === "following") query = query.eq("author.followed.follower_id", me);
  if (input.scope === "piece") query = query.eq("piece_id", input.pieceId);
  if (input.scope === "post") query = query.eq("id", input.postId);
  if (input.before) query = query.lt("created_at", input.before);
  const { data, error } = await query;
  if (error) throw error;
  const rows = (data as unknown as Row[]).slice(0, PAGE_SIZE);
  return { rows, next: data.length > PAGE_SIZE ? rows[rows.length - 1].created_at : null };
};

export const listPosts = async (db: SupabaseClient, me: string, input: ListRequest, playbackUrl: ((key: string) => Promise<string>) | null) => {
  const { rows, next } = await page(db, me, input);
  if (rows.length === 0) return { posts: [], next };
  const ids = rows.map((row) => row.id);
  const authors = [...new Set(rows.map((row) => row.user_id))];
  const [likes, saves, follows] = await Promise.all([
    db.from("post_likes").select("post_id").eq("user_id", me).in("post_id", ids),
    db.from("post_saves").select("post_id").eq("user_id", me).in("post_id", ids),
    db.from("follows").select("following_id").eq("follower_id", me).in("following_id", authors),
  ]);
  const failed = likes.error ?? saves.error ?? follows.error;
  if (failed) throw failed;
  const liked = new Set(likes.data!.map((row) => row.post_id));
  const saved = new Set(saves.data!.map((row) => row.post_id));
  const followed = new Set(follows.data!.map((row) => row.following_id));
  const posts = await Promise.all(rows.map(async (row) => ({
    id: row.id, caption: row.caption, duration_ms: row.duration_ms, created_at: row.created_at, piece: row.piece,
    author: { id: row.author.id, username: row.author.username, emoji: row.author.emoji, followed: followed.has(row.user_id),
      avatar_url: row.author.avatar_path?.startsWith(`${row.author.id}/`) ? (await db.storage.from("avatars").createSignedUrl(row.author.avatar_path, 3600)).data?.signedUrl ?? null : null },
    is_mine: row.user_id === me,
    kind: mediaKind(row.video_key),
    video_url: playbackUrl ? await playbackUrl(row.video_key) : null,
    like_count: row.likes[0]?.count ?? 0,
    comment_count: row.comments[0]?.count ?? 0,
    liked: liked.has(row.id),
    saved: saved.has(row.id),
  })));
  return { posts, next };
};
