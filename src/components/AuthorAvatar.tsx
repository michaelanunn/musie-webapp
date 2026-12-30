import { useState } from "react";
import type { Post } from "@/hooks/use-posts";

export const AuthorAvatar = ({ author }: { author: Post["author"] }) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const label = `@${author.username}'s profile picture`;
  return <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-xl">
    {author.avatar_url && failedUrl !== author.avatar_url
      ? <img src={author.avatar_url} alt={label} onError={() => setFailedUrl(author.avatar_url!)} className="h-full w-full object-cover" />
      : <span role="img" aria-label={label}>{author.emoji}</span>}
  </span>;
};