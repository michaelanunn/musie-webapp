import { useProfile } from '@/hooks/use-profile';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export const ProfileAvatar = ({className=''}:{className?:string}) => {
  const {profile,accountProfile,user}=useProfile();
  const path=accountProfile?.avatar_path;
  const image=useQuery({queryKey:['avatar',user?.id,path],enabled:!!path,staleTime:30*60_000,refetchInterval:30*60_000,queryFn:async()=>{
    const {data,error}=await supabase.storage.from('avatars').createSignedUrl(path!,3600);if(error)throw error;return data.signedUrl;
  }});
  return <div className={`overflow-hidden rounded-full bg-muted flex items-center justify-center shrink-0 ${className}`}>{image.data?<img src={image.data} alt={`${profile.name}'s profile picture`} className="h-full w-full object-cover"/>:<span role="img" aria-label={`${profile.name}'s profile picture`}>{profile.emoji}</span>}</div>;
};
