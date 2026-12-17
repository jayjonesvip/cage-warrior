const test=require('node:test');
const assert=require('node:assert/strict');
const {billing,snapshot,outcome}=require('../js/fight-poster.js');

function fixture(){
  const skills={power:10,speed:10,chin:10,cardio:10};
  const state={nickname:'The Hammer',socialProfileId:'player',wins:24,losses:5,winStreak:2,fightHistory:[]};
  const bout={player:{...skills,name:'JayJones'},opp:{...skills,name:'IronCometPHX'},
    o:{name:'IronCometPHX',key:'network-rival',sourceProfileId:'rival',network:true,wins:19,losses:4,tag:'Striker'}};
  const art={date:'THU · DEC 17',player:'left.png',opponent:'right.png',logo:'logo.png',style:'Grappler'};
  return {state,bout,art};
}

test('debut billing covers a fresh career and first booking after the signed tryout',()=>{
  const {state,bout}=fixture();
  assert.equal(billing(state,bout)[0],'HEAD TO HEAD');
  state.wins=state.losses=0;
  assert.equal(billing(state,bout)[0],'THE DEBUT');
  state.wins=1;
  state.fightHistory=[{opponent:'VasoJoseMX',won:true}];
  assert.deepEqual(billing(state,bout),['THE DEBUT','FIRST BOUT UNDER CONTRACT']);
});
test('headlines use the booked strength gap, streak and incoming callout',()=>{
  const {state,bout}=fixture();
  state.winStreak=5;
  assert.deepEqual(billing(state,bout),['UNSTOPPABLE?','5 STRAIGHT WINS']);
  bout.opp.power+=5;
  assert.equal(billing(state,bout)[0],'UNSTOPPABLE?');
  bout.opp.chin++;
  assert.equal(billing(state,bout)[0],'AGAINST THE ODDS');
  bout.feedChallengePostId='shared-10';
  assert.equal(billing(state,bout)[0],'TALK IS OVER');
});
test('series uses stable identities, latest loss and the fullest single history',()=>{
  const {state,bout}=fixture();
  state.fightHistory=[{opponentId:'unrelated',opponent:bout.o.name,won:true},{opponentId:'rival',won:false}];
  assert.deepEqual(billing(state,bout),['REDEMPTION','YOU TRAIL 0–1']);
  const shared=[{fighter_id:'player',opponent_id:'rival',wins:1,losses:1}];
  assert.deepEqual(billing(state,bout,shared),['THE TRILOGY','SERIES TIED 1–1']);
  state.fightHistory.unshift({opponentId:'rival',won:true});
  Object.assign(bout.o,{winsVsPlayer:1,lossesToPlayer:1});
  assert.equal(billing(state,bout,shared)[0],'THE TRILOGY');
  state.fightHistory.push({opponentId:'rival',won:true});
  assert.deepEqual(billing(state,bout,shared),['RUN IT BACK','YOU LEAD 2–1']);
});
test('poster uses the original records once and distinguishes decisions, finishes and forfeits',()=>{
  const {state,bout,art}=fixture();
  const pre=snapshot(state,bout,[],art);
  state.wins++;bout.o.losses++;
  assert.equal(pre.player.tag,'“The Hammer”');
  assert.equal(pre.opponent.tag,'Striker');
  Object.assign(bout,{winner:'player',finishRound:2,finishClock:'1:43'});
  const result=outcome(pre,bout,'KO');
  assert.equal(result.finish,'KO · ROUND 2 · 1:43');
  assert.deepEqual([result.player.wins,result.opponent.losses],[25,5]);
  assert.deepEqual([pre.player.wins,pre.opponent.losses],[24,4]);
  assert.equal(outcome(pre,bout,'SUBMISSION (Armbar)').finish,'SUBMISSION (Armbar) · ROUND 2 · 1:43');
  bout.winner='opp';
  const loss=outcome(pre,bout,'SPLIT DECISION');
  assert.equal(loss.finish,'SPLIT DECISION');
  assert.deepEqual([loss.player.losses,loss.opponent.wins,loss.verdict],[6,20,'YOU LOSE']);
  bout.forfeited=true;
  assert.equal(outcome(pre,bout,'FORFEIT').finish,'FORFEIT');
});
test('titles take priority and a pending or stale result cannot claim a belt',()=>{
  const {state,bout,art}=fixture();
  bout.o.globalChampionship=true;
  bout.feedChallengePostId='shared-7';
  assert.equal(billing(state,bout)[0],'FOR THE CROWN');
  bout.championshipBout={player_is_champion:true};
  const pre=snapshot(state,bout,[],art);
  assert.equal(pre.headline,'DEFEND THE THRONE');
  bout.winner='player';
  assert.equal(outcome(pre,bout,'DECISION').confirmed,false);
  assert.equal(outcome(pre,bout,'DECISION',{outcome:'neutral',heading:'TITLE RESULT EXPIRED'}).confirmed,false);
  const result=outcome(pre,bout,'DECISION',{outcome:'win',heading:'TITLE DEFENDED'});
  assert.equal(result.confirmed,true);
  assert.equal(result.verdict,'TITLE DEFENDED');
});
