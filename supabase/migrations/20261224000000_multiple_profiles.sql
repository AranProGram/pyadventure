-- The original profile keeps the user's UUID and its existing browser cache.
alter table public.pyventure_progress add column profile_id uuid;
update public.pyventure_progress set profile_id = user_id;
alter table public.pyventure_progress
  alter column profile_id set not null,
  alter column profile_id set default auth.uid(),
  drop constraint pyventure_progress_pkey,
  add primary key (user_id, profile_id);
create unique index pyventure_profile_name on public.pyventure_progress
  (user_id, lower(btrim(display_name)));

-- Old tabs must only ever sync the original profile.
create or replace function public.pyventure_sync(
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
      on conflict (user_id, profile_id) do update
        set display_name = excluded.display_name, avatar = excluded.avatar;
  end if;
  update public.pyventure_progress
    set completed = p_completed || completed, practice = p_practice || practice
    where user_id = auth.uid() and profile_id = auth.uid()
    returning * into result;
  return result;
end;
$$;

create function public.pyventure_profile_sync(
  p_profile uuid, p_completed jsonb, p_practice jsonb,
  p_name text default null, p_avatar smallint default null
) returns public.pyventure_progress
language plpgsql security invoker set search_path = '' as $$
declare
  result public.pyventure_progress;
begin
  update public.pyventure_progress
    set completed = p_completed || completed, practice = p_practice || practice,
        display_name = coalesce(p_name,display_name), avatar = coalesce(p_avatar,avatar)
    where user_id = auth.uid() and profile_id = p_profile
    returning * into strict result;
  return result;
end;
$$;
revoke all on function public.pyventure_profile_sync(uuid,jsonb,jsonb,text,smallint) from public, anon;
grant execute on function public.pyventure_profile_sync(uuid,jsonb,jsonb,text,smallint) to authenticated;
