import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { useConnections, useFollow } from '@/hooks/use-connections';
import { toast } from 'sonner';
export const ConnectionsDialog = ({kind,onClose}:{kind:'followers'|'following'|null;onClose:()=>void}) => {
  const query=useConnections(kind), follow=useFollow();
  const people=query.data?.pages.flatMap(p=>p.people)??[];
  const title=kind==='followers'?'Followers':'Following';
  return <Dialog open={!!kind} onOpenChange={open=>{if(!open)onClose();}}><DialogContent><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>Your music connections.</DialogDescription></DialogHeader>
    <div className="max-h-[60vh] overflow-y-auto" role="region" aria-label={`${title} list`}>
      {query.isPending&&<p role="status">Loading people…</p>}
      {query.isError&&<><p role="alert">Couldn't load people.</p><Button onClick={()=>void query.refetch()}>Try again</Button></>}
      {query.isSuccess&&people.length===0&&<p className="py-8 text-center text-muted-foreground">{kind==='followers'?'No followers yet':'Not following anyone yet'}</p>}
      {people.map(person=><div key={person.id} className="flex items-center gap-3 py-3"><div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted flex items-center justify-center text-xl">{person.avatar_url?<img src={person.avatar_url} alt={`${person.name}'s profile picture`} className="h-full w-full object-cover"/>:person.emoji}</div><div className="min-w-0 flex-1"><p className="truncate font-medium">{person.name}</p><p className="truncate text-sm text-muted-foreground">@{person.username}</p></div><Button size="sm" variant={person.following?'outline':'default'} disabled={follow.isPending} onClick={()=>void follow.mutateAsync({id:person.id,following:person.following}).catch(()=>toast.error('Could not change following. Please try again.'))}>{person.following?'Unfollow':'Follow back'}</Button></div>)}
      {query.hasNextPage&&<Button className="w-full" variant="outline" disabled={query.isFetchingNextPage} onClick={()=>void query.fetchNextPage()}>Show more</Button>}
    </div></DialogContent></Dialog>;
};
