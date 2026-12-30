CREATE SEQUENCE public.member_number_sequence;
SELECT setval('public.member_number_sequence', greatest(coalesce((SELECT max(member_number) FROM public.profiles), 0), 1), EXISTS(SELECT 1 FROM public.profiles));
REVOKE ALL ON SEQUENCE public.member_number_sequence FROM PUBLIC, anon, authenticated;
GRANT ALL ON SEQUENCE public.member_number_sequence TO service_role;
CREATE OR REPLACE FUNCTION public.protect_profile_fields() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    NEW.member_number := OLD.member_number;
  ELSE
    SELECT member_number INTO NEW.member_number FROM public.profiles WHERE id = NEW.id;
    IF NEW.member_number IS NULL THEN
      NEW.member_number := nextval('public.member_number_sequence');
    END IF;
  END IF;
  IF NEW.avatar_path IS NOT NULL AND NEW.avatar_path !~ ('^' || NEW.id::text || '/[0-9a-f-]{36}\.jpg$') THEN
    RAISE EXCEPTION 'Invalid profile picture';
  END IF;
  RETURN NEW;
END; $$;