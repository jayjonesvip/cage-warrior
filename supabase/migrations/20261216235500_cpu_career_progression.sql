-- Apply after the 100 portraits and late-career roster migrations.
-- Only new, accepted player results advance these careers. No scheduled jobs.
begin;
do $$
begin
  if (select count(*) from public.cage_seed_fighters where id in
      ('ca6e0000-0000-4000-8000-000000210001','ca6e0000-0000-4000-8000-000000210002')) <> 2 then
    raise exception 'Apply 20261216234500_add_late_career_fighters.sql first';
  end if;
end $$;

alter table public.cage_seed_fighters
  add column if not exists career_bouts integer not null default 0 check (career_bouts between 0 and 120),
  add column if not exists career_xp integer not null default 0 check (career_xp between 0 and 60),
  add column if not exists retired_at timestamptz;

-- Enforce one progression credit per pairing per 24 hours on the server clock.
alter table public.cage_news_results add column if not exists cpu_credit_at timestamptz;
create index if not exists cage_news_cpu_credit_idx
  on public.cage_news_results(seed_id,profile_id,cpu_credit_at desc) where cpu_credit_at is not null;

create or replace function public.cage_cpu_minimum(p_level integer)
returns integer language sql immutable set search_path='' as $$
  select case when p_level between 2 and 16 then 3 when p_level between 17 and 21 then 2 else 0 end;
$$;
revoke all on function public.cage_cpu_minimum(integer) from public,anon,authenticated;

-- Call under the roster lock. Fill vacancies only, never revive an old identity.
create or replace function public.fill_cage_cpu_level(p_level integer, p_previous_avatar text)
returns void language plpgsql set search_path='' as $$
declare
  target integer := public.cage_cpu_minimum(p_level);
  present integer; strikers integer;
  portrait text; hometown text; suffix text; candidate text; style text;
  extra integer; quick integer; strong integer; durable integer;
  build integer[];
begin
  loop
    select count(*), count(*) filter (where archetype='striker') into present,strikers
      from public.cage_seed_fighters where active and level=p_level;
    exit when present>=target;
    style := case when strikers*2<present or (strikers*2=present and random()<0.5)
                  then 'striker' else 'grappler' end;

    select face into portrait from (
      select 'fighter-'||to_char(i,'FM00') as face from generate_series(1,99) i
      union all select 'fighter-100'
    ) faces where face is distinct from p_previous_avatar
      and not exists (select 1 from public.cage_seed_fighters where active and fighter_avatar=face)
    order by random() limit 1;
    if portrait is null then raise exception 'No available CPU portrait'; end if;

    -- Keep readable handles in the existing city format. Never recycle retired names.
    for attempt in 1..32 loop
      select city,code into hometown,suffix from (values
        ('phoenix','PHX'),('las-vegas','LAS'),('houston','HOU'),('denver','DEN'),
        ('miami','MIA'),('boston','BOS'),('chicago','CHI'),('seattle','SEA'),
        ('hawaii','HNL'),('atlanta','ATL'),('los-angeles','LAX'),('new-york','NYC')
      ) cities(city,code) order by random() limit 1;
      candidate := (array['Quiet','Wild','Southside','Lucky','Steel','Midnight','Blue','Golden',
                          'Stone','Rapid','Red','Rolling','Iron','Silver','Electric','Heavy'])[1+floor(random()*16)::int]
                || (array['Wolf','Razor','Storm','Hawk','Viper','Hammer','Ghost','Tiger',
                          'Jackal','Cobra','Rush','Blade','Fist','Blitz','Bear','Anvil'])[1+floor(random()*16)::int]
                || case when attempt>8 then upper(left(gen_random_uuid()::text,6)) else '' end || suffix;
      exit when not exists (select 1 from public.cage_seed_fighters where lower(handle)=lower(candidate))
            and not exists (select 1 from public.cage_profiles where lower(handle)=lower(candidate))
            and not exists (select 1 from public.cage_name_registry where lower(name)=lower(candidate));
      if attempt=32 then raise exception 'No available CPU name'; end if;
    end loop;

    -- Existing level budgets, with different strengths even within each style.
    extra := (array[21,25,30,33,39,42,48,53,57,62,68,74,80,85,90,97,105,113,122,132])[p_level-1]-20;
    if style='striker' then
      build := case when random()<0.5 then array[7,5,4,4] else array[5,7,4,4] end;
    else
      build := case when random()<0.5 then array[4,4,7,5] else array[4,4,5,7] end;
    end if;
    strong := round(extra*build[1]/20.0);
    quick := round(extra*(build[1]+build[2])/20.0)-strong;
    durable := round(extra*(20-build[4])/20.0)-strong-quick;
    insert into public.cage_seed_fighters
      (id,handle,city,archetype,fighter_avatar,level,wins,losses,
       base_power,base_speed,base_chin,base_cardio,power,speed,chin,cardio)
    values (gen_random_uuid(),candidate,hometown,style,portrait,p_level,0,0,
       build[1],build[2],build[3],build[4],build[1]+strong,build[2]+quick,
       build[3]+durable,build[4]+extra-strong-quick-durable);
  end loop;
end $$;
revoke all on function public.fill_cage_cpu_level(integer,text) from public,anon,authenticated;

-- Repair any existing vacancies once, including levels with no active fighters.
do $$
begin
  perform pg_advisory_xact_lock(20261216,2355);
  for i in 2..21 loop
    perform public.fill_cage_cpu_level(i,null);
  end loop;
end $$;

-- The caller holds this fighter's row lock and has already saved the new result.
create or replace function public.advance_cage_cpu(s public.cage_seed_fighters, player_won boolean)
returns void language plpgsql set search_path='' as $$
declare
  xp integer := least(60,s.career_xp + case when player_won then 1 else 3 end);
  stat text;
  retiring boolean := s.career_bouts+1>=120;
  promoting boolean := false;
begin
  -- Five improvements per level, weighted toward the fighter's style.
  if xp/12 > s.career_xp/12 then
    stat := case when s.archetype='striker'
      then (array['power','speed','chin','power','cardio'])[xp/12]
      else (array['cardio','chin','power','cardio','speed'])[xp/12] end;
  end if;

  if retiring or (xp=60 and s.level<21) then
    -- Serialize the count, move and refill across different fighters. Never
    -- lock another existing fighter here. Normal results only lock one row.
    perform pg_advisory_xact_lock(20261216,2355);
    if not retiring then
      select count(*) < public.cage_cpu_minimum(s.level+1)+1 into promoting
        from public.cage_seed_fighters where active and level=s.level+1;
    end if;
  end if;

  update public.cage_seed_fighters set
    career_bouts=s.career_bouts+1,
    career_xp=case when promoting then 0 else xp end,
    power=power+case when stat='power' then 1 else 0 end,
    speed=speed+case when stat='speed' then 1 else 0 end,
    chin=chin+case when stat='chin' then 1 else 0 end,
    cardio=cardio+case when stat='cardio' then 1 else 0 end,
    level=case when promoting then s.level+1 else s.level end,
    active=not retiring,
    retired_at=case when retiring then now() end
  where id=s.id;

  if retiring or promoting then
    perform public.fill_cage_cpu_level(s.level,s.fighter_avatar);
  end if;
end $$;
revoke all on function public.advance_cage_cpu(public.cage_seed_fighters,boolean) from public,anon,authenticated;

-- Keep the existing news, retry, ranking and finish tracking in one transaction.
create or replace function public.record_cage_news_result(p_result jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare
  p public.cage_profiles; s public.cage_seed_fighters;
  n integer; happened timestamptz; seed uuid; opponent uuid; inserted uuid; event_id uuid; existing public.cage_news_results;
  player_rank integer; opponent_rank integer; player_level integer; quality numeric;
begin
  select * into p from public.cage_profiles where id=auth.uid() and retired_at is null;
  if p.id is null then raise exception 'Active fighter required'; end if;
  n=(p_result->>'bout')::integer;happened=(p_result->>'at')::timestamptz;
  if n is null or n<1 or n>19998 or happened is null
    or happened<p.created_at or happened<now()-interval '7 days' or happened>now()+interval '5 minutes'
    or (p_result->>'career')::timestamptz is distinct from p.created_at
    or jsonb_typeof(p_result->'won') is distinct from 'boolean' then raise exception 'Invalid career result'; end if;
  opponent=nullif(p_result->>'opponentId','')::uuid;
  if opponent is null and nullif(p_result->>'seedId','') is null and coalesce((p_result->>'opponentRank')::integer,0)>0 then
    select candidate.id into opponent from public.cage_profiles as candidate
    where lower(candidate.handle)=lower(ltrim(p_result->>'opponent','@')) and candidate.id<>p.id and candidate.created_at<=happened;
  end if;
  if opponent is not null and (
    opponent=p.id or nullif(p_result->>'seedId','') is not null or not exists (
      select 1 from public.cage_profiles as candidate
      where candidate.id=opponent and candidate.created_at<=happened
        and lower(candidate.handle)=lower(ltrim(p_result->>'opponent','@'))
    )
  ) then raise exception 'Invalid opponent identity'; end if;
  event_id=coalesce(nullif(p_result->>'resultId','')::uuid,
    md5(p.id::text||'|'||extract(epoch from p.created_at)::text||'|'||extract(epoch from happened)::text||'|'||coalesce(p_result->>'opponent','Opponent'))::uuid);
  -- A matching event is a retry; a conflicting UUID is an error, never silently discarded.
  select * into existing from public.cage_news_results
    where result_id=event_id or (profile_id=p.id and career_started_at=p.created_at and occurred_at=happened
      and opponent_handle=left(coalesce(p_result->>'opponent','Opponent'),40)) limit 1;
  if existing.result_id is not null then
    if existing.profile_id=p.id and existing.career_started_at=p.created_at
      and existing.occurred_at=happened and existing.won=(p_result->>'won')::boolean
      and existing.opponent_handle=left(coalesce(p_result->>'opponent','Opponent'),40)
      and existing.seed_id is not distinct from nullif(p_result->>'seedId','')::uuid
      and (opponent is null or existing.opponent_profile_id=opponent)
      and (public.cage_finish_category(p_result->>'finishMethod') is null or existing.finish_category is not distinct from public.cage_finish_category(p_result->>'finishMethod')) then return;
    end if;
    raise exception 'Conflicting fight result ID';
  end if;
  seed=nullif(p_result->>'seedId','')::uuid;
  player_rank=greatest(0,least(10000,coalesce((p_result->>'playerRank')::integer,0)));
  opponent_rank=greatest(0,least(10000,coalesce((p_result->>'opponentRank')::integer,0)));
  if seed is not null then
    -- Serialize different challengers so wins, losses and history cannot overwrite.
    select * into s from public.cage_seed_fighters where id=seed
      and (active or (retired_at>=now()-interval '7 days' and happened<=retired_at+interval '5 minutes'))
      for update;
    if s.id is null then raise exception 'Seeded fighter unavailable'; end if;
    player_level=(p_result->'seedRankingSnapshot'->>'opponent_level_at_booking')::integer;
    quality=coalesce((p_result->'seedRankingSnapshot'->>'quality_points')::numeric,35);
    if quality<0 or quality>100 or player_level<1 then raise exception 'Invalid booked seed snapshot';end if;
  end if;
  insert into public.cage_news_results
    (result_id,profile_id,career_started_at,bout_number,fighter_handle,opponent_handle,won,player_rank,opponent_rank,occurred_at,seed_id,seed_opposition_quality,opponent_level_at_booking,quality_points,seed_opponent_level_at_booking,opponent_profile_id,finish_category)
  values(event_id,p.id,p.created_at,n,p.handle,case when seed is not null then s.handle else left(coalesce(p_result->>'opponent','Opponent'),40) end,
    (p_result->>'won')::boolean,player_rank,opponent_rank,happened,seed,quality,(p_result->'rankingSnapshot'->>'opponent_level_at_booking')::integer,(p_result->'rankingSnapshot'->>'quality_points')::numeric,player_level,opponent,public.cage_finish_category(p_result->>'finishMethod'))
  on conflict do nothing returning profile_id into inserted;
  if inserted is null then
    -- A concurrent retry can win the insert after the initial lookup.
    select * into existing from public.cage_news_results where result_id=event_id
      or (profile_id=p.id and career_started_at=p.created_at and occurred_at=happened
        and opponent_handle=left(coalesce(p_result->>'opponent','Opponent'),40)) limit 1;
    if existing.profile_id=p.id and existing.career_started_at=p.created_at
      and existing.occurred_at=happened and existing.won=(p_result->>'won')::boolean
      and existing.opponent_handle=left(coalesce(p_result->>'opponent','Opponent'),40)
      and existing.seed_id is not distinct from seed
      and (opponent is null or existing.opponent_profile_id=opponent)
      and (public.cage_finish_category(p_result->>'finishMethod') is null or existing.finish_category is not distinct from public.cage_finish_category(p_result->>'finishMethod')) then return;
    end if;
    raise exception 'Conflicting fight result ID';
  end if;
  -- A queued fight may arrive after retirement. Preserve the player's result
  -- without reopening the CPU career or touching its replacement.
  if seed is null or not s.active then return; end if;
  update public.cage_seed_fighters set
    wins=least(9999,wins+case when (p_result->>'won')::boolean then 0 else 1 end),
    losses=least(9999,losses+case when (p_result->>'won')::boolean then 1 else 0 end),
    ranking_history=(select coalesce(jsonb_agg(jsonb_build_object('resultId',recent.result_id,'won',not recent.won,'outcome',case when recent.won then 'loss' else 'win' end,'quality',recent.seed_opposition_quality,'quality_points',recent.seed_opposition_quality,'opponent_rank_at_booking',recent.player_rank,'opponent_level_at_booking',recent.seed_opponent_level_at_booking)
      order by recent.occurred_at,recent.profile_id,recent.bout_number),'[]'::jsonb)
      from (select results.result_id,results.won,results.seed_opposition_quality,results.occurred_at,results.profile_id,results.bout_number,results.player_rank,results.seed_opponent_level_at_booking from public.cage_news_results results
        where seed_id=seed order by occurred_at desc,profile_id desc,bout_number desc limit 30) recent),
    updated_at=now()
  where id=seed;

  if public.cage_finish_category(p_result->>'finishMethod') in ('ko','sub','dec')
    and not exists (select 1 from public.cage_news_results
      where seed_id=seed and profile_id=p.id and cpu_credit_at>now()-interval '24 hours') then
    update public.cage_news_results set cpu_credit_at=now() where result_id=event_id;
    perform public.advance_cage_cpu(s,(p_result->>'won')::boolean);
  end if;
end $$;
revoke all on function public.record_cage_news_result(jsonb) from public,anon;
grant execute on function public.record_cage_news_result(jsonb) to authenticated;

commit;

-- Supabase SQL Editor should show 20 covered levels and no vacancies.
with coverage as (
  select i as level, count(f.id) as fighters, public.cage_cpu_minimum(i) as minimum
  from generate_series(2,21) i left join public.cage_seed_fighters f on f.level=i and f.active
  group by i
)
select count(*) filter (where fighters>=minimum) as covered_levels,
       sum(greatest(0,minimum-fighters)) as vacancies, sum(fighters) as active_cpus,
       (select count(distinct fighter_avatar) from public.cage_seed_fighters where active) as distinct_portraits
from coverage;
