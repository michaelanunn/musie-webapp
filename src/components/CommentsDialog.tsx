import { useState, type FormEvent } from "react";
import { formatDistanceToNow } from "date-fns";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAddComment, useComments, useDeleteComment } from "@/hooks/use-post-actions";
import type { Post } from "@/hooks/use-posts";

export const CommentsDialog = ({ post, open, onOpenChange }: { post: Post; open: boolean; onOpenChange: (open: boolean) => void }) => {
  const query = useComments(post.id, open);
  const add = useAddComment(post.id);
  const removal = useDeleteComment(post.id);
  const [text, setText] = useState("");
  const comments = query.data?.pages.flatMap((page) => page.comments) ?? [];

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try { await add.mutateAsync(text.trim()); setText(""); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Couldn't add your comment."); }
  };
  const remove = async (id: string) => {
    try { await removal.mutateAsync(id); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Couldn't delete that comment."); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col">
        <DialogHeader>
          <DialogTitle>Comments</DialogTitle>
          <DialogDescription>@{post.author.username} playing {post.piece.title}</DialogDescription>
        </DialogHeader>
        <div role="region" aria-label="Comments" className="min-h-24 flex-1 space-y-4 overflow-y-auto">
          {query.isPending && <p role="status" className="py-6 text-center text-sm text-muted-foreground">Loading comments…</p>}
          {query.isError && <div className="py-6 text-center"><p role="alert" className="mb-3 text-sm text-muted-foreground">Couldn't load comments.</p><Button variant="outline" size="sm" onClick={() => void query.refetch()}>Try again</Button></div>}
          {query.isSuccess && comments.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No comments yet</p>}
          {comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-3">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary">{comment.author.emoji}</span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="whitespace-pre-wrap break-words"><span className="font-semibold">@{comment.author.username}</span> {comment.body}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}</p>
              </div>
              {comment.can_delete && <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-muted-foreground" disabled={removal.isPending} aria-label={`Delete comment by @${comment.author.username}`} onClick={() => void remove(comment.id)}><Trash2 className="h-4 w-4" /></Button>}
            </div>
          ))}
          {query.hasNextPage && <Button variant="outline" size="sm" className="w-full" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>{query.isFetchingNextPage ? "Loading…" : "Show more"}</Button>}
        </div>
        <form onSubmit={submit} className="flex items-end gap-2 border-t border-border pt-4">
          <Textarea aria-label="Add a comment" placeholder="Add a comment…" rows={1} maxLength={500} value={text} onChange={(event) => setText(event.target.value)} className="min-h-10 flex-1 resize-none" />
          <Button type="submit" disabled={!text.trim() || add.isPending}>{add.isPending ? "Posting…" : "Post"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
