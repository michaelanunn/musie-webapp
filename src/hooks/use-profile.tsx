import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { onboardingSchema, profileSchema } from "@/lib/profile-validation";

export interface ProfileData { name: string; username: string; bio: string; emoji: string; }
export const emptyProfile: ProfileData = { name: "", username: "", bio: "", emoji: "🎵" };
type OnboardingData = ProfileData & { instruments: string[]; selected_pieces: number[] };
interface ProfileContextValue {
  profile: ProfileData;
  accountProfile: Tables<"profiles"> | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  saving: boolean;
  retry: () => void;
  updateProfile: (updates: Partial<ProfileData>) => Promise<void>;
  completeOnboarding: (details: OnboardingData) => Promise<void>;
  signOut: () => Promise<void>;
}
const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);
export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const queryClient = useQueryClient();
  const activeId = useRef<string | null>(null);
  useEffect(() => {
    let alive = true;
    let version = 0;
    const validateUser = async () => {
      const current = ++version;
      const { data, error } = await supabase.auth.getUser();
      if (!alive || version !== current) return;
      const next = data.user ?? null;
      if (activeId.current !== (next?.id ?? null)) queryClient.removeQueries({ queryKey: ["profile"] });
      activeId.current = next?.id ?? null;
      setUser(next);
      setAuthError(error && error.name !== "AuthSessionMissingError" ? "We couldn't check your account. Please try again." : null);
      setAuthLoading(false);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        ++version; activeId.current = null; setUser(null); setAuthError(null); setAuthLoading(false);
        queryClient.removeQueries({ queryKey: ["profile"] });
      } else {
        // Run outside the auth callback to avoid blocking Supabase's session lock.
        if (!activeId.current || activeId.current !== session?.user.id) setAuthLoading(true);
        queueMicrotask(() => { if (alive) void validateUser(); });
      }
    });
    void validateUser();
    return () => { alive = false; subscription.unsubscribe(); };
  }, [queryClient, retryCount]);
  const profileQuery = useQuery({
    queryKey: ["profile", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const accountProfile = user ? profileQuery.data ?? null : null;
  const profile = accountProfile ? { name: accountProfile.name, username: accountProfile.username ?? "", bio: accountProfile.bio, emoji: accountProfile.emoji } : emptyProfile;
  const mutation = useMutation({
    mutationFn: async (details: Partial<Tables<"profiles">>) => {
      const { data: { user: verified }, error: authFailure } = await supabase.auth.getUser();
      if (authFailure || !verified || verified.id !== user?.id) throw new Error("Please sign in again before saving.");
      const { data, error } = await supabase.from("profiles").upsert({ ...details, id: verified.id }).select().single();
      if (error) throw new Error(error.code === "23505" ? "That username is already taken. Choose another." : error.code === "P0001" && error.message.startsWith("Usernames") ? error.message : "Couldn't save your profile. Please try again.");
      return data;
    },
    onSuccess: (data) => { if (activeId.current === data.id) queryClient.setQueryData(["profile", data.id], data); },
  });
  const updateProfile = async (updates: Partial<ProfileData>) => {
    const details = profileSchema.parse({ ...profile, ...updates });
    await mutation.mutateAsync(details);
  };
  const completeOnboarding = async (details: OnboardingData) => {
    const validated = onboardingSchema.parse(details);
    await mutation.mutateAsync({ ...validated, onboarding_completed: true });
  };
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error("Couldn't sign out. Please try again.");
  };
  return <ProfileContext.Provider value={{ profile, accountProfile, user, loading: authLoading || (!!user && profileQuery.isPending), error: authError || (profileQuery.isError ? "Couldn't load your profile. Please try again." : null), saving: mutation.isPending, retry: () => { setRetryCount((n) => n + 1); void profileQuery.refetch(); }, updateProfile, completeOnboarding, signOut }}>{children}</ProfileContext.Provider>;
};
export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile must be used within ProfileProvider");
  return context;
};
