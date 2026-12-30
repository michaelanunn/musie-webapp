import { useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import type { Piece } from "@/lib/pieces";
import type { Recording } from "@/hooks/use-recorder";

export interface Post {
  id: string;
  caption: string;
  duration_ms: number;
  created_at: string;
  is_mine: boolean;
  kind: "video" | "audio";
  video_url: string | null;
  piece: Piece;
  author: { id: string; username: string | null; emoji: string; followed: boolean; avatar_url?: string | null };
  like_count: number;
  comment_count: number;
  liked: boolean;
  saved: boolean;
}
export type PostScope = { scope: "recent" | "mine" | "following" | "liked" | "saved" } | { scope: "piece"; pieceId: number } | { scope: "post"; postId: string };

export const callPosts = async <T,>(body: Record<string, unknown>): Promise<T> => {
  const { data, error } = await supabase.functions.invoke("posts", { body });
  if (!error) return data as T;
  const details = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null;
  throw new Error(details?.error ?? "Couldn't reach Musie. Check your connection and try again.");
};

export const usePosts = (scope: PostScope) => {
  const { user } = useProfile();
  return useInfiniteQuery({
    queryKey: ["posts", user?.id, scope],
    enabled: !!user,
    staleTime: 5 * 60_000,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => callPosts<{ posts: Post[]; next: string | null }>({ action: "list", ...scope, before: pageParam }),
    getNextPageParam: (page) => page.next ?? undefined,
  });
};

const upload = (url: string, blob: Blob, onProgress: (percent: number) => void) =>
  new Promise<void>((resolve, reject) => {
    const failed = () => reject(new Error("Your file didn't upload. Check your connection and try again."));
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("content-type", blob.type);
    request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100)); };
    request.onload = () => (request.status >= 200 && request.status < 300 ? resolve() : failed());
    request.onerror = failed;
    request.send(blob);
  });

export const usePublishPost = () => {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);
  const mutation = useMutation({
    mutationFn: async ({ recording, piece, caption }: { recording: Recording; piece: Piece; caption: string }) => {
      setProgress(0);
      const contentType = recording.blob.type;
      const { uploadId, uploadUrl } = await callPosts<{ uploadId: string; uploadUrl: string }>({ action: "start-upload", contentType, sizeBytes: recording.blob.size });
      await upload(uploadUrl, recording.blob, setProgress);
      await callPosts({ action: "publish", uploadId, contentType, pieceId: piece.id, caption: caption.trim(), durationMs: recording.durationMs });
    },
    onSuccess: async () => { await Promise.all([queryClient.invalidateQueries({ queryKey: ["posts"] }), queryClient.invalidateQueries({ queryKey: ["activity"] })]); },
  });
  return { ...mutation, progress };
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => callPosts({ action: "delete", postId }),
    onSuccess: async () => { await Promise.all([queryClient.invalidateQueries({ queryKey: ["posts"] }), queryClient.invalidateQueries({ queryKey: ["activity"] })]); },
  });
};
