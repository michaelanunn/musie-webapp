import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useProfile } from './use-profile';
import { markListsStale, patchPosts } from './use-post-actions';
export interface Connection { id: string; name: string; username: string; emoji: string; avatar_url: string | null; following: boolean }
export const useConnectionCounts = () => {
  const { user } = useProfile();
  return useQuery({queryKey:['connections','counts',user?.id],enabled:!!user,queryFn:async()=>{
    const counts = await Promise.all(['following_id','follower_id'].map(async field => {
      const {count,error}=await supabase.from('follows').select('*',{count:'exact',head:true}).eq(field as 'following_id',user!.id);
      if(error) throw error; return count ?? 0;
    })); return {followers:counts[0],following:counts[1]};
  }});
};
export const useConnections = (kind: 'followers'|'following'|null) => {
  const {user}=useProfile();
  return useInfiniteQuery({queryKey:['connections',user?.id,kind],enabled:!!user&&!!kind,initialPageParam:0,queryFn:async({pageParam})=>{
    const {data,error}=await supabase.functions.invoke('connections',{body:{kind,page:pageParam}}); if(error)throw error;
    return data as {people:Connection[];next:number|null};
  },getNextPageParam:page=>page.next??undefined});
};
export const useFollow = () => {
  const {user}=useProfile(); const client=useQueryClient();
  return useMutation({mutationFn:async({id,following}:{id:string;following:boolean})=>{
    const {error}=following ? await supabase.from('follows').delete().eq('follower_id',user!.id).eq('following_id',id) : await supabase.from('follows').insert({following_id:id});
    if(error && error.code !== '23505')throw error;
  },onSuccess:(_,{id,following})=>{
    patchPosts(client,post=>post.author.id===id,post=>({...post,author:{...post.author,followed:!following}}));
    void markListsStale(client,'following');
    return client.invalidateQueries({queryKey:['connections']});
  }});
};
