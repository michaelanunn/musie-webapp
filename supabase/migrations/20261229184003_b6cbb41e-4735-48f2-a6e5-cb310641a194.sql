ALTER TABLE public.pieces
  ADD COLUMN IF NOT EXISTS score_key TEXT,
  ADD COLUMN IF NOT EXISTS score_source TEXT,
  ADD COLUMN IF NOT EXISTS score_source_url TEXT,
  ADD COLUMN IF NOT EXISTS preview_key TEXT,
  ADD COLUMN IF NOT EXISTS preview_source TEXT,
  ADD COLUMN IF NOT EXISTS preview_uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

GRANT SELECT (score_source, score_source_url, preview_source) ON public.pieces TO authenticated;
GRANT ALL ON public.pieces TO service_role;

INSERT INTO public.pieces (title, artist)
VALUES ('Experience', 'Ludovico Einaudi')
ON CONFLICT (title_key, artist_key) DO NOTHING;