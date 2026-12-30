import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useProfile } from './use-profile';
import { calendarDay, currentStreak } from '@/lib/streak';
export const useStreak = () => {
  const { user } = useProfile();
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const today = calendarDay(new Date(), zone);
  return useQuery({ queryKey: ['activity', user?.id, zone, today], enabled: !!user, refetchInterval: 60000, queryFn: async () => {
    const { data, error } = await supabase.rpc('my_active_days', { p_timezone: zone });
    if (error) throw error;
    return currentStreak(data ?? [], today);
  }});
};
export const usePracticeLogs = () => {
  const { user } = useProfile();
  return useQuery({ queryKey: ['practice', user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from('practice_logs').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(100);
    if (error) throw error; return data;
  }});
};
export const useSavePractice = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: async (log: { piece: string; minutes: number; notes: string }) => {
    const { error } = await supabase.from('practice_logs').insert(log); if (error) throw error;
  }, onSuccess: async () => { await Promise.all([client.invalidateQueries({ queryKey: ['practice'] }), client.invalidateQueries({ queryKey: ['activity'] })]); }});
};
