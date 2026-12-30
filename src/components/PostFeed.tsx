import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { FeedMedia } from "@/components/FeedMedia";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { PostActions } from "@/components/PostActions";
import { Button } from "@/components/ui/button";
import { useFollow } from "@/hooks/use-connections";
import { useFocusedPost } from "@/hooks/use-focused-post";
import { usePosts, type PostScope } from "@/hooks/use-posts";

/** A vertical, Instagram-style feed for performances, with captions below the media. */
export const PostFeed = ({ scope, empty }: { scope: PostScope; empty: ReactNode }) => {
  const query = usePosts(scope);
  const follow = useFollow();
  const feed = useRef<HTMLDivElement>(null);
  const loadMore = useRef<HTMLDivElement>(null);
  const posts = query.data?.pages.flatMap((page) => page.posts) ?? [];
  const [focused, setFocused] = useFocusedPost(feed, posts.length > 0);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    const target = loadMore.current;
    if (!target || !query.hasNextPage || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !query.isFetchingNextPage) void query.fetchNextPage();
    }, { rootMargin: "500px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage]);

  if (query.isPending) return <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading posts…</p>;
  if (query.isError) return (
    <div className="py-12 text-center">
      <p role="alert" className="mb-3 text-sm text-muted-foreground">Couldn't load posts.</p>
      <Button variant="outline" size="sm" onClick={() => void query.refetch()}>Try again</Button>
    </div>
  );
  if (posts.length === 0) return <>{empty}</>;

  return (
    <div ref={feed} className="space-y-6">
      {posts.map((post) => (
        <article key={post.id} className="overflow-hidden rounded-xl border border-border bg-card">
          <header className="flex items-center gap-3 px-4 py-3">
            <AuthorAvatar author={post.author} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">@{post.author.username}</p>
              <Link to={`/piece/${post.piece.id}`} className="block truncate text-xs text-accent hover:underline">{post.piece.title} · {post.piece.artist}</Link>
            </div>
            {!post.is_mine && (
              <Button size="sm" variant={post.author.followed ? "outline" : "default"} aria-pressed={post.author.followed} aria-label={`Follow @${post.author.username}`} disabled={follow.isPending}
                onClick={() => follow.mutate({ id: post.author.id, following: post.author.followed }, { onError: () => toast.error("Couldn't change following. Please try again.") })}>
                {post.author.followed ? "Following" : "Follow"}
              </Button>
            )}
          </header>
          <div data-post-id={post.id} className="bg-muted">
            <FeedMedia post={post} focused={focused === post.id} soundOn={soundOn} onSoundChange={setSoundOn} onPlay={() => setFocused(post.id)} />
          </div>
          <div className="space-y-2 px-4 pb-4 pt-1">
            <PostActions post={post} />
            {post.caption && <p className="whitespace-pre-wrap break-words text-sm"><span className="font-semibold">@{post.author.username}</span>{" "}{post.caption}</p>}
            <p className="text-xs text-muted-foreground">{new Date(post.created_at).toLocaleDateString()}</p>
          </div>
        </article>
      ))}
      <div ref={loadMore} aria-live="polite" className="py-2 text-center text-sm text-muted-foreground">
        {query.isFetchingNextPage ? "Loading more posts…" : ""}
      </div>
    </div>
  );
};
