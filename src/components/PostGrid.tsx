import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Music2, Trash2, VideoOff } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { PostActions } from "@/components/PostActions";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { coverColors } from "@/lib/covers";
import { useDeletePost, usePosts, type Post, type PostScope } from "@/hooks/use-posts";

export const PostGrid = ({ scope, empty }: { scope: PostScope; empty: ReactNode }) => {
  const query = usePosts(scope);
  const deletion = useDeletePost();
  const [opened, setOpen] = useState<Post | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (query.isPending) return <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading posts…</p>;
  if (query.isError) return (
    <div className="py-12 text-center">
      <p role="alert" className="mb-3 text-sm text-muted-foreground">Couldn't load posts.</p>
      <Button variant="outline" size="sm" onClick={() => void query.refetch()}>Try again</Button>
    </div>
  );
  const posts = query.data.pages.flatMap((page) => page.posts);
  if (posts.length === 0) return <>{empty}</>;
  // The list has the newest likes and comments for the open post.
  const open = opened && (posts.find((post) => post.id === opened.id) ?? opened);

  const removePost = async () => {
    try {
      await deletion.mutateAsync(open!.id);
      setOpen(null);
      toast.success("Post deleted");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Couldn't delete that post."); }
  };

  return (
    <>
      <div className="grid grid-cols-3 gap-1">
        {posts.map((post) => (
          <button key={post.id} type="button" onClick={() => setOpen(post)} aria-label={`Play ${post.piece.title} by @${post.author.username}`} className="relative aspect-square overflow-hidden bg-muted">
            {post.kind === "audio"
              ? <Music2 aria-hidden="true" className={`h-full w-full p-[28%] ${coverColors[post.piece.id % coverColors.length]}`} />
              : post.video_url ? <video src={`${post.video_url}#t=0.1`} preload="metadata" muted playsInline tabIndex={-1} className="pointer-events-none h-full w-full object-cover" />
              : <VideoOff className="mx-auto h-6 w-6 text-muted-foreground" />}
            <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-background/90 to-transparent px-2 pb-2 pt-6 text-left text-xs font-medium">{post.piece.title}</span>
          </button>
        ))}
      </div>
      {query.hasNextPage && <Button variant="outline" className="mt-4 w-full" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>{query.isFetchingNextPage ? "Loading…" : "Show more"}</Button>}

      <Dialog open={!!open} onOpenChange={(next) => { if (!next) setOpen(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          {open && (
            <>
              <DialogTitle className="flex items-center gap-2 pr-6 text-base"><AuthorAvatar author={open.author} />@{open.author.username}</DialogTitle>
              {open.video_url && open.kind === "audio"
                ? <audio src={open.video_url} controls autoPlay className="w-full" />
                : open.video_url ? <video src={open.video_url} controls autoPlay playsInline className="max-h-[60vh] w-full rounded-lg bg-background" />
                : <p className="rounded-lg bg-muted py-16 text-center text-sm text-muted-foreground">This post isn't available right now.</p>}
              <Link to={`/piece/${open.piece.id}`} className="flex items-center gap-2 text-sm font-medium text-accent hover:underline"><Music2 className="h-4 w-4 shrink-0" />{open.piece.title} · {open.piece.artist}</Link>
              <DialogDescription className={open.caption ? "whitespace-pre-wrap break-words text-foreground" : "sr-only"}>{open.caption || (open.kind === "audio" ? "Audio post" : "Video post")}</DialogDescription>
              <PostActions post={open} />
              {open.is_mine && <Button variant="ghost" size="sm" className="justify-self-start text-destructive" disabled={deletion.isPending} onClick={() => setConfirming(true)}><Trash2 className="h-4 w-4" />{deletion.isPending ? "Deleting…" : "Delete post"}</Button>}
            </>
          )}
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete this post?</AlertDialogTitle><AlertDialogDescription>It will be removed for good.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction onClick={() => void removePost()}>Delete post</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
