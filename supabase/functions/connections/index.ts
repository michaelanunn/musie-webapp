import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
const bodySchema = z.object({ kind: z.enum(['followers','following']), page: z.number().int().min(0).max(10000).default(0) });
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' },405);
  try {
    const db = createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');
    const { data: { user } } = await db.auth.getUser(token ?? '');
    if (!user) return json({error:'Please sign in again.'},401);
    const input = bodySchema.safeParse(await req.json().catch(() => null));
    if (!input.success) return json({error:'Invalid request.'},400);
    const {kind,page} = input.data;
    const field = kind === 'followers' ? 'following_id' : 'follower_id';
    const personField = kind === 'followers' ? 'follower_id' : 'following_id';
    const { data: rows, error } = await db.from('follows').select(`${personField}, created_at`).eq(field,user.id).order('created_at',{ascending:false}).order(personField).range(page*30,page*30+29);
    if (error) throw error;
    const ids = (rows ?? []).map((r: any) => r[personField]);
    const {data: people,error: pe} = ids.length ? await db.from('profiles').select('id,name,username,emoji,avatar_path').in('id',ids).eq('onboarding_completed',true) : {data:[],error:null};
    if (pe) throw pe;
    const {data: following,error: fe} = ids.length ? await db.from('follows').select('following_id').eq('follower_id',user.id).in('following_id',ids) : {data:[],error:null};
    if (fe) throw fe;
    const peopleById = new Map((people ?? []).map(p=>[p.id,p]));
    return json({ people: await Promise.all(ids.flatMap(id => { const p=peopleById.get(id); return p ? [p] : []; }).map(async ({avatar_path,...p}) => ({...p, following: following?.some(f=>f.following_id===p.id) ?? false, avatar_url: avatar_path ? (await db.storage.from('avatars').createSignedUrl(avatar_path,3600)).data?.signedUrl ?? null : null}))), next: rows?.length === 30 ? page+1 : null });
  } catch { return json({error:'Could not load people. Please try again.'},500); }
});
