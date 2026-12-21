const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const LOGIC=require('../js/game-logic.js'),source=fs.readFileSync(require.resolve('../js/game.js'),'utf8');
const stringsContext={};vm.runInNewContext(fs.readFileSync(require.resolve('../js/strings.js'),'utf8'),stringsContext);
const career=()=>({nameLocked:true,name:'Rookie',wins:1,losses:0,level:1,stats:{power:5,speed:5,chin:5,cardio:5},attributePoints:1});
const opponent=(key,power=5,extra={})=>({key,name:key,tier:1,power,speed:5,chin:5,cardio:5,...extra});

test('first-win recommendation picks a fresh on-level circuit match near the build and survives reload',()=>{
 const state=career(),candidates=[opponent('hard',10),opponent('close',4),opponent('even'),opponent('other-level',5,{tier:2})];
 assert.equal(LOGIC.firstWinCircuitOpponent(state,candidates).key,'even');
 assert.equal(LOGIC.firstWinCircuitOpponent(JSON.parse(JSON.stringify(state)),candidates).key,'even');
 for(const patch of [{wins:0},{wins:2},{losses:1},{nameLocked:false},{rookieShowcasePending:true}])assert.equal(LOGIC.firstWinCircuitOpponent({...state,...patch},candidates),null);
 for(const patch of [{network:true},{rookieShowcase:true},{firstContract:true},{globalChampionship:true},{championship:true},{selfProfile:true},{retired:true},{meetings:1}])assert.equal(LOGIC.firstWinCircuitOpponent(state,[opponent('excluded',5,patch)]),null);
 assert.equal(LOGIC.firstWinCircuitOpponent(state,[]),null);
});

test('recommendation UI excludes locked opponents and disappears after the next completed fight',()=>{
 const nodes=new Map(),$=key=>{if(!nodes.has(key))nodes.set(key,{dataset:{}});return nodes.get(key)};
 const ctx={$,LOGIC,state:career(),opponents:[opponent('locked'),opponent('fresh',4)],opponentAvailable:o=>o.key!=='locked'};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('  function renderFirstWinNextFight('),source.indexOf('  function renderOpponents(')),ctx);
 ctx.renderFirstWinNextFight();assert.equal($('#firstWinNextFight').hidden,false);assert.equal($('#firstWinNextButton').dataset.fightKey,'fresh');
 ctx.state.losses++;ctx.renderFirstWinNextFight();assert.equal($('#firstWinNextFight').hidden,true);
 ctx.state.losses=0;ctx.opponents=[opponent('locked')];ctx.renderFirstWinNextFight();assert.equal($('#firstWinNextFight').hidden,true);
});

test('first win always selects a personal message even when the random roll would skip ordinary texts',()=>{
 const ctx={STRINGS:stringsContext.CAGE_STRINGS,state:career(),clamp:LOGIC.clamp,rint:()=>0,Math:{...Math,random:()=>1},copyText:(text,values)=>text.replace('{name}',values.name)};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('  function selectPostFightText('),source.indexOf('  function showPendingPostFightText(')),ctx);
 const message=ctx.selectPostFightText({firstCareerWin:true,won:true,lowerLevelWin:true});
 assert.equal(message.contact.id,'mom');assert.match(message.messages[0],/@Rookie/);assert.equal(message.messages.length,2);
 assert.equal(ctx.selectPostFightText({won:true,winStreak:2}),null);
 assert.equal(ctx.selectPostFightText({firstCareerWin:true,won:true,forfeited:true}),null);
 assert.equal(ctx.selectPostFightText({firstCareerWin:true,won:false}),null);
});

test('Train saves one permanent point and ignores another click with no balance',()=>{
 const hint={focus(){}};let saves=0,updates=0;
 const ctx={$:()=>hint,LOGIC,state:career(),selectTraining:mode=>assert.equal(mode,'improve'),toast:label=>hint.textContent=label,saveState:()=>saves++,trackEvent(){},sfx:{level(){}},updateUI:()=>updates++};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('  function assignAttribute('),source.indexOf('  function prepareCareerBuilder(')),ctx);
 ctx.assignAttribute('power');ctx.assignAttribute('power');
 assert.equal(ctx.state.stats.power,6);assert.equal(ctx.state.attributePoints,0);assert.equal(saves,1);assert.equal(updates,1);
 assert.match(hint.textContent,/\+1 POWER saved/);
 const restored=JSON.parse(JSON.stringify(ctx.state));assert.equal(restored.stats.power,6);assert.equal(restored.attributePoints,0);
});

test('Train previews effective ratings without spending and confirms only the selected base stat',()=>{
 const state={...career(),attributePoints:2};
 const selection={value:'power'},events={},nodes=new Map();
 const $=key=>{
  if(key==='[name="upgradeAttribute"]:checked')return selection;
  if(!nodes.has(key))nodes.set(key,{addEventListener:(type,fn)=>events[type]=fn});
  return nodes.get(key);
 };
 let saves=0;
 const ctx={$,state,LOGIC,effectiveStat:key=>state.stats[key]+(key==='chin'?2:1),
  saveState:()=>saves++,trackEvent(){},sfx:{level(){}},updateUI(){ctx.renderUpgradePreview(selection.value)},toast(){}};
 vm.createContext(ctx);
 const run=(from,to)=>vm.runInContext(source.slice(source.indexOf(from),source.indexOf(to,source.indexOf(from))),ctx);
 run('  function renderUpgradePreview(','  function renderPostFightTutorial(');
 run('  function assignAttribute(','  function prepareCareerBuilder(');
 run("  $('.attribute-assignment-grid').addEventListener","  $('#trainNextFight').addEventListener");
 for(const key of ['power','speed','cardio','chin']){
  selection.value=key;
  events.change({target:selection});
  assert.equal($('#upgradeLabel').textContent,'UPGRADE '+key.toUpperCase());
  assert.equal($('#upgradeChange').textContent,key==='chin'?'7 → 8':'6 → 7');
 }
 assert.equal(saves,0);assert.equal(state.attributePoints,2);assert.deepEqual(state.stats,career().stats);
 events.click();
 assert.equal(saves,1);assert.equal(state.attributePoints,1);
 assert.deepEqual(state.stats,{power:5,speed:5,chin:6,cardio:5});
 assert.equal($('#upgradeChange').textContent,'8 → 9');
});

test('both post-win routes wait for rewards and preserve unspent points',()=>{
 for(const destination of ['gym','fight']){
  const nodes=new Map(),$=key=>{if(!nodes.has(key))nodes.set(key,{style:{},setAttribute(){},classList:{toggle(){},remove(){}},focus(){}});return nodes.get(key)};
  const next=$('#continueBtn'),train=$('#spendPointsBtn'),routes=[];
  const ctx={$,state:career(),fight:{firstCareerWin:true},$$:()=>[next,train],requestAnimationFrame:fn=>fn(),
   pendingResultDrop:null,stopConfetti(){},clearFightTimers(){},saveState(){},navTo:key=>routes.push(key),showPostFightFollowup(){}};
  vm.createContext(ctx);
  for(const [start,end] of [['  function armResultAction(','  async function shareContent('],['  function setRewardClaimReady(','  function resetRewardAnimations('],['  function closeResult(','  function closeDropClaim(']])vm.runInContext(source.slice(source.indexOf(start),source.indexOf(end)),ctx);
  ctx.armResultAction(true);assert.equal(train.hidden,false);
  ctx.setRewardClaimReady(false);assert(next.disabled&&train.disabled);ctx.closeResult(destination);assert.deepEqual(routes,[]);
  ctx.setRewardClaimReady(true);assert(!next.disabled&&!train.disabled);
  ctx.closeResult(destination);ctx.closeResult(destination);assert.deepEqual(routes,[destination]);
  assert.equal(ctx.state.attributePoints,1);
  ctx.armResultAction(false);assert.equal(train.hidden,true);
  ctx.state.attributePoints=0;ctx.armResultAction(true);assert.equal(train.hidden,true);
 }
});

const {coachAdvice}=require('../js/fight-history.js');
const stats={power:14,speed:10,chin:10,cardio:9};
const loss=(method,round=1)=>({method,round,won:false});
const win=method=>({method,won:true,opponent:'Rival'});
test('Vega recognizes repeated losses and ignores forfeits and older fights',()=>{
 const recent=[loss('TKO'),win('DECISION'),loss('KO'),loss('FORFEIT')];
 const advice=coachAdvice(recent,stats);
 assert.equal(advice.key,'chin');
 assert.match(advice.line,/two of your last three fights by knockout/);
 assert.equal(advice.strongest,'power');assert.equal(advice.weakest,'cardio');
 assert.equal(coachAdvice([...recent,win('TKO')],stats).key,'power');
 assert.equal(coachAdvice([loss('SPLIT DECISION',3),loss('DECISION',3)],stats).key,'speed');
 assert.equal(coachAdvice([loss('KO',3),loss('SUBMISSION',3)],stats).key,'cardio');
});
test('Vega adapts to submission defense, latest wins and missing history without changing the build',()=>{
 const subs=[loss('SUBMISSION'),loss('SUBMISSION')];
 assert.equal(coachAdvice(subs,stats).key,'cardio');
 assert.equal(coachAdvice(subs,{...stats,speed:7}).key,'speed');
 assert.equal(coachAdvice([win('KO')],stats).key,'power');
 assert.match(coachAdvice([win('SUBMISSION')],stats).line,/Rival/);
 assert.equal(coachAdvice([{...win('KO'),comeback:true}],stats).key,'cardio');
 assert.equal(coachAdvice([loss('UNKNOWN')],stats).key,'cardio');
 assert.equal(coachAdvice([],career().stats).balanced,true);
 assert.deepEqual(stats,{power:14,speed:10,chin:10,cardio:9});
});

test('Fight prep offers playable plans for recent bouts and fighters without a result',()=>{
 const {coachPrep}=require('../js/fight-history.js');
 const stoppage=coachPrep([win('TKO'),loss('FORFEIT')],stats);
 assert.match(stoppage.line,/Rival/);
 assert.deepEqual(stoppage.plan,{pace:'slow',offense:'aggressive',tactics:'stick'});
 assert.equal(coachPrep([loss('KO'),loss('TKO'),win('DECISION')],stats).plan.offense,'conservative');
 assert.equal(coachPrep([loss('DECISION')],{...stats,cardio:16}).plan.pace,'fast');
 assert.equal(coachPrep([loss('DECISION')],stats).plan.pace,'slow');
 for(const fights of [[],[loss('SUBMISSION')],[win('SUBMISSION')],[win('KO')],[loss('DECISION')]]){
  const {line,plan}=coachPrep(fights,stats);
  assert.deepEqual(plan,LOGIC.normalizeFightPlan(plan));
  assert.doesNotMatch(line,/point|upgrade|spend/i);
 }
});

test('Train replaces empty upgrades with fight prep and restores them when points return',()=>{
 const nodes=new Map(),$=key=>{if(!nodes.has(key))nodes.set(key,{setAttribute(){},replaceChildren(...items){this.textContent=items.map(item=>item.textContent||item).join('')}});return nodes.get(key)};
 const ctx={$,currentStyle:()=>({name:'Striker'}),currentAvatar:()=>({asset:'player.png'}),formatStat:String,currentScreen:'home',document:{createElement:()=>({})},state:{attributePoints:0,fightHistory:[win('TKO')]},$$:()=>[],trainingStats:()=>stats,effectiveStat:key=>stats[key],CAGE_FIGHT_HISTORY:require('../js/fight-history.js')};
 vm.runInNewContext(source.slice(source.indexOf('  function renderAttributeAssignment('),source.indexOf('  function renderPostFightTutorial(')),ctx);
 vm.runInNewContext(source.slice(source.indexOf('  function renderProfileAttributes('),source.indexOf('  function renderOpponentProfile(')),ctx);
 for(const points of [0,1,0]){
  ctx.state.attributePoints=points;
  ctx.renderAttributeAssignment();
  assert.equal($('#fightPrep').hidden,points>0);
  assert.equal($('#trainNextFight').hidden,points>0);
  for(const key of ['#trainBadge','#pointBalance','[data-attribute-assignment]','#confirmUpgrade','#upgradeHint'])assert.equal($(key).hidden,!points);
  assert.equal($('[data-training="improve"]').textContent,points?'Improve':'Fight prep');
  assert.equal($('#practicePlan').hidden,points>0);
  if(!points){
   assert.equal($('#prepOffense').textContent,'Pressure');
   assert.match($('#prepOffenseTip').textContent,/finish/);
   assert.equal($('#prepPortrait').src,'player.png');
   assert.match($('#prepStats').innerHTML,new RegExp('POWER</small><b>'+stats.power+'</b>'));
  }
  else assert.match($('#coachAdvice').textContent,/power/);
 }
});
