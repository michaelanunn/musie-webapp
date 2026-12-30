import { useEffect } from "react";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-profile";

export interface Notification {
  id: string;
  kind: "like" | "comment" | "follow";
  created_at: string;
  is_new: boolean;
  body: string | null;
  actor: { username: string | null; emoji: string };
  post: { id: string; title: string } | null;
}

const callNotifications = async <T,>(body: Record<string, unknown>): Promise<T> => {
  const { data, error } = await supabase.functions.invoke("notifications", { body });
  if (error) throw error;
  return data as T;
};

export const useUnreadNotifications = () => {
  const { user } = useProfile();
  const query = useQuery({
    queryKey: ["notifications", user?.id, "unread"],
    enabled: !!user,
    staleTime: 30_000,
    queryFn: () => callNotifications<{ unread: number }>({ action: "unread" }),
  });
  return query.data?.unread ?? 0;
};

/** Opening the list counts everything on it as seen. */
export const useNotifications = () => {
  const { user } = useProfile();
  const client = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: ["notifications", user?.id, "list"],
    enabled: !!user,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => callNotifications<{ notifications: Notification[]; next: string | null }>({ action: "list", before: pageParam }),
    getNextPageParam: (page) => page.next ?? undefined,
  });
  const newest = query.data?.pages[0].notifications[0];
  const through = newest?.is_new ? newest.created_at : null;
  useEffect(() => {
    if (!through) return;
    // If this fails, they simply stay marked as new until the next visit.
    callNotifications({ action: "seen", through })
      .then(() => client.setQueryData(["notifications", user?.id, "unread"], { unread: 0 }))
      .catch(() => undefined);
  }, [through, client, user?.id]);
  return query;
};
