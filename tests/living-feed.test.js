const test=require('node:test'),assert=require('node:assert/strict');
const {ringsideWorthy,mixCageFeed}=require('../js/game-logic.js');
const {createClient}=require('../js/cage-social.js');
const {SESSION_KEY}=require('../js/supabase-client.js');

test('the desk leaves routine results to the wrap and championship results to settlement',()=>{
  const worthy=(bout={},data={})=>ringsideWorthy({method:'DECISION',...bout},{win:true,streak:1,...data});
  for(const streak of [1,2,4,6,7,8,9,11])assert.equal(worthy({},{streak}),false);
  for(const streak of [3,5,10])assert.equal(worthy({},{streak}),true);
  assert.equal(worthy({upset:true}),true);
  assert.equal(worthy({method:'TKO',finishRound:1},{win:false}),true);
  assert.equal(worthy({method:'KO',finishRound:2}),false);
  assert.equal(worthy({feedChallengePostId:'shared-5'}),true);
  assert.equal(worthy({},{meetings:3}),true);
  assert.equal(worthy({},{priorMeeting:{won:false,method:'SUBMISSION'}}),true);
  assert.equal(worthy({},{win:false,priorStreak:5}),true);
  assert.equal(worthy({forfeited:true},{priorStreak:5,win:false}),false);
  assert.equal(worthy({o:{globalChampionship:true},upset:true}),false);
  assert.equal(worthy({},{lowerTier:true,streak:3}),false);
});

const now=Date.now();
function story(group,i){
  return {id:group+i,group,createdAt:new Date(now-i*1000).toISOString(),
    tone:group==='reporter'?'media':group==='official'?'ceo':'fighter',
    handle:group==='reporter'?'@CageReporter':'@'+group+i,cpu:group==='cpu'||group==='milestone',
    activity:group==='milestone'?'promotion':''};
}
test('busy timeline hits the 40/30/15/10/5 mix without duplicating posts',()=>{
  const all=['reporter','cpu','milestone','official','player'].flatMap(g=>Array.from({length:10},(_,i)=>story(g,i)));
  const first=mixCageFeed(all,'viewer').slice(0,20);
  assert.equal(first[0].group,'player');
  assert.equal(new Set(first.map(p=>p.id)).size,20);
  assert.deepEqual(['cpu','player','reporter','official','milestone'].map(g=>first.filter(p=>p.group===g).length),[8,6,3,2,1]);
});
test('a wall of headlines collapses, direct callouts rise and players keep their posts',()=>{
  const pile=Array.from({length:22},(_,i)=>story('reporter',i));
  assert.deepEqual(mixCageFeed(pile),[pile[0]]);
  const direct={...story('cpu',9),kind:'callout',targetProfileId:'me'};
  const players=[story('player',15),story('player',18)];
  const mixed=mixCageFeed([...pile,direct,...players],'me');
  assert.equal(mixed[0],direct);
  assert.equal(mixed[1],players[0]);
  assert.ok(mixed.includes(players[1]));
  assert.ok(!mixed.some((p,i)=>p.handle===mixed[i-1]?.handle));
  const old={...players[0],createdAt:new Date(now-3*86400000).toISOString()};
  assert.deepEqual(mixCageFeed([...pile,old]),[pile[0],old]);
});
test('the live feed uses authenticated RPC, with a read-only fallback during rollout',async()=>{
  const session={access_token:'test',refresh_token:'r',expires_at:5000,user:{id:'11111111-1111-4111-8111-111111111111'}};
  const requests=[];
  const client=createClient({url:'https://test.supabase.co',key:'sb_publishable_test-key',now:()=>1000000,
    storage:{getItem:key=>key===SESSION_KEY?JSON.stringify(session):null,setItem(){},removeItem(){}},
    fetchImpl:async(url,options)=>{
      requests.push({url,options});
      const missing=requests.length===2;
      return {ok:!missing,status:missing?404:200,text:async()=>JSON.stringify(missing?{message:'get_cage_live_feed missing from schema cache'}:[{id:requests.length}])};
    }});
  assert.equal((await client.loadFeed(999,true))[0].id,1);
  assert.match(requests[0].url,/rpc\/get_cage_live_feed$/);
  assert.equal(JSON.parse(requests[0].options.body).p_limit,100);
  assert.equal((await client.loadFeed(50,true))[0].id,3);
  assert.match(requests[2].url,/cage_feed_posts\?/);
});
