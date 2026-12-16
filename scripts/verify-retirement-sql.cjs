// Run with PGLITE_MODULE_PATH pointing to an external @electric-sql/pglite install.
// This always creates a disposable in-memory database, never a Supabase connection.
const {PGlite}=require(process.env.PGLITE_MODULE_PATH||'@electric-sql/pglite');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
  const db=new PGlite(),id='00000000-0000-4000-8000-000000000001';
  const dir=path.join(__dirname,'../supabase/migrations');
  const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
  const fix='20261216110000_career_retirement_event.sql';
  try{
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users(id uuid primary key);
      insert into auth.users values('${id}');
      create function auth.uid() returns uuid language sql as $$select '${id}'::uuid$$;`);
    for(const file of fs.readdirSync(dir).filter(x=>x.endsWith('.sql')&&x<fix).sort()){
      // This historical release replaces OUT parameters in its two RPCs.
      if(file.startsWith('20260816120000_'))await db.exec('drop function if exists get_cage_championship();drop function if exists begin_cage_championship_challenge(uuid);');
      await db.exec(read(file));
    }
    const create=name=>db.query("select handle from claim_cage_identity(array[$1::text],'miami','striker','fighter-01',1,0,0)",[name]);
    const retire=async()=> (await db.query('select handle,retired_at from retire_cage_profile()')).rows[0];
    await create('RookieOne');assert.ok((await retire()).retired_at);
    await create('RookieTwo');
    await assert.rejects(retire(),e=>e.code==='23505'&&e.constraint==='cage_feed_posts_official_event_idx');
    assert.equal((await db.query('select handle from cage_profiles where retired_at is null')).rows[0].handle,'RookieTwo');
    await db.exec(read(fix));await db.exec(read(fix));
    assert.equal((await retire()).handle,'RookieTwo');
    await create('RookieThree');assert.ok((await retire()).retired_at);
    await retire();
    const posts=(await db.query("select official_event_key from cage_feed_posts where author_id=$1 and post_kind='ceo' and official_event_key like 'retirement%'",[id])).rows;
    assert.equal(posts.length,3);
    assert.equal(new Set(posts.map(p=>p.official_event_key)).size,3);
    console.log('Verified the original collision, retry, third career and preserved announcements.');
  }finally{await db.close()}
})().catch(e=>{console.error(e.message,e.detail||'');process.exitCode=1});
