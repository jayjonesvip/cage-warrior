-- Auth IDs survive retirement. Scope this CEO event to the retiring career.
-- Retain existing announcements and the unique index for all official events.
create or replace function public.retire_cage_profile()
returns public.cage_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.cage_profiles;
  v_retired_as_champion boolean := false;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;

  select * into v_profile
  from public.cage_profiles
  where id=v_user_id and retired_at is null
  for update;
  if not found then return null; end if;

  select exists (
    select 1 from public.cage_championship
    where championship_key='world' and champion_id=v_user_id
  ) into v_retired_as_champion;

  delete from public.cage_feed_posts
  where author_id=v_user_id and post_kind not in ('reporter','ceo','sponsor');

  update public.cage_feed_posts
  set target_profile_id=null
  where target_profile_id=v_user_id;

  insert into public.cage_feed_posts (
    author_id,author_handle,post_kind,body,official_event_key,created_at
  ) values (
    v_user_id,'cagegrindceo','ceo',
    case when v_retired_as_champion then
      '@' || v_profile.handle || ' has retired as Cage Grind World Champion. Their reign and career are now part of the permanent record.'
    else
      '@' || v_profile.handle || ' has officially retired from Cage Grind. Their career is now part of the record.'
    end,
    'retirement_' || (extract(epoch from v_profile.created_at)*1000000)::bigint::text,now()
  );

  update public.cage_profiles
  set retired_at=now(),updated_at=now()
  where id=v_user_id
  returning * into v_profile;

  update public.cage_name_registry
  set retired_at=now()
  where name=v_profile.handle and owner_id=v_user_id;

  return v_profile;
end;
$$;

revoke execute on function public.retire_cage_profile() from public, anon;
grant execute on function public.retire_cage_profile() to authenticated;
