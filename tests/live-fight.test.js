const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const LOGIC=require('../js/game-logic.js');
const source=fs.readFileSync(require.resolve('../js/game.js'),'utf8');
const defs=fs.readFileSync(require.resolve('../js/definitions.js'),'utf8');
const opening={pace:'slow',offense:'conservative',tactics:'stick'};
function arena(mode='live',seed=1){
  const math=Object.create(Math),jobs=[],events=[],calls=[];
  math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const fighter=name=>({name,power:9,speed:9,chin:9,cardio:9});
  const ctx={Math:math,LOGIC,FIGHT_ROUNDS:3,clamp:LOGIC.clamp,fightRule:(k,f)=>f,
    state:{fighterStyle:'striker',fightPlanPreference:{...opening},name:'Test'},planDefs:[{id:'striker',name:'Striker'},{id:'grappler',name:'Grappler'}],
    rand:(a,b)=>a+math.random()*(b-a),rint:(a,b)=>Math.floor(a+math.random()*(b-a+1)),
    fightPlanFeedback:()=>'',commentaryFor:()=>'',selectSubmissionFinish:()=>({name:'Test',call:'finishes'}),
    trackEvent(){},appendFightLine:e=>events.push(e),updateBroadcast(){},setFightDecisionFocus(){},
    $:()=>({replaceChildren(){}}),scheduleFight:fn=>jobs.push(fn),playFightTimeline:i=>calls.push(i),fightTimelineIndex:0};
  vm.createContext(ctx);
  function extract(start,end){
    const a=source.indexOf('  function '+start+'('),b=source.indexOf('  function '+end+'(',a);
    assert.ok(a>=0&&b>a);
    vm.runInContext(source.slice(a,b),ctx);
  }
  vm.runInContext(defs.slice(defs.indexOf('const fightMomentDefs'))+'\nglobalThis.moments=fightMomentDefs;',ctx);
  extract('emptyFightStats','scheduleFight');
  extract('fightClock','commentaryFor');
  extract('planFamiliarity','matchupEdge');
  extract('fightFocusModifier','responsePlanId');
  extract('plannedTechnique','renderTapeBreakdown');
  extract('cornerAdvice','applyLiveFightHealthDamage');
  extract('haymakerChance','resetBloodSportBurst');
  Object.assign(ctx,{showDecision(){},pulseFightCondition(){},jobs,calls,events,escapeHtml:s=>s});
  ctx.fight={o:{name:'Rival',tendency:'striker'},player:fighter('Test'),opp:fighter('Rival'),mode,gamePlan:{...opening},opponentPlan:{...opening},
    playerCondition:100,oppCondition:100,plans:[],rounds:[],timeline:[],resolvedMoments:[],totals:{player:ctx.emptyFightStats(),opp:ctx.emptyFightStats()}};
  return ctx;
}

test('Live stops at the actual exchange and a single call can end the bout before the round is scored',()=>{
  const h=arena(),f=h.fight;
  h.simulateRound(f,1);
  assert.equal(f.rounds.length,0);
  assert.equal(f.timeline.at(-1).type,'fightMoment');
  assert.equal(f.totals.player.damage,0);
  f.pendingMoment=f.timeline.at(-1);
  f.pendingMoment.moment='opponentHurt';f.oppCondition=6;
  h.Math.random=()=>0;
  h.resolveFightMoment('invalid');
  assert.equal(h.jobs.length,0);
  h.resolveFightMoment('swarm');h.resolveFightMoment('swarm');
  assert.equal(h.jobs.length,1);assert.equal(f.oppCondition,0);
  assert.equal(h.events.length,1);assert.equal(f.timeline.at(-1).type,'fightMoment');
  h.jobs.shift()();
  assert.equal(f.winner,'player');assert.equal(f.method,'TKO');
  assert.equal(f.timeline.at(-1).type,'ko');
  assert.equal(f.rounds.length,1);
  assert.equal(f.totals.player.damage,f.rounds[0].player.damage);
  assert.equal(f.pausedRound,null);
});

test('Vega reacts to a lost round and the corner changes only the remaining rounds',()=>{
  const h=arena(),f=h.fight;
  f.rounds.push({scoreP:9,scoreO:10,player:h.emptyFightStats(),opp:{...h.emptyFightStats(),landed:4}});
  const advice=h.cornerAdvice(f);
  assert.equal(advice.pick,'tempo');assert.match(advice.line,/landed 4/);
  f.cornerOptions=advice.options;
  h.chooseCornerPlan('tempo');h.chooseCornerPlan('tempo');
  assert.equal(f.rounds.length,2);
  assert.equal(f.rounds[1].gamePlan.pace,'fast');assert.equal(f.rounds[1].gamePlan.offense,'aggressive');
  assert.deepEqual(f.gamePlan,opening);assert.deepEqual(h.state.fightPlanPreference,opening);
  assert.equal(h.calls.length,1);
});

test('Quick Sim completes without any pending decision or corner',()=>{
  for(let seed=1;seed<=80;seed++){
    const h=arena('planned',seed),f=h.fight;
    for(let i=1;i<=3&&!f.winner;i++)h.simulateRound(f,i);
    assert.ok(f.winner);assert.ok(!f.pausedRound&&!f.finalDecisionPending);
    assert.equal(f.timeline.some(e=>['fightMoment','lastChance','closing'].includes(e.type)),false);
  }
});

test('Live handles all rounds, early finishes and last chances without double-counting stats',()=>{
  const results=new Set();
  for(let seed=1;seed<=160;seed++){
    const h=arena('live',seed),f=h.fight;
    for(let i=1;i<=3&&!f.winner;i++){
      h.simulateRound(f,i);
      if(f.pausedRound){
        f.pendingMoment=f.timeline.at(-1);
        const options=h.moments[f.pendingMoment.moment].choices;
        h.resolveFightMoment(options[seed%options.length].id);
        h.jobs.shift()();
      }
      if(f.finalDecisionPending){
        assert.equal(i,3);assert.ok(LOGIC.playerTrailing(f.rounds));
        h.fightTimelineIndex=f.timeline.findIndex(e=>e.type==='lastChance');
        const call=seed%2?'discipline':'haymaker';
        results.add(call);h.resolveLastChance(call);h.resolveLastChance(call);
      }
    }
    assert.ok(f.winner);assert.ok(!f.pausedRound&&!f.finalDecisionPending);
    assert.ok(f.resolvedMoments.length<=2);
    assert.equal(new Set(f.resolvedMoments).size,f.resolvedMoments.length);
    results.add(f.rounds.length);
    for(const side of ['player','opp'])for(const key of Object.keys(f.totals[side])){
      assert.equal(f.totals[side][key],f.rounds.reduce((sum,r)=>sum+r[side][key],0),side+' '+key);
    }
  }
  for(const outcome of [3,'haymaker','discipline'])assert.ok(results.has(outcome));
});

test('Forfeiting during feedback cancels the pending continuation',()=>{
  const h=arena(),f=h.fight;
  h.simulateRound(f,1);f.pendingMoment=f.timeline.at(-1);
  h.resolveFightMoment(h.moments[f.pendingMoment.moment].choices[0].id);
  f.ended=true;h.jobs.shift()();
  assert.equal(h.calls.length,0);assert.equal(f.rounds.length,0);
});


test('Matched fighters stay competitive when Live calls are picked without a strategy',()=>{
  function wins(mode){
    const h=arena(mode,666),template=structuredClone(h.fight);
    let victories=0;
    for(let i=1;i<=2000;i++){
      const f=h.fight=structuredClone(template);
      for(let round=1;round<=3&&!f.winner;round++){
        h.simulateRound(f,round);
        if(f.pausedRound){
          f.pendingMoment=f.timeline.at(-1);
          const choices=h.moments[f.pendingMoment.moment].choices;
          h.resolveFightMoment(choices[i%choices.length].id);
          h.jobs.shift()();
        }
        if(f.finalDecisionPending){
          h.fightTimelineIndex=f.timeline.findIndex(item=>item.type==='lastChance');
          h.resolveLastChance('haymaker');
        }
      }
      if(f.winner==='player')victories++;
    }
    return victories/2000;
  }
  const quick=wins('planned'),live=wins('live');
  assert.ok(Math.abs(quick-live)<.08,'Live '+live+' vs Quick Sim '+quick);
});
