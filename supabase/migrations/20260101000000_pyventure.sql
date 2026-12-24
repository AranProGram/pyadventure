-- Only the authenticated owner can read or update a course record.
create table public.pyventure_progress (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (length(btrim(display_name)) between 1 and 24),
  avatar smallint not null check (avatar between 0 and 19),
  completed jsonb not null default '{}' check (jsonb_typeof(completed) = 'object'),
  practice jsonb not null default '{}' check (jsonb_typeof(practice) = 'object')
);
alter table public.pyventure_progress enable row level security;
revoke all on public.pyventure_progress from public, anon, authenticated;
grant select, insert, update on public.pyventure_progress to authenticated;
create policy own_course on public.pyventure_progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Merge sets inside the row lock. A stale device cannot undo newer completions.
create function public.pyventure_sync(
  p_completed jsonb, p_practice jsonb,
  p_name text default null, p_avatar smallint default null
) returns public.pyventure_progress
language plpgsql security invoker set search_path = '' as $$
declare
  result public.pyventure_progress;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if p_name is not null then
    insert into public.pyventure_progress (display_name, avatar)
      values (p_name, p_avatar)
      on conflict (user_id) do update
        set display_name = excluded.display_name, avatar = excluded.avatar;
  end if;
  update public.pyventure_progress
    set completed = p_completed || completed, practice = p_practice || practice
    where user_id = auth.uid()
    returning * into result;
  return result;
end;
$$;
revoke all on function public.pyventure_sync(jsonb,jsonb,text,smallint) from public, anon;
grant execute on function public.pyventure_sync(jsonb,jsonb,text,smallint) to authenticated;
