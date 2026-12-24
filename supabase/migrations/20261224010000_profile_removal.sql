-- The existing own_course policy restricts DELETE to auth.uid() = user_id.
grant delete on public.pyventure_progress to authenticated;
-- Retire the pre-profile upsert so old clients cannot recreate a deleted profile.
revoke execute on function public.pyventure_sync(jsonb,jsonb,text,smallint) from authenticated, anon, public;
