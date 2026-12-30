import { useState } from "react";
import { Bookmark, Heart, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { CommentsDialog } from "@/components/CommentsDialog";
import { Button } from "@/components/ui/button";
import { useMarkPost } from "@/hooks/use-post-actions";
import type { Post } from "@/hooks/use-posts";

const sharePost = async (post: Post) => {
  const url = `${window.location.origin}/post/${post.id}`;
  if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ title: `@${post.author.username} playing ${post.piece.title}`, url }); return; }
    catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(url); toast.success("Post link copied"); }
  catch { toast.error("Couldn't copy the link. Please try again."); }
};

/** Like, comment, share and save, in the order Instagram uses. */
export const PostActions = ({ post }: { post: Post }) => {
  const like = useMarkPost("liked");
  const save = useMarkPost("saved");
  const [commenting, setCommenting] = useState(false);
  return (
    <div className="-mx-2 flex items-center">
      <Button variant="ghost" className="h-11 px-2" aria-pressed={post.liked} aria-label={`Like, ${post.like_count}`} disabled={like.isPending} onClick={() => like.mutate({ postId: post.id, on: !post.liked })}>
        <Heart className={`!h-6 !w-6 ${post.liked ? "fill-primary text-primary" : ""}`} /><span className="tabular-nums">{post.like_count}</span>
      </Button>
      <Button variant="ghost" className="h-11 px-2" aria-label={`Comments, ${post.comment_count}`} onClick={() => setCommenting(true)}>
        <MessageCircle className="!h-6 !w-6" /><span className="tabular-nums">{post.comment_count}</span>
      </Button>
      <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Share post" onClick={() => void sharePost(post)}><Send className="!h-6 !w-6" /></Button>
      <Button variant="ghost" size="icon" className="ml-auto h-11 w-11" aria-pressed={post.saved} aria-label="Save post" disabled={save.isPending} onClick={() => save.mutate({ postId: post.id, on: !post.saved })}>
        <Bookmark className={`!h-6 !w-6 ${post.saved ? "fill-primary text-primary" : ""}`} />
      </Button>
      <CommentsDialog post={post} open={commenting} onOpenChange={setCommenting} />
    </div>
  );
};
