-- Order in which people joined, and an optional uploaded profile picture.
ALTER TABLE public.profiles ADD COLUMN member_number integer, ADD COLUMN avatar_path text;
UPDATE public.profiles p SET member_number = o.n
FROM (SELECT p2.id, row_number() OVER (ORDER BY u.created_at, p2.id) AS n FROM public.profiles p2 JOIN auth.users u ON u.id = p2.id) o
WHERE o.id = p.id;
-- The default is a placeholder: the trigger below always sets the real number.
ALTER TABLE public.profiles ALTER COLUMN member_number SET DEFAULT 0, ALTER COLUMN member_number SET NOT NULL, ADD CONSTRAINT profiles_member_number_key UNIQUE (member_number);

-- SECURITY DEFINER because people can only read their own profile row, and numbering needs all of them.
CREATE FUNCTION public.protect_profile_fields() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    NEW.member_number := OLD.member_number;
  ELSE
    -- Saving a profile is an upsert, so this also runs for people who already have a number.
    SELECT member_number INTO NEW.member_number FROM public.profiles WHERE id = NEW.id;
    IF NEW.member_number IS NULL THEN
      PERFORM pg_advisory_xact_lock(hashtext('public.profiles.member_number'));
      SELECT coalesce(max(member_number), 0) + 1 INTO NEW.member_number FROM public.profiles;
    END IF;
  END IF;
  IF NEW.avatar_path IS NOT NULL AND NEW.avatar_path !~ ('^' || NEW.id::text || '/[0-9a-f-]{36}\.jpg$') THEN
    RAISE EXCEPTION 'Invalid profile picture';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.protect_profile_fields() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER protect_profile_fields BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.protect_profile_fields();

CREATE POLICY "Read own profile picture" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "Upload own profile picture" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "Delete own profile picture" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

-- Who follows whom.
CREATE TABLE public.follows (
  follower_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id <> following_id)
);
REVOKE ALL ON public.follows FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT (following_id), DELETE ON public.follows TO authenticated;
GRANT ALL ON public.follows TO service_role;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "See own followers and following" ON public.follows FOR SELECT TO authenticated USING ((SELECT auth.uid()) IN (follower_id, following_id));
CREATE POLICY "Follow as yourself" ON public.follows FOR INSERT TO authenticated WITH CHECK (follower_id = (SELECT auth.uid()));
CREATE POLICY "Unfollow as yourself" ON public.follows FOR DELETE TO authenticated USING (follower_id = (SELECT auth.uid()));
CREATE INDEX follows_follower_created_idx ON public.follows (follower_id, created_at DESC);
CREATE INDEX follows_following_created_idx ON public.follows (following_id, created_at DESC);

-- Practice sessions. created_at can't be chosen by the person, so streak days can't be backdated.
CREATE TABLE public.practice_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  piece text NOT NULL CHECK (length(btrim(piece)) BETWEEN 1 AND 120),
  minutes integer NOT NULL CHECK (minutes BETWEEN 1 AND 1440),
  notes text NOT NULL DEFAULT '' CHECK (length(notes) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.practice_logs FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT (piece, minutes, notes) ON public.practice_logs TO authenticated;
GRANT ALL ON public.practice_logs TO service_role;
ALTER TABLE public.practice_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own practice" ON public.practice_logs FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Log own practice" ON public.practice_logs FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE INDEX practice_logs_user_created_idx ON public.practice_logs (user_id, created_at DESC);

-- The signed-in person's days with a posted video or logged practice, in their own time zone.
CREATE FUNCTION public.my_active_days(p_timezone text) RETURNS date[] LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
  SELECT coalesce(array_agg(DISTINCT (a.created_at AT TIME ZONE p_timezone)::date), '{}'::date[]) FROM (
    SELECT created_at FROM public.posts WHERE user_id = (SELECT auth.uid())
    UNION ALL
    SELECT created_at FROM public.practice_logs WHERE user_id = (SELECT auth.uid())
  ) a;
$$;
REVOKE EXECUTE ON FUNCTION public.my_active_days(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_active_days(text) TO authenticated;