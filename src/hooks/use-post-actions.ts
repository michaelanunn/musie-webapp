import { useInfiniteQuery, useMutation, useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { callPosts, type Post, type PostScope } from "@/hooks/use-posts";
import { useProfile } from "@/hooks/use-profile";

export interface PostComment {
  id: string;
  body: string;
  created_at: string;
  can_delete: boolean;
  author: { username: string | null; emoji: string };
}
type Posts = InfiniteData<{ posts: Post[]; next: string | null }>;

/** Updates a post in every list that shows it, without loading the lists again. */
export const patchPosts = (client: QueryClient, matches: (post: Post) => boolean, change: (post: Post) => Post) =>
  client.setQueriesData<Posts>({ queryKey: ["posts"] }, (data) => data && { ...data, pages: data.pages.map((page) => ({ ...page, posts: page.posts.map((post) => (matches(post) ? change(post) : post)) })) });

/** Marks lists to be loaded again next time they open, so a post doesn't vanish from under the person's finger. */
export const markListsStale = (client: QueryClient, scope: PostScope["scope"]) =>
  client.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] === "posts" && (queryKey[2] as PostScope | undefined)?.scope === scope, refetchType: "none" });

const withMark = (mark: "liked" | "saved", on: boolean) => (post: Post): Post =>
  post[mark] === on ? post : { ...post, [mark]: on, like_count: post.like_count + (mark === "liked" ? (on ? 1 : -1) : 0) };

export const useMarkPost = (mark: "liked" | "saved") => {
  const client = useQueryClient();
  const show = (postId: string, on: boolean) => patchPosts(client, (post) => post.id === postId, withMark(mark, on));
  return useMutation({
    mutationFn: ({ postId, on }: { postId: string; on: boolean }) => callPosts({ action: mark === "liked" ? "like" : "save", postId, on }),
    onMutate: ({ postId, on }) => show(postId, on),
    onSuccess: (_, { postId, on }) => { show(postId, on); void markListsStale(client, mark); },
    onError: (error, { postId, on }) => { show(postId, !on); toast.error(error.message); },
  });
};

export const useComments = (postId: string, enabled: boolean) => {
  const { user } = useProfile();
  return useInfiniteQuery({
    queryKey: ["comments", user?.id, postId],
    enabled: enabled && !!user,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => callPosts<{ comments: PostComment[]; next: string | null }>({ action: "comments", postId, before: pageParam }),
    getNextPageParam: (page) => page.next ?? undefined,
  });
};

const useCommentChange = <T,>(postId: string, difference: 1 | -1, request: (input: T) => Record<string, unknown>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => callPosts(request(input)),
    onSuccess: () => {
      patchPosts(client, (post) => post.id === postId, (post) => ({ ...post, comment_count: Math.max(0, post.comment_count + difference) }));
      return client.invalidateQueries({ queryKey: ["comments"] });
    },
  });
};
export const useAddComment = (postId: string) => useCommentChange(postId, 1, (body: string) => ({ action: "comment", postId, body }));
export const useDeleteComment = (postId: string) => useCommentChange(postId, -1, (commentId: string) => ({ action: "delete-comment", commentId }));
