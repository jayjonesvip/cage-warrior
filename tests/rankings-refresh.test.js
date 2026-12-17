const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const LOGIC=require('../js/game-logic.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/game.js'),'utf8');
test('opening the fight list starts at the top without moving later refreshes',()=>{
 const scroller={scrollTop:640};
 const ctx={resetFightListPending:true,currentScreen:'fight',fight:null,$:()=>scroller};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('  function resetFightListScroll('),source.indexOf('  function maybeLoadMoreFightRankings(')),ctx);
 ctx.resetFightListScroll();assert.equal(scroller.scrollTop,0);assert.equal(ctx.resetFightListPending,false);
 scroller.scrollTop=250;ctx.resetFightListScroll();assert.equal(scroller.scrollTop,250);
 ctx.resetFightListPending=true;ctx.fight={};ctx.resetFightListScroll();assert.equal(scroller.scrollTop,250);assert.equal(ctx.resetFightListPending,true);
});
function harness(screen){
 const jobs=new Map(),calls=[];let serial=0;
 const ctx={currentScreen:screen,sharedSocialStatus:'ready',sharedSocialRefreshTimer:null,fight:null,combatLocked:false,setTimeout:(fn,ms)=>{assert.equal(ms,30000);jobs.set(++serial,fn);return serial},clearTimeout:id=>jobs.delete(id),connectSharedSocial:force=>calls.push(force)};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('  function scheduleSharedSocialRefresh('),source.indexOf('  async function connectSharedSocial(')),ctx);
 return {ctx,jobs,calls,tick(){const [id,fn]=jobs.entries().next().value;jobs.delete(id);fn()}};
}
test('rankings and feed share a single 30-second refresh timer',()=>{
 for(const screen of ['fight','feed']){const h=harness(screen);h.ctx.scheduleSharedSocialRefresh();h.ctx.scheduleSharedSocialRefresh();assert.equal(h.jobs.size,1);h.tick();assert.deepEqual(h.calls,[true])}
 for(const screen of ['home','gym','gear']){const h=harness(screen);h.ctx.scheduleSharedSocialRefresh();assert.equal(h.jobs.size,0)}
});
test('rankings defer refresh during a matchup and resume after it closes',()=>{
 const h=harness('fight');h.ctx.fight={};h.ctx.scheduleSharedSocialRefresh();h.tick();assert.equal(h.calls.length,0);assert.equal(h.jobs.size,1);
 h.ctx.fight=null;h.ctx.combatLocked=true;h.tick();assert.equal(h.calls.length,0);
 h.ctx.combatLocked=false;h.tick();assert.deepEqual(h.calls,[true]);
});
test('pending refresh does not fetch after navigation away',()=>{
 const h=harness('fight');h.ctx.scheduleSharedSocialRefresh();h.ctx.currentScreen='home';h.tick();assert.equal(h.calls.length,0);assert.equal(h.jobs.size,0);
});

test('fight rankings hide unsynced fighters and restore them after sync in their named tiers',()=>{
 const nodes=new Map(),shown=[],$=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)};
 const waiting={key:'waiting',network:true,statsReady:false,worldRank:2,tier:10,attributeTotal:40},ready={key:'ready',network:true,statsReady:true,worldRank:5,tier:5,attributeTotal:30};
 const ctx={$,LOGIC,desktop:{update(){}},highestRosterLevel:()=>20,opponents:[waiting,ready],resetFightListPending:false,visibleFightRankingCount:30,DAILY_FIGHT_LIMIT:12,refreshOpponents(){},renderFirstWinNextFight(){},sessionsLeft:()=>12,currentFighterList:()=>({fighters:[waiting,ready],profile:null,position:0}),combatStatsPending:o=>!o.statsReady,setLimitBadge(){},renderFightLadderRow:o=>{shown.push(o.worldRank);return `<button>${o.key}</button>`}};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('  function renderOpponents('),source.indexOf('  function resetFightListScroll(')),ctx);
 ctx.renderOpponents();assert.deepEqual(shown,[5]);assert.doesNotMatch($('#rosterRows').innerHTML,/>waiting</);assert.match($('#rosterSummary').textContent,/1 FIGHTER$/);
 waiting.statsReady=true;shown.length=0;ctx.renderOpponents();assert.deepEqual(shown,[2,5]);assert.match($('#rosterRows').innerHTML,/>waiting</);assert.match($('#rosterSummary').textContent,/2 FIGHTERS/);
});

test('champion precedes Circuit and descending named tiers, including the player beyond the loaded window',()=>{
 const labels=new Map(),nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)};
 const fighter=(id,tier,attributeTotal,extra={})=>({key:id,sourceProfileId:id,network:true,tier,attributeTotal,fighterListOrder:({highest:1,strong:2,weak:3,champ:0})[id],...extra});
 const own={id:'self',level:10,attributeTotal:24};
 const ctx={$,LOGIC,desktop:{update(){}},highestRosterLevel:()=>20,opponents:[fighter('weak',10,900),fighter('champ',3,30,{isChampion:true}),fighter('strong',10,30),fighter('highest',20,30),{key:'circuit',tier:2}],resetFightListPending:false,visibleFightRankingCount:2,DAILY_FIGHT_LIMIT:12,refreshOpponents(){},renderFirstWinNextFight(){},sessionsLeft:()=>12,currentFighterList:()=>({profile:own,position:5}),combatStatsPending:()=>false,setLimitBadge(){},renderFightLadderRow:(o,fights,position)=>{labels.set(o.key,position);return `<button>${o.key}</button>`},renderPlayerRankingRow:p=>{labels.set('self',p.levelPosition);return '<button>self</button>'}};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('  function renderOpponents('),source.indexOf('  function resetFightListScroll(')),ctx);
 ctx.renderOpponents();
 const html=$('#rosterRows').innerHTML;
 assert.equal(labels.get('highest'),1);assert.equal(labels.get('strong'),1);assert.equal(labels.has('weak'),false);assert.equal(labels.get('self'),3);assert.equal(labels.get('champ'),0);
 assert.deepEqual([...html.matchAll(/<b>(WORLD CHAMPION|ON-LEVEL CAGE CIRCUIT|[A-Z ]+ · TIER \d+)<\/b>/g)].map(m=>m[1]),['WORLD CHAMPION','ON-LEVEL CAGE CIRCUIT','ELITE · TIER 5','CHALLENGERS · TIER 3']);
 assert.deepEqual([...html.matchAll(/<button>([^<]+)<\/button>/g)].map(m=>m[1]),['champ','circuit','highest','strong','self']);
 assert.doesNotMatch(html,/WORLD RANKINGS|YOUR RANK|LEVEL 3</);
 ctx.visibleFightRankingCount=50;ctx.renderOpponents();assert.equal(labels.get('weak'),2);
 assert.deepEqual([...$('#rosterRows').innerHTML.matchAll(/<button>([^<]+)<\/button>/g)].map(m=>m[1]),['champ','circuit','highest','strong','weak','self']);
 own.isChampion=true;ctx.opponents=ctx.opponents.filter(p=>p.key!=='champ');ctx.renderOpponents();
 assert.equal($('#rosterRows').innerHTML.match(/<button>self<\/button>/g).length,1);
 assert.ok($('#rosterRows').innerHTML.indexOf('<button>self')<$('#rosterRows').innerHTML.indexOf('<button>circuit'));
});

test('search matches before paging, preserves position and combines with matchup filters',()=>{
 const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)};
 const fighters=['Top','First','Rival'].map((name,i)=>({network:true,sourceProfileId:name,networkHandle:name,tier:i===0?20:6,fighterListOrder:i}));
 const ctx={$,LOGIC,desktop:{update(){}},opponents:[...fighters,{name:'Circuit',tier:6}],state:{level:6},highestRosterLevel:()=>20,
  resetFightListPending:false,visibleFightRankingCount:1,DAILY_FIGHT_LIMIT:12,refreshOpponents(){},renderFirstWinNextFight(){},
  sessionsLeft:()=>12,currentFighterList:()=>({profile:null,position:0}),combatStatsPending:()=>false,setLimitBadge(){},
  opponentAvailable:o=>o.networkHandle!=='Rival',renderFightLadderRow:(o,_,rank)=>'<button>'+(o.networkHandle||o.name)+' '+rank+'</button>'};
 vm.createContext(ctx);
 vm.runInContext(source.slice(source.indexOf('  function renderOpponents('),source.indexOf('  function resetFightListScroll(')),ctx);
 function show(scope,query=''){
  $('#rosterSearch').value=query;$('#rosterScope').value=scope;ctx.renderOpponents();
  return [...$('#rosterRows').innerHTML.matchAll(/<button>([^<]+)<\/button>/g)].map(m=>m[1]);
 }
 assert.deepEqual(show('all',' @rIvAl '),['Rival 2']);
 assert.deepEqual(show('tier','top'),[]);
 assert.equal($('#noMatchups').hidden,false);
 assert.deepEqual(show('tier','rival'),['Rival 2']);
 assert.equal($('#noMatchups').hidden,true);
 assert.deepEqual(show('available','rival'),[]);
 fighters[2].rivalRecord='1–1';
 assert.deepEqual(show('rivals'),['Rival 2']);
 assert.deepEqual(show('circuit'),['Circuit 0']);
 ctx.sessionsLeft=()=>0;
 assert.deepEqual(show('available'),[]);
 assert.deepEqual(show('all'),['Circuit 0','Top 1']);
});
