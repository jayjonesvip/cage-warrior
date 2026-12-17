'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {assignCircuitPortraits}=require('../js/game-logic.js');
const avatars=Array.from({length:100},(_,i)=>{
  const suffix=String(i+1).padStart(2,'0');
  return {id:'fighter-'+suffix,asset:'assets/avatars/fighter-avatar-'+suffix+'.png'};
});
function random(seed=1234){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
const cpu=serial=>({key:'cw-'+Math.ceil(serial/10)+'-'+serial,name:'Same Name'});
test('each 99 generated opponents use every other face once across levels',()=>{
  for(const player of [avatars[0],avatars[70],avatars[99]]){
    const faces=[];
    for(let n=1;n<=198;n+=2){
      const roster=[cpu(n),cpu(n+1)];
      assignCircuitPortraits(roster,avatars,player.id,random());
      for(const o of roster){
        assert.notEqual(o.fighterAvatar,player.id);
        assert.equal(o.portraitAsset,avatars.find(a=>a.id===o.fighterAvatar).asset);
        faces.push(o.fighterAvatar);
      }
    }
    assert.equal(new Set(faces.slice(0,99)).size,99);
    assert.deepEqual(faces.slice(99),faces.slice(0,99));
    assert.notEqual(faces[98],faces[99]);
  }
});
test('a saved rematch keeps its portrait even after the circuit deck wraps',()=>{
  const one=cpu(1);
  assignCircuitPortraits([one],avatars,'fighter-71',random());
  const saved=JSON.parse(JSON.stringify(one)),next=cpu(100);
  assignCircuitPortraits([next,saved],avatars,'fighter-71',random());
  assert.deepEqual(saved,one);
  assert.notEqual(next.fighterAvatar,one.fighterAvatar);
  const before=structuredClone([saved,next]);
  assignCircuitPortraits([saved,next],avatars,'fighter-71',random(9876));
  assert.deepEqual([saved,next],before);
});
test('older saves get valid local faces without changing player, story or ranked portraits',()=>{
  const preserved=[{key:'story',rookieShowcase:true,portraitAsset:'vaso.png'},
    {key:'contract',firstContract:true,portraitAsset:'diego.png'},
    {key:'other',network:true,seeded:true,fighterAvatar:'fighter-67'},
    {key:'player',network:true,fighterAvatar:'fighter-71'}];
  const before=structuredClone(preserved);
  const roster=[{...cpu(1),fighterAvatar:'fighter-71'},cpu(2),...preserved];
  assignCircuitPortraits(roster,avatars,'fighter-71',random());
  assert.deepEqual(preserved,before);
  assert.equal(new Set(['fighter-71',...roster.slice(0,2).map(o=>o.fighterAvatar)]).size,3);
  for(const o of roster.slice(0,2))assert.ok(o.portraitAsset);
});

test('builder shuffle covers 100 faces before repeating and never returns the current face',()=>{
  const vm=require('node:vm'),source=require('node:fs').readFileSync(require.resolve('../js/game.js'),'utf8');
  const state={fighterDraftAvatar:'fighter-71'};
  const context=vm.createContext({state,fighterAvatars:avatars,ensureFighterDraft:()=>({avatar:{id:state.fighterDraftAvatar}}),updateUI(){},trackEvent(){},sfx:{tap(){}}});
  vm.runInContext(source.slice(source.indexOf('  const viewedPortraits='),source.indexOf('  function shuffleFighterAttributes(')),context);
  const seen=new Set([state.fighterDraftAvatar]);
  for(let i=1;i<100;i++){
    context.randomFighterAvatar();
    assert.ok(!seen.has(state.fighterDraftAvatar));
    seen.add(state.fighterDraftAvatar);
  }
  const last=state.fighterDraftAvatar;
  context.randomFighterAvatar();
  assert.notEqual(state.fighterDraftAvatar,last);
});

test('separate careers can draw different decks with the same player portrait',()=>{
  const draw=seed=>{
    const roster=Array.from({length:99},(_,i)=>cpu(i+1));
    assignCircuitPortraits(roster,avatars,'fighter-71',random(seed));
    return roster.map(o=>o.fighterAvatar);
  };
  assert.deepEqual(draw(17),draw(17));
  assert.notDeepEqual(draw(17),draw(24));
});
