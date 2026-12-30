import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import type { Piece } from "@/lib/pieces";
import { previewFileProblem, scoreForPiece } from "@/lib/scores";

export interface PieceMedia {
  scoreUrl: string | null;
  scoreSource: string | null;
  scoreSourceUrl: string | null;
  previewUrl: string | null;
  previewSource: string | null;
  canUploadPreview: boolean;
  canDeletePreview: boolean;
}

const callScores = async <T,>(body: Record<string, unknown>): Promise<T> => {
  const { data, error } = await supabase.functions.invoke("scores", { body });
  if (!error) return data as T;
  const details = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null;
  throw new Error(details?.error ?? "Couldn't reach Musie. Check your connection and try again.");
};

const readAudioDuration = (file: File) =>
  new Promise<number>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const done = (fn: () => void) => { URL.revokeObjectURL(url); fn(); };
    audio.preload = "metadata";
    audio.onloadedmetadata = () => done(() => resolve(audio.duration));
    audio.onerror = () => done(() => reject(new Error("Couldn't read that MP3 file.")));
    audio.src = url;
  });

const uploadMp3 = (url: string, file: File, onProgress: (percent: number) => void) =>
  new Promise<void>((resolve, reject) => {
    const failed = () => reject(new Error("The MP3 didn't upload. Check that musie-preview allows this web address in its Cloudflare CORS policy."));
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("content-type", "audio/mpeg");
    request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100)); };
    request.onload = () => (request.status >= 200 && request.status < 300 ? resolve() : failed());
    request.onerror = failed;
    request.send(file);
  });

export const usePieceMedia = (pieceId: number, enabled = true) => {
  const { user } = useProfile();
  return useQuery({
    queryKey: ["piece-media", user?.id, pieceId],
    enabled: !!user && enabled,
    staleTime: 30 * 60_000,
    retry: false,
    queryFn: () => callScores<PieceMedia>({ action: "get", pieceId }),
  });
};

/** Eight-second clips for a shelf of covers, keyed by song. The owner's own clip wins over a bundled one. */
export const usePreviews = (pieces: Piece[]) => {
  const { user } = useProfile();
  const pieceIds = pieces.map((piece) => piece.id).sort((a, b) => a - b).slice(0, 50);
  const query = useQuery({
    queryKey: ["piece-media", user?.id, "previews", pieceIds],
    enabled: !!user && pieceIds.length > 0,
    staleTime: 30 * 60_000,
    retry: false,
    queryFn: () => callScores<{ previews: Record<number, string> }>({ action: "list-previews", pieceIds }),
  });
  const clipFor = (piece: Piece) => query.data?.previews[piece.id] ?? scoreForPiece(piece)?.clip?.url;
  return { clipFor, refetch: query.refetch };
};

export const useUploadPreview = (pieceId: number) => {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);
  const mutation = useMutation({
    mutationFn: async (file: File) => {
      setProgress(0);
      const basicProblem = previewFileProblem(file);
      if (basicProblem) throw new Error(basicProblem);
      const durationSec = await readAudioDuration(file);
      const durationProblem = previewFileProblem(file, durationSec);
      if (durationProblem) throw new Error(durationProblem);
      const { uploadId, uploadUrl } = await callScores<{ uploadId: string; uploadUrl: string }>({
        action: "start-preview-upload", pieceId, sizeBytes: file.size,
      });
      await uploadMp3(uploadUrl, file, setProgress);
      return callScores<{ previewUrl: string; previewSource: string }>({
        action: "save-preview", pieceId, uploadId, durationMs: Math.round(durationSec * 1000),
      });
    },
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["piece-media"] }); },
  });
  return { ...mutation, progress };
};

export const useDeletePreview = (pieceId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => callScores<{ ok: boolean }>({ action: "delete-preview", pieceId }),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["piece-media"] }); },
  });
};