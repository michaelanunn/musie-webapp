REVOKE ALL ON public.pieces FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, title, artist, title_key, artist_key, search_text), INSERT (title, artist) ON public.pieces TO authenticated;
GRANT ALL ON public.pieces TO service_role;