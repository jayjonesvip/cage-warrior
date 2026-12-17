-- Dedicated single-edition read. Only the Actions secret's SHA-256 digest is stored.
-- On rotation replace the digest with the new random token's digest.
begin;
create function public.cage_press_edition(press_key text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  cutoff timestamptz := date_trunc('day',now()-interval '13 hours','UTC')+interval '13 hours';
  starts timestamptz := cutoff-interval '24 hours';
begin
  if press_key is null or encode(sha256(convert_to(press_key,'UTF8')),'hex') <> '914fce234550a2c69cb7927eba934a1e1e9f84d7e45aa0f93ed4a0eb8b97aca1' then
    raise exception 'Invalid press key' using errcode='42501';
  end if;
  return (
    with bouts as (
      select fighter_handle,opponent_handle,player_rank-opponent_rank as gap,
        won and opponent_rank>0 and player_rank>opponent_rank as upset
      from public.cage_news_results where occurred_at>=starts and occurred_at<cutoff
    )
    select jsonb_build_object(
      'end',cutoff,
      'fights',(select count(*) from bouts),
      'newFighters',(select count(*) from public.cage_profiles where created_at>=starts and created_at<cutoff and retired_at is null),
      'upsets',(select count(*) from bouts where upset),
      'biggest',(select jsonb_build_object('winner',fighter_handle,'opponent',opponent_handle,'gap',gap)
        from bouts where upset order by gap desc,fighter_handle,opponent_handle limit 1),
      'titles',(select coalesce(jsonb_agg(jsonb_build_object('action',h.action,'fighter',p.handle)
        order by h.created_at),'[]'::jsonb)
        from public.cage_championship_history h left join public.cage_profiles p on p.id=h.champion_id
        where h.created_at>=starts and h.created_at<cutoff and h.action in ('defense','transfer','succession'))
    )
  );
end $$;
revoke all on function public.cage_press_edition(text) from public,authenticated;
grant execute on function public.cage_press_edition(text) to anon;
notify pgrst, 'reload schema';
commit;
