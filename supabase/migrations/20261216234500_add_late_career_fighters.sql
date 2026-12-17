-- Twelve permanent CPU opponents for levels 16-21. Apply after
-- 20261216233000_expand_fighter_avatars_to_100.sql.
-- Only starting records are synthetic. Fight history begins with actual bouts.
begin;
do $$
declare
  fighter record;
  existing_handle text;
begin
  for fighter in
    select * from (values
      -- Level 16: a quick counterpuncher and an endurance grappler.
      ('ca6e0000-0000-4000-8000-000000160001'::uuid,'SmilingRazorMIA','miami','striker','fighter-76',16,74,29,4,7,4,5,21,29,18,22),
      ('ca6e0000-0000-4000-8000-000000160002'::uuid,'SwitchLockSEA','seattle','grappler','fighter-82',16,77,34,4,6,3,7,19,22,22,29),
      -- Level 17: explosive starts versus late-round pressure.
      ('ca6e0000-0000-4000-8000-000000170001'::uuid,'NeonAmbushLAS','las-vegas','striker','fighter-94',17,83,26,5,8,3,4,27,32,18,20),
      ('ca6e0000-0000-4000-8000-000000170002'::uuid,'LongGameATL','atlanta','grappler','fighter-87',17,86,39,3,6,4,7,18,23,24,33),
      -- Level 18: heavy hands and a durable clinch specialist.
      ('ca6e0000-0000-4000-8000-000000180001'::uuid,'LightsOutHOU','houston','striker','fighter-66',18,92,32,8,4,3,5,35,24,24,21),
      ('ca6e0000-0000-4000-8000-000000180002'::uuid,'RedBandBOS','boston','grappler','fighter-92',18,96,28,4,6,4,6,22,23,32,29),
      -- Level 19: a fast sniper and a relentless scrambler.
      ('ca6e0000-0000-4000-8000-000000190001'::uuid,'BlindsideLAX','los-angeles','striker','fighter-67',19,103,37,4,8,5,3,29,36,26,21),
      ('ca6e0000-0000-4000-8000-000000190002'::uuid,'OvertimeCHI','chicago','grappler','fighter-69',19,106,24,3,5,4,8,21,29,27,37),
      -- Level 20: a sharp combination puncher and an iron chin.
      ('ca6e0000-0000-4000-8000-000000200001'::uuid,'ColdSnapNYC','new-york','striker','fighter-90',20,115,30,6,6,4,4,34,35,25,27),
      ('ca6e0000-0000-4000-8000-000000200002'::uuid,'BrickWallCLE','cleveland','grappler','fighter-68',20,119,42,5,3,8,4,31,22,39,31),
      -- Level 21: veteran knockout threat and high-altitude submission specialist.
      ('ca6e0000-0000-4000-8000-000000210001'::uuid,'RiptideHNL','hawaii','striker','fighter-100',21,128,23,5,6,4,5,42,36,28,25),
      ('ca6e0000-0000-4000-8000-000000210002'::uuid,'SummitViseDEN','denver','grappler','fighter-98',21,134,19,4,4,5,7,25,28,37,43)
    ) as lineup(id,handle,city,archetype,fighter_avatar,level,wins,losses,
                base_power,base_speed,base_chin,base_cardio,power,speed,chin,cardio)
  loop
    -- Keep previously played records, history, and inactive flags on a rerun.
    select handle into existing_handle from public.cage_seed_fighters where id=fighter.id;
    if found then
      if existing_handle <> fighter.handle then
        raise exception 'Built-in fighter ID already in use: %', fighter.id;
      end if;
      continue;
    end if;
    if exists (select 1 from public.cage_profiles where lower(handle)=lower(fighter.handle))
       or exists (select 1 from public.cage_name_registry where lower(name)=lower(fighter.handle)) then
      raise exception 'Reserved player name conflicts with built-in fighter: %', fighter.handle;
    end if;
    if exists (select 1 from public.cage_seed_fighters where fighter_avatar=fighter.fighter_avatar) then
      raise exception 'Built-in portrait already in use: %', fighter.fighter_avatar;
    end if;
    insert into public.cage_seed_fighters
      (id,handle,city,archetype,fighter_avatar,level,wins,losses,
       base_power,base_speed,base_chin,base_cardio,power,speed,chin,cardio)
    values
      (fighter.id,fighter.handle,fighter.city,fighter.archetype,fighter.fighter_avatar,
       fighter.level,fighter.wins,fighter.losses,fighter.base_power,fighter.base_speed,
       fighter.base_chin,fighter.base_cardio,fighter.power,fighter.speed,fighter.chin,fighter.cardio);
  end loop;
end $$;
commit;

-- SQL Editor confirmation. The standard roster now has 55 fighters and 55 portraits.
select count(*) as built_in_fighters, count(distinct fighter_avatar) as unique_portraits,
       count(*) filter (where active) as active_fighters, max(level) filter (where active) as highest_active_level
from public.cage_seed_fighters;
