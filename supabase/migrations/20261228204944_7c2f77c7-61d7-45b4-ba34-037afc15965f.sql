CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 name text NOT NULL DEFAULT '', username text, bio text NOT NULL DEFAULT '', emoji text NOT NULL DEFAULT '🎵',
 instruments text[] NOT NULL DEFAULT '{}', experience_level text NOT NULL DEFAULT '', selected_pieces integer[] NOT NULL DEFAULT '{}', onboarding_completed boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE UNIQUE INDEX profiles_username_unique ON public.profiles (lower(username));
CREATE FUNCTION public.validate_profile() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 NEW.updated_at := now(); NEW.name := btrim(NEW.name); NEW.username := nullif(lower(btrim(NEW.username)), '');
 IF length(NEW.name) > 50 OR length(NEW.bio) > 160 OR (NEW.username IS NOT NULL AND NEW.username !~ '^[a-z0-9._]{1,30}$') THEN RAISE EXCEPTION 'Invalid profile details'; END IF;
 IF NEW.emoji NOT IN ('🎹','🎸','🎻','🥁','🎤','🎺','🎷','🪕','🎼','🎧','🎵','🎶') THEN RAISE EXCEPTION 'Choose a profile emoji'; END IF;
 IF cardinality(NEW.instruments) > 3 OR NOT (NEW.instruments <@ ARRAY['piano','guitar','violin','drums','bass','vocals']::text[]) THEN RAISE EXCEPTION 'Choose up to three instruments'; END IF;
 IF cardinality(NEW.selected_pieces) > 3 OR NOT (NEW.selected_pieces <@ ARRAY[1,2,3,4,5,6,7,8]) THEN RAISE EXCEPTION 'Choose up to three pieces'; END IF;
 IF NEW.experience_level NOT IN ('','beginner','intermediate','advanced','professional') THEN RAISE EXCEPTION 'Invalid experience level'; END IF;
 IF NEW.onboarding_completed AND (NEW.name = '' OR NEW.username IS NULL OR cardinality(NEW.instruments) = 0 OR cardinality(NEW.selected_pieces) <> 3) THEN RAISE EXCEPTION 'Finish onboarding before continuing'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER validate_profile BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.validate_profile();
CREATE FUNCTION public.create_user_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id) VALUES (NEW.id) ON CONFLICT DO NOTHING; RETURN NEW; END; $$;
REVOKE EXECUTE ON FUNCTION public.create_user_profile() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER create_user_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_user_profile();
INSERT INTO public.profiles(id) SELECT id FROM auth.users ON CONFLICT DO NOTHING;