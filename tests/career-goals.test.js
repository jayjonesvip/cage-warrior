'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const career=require('../js/career-goals.js');
const logic=require('../js/game-logic.js');
const date='2026-12-16';
function event(id,options={}){
  return {id,won:true,opponent:'one',plan:{pace:'fast',offense:'aggressive',tactics:'adapt'},method:'SPLIT DECISION',round:3,...options};
}
test('old saves receive rotating boards and keep earned totals at day and week boundaries',()=>{
  const p=career.normalize(undefined,date);
  assert.equal(p.daily.goals.length,3);
  assert.equal(p.weekly.goals.length,2);
  assert.equal(p.weekly.key,'2026-12-14');
  const rewards=career.credit(p,event('one'));
  assert.equal(rewards.filter(r=>r.group==='daily').length,2);
  assert.equal(rewards.reduce((sum,r)=>sum+r.aura,0),2);
  const saved=career.normalize(JSON.parse(JSON.stringify(p)),date);
  assert.deepEqual(saved,p);
  assert.deepEqual(career.credit(saved,event('one')),[]);
  const next=career.normalize(saved,'2026-12-17');
  assert.deepEqual(next.weekly,p.weekly);
  assert(next.daily.goals.every(g=>!g.count));
  assert.equal(next.dailyDone,2);
  const monday=career.normalize(next,'2026-12-21');
  assert(monday.weekly.goals.every(g=>!g.count));
  assert.equal(monday.weekly.key,'2026-12-21');
  assert.equal(career.normalize(null,'2027-01-01').weekly.key,'2026-12-28');
});
test('daily swap is limited to one unfinished goal, resets only its progress and persists',()=>{
  const p=career.normalize({},date);
  career.credit(p,event('one'));
  assert.equal(career.reroll(p,1,date),false);
  assert.equal(career.reroll(p,0,'2026-12-17'),false);
  assert.equal(career.reroll(p,0,date),true);
  assert.equal(p.daily.goals[0].id,'variety');
  assert.equal(p.daily.goals[0].count,0);
  const saved=career.normalize(p,date);
  assert.equal(career.reroll(saved,0,date),false);
  assert.equal(saved.daily.goals[1].count,1);
  career.credit(saved,event('two'));
  career.credit(saved,event('three'));
  assert.equal(saved.daily.goals[0].count,1);
  career.credit(saved,event('four',{opponent:'two'}));
  assert.equal(saved.dailyDone,3);
  assert.equal(career.normalize(saved,'2026-12-17').daily.swap,-1);
});
test('forfeits and lower-level bouts never advance goals, only participation can count a loss',()=>{
  const p=career.normalize({},date);
  for(const option of ['forfeited','lower'])career.credit(p,event(option,{[option]:true}));
  assert(p.daily.goals.every(g=>!g.count));
  career.credit(p,event('loss',{won:false}));
  assert.deepEqual(p.daily.goals.map(g=>g.count),[1,0,0]);
  assert(p.weekly.goals.every(g=>!g.count));
});
test('a week of qualifying results can complete every rotation without repeated payouts',()=>{
  for(let week=0;week<6;week++){
    const key=new Date(Date.UTC(2026,11,14+week*7)).toISOString().slice(0,10);
    const p=career.normalize(null,key);
    let aura=0;
    for(let i=0;i<20;i++){
      const rewards=career.credit(p,event(String(i),{opponent:'id'+i,method:i%2?'SUBMISSION':'DECISION',
        plan:{pace:i%2?'slow':'fast',offense:i%4<2?'aggressive':'conservative',tactics:'stick'}}));
      aura+=rewards.filter(r=>r.group==='weekly').reduce((n,r)=>n+r.aura,0);
    }
    assert.equal(p.weeklyDone,2);
    assert.equal(aura,6);
  }
});
test('malformed progress is bounded and task descriptions are rebuilt from the catalog',()=>{
  const p=career.normalize(null,date);
  Object.assign(p.daily.goals[0],{label:'spoofed',count:1000});
  const clean=career.normalize({...p,dailyDone:-42,weeklyDone:Infinity,recent:['id',{}]},date);
  assert.equal(clean.daily.goals[0].count,3);
  assert.equal(clean.daily.goals[0].label,'Complete three bouts');
  assert.equal(clean.dailyDone+clean.weeklyDone,0);
  assert.deepEqual(clean.recent,['id']);
});
function story(results,options={}){
  return career.series(results.split('').map((r,i)=>({opponent:'Rival',opponentId:'id',date:i+1,won:r==='W',method:'KO',...options})))[0];
}
test('rivalry storylines follow the latest meetings and preserve the tiebreaker after redemption',()=>{
  assert.equal(story('LL').label,'Your kryptonite');
  assert.equal(story('LW').label,'Settle the score');
  assert.match(story('LW').line,/Redemption/);
  assert.equal(story('LLW').label,'Redemption');
  assert.equal(story('LWWW').label,'Complete domination');
  assert.equal(story('WL',{title:true}).label,'Legendary rivalry');
  assert.equal(story('WLLW').wins,2);
});
test('opponent IDs take priority over duplicate names and unambiguous legacy aliases still match',()=>{
  const older={opponent:'@Rival',won:false,date:1};
  const recent={opponent:'rival',opponentId:'A',won:true,date:2};
  const [rival]=career.series([older,recent]);
  assert.equal(rival.bouts.length,2);
  assert(career.matches(rival,{sourceProfileId:'A'}));
  assert(!career.matches(rival,{sourceProfileId:'B',name:'rival'}));
  assert.equal(career.series([older,recent,{...recent,opponentId:'B'}]).length,3);
});
test('only confirmed defenses earn defense credit, including after reload',()=>{
  const s={careerGoals:career.normalize(null,date)};
  const pending={challengeId:12,mode:'defense'};
  career.titleResult(s,pending,{outcome:'neutral'});
  assert.equal(s.careerGoals.defenses,0);
  career.titleResult(s,pending,{outcome:'win'});
  s.careerGoals=career.normalize(s.careerGoals,date);
  career.titleResult(s,pending,{outcome:'win'});
  assert.equal(s.careerGoals.defenses,1);
  assert.equal(s.hasHeldWorldTitle,true);
});
function fighter(name){
  return {name,fighterAvatar:'fighter-01',wins:25,losses:0,bestStreak:25,level:5,fans:1000000,careerGoals:career.normalize(null,date)};
}
test('retirement keeps only a local scorecard, separates careers and rolls back rejected retirements',()=>{
  const map=new Map([['save','active']]);
  const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const one=fighter('One');
  assert.equal(career.legacy(one,32,32).score,1050);
  career.archive(storage,one,32,32);
  logic.clearCareerStorage(storage,['save']);
  const first=career.readHall(storage);
  assert.equal(first[0].score,2050);
  assert.equal(first[0].careerGoals,undefined);
  assert.equal(career.honor(first[0].score),'Immortal');
  const undo=career.archive(storage,fighter('Two'),0,32);
  assert.equal(career.readHall(storage).length,2);
  undo();
  assert.deepEqual(career.readHall(storage),first);
  career.archive(storage,one,32,32);
  const beforeQuotaError=career.readHall(storage);
  assert.equal(beforeQuotaError.length,1);
  assert.deepEqual(beforeQuotaError[0],{...first[0],date:beforeQuotaError[0].date});
  assert.throws(()=>career.archive({...storage,setItem(){throw Error('quota')}},one,32,32),/quota/);
  assert.deepEqual(career.readHall(storage),beforeQuotaError);
});
