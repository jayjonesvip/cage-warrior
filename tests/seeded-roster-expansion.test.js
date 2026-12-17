const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const sql=read('supabase/migrations/20260908160000_add_fifteen_seeded_fighters.sql');
const rows=[...sql.matchAll(/\('([^']+)'::uuid,'([^']+)','([^']+)','([^']+)','([^']+)',([\d,]+),'([^']+)'::jsonb\)/g)].map(([,id,handle,city,archetype,avatar,numbers,history])=>({id,handle,city,archetype,avatar,numbers:numbers.split(',').map(Number),history:JSON.parse(history)}));

test('additional seeded roster supplies fifteen unique balanced fighters using avatars 51-65',()=>{
 const definitions=read('js/definitions.js'),avatars=vm.runInNewContext(definitions.slice(definitions.indexOf('const fighterAvatars = ['),definitions.indexOf('const auraFightSkins'))+';fighterAvatars');
 assert.equal(rows.length,15);assert.equal(new Set(rows.map(row=>row.id)).size,15);assert.equal(new Set(rows.map(row=>row.handle.toLowerCase())).size,15);
 assert.equal(rows.filter(row=>row.archetype==='striker').length,8);assert.equal(rows.filter(row=>row.archetype==='grappler').length,7);
 for(const [i,row] of rows.entries()){
  const [level,wins,losses,...stats]=row.numbers,base=stats.slice(0,4),current=stats.slice(4),avatar=avatars.find(item=>item.id===row.avatar);
  assert.equal(level,i+2);assert.equal(row.avatar,`fighter-${51+i}`);assert.match(row.handle,/^[A-Za-z][A-Za-z0-9_]{2,31}$/);
  assert.deepEqual(base,Object.values(avatar.stats));assert.equal(base.reduce((sum,n)=>sum+n,0),20);
  assert.ok(current.every((n,j)=>n>=base[j]));assert.ok(current.reduce((sum,n)=>sum+n,0)-20<=wins);
  assert.ok(row.history.length<=Math.min(10,wins+losses));
  assert.ok(row.history.filter(bout=>bout.won).length<=wins);assert.ok(row.history.filter(bout=>!bout.won).length<=losses);
  assert.ok(row.history.every(bout=>bout.quality_points>=30&&bout.quality_points<=40&&bout.opponent_rank_at_booking===null));
 }
});

const lateSql=read('supabase/migrations/20261216234500_add_late_career_fighters.sql');
const lateRows=[...lateSql.matchAll(/\('([^']+)'::uuid,'([^']+)','([^']+)','([^']+)','([^']+)',([\d,]+)\)/g)].map(match=>{
  const [,id,handle,city,archetype,fighter_avatar,values]=match;
  const [level,wins,losses,bp,bs,bc,be,power,speed,chin,cardio]=values.split(',').map(Number);
  return {id,handle,city,archetype,fighter_avatar,level,wins,losses,base:[bp,bs,bc,be],power,speed,chin,cardio,seeded:true};
});
const logic=require('../js/game-logic.js');

test('levels 16-21 each gain a striker and grappler with distinct portraits and earned stats',()=>{
  const definitions=read('js/definitions.js');
  const avatars=vm.runInNewContext(definitions.slice(definitions.indexOf('const fighterAvatars = ['),definitions.indexOf('const auraFightSkins'))+';fighterAvatars');
  assert.equal(lateRows.length,12);
  for(const key of ['id','handle','fighter_avatar'])assert.equal(new Set(lateRows.map(r=>r[key].toLowerCase())).size,12);
  assert.equal(lateRows.filter(r=>Number(r.fighter_avatar.slice(8))>=71).length,8);
  let previousMax=0;
  for(let level=16;level<=21;level++){
    const pair=lateRows.filter(r=>r.level===level);
    assert.deepEqual(pair.map(r=>r.archetype).sort(),['grappler','striker']);
    for(const r of pair){
      assert.match(r.handle,/^[A-Za-z][A-Za-z0-9_]{2,31}$/);
      const avatar=avatars.find(a=>a.id===r.fighter_avatar);
      assert.deepEqual(r.base,Object.values(avatar.stats));
      const stats=logic.validCombatStats(r);
      assert.ok(stats&&Object.values(stats).every((v,i)=>v>=r.base[i]));
      const total=logic.fighterAttributeTotal(r);
      assert.ok(total>previousMax&&total-20<=r.wins);
      assert.equal(r.power+r.speed>r.chin+r.cardio,r.archetype==='striker');
    }
    previousMax=Math.max(...pair.map(logic.fighterAttributeTotal));
  }
});

test('a level 21 ceiling moves the Elite boundary without changing Circuit or XP rules',()=>{
  const fighters=logic.orderFighters(lateRows);
  const tierHighestLevel=fighters[0].level;
  assert.equal(tierHighestLevel,21);
  assert.deepEqual(logic.fighterTierBands(tierHighestLevel).map(t=>[t.minLevel,t.maxLevel]),[[1,4],[5,8],[9,12],[13,16],[17,21]]);
  assert.equal(logic.victoryAttributePointReward(16,17,{tierHighestLevel}),2);
  assert.equal(logic.victoryAttributePointReward(17,16,{tierHighestLevel}),0);
  assert.equal(logic.victoryAttributePointReward(21,17,{tierHighestLevel}),1);
  assert.equal(logic.victoryAttributePointReward(21,17,{tierHighestLevel,circuit:true}),0);
  assert.equal(logic.fightXp({playerLevel:21,opponentLevel:17,won:true,tierHighestLevel}).xp,0);
});
