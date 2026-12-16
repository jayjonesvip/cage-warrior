const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../js/game.js'),'utf8'),strings={};
vm.runInNewContext(fs.readFileSync(require.resolve('../js/strings.js'),'utf8'),strings);
const stories=strings.CAGE_STRINGS.social.ringside;
function desk(state={name:'JayJones',socialCycle:0}){
  const shared=[],local=[];
  const h={state,STRINGS:strings.CAGE_STRINGS,ensureSocialFeed:()=>true,fmt:String,addSocialPosts:posts=>local.push(...posts),queueSharedPosts:posts=>shared.push(...posts),saveState(){},renderSocial(){}};
  vm.createContext(h);
  for(const fn of ['hashSeed','seededRandom','copyText','copyPosts'])vm.runInContext(source.split('\n').find(line=>line.includes('function '+fn+'(')),h);
  vm.runInContext(source.slice(source.indexOf('  function drawSocialHeadline('),source.indexOf('  function feedAge(')),h);
  h.report=(patch={},data={})=>{
    const bout={rounds:[],method:'TKO',finishRound:2,finishClock:'2:16',...patch};
    const before=local.length;
    h.openSocialCycle('fight',{bout,opponent:'OrlandoDiazCUB',win:true,winStreak:1,method:bout.method,...data});
    assert.equal(local.length,before+1);assert.equal(shared.length,local.length);
    const text=local.at(-1).text;
    assert.equal(shared.at(-1).body,text);assert.equal(shared.at(-1).kind,'reporter');
    assert.ok(text.length<=280);assert.doesNotMatch(text,/[{}]|undefined|NaN/);
    return text;
  };
  return h;
}

test('CageReporter uses the finish, clock and streak in a single post',()=>{
  const h=desk();
  const ko=h.report({method:'KO',finishRound:1,finishClock:'3:12'},{winStreak:4});
  for(const token of ['@JayJones','OrlandoDiazCUB','KO','4'])assert.ok(ko.includes(token));
  const loss=h.report({method:'SUBMISSION',submissionMove:{name:'Rear-Naked Choke'}},{win:false,winStreak:0,priorStreak:6});
  assert.match(loss,/rear-naked choke/);assert.match(loss,/6/);
  const backlash=h.report({upset:true},{lowerLevelWin:true,followersLost:500});
  assert.match(backlash,/500 followers/);
  const forfeit=h.report({method:'FORFEIT',forfeited:true},{win:false});
  assert.match(forfeit,/forfeit/);assert.doesNotMatch(forfeit,/TKO|submitted|stopped/);
});

test('reporter distinguishes a rally, revenge, a late finish and a real change of plan',()=>{
  const h=desk(),values={name:'JayJones',opponent:'Rival'};
  const round=(n,p,o,pace='slow')=>({round:n,scoreP:p,scoreO:o,gamePlan:{pace}});
  const bout={method:'KO',finishRound:3,finishClock:'1:05',rounds:[round(1,9,10),round(2,10,9,'fast'),round(3,10,8,'fast')]};
  const angle=(patch,data={})=>h.ringsideStory({win:true,bout:{...bout,...patch},...data},values);
  assert.equal(angle({comeback:true}),'rally');assert.equal(values.lostRound,1);
  assert.equal(angle({},{priorMeeting:{won:false,method:'SUBMISSION'}}),'payback');
  assert.equal(angle({},{priorMeeting:{won:false,method:'FORFEIT'}}),'stoppage');
  assert.equal(angle({upset:true}),'upset');assert.equal(angle({feedChallengePostId:'shared-4'}),'callout');
  assert.equal(angle({mode:'live'}),'adjustment');assert.equal(values.restartRound,2);
  assert.equal(angle({mode:'planned'}),'stoppage');
  assert.equal(angle({finishClock:'0:48'}),'late');
  assert.equal(angle({lastChanceLanded:true}),'finalSwing');
  assert.equal(angle({haymakerMiss:true},{win:false}),'countered');
  assert.equal(angle({method:'SPLIT DECISION',finishClock:'0:00'}),'split');
  assert.equal(angle({method:'UNANIMOUS DECISION',finishClock:'0:00'}),'cards');
  assert.equal(angle({method:'UNANIMOUS DECISION',rounds:[1,2,3].map(n=>round(n,9,10))},{win:false}),'sweep');
  assert.equal(values.winner,'Rival');assert.equal(values.loser,'@JayJones');
});

test('every ringside deck rotates without repeating at the shuffle boundary or on reload',()=>{
  const h=desk();
  for(const [key,lines] of Object.entries(stories)){
    const entries=lines.map(text=>({text,profile:'media'}));
    let prev='';
    for(let batch=0;batch<8;batch++){
      const seen=new Set();
      for(const line of lines){
        const text=h.drawSocialHeadline(key,entries).text;
        assert.notEqual(prev,text);prev=text;seen.add(text);
        h.state=JSON.parse(JSON.stringify(h.state));
      }
      assert.equal(seen.size,lines.length);
    }
  }
});

test('new reports fit long handles and use defined placeholders, including hurt and streak notes',()=>{
  const h=desk({name:'A'.repeat(32),socialCycle:0});
  const values={name:'@'+'A'.repeat(32),winner:'@'+'A'.repeat(32),loser:'B'.repeat(32),opponent:'B'.repeat(32),finish:'unanimous decision',clock:'0:42',round:3,lostRound:1,ordinal:'third',move:'rear-naked choke',winStreak:999999,priorStreak:999999,nextWin:1000000,drops:12,cornerRound:1,restartRound:2,city:'New York City',style:'grappler',nickname:'The Giant Killer'};
  for(const line of Object.values(stories).flat()){
    const text=h.copyText(line,values);
    assert.doesNotMatch(text,/[{}]/);assert.ok(text.length<=280,text);
  }
  for(let i=0;i<60;i++){
    const text=h.report({method:'UNANIMOUS DECISION',finishRound:3,finishClock:'0:00'},{opponent:values.opponent,startingHealthTier:'BATTERED',winStreak:999999});
    assert.ok(text.includes(values.opponent)&&text.includes(values.name)&&text.includes('999999'));
  }
  assert.equal(h.careerHeadline('signing',values),h.careerHeadline('signing',values));
});
