'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const flow=require('../js/onboarding.js'),logic=require('../js/game-logic.js'),history=require('../js/fight-history.js');
const fs=require('node:fs'),vm=require('node:vm');
const game=fs.readFileSync(require.resolve('../js/game.js'),'utf8');
const resultId='00000000-0000-4000-8000-000000000001';

test('all starting styles spend exactly twenty points using existing combat archetypes',()=>{
  for(const [key,stats] of Object.entries(flow.presets)){
    assert(logic.validFighterAllocation(stats));
    assert.equal(flow.preset(stats),key);
    assert.equal(logic.fighterArchetypeFromStats(stats),key==='grappler'?'grappler':'striker');
  }
  assert.equal(flow.preset({power:4,speed:6,chin:5,cardio:5}),'custom');
});
test('only a completed local tryout can resume on the contract, and signing cannot replay it',()=>{
  const fresh={fighterAvatar:'fighter-02',nameLocked:false,wins:0,losses:0};
  assert.equal(flow.restore(undefined,fresh),null);
  assert.equal(flow.restore({stage:'signed'},fresh).stage,'plan');
  assert.equal(flow.restore({stage:'contract',choice:'control'},fresh).stage,'plan');
  const pending={stage:'contract',choice:'pressure',resultId};
  assert.deepEqual(flow.restore(pending,fresh),pending);
  const signed={...fresh,nameLocked:true,wins:1,attributePoints:1};
  assert.equal(flow.restore(pending,signed).stage,'active');
  for(const stage of ['pack','signed']){
    const saved={stage,choice:'pressure',drop:'gear',upgrade:true};
    assert.deepEqual(flow.restore(saved,signed),{stage,choice:'pressure',drop:'gear'});
    assert.equal(flow.restore(saved,{...signed,wins:2}).stage,'active');
    assert.equal(flow.restore(saved,{...signed,attributePoints:0}).upgrade,undefined);
  }
});
test('both tryout choices produce matching results on screen and in the saved fight history',()=>{
  for(const choice of ['pressure','control']){
    const ctx={state:{fighterStyle:'grappler',debut:{choice}},LOGIC:logic};
    vm.createContext(ctx);
    for(const [start,end] of [['emptyFightStats','addFightStats'],['addFightStats','selectSubmissionFinish'],['simulateTutorialShowcase','beginPlannedFight'],['simulateTryout','finishTryout']]){
      const from=game.indexOf('  function '+start+'(');
      const to=start.endsWith('Stats')?game.indexOf('\n',from):game.indexOf('  function '+end+'(',from);
      vm.runInContext(game.slice(from,to),ctx);
    }
    const stats={power:5,speed:5,chin:5,cardio:5};
    const sim={player:{name:'Rookie',...stats},opp:stats,o:{key:'vaso',name:'Vaso'},gamePlan:flow.plan(choice),
      playerCondition:100,oppCondition:100,plans:[],timeline:[],rounds:[],totals:{player:ctx.emptyFightStats(),opp:ctx.emptyFightStats()}};
    ctx.simulateTryout(sim);
    const [record]=history.append([],sim,1,'grappler');
    assert.equal(record.won,true);assert.equal(record.round,1);
    assert.equal(record.method,choice==='control'?'SUBMISSION':'TKO');
    assert.equal(sim.timeline.at(-1).clock,sim.finishClock);
    assert.equal(sim.timeline.at(-1).oppCondition,100-sim.totals.player.damage);
    assert.equal(sim.rounds[0].player.landed,sim.timeline.filter(line=>line.landed).length);
  }
});
test('nickname is based on five results, respects the performance priority and stays earned',()=>{
  function score(methods,patch={},nickname=''){
    const fightHistory=methods.map((method,i)=>({won:method!=='L',method,...(i<2?patch:{})}));
    return flow.nickname({nickname,fightHistory,wins:methods.length,losses:0});
  }
  assert.equal(score(['TKO','KO','KO','L']),'');
  const sweep=['TKO','KO','DECISION','SUBMISSION','DECISION'];
  assert.equal(score(sweep),'The Phenom');
  assert.equal(score(sweep,{upset:true}),'The Giant Killer');
  assert.equal(score(sweep,{comeback:true}),'The Survivor');
  assert.equal(score(['KO','TKO','KO','L','L']),'The Hammer');
  assert.equal(score(['SUBMISSION','SUBMISSION','SUBMISSION','L','L']),'The Anaconda');
  assert.equal(score(['DECISION','SPLIT DECISION','DECISION','KO','L']),'The Technician');
  assert.equal(score(['L','L','KO','DECISION','L']),'Iron Will');
  assert.equal(score([...sweep,'KO'],{},'The Anaconda'),'The Anaconda');
});
test('new nicknames use five saved results and survive later fights and reloads',()=>{
  const ko={method:'TKO',won:true,round:1},sub={method:'SUBMISSION',won:true,round:2};
  const late={...ko,round:3},decision={method:'SPLIT DECISION',won:true,round:3};
  const loss={...ko,won:false,opponentId:'rival'},rematch={...sub,opponentId:'rival'};
  const cases=[
    ['Payback',[ko,loss,ko,ko,rematch]],
    ['The Finisher',[ko,late,sub,late,ko]],
    ['The Closer',[ko,late,loss,{...sub,round:3},decision]],
    ['The Blitz',[ko,ko,{...sub,round:1},decision,loss]],
    ['The Chameleon',[ko,sub,decision,loss,ko]]
  ];
  for(const [expected,bouts] of cases){
    const fightHistory=history.normalize(bouts.map((b,i)=>({...b,date:i+1})));
    const wins=bouts.filter(b=>b.won).length;
    const state={fightHistory,wins,losses:5-wins};
    assert.equal(flow.nickname(state),expected);
    const saved=JSON.parse(JSON.stringify({...state,nickname:expected,wins:wins+1,fightHistory:[...fightHistory,ko]}));
    assert.equal(flow.nickname(saved),expected);
    assert.equal(flow.nickname({...saved,nickname:''}),expected);
  }
});
test('nickname rules ignore lost finishes, decisions at the bell and unverified rematches',()=>{
  const ko={method:'KO',won:true,round:1},decision={method:'DECISION',won:true,round:3};
  const loss={...ko,won:false},rival={...loss,opponentId:'a'};
  const name=(...fightHistory)=>flow.nickname({fightHistory,wins:3,losses:2});
  assert.equal(name(ko,loss,ko,loss,decision),'The Hammer');
  assert.equal(name({...ko,opponentId:'a'},rival,decision,decision,loss),'The Technician');
  assert.equal(name(ko,rival,{...ko,opponentId:'b'},decision,loss),'The Hammer');
  assert.equal(name(ko,rival,{...ko,opponentId:'a',upset:true},{...decision,upset:true},loss),'The Giant Killer');
  assert.equal(name(ko,rival,{...ko,opponentId:'a',comeback:true},{...decision,comeback:true},loss),'The Survivor');
  const oldSave={fightHistory:[ko,ko,ko,loss,loss],nickname:'The Hammer',wins:3,losses:2};
  assert.equal(flow.nickname(oldSave),'The Hammer');
  assert.equal(flow.nickname({...oldSave,nickname:''}),'The Blitz');
});
test('comeback and upset flags survive a save and require an actual comeback victory',()=>{
  const bout={winner:'player',rounds:[{scoreP:9,scoreO:10},{scoreP:10,scoreO:9}]};
  assert.equal(flow.comeback(bout),true);
  assert.equal(flow.comeback({...bout,winner:'opp'}),false);
  assert.equal(flow.comeback({...bout,rounds:[bout.rounds[1]]}),false);
  const saved=history.append([],{...bout,upset:true,comeback:true,method:'TKO'},1);
  const [entry]=history.normalize(JSON.parse(JSON.stringify(saved)));
  assert(entry.upset&&entry.comeback);
});
test('second fight recommendations compare available opponents and never invent opponents or title fights',()=>{
  const options=[3,4,5,6].map(n=>({key:'id'+n,power:n,speed:n,chin:n,cardio:n}));
  assert.deepEqual(flow.nextOpponents(options,20).map(x=>x.opponent.key),['id4','id5','id6']);
  assert.equal(flow.nextOpponents([{...options[0],globalChampionship:true}],20).length,0);
  assert.deepEqual(flow.nextOpponents([],20),[]);
});
