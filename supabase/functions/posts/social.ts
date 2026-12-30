import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { PAGE_SIZE } from "./rules.ts";

const FOREIGN_KEY_VIOLATION = "23503";
type Result = { body: unknown; status?: number };
const gone: Result = { body: { error: "That post is no longer here." }, status: 404 };

/** Likes or saves a post, or takes that back. Repeating a request changes nothing. */
export const setMark = async (db: SupabaseClient, table: "post_likes" | "post_saves", me: string, postId: string, on: boolean): Promise<Result> => {
  const { error } = on
    ? await db.from(table).upsert({ post_id: postId, user_id: me }, { onConflict: "post_id,user_id", ignoreDuplicates: true })
    : await db.from(table).delete().eq("post_id", postId).eq("user_id", me);
  if (error?.code === FOREIGN_KEY_VIOLATION) return gone;
  if (error) throw error;
  return { body: { ok: true } };
};

const postOwner = async (db: SupabaseClient, postId: string) => {
  const { data, error } = await db.from("posts").select("user_id").eq("id", postId).maybeSingle();
  if (error) throw error;
  return data?.user_id as string | undefined;
};

export const listComments = async (db: SupabaseClient, me: string, postId: string, before?: string): Promise<Result> => {
  const owner = await postOwner(db, postId);
  if (!owner) return gone;
  let query = db.from("post_comments").select("id, user_id, body, created_at, author:profiles!post_comments_user_id_fkey(username, emoji)")
    .eq("post_id", postId).order("created_at", { ascending: false }).limit(PAGE_SIZE + 1);
  if (before) query = query.lt("created_at", before);
  const { data, error } = await query;
  if (error) throw error;
  const rows = data.slice(0, PAGE_SIZE);
  return { body: {
    comments: rows.map(({ user_id, ...comment }) => ({ ...comment, can_delete: user_id === me || owner === me })),
    next: data.length > PAGE_SIZE ? rows[rows.length - 1].created_at : null,
  } };
};

export const addComment = async (db: SupabaseClient, me: string, postId: string, body: string): Promise<Result> => {
  const { error } = await db.from("post_comments").insert({ post_id: postId, user_id: me, body });
  if (error?.code === FOREIGN_KEY_VIOLATION) return gone;
  if (error) throw error;
  return { body: { ok: true } };
};

/** People can remove their own comments, and any comment on their own post. */
export const deleteComment = async (db: SupabaseClient, me: string, commentId: string): Promise<Result> => {
  const { data: comment, error } = await db.from("post_comments").select("user_id, post_id").eq("id", commentId).maybeSingle();
  if (error) throw error;
  if (!comment) return { body: { error: "That comment is already gone." }, status: 404 };
  if (comment.user_id !== me && (await postOwner(db, comment.post_id)) !== me) return { body: { error: "You can only delete your own comments." }, status: 403 };
  const { error: deleteError } = await db.from("post_comments").delete().eq("id", commentId);
  if (deleteError) throw deleteError;
  return { body: { ok: true } };
};
