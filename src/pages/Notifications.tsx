import { formatDistanceToNow } from "date-fns";
import { Heart, MessageCircle, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNotifications, type Notification } from "@/hooks/use-notifications";

const icons = { like: Heart, comment: MessageCircle, follow: UserPlus };
const describe = ({ kind, post }: Notification) =>
  kind === "follow" ? "started following you" : kind === "like" ? `liked your post of ${post?.title}` : `commented on your post of ${post?.title}`;

const NotificationRow = ({ item }: { item: Notification }) => {
  const Icon = icons[item.kind];
  return (
    <Card className={`p-4 flex items-center gap-4 ${item.is_new ? "border-primary/50" : ""} ${item.post ? "transition-colors hover:bg-secondary" : ""}`}>
      <div className="relative h-10 w-10 bg-secondary rounded-full flex items-center justify-center flex-shrink-0 text-xl">
        <span aria-hidden="true">{item.actor.emoji}</span>
        <Icon aria-hidden="true" className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-card p-0.5 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="break-words text-sm"><span className="font-semibold">@{item.actor.username}</span> {describe(item)}</p>
        {item.body && <p className="line-clamp-2 break-words text-sm text-muted-foreground">{item.body}</p>}
        <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}</p>
      </div>
      {item.is_new && <span className="text-xs font-semibold text-primary">New</span>}
    </Card>
  );
};

const Notifications = () => {
  const query = useNotifications();
  const items = query.data?.pages.flatMap((page) => page.notifications) ?? [];
  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">Notifications</h1>
        {query.isPending && <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading notifications…</p>}
        {query.isError && <div className="py-12 text-center"><p role="alert" className="mb-3 text-sm text-muted-foreground">Couldn't load notifications.</p><Button variant="outline" size="sm" onClick={() => void query.refetch()}>Try again</Button></div>}
        {query.isSuccess && items.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No notifications yet</p>}
        <ul className="space-y-3">
          {items.map((item) => <li key={item.id}>{item.post ? <Link to={`/post/${item.post.id}`} className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><NotificationRow item={item} /></Link> : <NotificationRow item={item} />}</li>)}
        </ul>
        {query.hasNextPage && <Button variant="outline" className="mt-4 w-full" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>{query.isFetchingNextPage ? "Loading…" : "Show more"}</Button>}
      </div>
    </Layout>
  );
};

export default Notifications;
