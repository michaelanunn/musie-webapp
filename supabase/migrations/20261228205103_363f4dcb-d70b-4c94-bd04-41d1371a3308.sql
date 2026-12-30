ALTER POLICY "Read own profile" ON public.profiles USING ((select auth.uid()) = id);
ALTER POLICY "Create own profile" ON public.profiles WITH CHECK ((select auth.uid()) = id);
ALTER POLICY "Update own profile" ON public.profiles USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);