import {useMutation,useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {useProfile} from './use-profile';
import {avatarJpeg} from '@/lib/avatar';
export const useChangeAvatar=()=>{
 const {user,accountProfile}=useProfile();const client=useQueryClient();
 return useMutation({mutationFn:async(file:File|null)=>{
  if(!user)throw new Error('Please sign in again.');
  const old=accountProfile?.avatar_path; let path:string|null=null;
  if(file){const blob=await avatarJpeg(file);path=`${user.id}/${crypto.randomUUID()}.jpg`;const {error}=await supabase.storage.from('avatars').upload(path,blob,{contentType:'image/jpeg'});if(error)throw new Error('Could not upload this picture.');}
  const {error}=await supabase.from('profiles').update({avatar_path:path}).eq('id',user.id);
  if(error){if(path)await supabase.storage.from('avatars').remove([path]);throw new Error('Could not save this picture.');}
  if(old)await supabase.storage.from('avatars').remove([old]);
 },onSuccess:async()=>{await client.invalidateQueries({queryKey:['profile']});await client.invalidateQueries({queryKey:['avatar']});}});
};
