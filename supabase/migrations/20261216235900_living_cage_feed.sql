-- Apply after 20261216235500_cpu_career_progression.sql.
-- Keep shared activity in the existing timeline and its monotonic unread cursor.
begin;
alter table public.cage_feed_posts
  alter column author_id drop not null,
  add column if not exists cpu_id uuid references public.cage_seed_fighters(id),
  add column if not exists cpu_avatar text,
  add column if not exists activity text,
  add column if not exists activity_key text;

alter table public.cage_feed_posts drop constraint if exists cage_feed_posts_kind;
alter table public.cage_feed_posts add constraint cage_feed_posts_kind
  check (post_kind in ('player','reporter','ceo','sponsor','callout','props','welcome','respect','watching','cpu'));
alter table public.cage_feed_posts drop constraint if exists cage_feed_posts_identity;
alter table public.cage_feed_posts add constraint cage_feed_posts_identity check (
  (author_id is not null and cpu_id is null and post_kind<>'cpu') or
  (author_id is null and cpu_id is not null and post_kind='cpu' and activity_key is not null) or
  (author_id is null and cpu_id is null and post_kind='reporter' and activity is not distinct from 'roundup' and activity_key is not null)
);
create unique index if not exists cage_feed_activity_idx on public.cage_feed_posts(activity_key);
create index if not exists cage_feed_cpu_time_idx on public.cage_feed_posts(cpu_id,created_at desc) where cpu_id is not null;
create index if not exists cage_feed_target_time_idx on public.cage_feed_posts(target_profile_id,created_at desc);
create index if not exists cage_news_rival_idx on public.cage_news_results(profile_id,career_started_at,seed_id,occurred_at desc)
  where seed_id is not null;

-- Only trusted triggers and the feed refresh below may publish as a CPU.
create or replace function public.cage_cpu_post(
  fighter public.cage_seed_fighters, event_kind text, event_key text, message text,
  recipient uuid default null, recipient_handle text default null
) returns void language plpgsql set search_path='' as $$
begin
  insert into public.cage_feed_posts
    (author_handle,cpu_id,cpu_avatar,post_kind,activity,activity_key,body,target_profile_id,target_handle)
  values (fighter.handle,fighter.id,fighter.fighter_avatar,'cpu',event_kind,event_key,message,recipient,recipient_handle)
  on conflict (activity_key) do nothing;
end $$;
revoke all on function public.cage_cpu_post(public.cage_seed_fighters,text,text,text,uuid,text) from public,anon,authenticated;

-- One fixed voice per identity. The same opponent remembers the series even
-- when a player's local fight history has rolled over or they switch devices.
create or replace function public.cage_cpu_voice(fighter_id uuid)
returns integer language sql immutable set search_path='' as $$
  select 1+get_byte(decode(md5(fighter_id::text),'hex'),0)%6;
$$;
revoke all on function public.cage_cpu_voice(uuid) from public,anon,authenticated;

create or replace function public.cage_cpu_reaction()
returns trigger language plpgsql set search_path='' as $$
declare
  fighter public.cage_seed_fighters;
  spectator public.cage_seed_fighters;
  voice integer;
  opponent text := '@'||new.fighter_handle;
  message text;
  meetings integer;
  victories integer;
  variant integer;
begin
  select * into fighter from public.cage_seed_fighters where id=new.seed_id and active;
  if not found or fighter.career_bouts>=119 or new.occurred_at<now()-interval '1 day' then return new; end if;
  if not pg_try_advisory_xact_lock(hashtextextended('rival:'||fighter.id,0)) then return new; end if;
  -- A busy player or a popular opponent cannot generate a post after every bout.
  if exists (select 1 from public.cage_feed_posts where created_at>now()-interval '3 hours'
      and (cpu_id=fighter.id or (target_profile_id=new.profile_id and post_kind='cpu'))) then return new; end if;
  select count(*),count(*) filter(where not won) into meetings,victories
    from public.cage_news_results where profile_id=new.profile_id and career_started_at=new.career_started_at
      and seed_id=new.seed_id and finish_category in ('ko','sub','dec');
  voice := public.cage_cpu_voice(fighter.id);
  variant := (fighter.career_bouts+meetings)%3;
  -- Trash talker, humble, delusional, veteran, comedian, silent assassin.
  message := case when new.won then (array[
    'Enjoy the replay, %s. I get the next one.', 'Clean work, %s. You showed me what to fix.',
    'I had %s right where I wanted them. Then the fight ended.', 'Been here before. Ice tonight, film tomorrow. Respect, %s.',
    'My coach said use my head. Apparently he meant strategically. Congrats, %s.', '%s. Again.'
  ])[voice] else (array[
    'Somebody check the hype train. I just took %s off it.', 'Good scrap, %s. Thanks for making me earn it.',
    'I beat %s. Pretty sure that makes me the mandatory challenger.', 'Patience pays. Saw that opening in camp, %s.',
    'Beat %s and still have to return the rental car by nine.', '%s. Hand raised. Next.'
  ])[voice] end;
  if meetings>1 then
    message := (array['Keep the receipts, %s.','Another hard one, %s.','My scorecard looks better, %s.',
      'We could teach a class on each other by now, %s.','We need a joint loyalty card, %s.','%s. Still here.'])[voice]
      ||format(' Series from my corner, %s–%s.',victories,meetings-victories);
  elsif variant=1 then
    message := case when new.won then (array[
      'One night, %s. Don’t get comfortable.', 'Back to basics for me. Well fought, %s.',
      'I blame the walkout playlist. You got away with one, %s.', 'Losses are expensive lessons. Took notes, %s.',
      'Just lost to %s. Turning my phone off before my mom finds the replay.', 'Noted, %s.'
    ])[voice] else (array[
      'Next time bring a plan B, %s.', 'Grateful for the rounds in camp. Tough test, %s.',
      'I want a statue outside the gym after that one, %s.', 'Experience travels. Good work in there, %s.',
      'Won against %s. My group chat is suddenly full of striking experts.', 'Done. Good fight, %s.'
    ])[voice] end;
  elsif variant=2 then
    message := case when new.won then (array[
      'Keep that same energy for the rematch, %s.', 'Credit to %s. My corner and I have homework.',
      'The gloves felt weird all night. Ask %s.', 'Even after all these camps, %s found a hole in my game.',
      'Lost to %s and my watch just congratulated me on a great workout.', 'Your night, %s.'
    ])[voice] else (array[
      'That was the easy part, %s. Now tell everyone who won.', 'My team earned that win too. Respect, %s.',
      'The belt should be in the mail after that, %s.', 'That win over %s started with roadwork six weeks ago.',
      'Beat %s. Coach says my reward is stairs.', 'One down. Thanks, %s.'
    ])[voice] end;
  end if;
  perform public.cage_cpu_post(fighter,'reaction','reaction:'||new.result_id,format(message,opponent),new.profile_id,new.fighter_handle);

  -- An occasional third voice on a finish. No fabricated result or human quote.
  if new.finish_category in ('ko','sub') and fighter.career_bouts%4=0 then
    select * into spectator from public.cage_seed_fighters s where s.active and s.level=fighter.level
      and s.id<>fighter.id and not exists(select 1 from public.cage_feed_posts where cpu_id=s.id and created_at>now()-interval '12 hours')
      order by s.id limit 1;
    if found and pg_try_advisory_xact_lock(hashtextextended('rival:'||spectator.id,0)) then
      message := (array['I want the winner of that one.','Respect to both corners.','I’d have finished that in half the time.',
        'That’s one for the film room.','My couch just tapped out.','Watching.'])[public.cage_cpu_voice(spectator.id)];
      perform public.cage_cpu_post(spectator,'ringside','ringside:'||new.result_id,
        format('%s vs @%s. %s',opponent,fighter.handle,message));
    end if;
  end if;
  return new;
end $$;
revoke all on function public.cage_cpu_reaction() from public,anon,authenticated;
drop trigger if exists cage_cpu_reaction on public.cage_news_results;
create trigger cage_cpu_reaction after update of cpu_credit_at on public.cage_news_results
  for each row when (old.cpu_credit_at is null and new.cpu_credit_at is not null)
  execute function public.cage_cpu_reaction();

create or replace function public.cage_cpu_career_story()
returns trigger language plpgsql set search_path='' as $$
declare
  toughest text;
  voice integer := public.cage_cpu_voice(new.id);
  message text;
begin
  if tg_op='INSERT' then
    if new.active then
      message := (array['New face at level %s. Who’s getting bumped?', 'Just signed at level %s. Grateful for the shot.',
        'Level %s today. Belt fitting tomorrow.', 'New gym, same grind. Joining level %s.',
        'Signed at level %s. Still looking for the locker room.', 'Level %s. Send a name.'])[voice];
      perform public.cage_cpu_post(new,'debut','debut:'||new.id,format(message,new.level));
    end if;
  elsif old.active and not new.active and new.retired_at is not null then
    select r.fighter_handle into toughest from public.cage_news_results r
      where r.seed_id=new.id and r.won and r.finish_category in ('ko','sub','dec')
      group by r.profile_id,r.career_started_at,r.fighter_handle
      order by count(*) desc,count(*) filter(where r.finish_category in ('ko','sub')) desc,max(r.occurred_at) desc limit 1;
    perform public.cage_cpu_post(new,'retirement','retirement:'||new.id,
      format('Gloves off for good. %s–%s. %s',new.wins,new.losses,
        case when toughest is null then 'Thank you to everyone who shared the cage with me.'
          else 'Toughest opponent? @'||toughest||'. I’ll remember that one.' end));
  elsif new.active and new.level>old.level then
    message := (array['Made level %s. Send someone dangerous.', 'Level %s. My corner got me here. Ready for a step up.',
      'Finally level %s. My agent says I’m one win away from a movie deal.', 'Level %s. Harder fights are the whole point.',
      'Level %s. Please send tougher opponents and softer ice packs.', 'Level %s. Give me your best.'])[voice];
    perform public.cage_cpu_post(new,'promotion','promotion:'||new.id||':'||new.level,format(message,new.level));
  end if;
  return new;
end $$;
revoke all on function public.cage_cpu_career_story() from public,anon,authenticated;
drop trigger if exists cage_cpu_career_story on public.cage_seed_fighters;
create trigger cage_cpu_career_story after insert or update of level,active on public.cage_seed_fighters
  for each row execute function public.cage_cpu_career_story();

-- The last meeting must be outside the normal opponent lock. A current career
-- can receive at most one challenge in three days, once per outstanding result.
create or replace function public.cage_revisit_rival(p public.cage_profiles)
returns void language plpgsql set search_path='' as $$
declare
  last_bout record;
  rival public.cage_seed_fighters;
  memory text;
  message text;
begin
  if not pg_try_advisory_xact_lock(hashtextextended('rival:'||p.id,0)) then return; end if;
  if exists(select 1 from public.cage_feed_posts where activity in ('rivalry','settled') and target_profile_id=p.id
    and created_at>now()-interval '3 days') then return; end if;

  -- Older results with known finishes count toward the series too. They
  -- never earn retrospective XP or generate reaction posts.
  with meetings as (
    select distinct on (seed_id) r.*,
      count(*) over series as bouts, count(*) filter(where won) over series as player_wins
    from public.cage_news_results r
    where profile_id=p.id and career_started_at=p.created_at and seed_id is not null
      and finish_category in ('ko','sub','dec')
    window series as (partition by seed_id)
    order by seed_id,occurred_at desc,result_id
  )
  select m.* into last_bout from meetings m join public.cage_seed_fighters f on f.id=m.seed_id and f.active
  where m.occurred_at<now()-interval '24 hours'
    and (m.bouts>=2 or (m.won and m.finish_category in ('ko','sub')) or p.level>m.seed_opponent_level_at_booking)
    and not exists(select 1 from public.cage_feed_posts where activity_key='rivalry:'||m.result_id)
    and not exists(select 1 from public.cage_feed_posts where cpu_id=m.seed_id and created_at>now()-interval '6 hours')
    and not exists(select 1 from public.cage_news_results r where r.profile_id=p.id and r.seed_id=m.seed_id
      and r.occurred_at>m.occurred_at)
  order by m.bouts desc,m.occurred_at desc limit 1;
  if not found then return; end if;
  select * into rival from public.cage_seed_fighters where id=last_bout.seed_id and active;
  if not found or not pg_try_advisory_xact_lock(hashtextextended('rival:'||rival.id,0)) then return; end if;
  if exists(select 1 from public.cage_feed_posts where cpu_id=rival.id and created_at>now()-interval '6 hours') then return; end if;
  memory := case
    when last_bout.won and last_bout.finish_category='ko' then 'I remember that knockout.'
    when last_bout.won and last_bout.finish_category='sub' then 'I remember tapping.'
    when last_bout.won then 'You took the last one.' else 'I took the last one.' end;
  if last_bout.bouts>=2 then
    memory := memory||format(' You %s, me %s.',last_bout.player_wins,last_bout.bouts-last_bout.player_wins);
  end if;
  if p.level>last_bout.seed_opponent_level_at_booking then
    memory := memory||format(' Level %s already?',p.level);
  end if;
  message := (array['Run it back. No excuses.', 'I’d be honored to go again.', 'Best of one more. Winner takes everything.',
    'One more walk to the cage together?', 'Rematch? My mom wants a better photo.', 'Again. Sign it.'])[public.cage_cpu_voice(rival.id)];
  perform public.cage_cpu_post(rival,'rivalry','rivalry:'||last_bout.result_id,
    format('@%s, %s %s',p.handle,memory,message),p.id,p.handle);
end $$;
revoke all on function public.cage_revisit_rival(public.cage_profiles) from public,anon,authenticated;

-- A player can start a conversation too. A CPU answers a public callout
-- sparingly, never auto-accepts a fight and never spends a player's allowance.
create or replace function public.cage_cpu_answer()
returns trigger language plpgsql set search_path='' as $$
declare
  fighter public.cage_seed_fighters;
  message text;
begin
  select * into fighter from public.cage_seed_fighters where active and lower(handle)=lower(new.target_handle);
  if not found or not pg_try_advisory_xact_lock(hashtextextended('rival:'||fighter.id,0)) then return new; end if;
  if exists(select 1 from public.cage_feed_posts where created_at>now()-interval '6 hours'
    and (cpu_id=fighter.id or (target_profile_id=new.author_id and post_kind='cpu'))) then return new; end if;
  message := (array['You wanted my attention, @%s. Now you’ve got a problem.',
    'I appreciate the challenge, @%s. Let’s give them a good one.',
    'My agent wants main event money, @%s. I’m my agent.',
    'I’ve heard plenty of talk before the bell, @%s. See you there.',
    'Just checked my calendar, @%s. I can move leg day.', 'Heard you, @%s.'])[public.cage_cpu_voice(fighter.id)];
  perform public.cage_cpu_post(fighter,'answer','answer:'||new.id,format(message,new.author_handle),new.author_id,new.author_handle);
  return new;
end $$;
revoke all on function public.cage_cpu_answer() from public,anon,authenticated;
drop trigger if exists cage_cpu_answer on public.cage_feed_posts;
create trigger cage_cpu_answer after insert on public.cage_feed_posts
  for each row when (new.post_kind='callout' and new.target_profile_id is null and new.target_handle is not null)
  execute function public.cage_cpu_answer();

-- Close the outstanding callout even when the player booked via the roster
-- or another device. Late uploads from before the post do not settle it.
create or replace function public.cage_close_rivalry()
returns trigger language plpgsql set search_path='' as $$
begin
  update public.cage_feed_posts set activity='settled'
    where target_profile_id=new.profile_id and cpu_id=new.seed_id and activity='rivalry'
      and created_at<=new.occurred_at;
  return new;
end $$;
revoke all on function public.cage_close_rivalry() from public,anon,authenticated;
drop trigger if exists cage_close_rivalry on public.cage_news_results;
create trigger cage_close_rivalry after insert on public.cage_news_results
  for each row when (new.seed_id is not null) execute function public.cage_close_rivalry();

-- Refresh on demand. No cron job and no invented activity on empty days.
create or replace function public.get_cage_live_feed(p_limit integer default 50)
returns setof public.cage_feed_posts language plpgsql security definer set search_path='' as $$
declare
  viewer public.cage_profiles;
  today_utc timestamptz := date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
  digest_key text := 'roundup:'||((today_utc at time zone 'UTC')::date-1);
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select * into viewer from public.cage_profiles where id=auth.uid() and retired_at is null;
  if found then
    if not exists(select 1 from public.cage_feed_posts where activity_key=digest_key) then
      insert into public.cage_feed_posts(author_handle,post_kind,activity,activity_key,body)
      select 'cagereporter','reporter','roundup',digest_key,
        format('%s wrap · %s fights across the cage. %s by KO/TKO, %s by submission and %s on the cards.',
          to_char((today_utc at time zone 'UTC')::date-1,'Mon FMDD'),count(*),
          count(*) filter(where finish_category='ko'),count(*) filter(where finish_category='sub'),
          count(*) filter(where finish_category='dec'))
      from public.cage_news_results
      where occurred_at>=today_utc-interval '24 hours' and occurred_at<today_utc and finish_category in ('ko','sub','dec')
      having count(*)>0 on conflict (activity_key) do nothing;
    end if;
    perform public.cage_revisit_rival(viewer);
  end if;

  -- Reserve candidate space for recent human posts and direct interactions
  -- even if the last 50 entries have all been official announcements.
  return query
    with candidates as (
      (select * from public.cage_feed_posts order by created_at desc,id desc limit 100)
      union
      (select * from public.cage_feed_posts where target_profile_id=viewer.id order by created_at desc,id desc limit 20)
      union
      (select * from public.cage_feed_posts where post_kind not in ('cpu','ceo','sponsor','reporter')
        order by created_at desc,id desc limit 30)
    )
    select * from candidates order by
      case when target_profile_id=viewer.id and created_at>now()-interval '7 days' then 0
           when post_kind not in ('cpu','ceo','sponsor','reporter') and created_at>now()-interval '2 days' then 1 else 2 end,
      created_at desc,id desc limit greatest(1,least(coalesce(p_limit,50),100));
end $$;
revoke all on function public.get_cage_live_feed(integer) from public,anon;
grant execute on function public.get_cage_live_feed(integer) to authenticated;
commit;
