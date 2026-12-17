// Run with PGLITE_MODULE_PATH pointing to an external @electric-sql/pglite install.
const {PGlite}=require(process.env.PGLITE_MODULE_PATH||'@electric-sql/pglite');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const read=name=>fs.readFileSync(path.join(__dirname,'../supabase/migrations',name+'.sql'),'utf8');
(async()=>{
 const db=new PGlite();
 const rows=async(sql,args)=>(await db.query(sql,args)).rows;
 const one=async(sql,args)=>(await rows(sql,args))[0];
 const roster=()=>rows('select * from get_cage_seed_fighter_roster() order by id');
 const fighter=id=>one('select * from cage_seed_fighters where id=$1',[id]);
 const migration=read('20261216235500_cpu_career_progression');
 await db.exec(`create role anon; create role authenticated; create schema auth;
 create function auth.uid() returns uuid language sql as $$select current_setting('test.actor')::uuid$$;
 create table cage_profiles(id uuid primary key,handle text,city text,archetype text,fighter_avatar text,
   level int,wins int default 0,losses int default 0,created_at timestamptz,updated_at timestamptz,
   retired_at timestamptz,attribute_total int default 20,ranking_history jsonb default '[]',combat_stats jsonb);
 create table cage_name_registry(name text primary key,owner_id uuid,retired_at timestamptz);
 create table cage_championship_challenges(championship_key text,challenger_id uuid,challenge_day date);
 create table cage_career_saves(owner_id uuid,state jsonb);`);
 const original=read('20260903120000_seed_circuit_fighters');
 await db.exec(original.slice(0,original.indexOf('-- Keep the six newest')));
 await db.exec(original.match(/create or replace function public\.get_cage_seed_fighter_roster\([\s\S]*?\n\$\$;/)[0]);
 const news=read('20260907120000_daily_cage_news');
 await db.exec(news.slice(0,news.indexOf('create or replace function'))+'commit;');
 for(const name of ['20260907200000_seeded_fighter_records','20260907210000_unique_fight_result_ids',
   '20260908130000_ranking_scorer_v2','20260908140000_protect_ranking_score_on_wins',
   '20260908150000_expand_fighter_avatars_to_65','20260908160000_add_fifteen_seeded_fighters',
   '20260908170000_expand_fighter_avatars_to_70'])await db.exec(read(name));
 const records=read('20260908190000_fighter_record_tiebreakers');
 await db.exec(records.slice(0,records.indexOf('-- Private common ordering'))+'commit;');
 await db.exec(read('20260908200000_tale_of_tape_stats'));
 await db.exec(read('20261216233000_expand_fighter_avatars_to_100'));
 await assert.rejects(db.exec(migration),/add_late_career_fighters/);
 await db.exec('rollback');
 await db.exec(read('20261216234500_add_late_career_fighters'));

 const career=new Date(Date.now()-3*86400000).toISOString();
 const players=await rows(`insert into cage_profiles(id,handle,level,created_at)
   select gen_random_uuid(),'Player'||i,3,$1 from generate_series(1,125) i returning *`,[career]);
 const actor=async i=>db.query("select set_config('test.actor',$1,false)",[players[i].id]);
 await actor(0);
 const before=await roster();
 assert.equal(before.length,55);
 await db.exec(migration);
 const initial=await roster();
 assert.deepEqual(initial.map(({career_bouts,career_xp,retired_at,...record})=>record),before);
 const coverage=async()=>{
   const active=await roster();
   assert.equal(new Set(active.map(f=>f.fighter_avatar)).size,active.length);
   assert.equal(new Set(active.map(f=>f.handle.toLowerCase())).size,active.length);
   assert.ok(active.every(f=>f.level>=2&&f.level<=21&&f.active&&!f.retired_at));
   for(let level=2;level<=21;level++){
     const count=active.filter(f=>f.level===level).length,min=level<=16?3:2;
     assert.ok(count===min||count===min+1,`level ${level} has ${count} active CPUs`);
   }
   return active;
 };
 await coverage();
 let time=Date.now()-3600000;
 const fight=(cpu,won=false,finishMethod='KO')=>({resultId:randomUUID(),bout:1,career,
   at:new Date(++time).toISOString(),won,opponent:cpu.handle,seedId:cpu.id,finishMethod,
   seedRankingSnapshot:{opponent_level_at_booking:3,quality_points:35}});
 const submit=result=>db.query('select record_cage_news_result($1::jsonb)',[JSON.stringify(result)]);
 const striker=initial.find(f=>f.level===2&&f.archetype==='striker');
 const first=fight(striker);
 await db.exec('set role authenticated');
 await submit(first);
 await submit(first);
 await submit({...first,resultId:randomUUID()});
 await assert.rejects(db.exec("select public.fill_cage_cpu_level(2,null)"),/permission denied/);
 await assert.rejects(db.exec("select public.advance_cage_cpu(null,false)"),/permission denied/);
 await db.exec('reset role');
 const credited=await fighter(striker.id);
 assert.equal(credited.career_xp,3);
 assert.equal(credited.career_bouts,1);
 assert.equal(credited.wins,striker.wins+1);
 await assert.rejects(submit({...first,won:true}),/Conflicting/);
 await submit(fight(striker));
 assert.equal((await fighter(striker.id)).career_bouts,1);
 await actor(1);
 await submit(fight(striker,false,'FORFEIT'));
 assert.equal((await fighter(striker.id)).career_xp,3);
 await submit(fight(striker,true,'Unanimous Decision'));
 assert.equal((await fighter(striker.id)).career_xp,4);
 await actor(2);
 const grappler=initial.find(f=>f.level===2&&f.archetype==='grappler');
 for(let i=2;i<6;i++){await actor(i);await submit(fight(grappler,false,'SUBMISSION'));}
 assert.equal((await fighter(grappler.id)).cardio,grappler.cardio+1);

 // Carry the same CPU through each promotion and retirement, using real RPCs.
 // First two credits earned 4 XP. Reach 58, then cross 60 with a win.
 for(let i=2;i<20;i++){
   await actor(i);
   await submit(fight(striker));
 }
 const almost=await fighter(striker.id);
 assert.equal(almost.level,2);
 assert.equal(almost.career_xp,58);
 assert.equal(almost.attribute_total,striker.attribute_total+4);
 await actor(20);
 const promotion=fight(striker);
 await submit(promotion);
 await submit(promotion);
 const moved=await fighter(striker.id);
 assert.equal(moved.level,3);
 assert.equal(moved.career_xp,0);
 assert.equal(moved.attribute_total,striker.attribute_total+5);
 assert.equal(moved.power,striker.power+2);
 assert.equal(moved.fighter_avatar,striker.fighter_avatar);
 const promotedRoster=await coverage();
 assert.equal(promotedRoster.length,56);
 const recruit=promotedRoster.find(f=>!before.some(b=>b.id===f.id));
 assert.equal(recruit.level,2);
 assert.equal(recruit.wins+recruit.losses+recruit.career_bouts+recruit.career_xp,0);
 assert.deepEqual(recruit.ranking_history,[]);
 assert.equal(recruit.attribute_total,21);

 // A second contender cannot pile up in level 3 or gain unlimited stats.
 for(let i=6;i<28;i++){await actor(i);await submit(fight(grappler));}
 const blocked=await fighter(grappler.id);
 assert.equal(blocked.level,2);
 assert.equal(blocked.career_xp,60);
 assert.equal(blocked.attribute_total,grappler.attribute_total+5);
 assert.equal((await coverage()).length,56);
 for(let i=21;i<119;i++){
   await actor(i);
   await submit(fight(striker));
   if(i%20===0){
     const current=await fighter(striker.id);
     assert.equal(current.level,2+i/20);
     assert.equal(current.ranking_history.length,30);
     await coverage();
   }
 }
 const last=await fighter(striker.id);
 assert.equal(last.career_bouts,119);
 await actor(120);
 const retirement=fight(striker);
 await submit(retirement);
 await submit(retirement);
 const retired=await fighter(striker.id);
 assert.ok(retired.retired_at&&!retired.active);
 assert.equal(retired.wins,last.wins+1);
 assert.equal(retired.career_bouts,120);
 assert.equal(retired.level,last.level);
 assert.ok(!(await coverage()).some(f=>f.id===retired.id));
 await actor(121);
 const delayed=fight(striker,true);
 delayed.at=new Date(Date.parse(retirement.at)-500).toISOString();
 await submit(delayed);
 await submit(delayed);
 assert.deepEqual(await fighter(striker.id),retired);
 assert.equal((await rows('select * from cage_news_results where result_id=$1 and cpu_credit_at is null',[delayed.resultId])).length,1);
 await db.query("update cage_seed_fighters set retired_at=now()-interval '8 days' where id=$1",[striker.id]);
 await assert.rejects(submit(fight(striker)),/Seeded fighter unavailable/);
 await db.query('update cage_seed_fighters set retired_at=$2 where id=$1',[striker.id,retired.retired_at]);
 await submit(fight(grappler));
 assert.equal((await fighter(grappler.id)).level,3);
 assert.equal((await fighter(grappler.id)).attribute_total,blocked.attribute_total);
 await coverage();

 // Simulate age and daily eligibility without sleeping. No promotion past 21.
 const top=initial.find(f=>f.level===21);
 await db.query('update cage_seed_fighters set career_xp=59,career_bouts=117 where id=$1',[top.id]);
 await submit(fight(top));
 await db.query("update cage_news_results set cpu_credit_at=now()-interval '25 hours' where seed_id=$1",[top.id]);
 await submit(fight(top));
 const capped=await fighter(top.id);
 assert.equal(capped.career_bouts,119);
 assert.equal(capped.career_xp,60);
 assert.equal(capped.level,21);
 assert.equal(capped.attribute_total,top.attribute_total+1);

 // Every level must refill on retirement, including the 16/17 boundary.
 await actor(122);
 for(let level=2;level<=21;level++){
   const group=(await coverage()).filter(f=>f.level===level);
   while(group.length){
     const departing=group.pop();
     await db.query('update cage_seed_fighters set career_bouts=119 where id=$1',[departing.id]);
     await submit(fight(departing));
     const active=await coverage();
     const entrants=active.filter(f=>f.level===level&&!group.some(g=>g.id===f.id));
     assert.equal((await fighter(departing.id)).active,false);
     if(!entrants.length)continue;
     assert.equal(entrants.length,1);
     const replacement=entrants[0];
     assert.notEqual(replacement.fighter_avatar,departing.fighter_avatar);
     assert.notEqual(replacement.handle,departing.handle);
     assert.equal(replacement.wins+replacement.losses+replacement.career_bouts,0);
     assert.equal(replacement.attribute_total,[21,25,30,33,39,42,48,53,57,62,68,74,80,85,90,97,105,113,122,132][level-2]);
     break;
   }
 }
 const filled=await coverage();
 assert.equal(filled.length,55);

 // Non-seeded results and migration reruns must leave all careers alone.
 await submit({...fight({handle:'Circuit'}),seedId:null});
 await submit({...fight(players[0]),seedId:null,opponentId:players[0].id});
 assert.deepEqual(await rows('select * from cage_profiles order by handle'),players.slice().sort((a,b)=>a.handle<b.handle?-1:1));
 await db.exec(migration);
 assert.deepEqual(await roster(),filled);
 assert.deepEqual(await fighter(striker.id),retired);
 await db.exec('update cage_seed_fighters set active=false where level in (3,17)');
 await db.exec(migration);
 const repaired=await coverage();
 assert.equal(repaired.length,55);
 assert.ok(!repaired.some(f=>[3,17].includes(f.level)&&filled.some(g=>g.id===f.id)));

 // Fill every promotion slot from the top down. A second wave must stay put.
 await actor(123);
 for(let level=20;level>=2;level--){
   const contender=repaired.find(f=>f.level===level);
   await db.query('update cage_seed_fighters set career_xp=59 where id=$1',[contender.id]);
   await submit(fight(contender));
   assert.equal((await fighter(contender.id)).level,level+1);
   await coverage();
 }
 const crowded=await coverage();
 assert.equal(crowded.length,74);
 await actor(124);
 for(let level=2;level<=20;level++){
   const contender=crowded.find(f=>f.level===level);
   await db.query('update cage_seed_fighters set career_xp=59 where id=$1',[contender.id]);
   await submit(fight(contender));
   assert.equal((await fighter(contender.id)).level,level);
 }
 assert.equal((await coverage()).length,74);
 await require('./verify-living-feed-sql.cjs')({db,read,actor,rows,one,roster,players,fight,submit});
 await db.close();
 console.log('Verified 120-bout careers, progression limits, retries, retirements, roster repair and 55–74 distinct active CPUs across levels 2–21.');
})().catch(error=>{console.error(error.message,error.where,error.stack?.slice(0,480));process.exit(1);});
