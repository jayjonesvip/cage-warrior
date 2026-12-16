const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../js/game.js'),'utf8');
const copy={};
vm.runInNewContext(fs.readFileSync(require.resolve('../js/strings.js'),'utf8'),copy);
const texts=copy.CAGE_STRINGS.postFightTexts;

function inbox(roll=0){
  const ctx={STRINGS:copy.CAGE_STRINGS,Math:{random:()=>roll},rint:(min,max)=>min,
    state:{name:'Rookie',wins:7,losses:1,recentTexts:[]}};
  vm.createContext(ctx);
  vm.runInContext(source.split('\n').find(line=>line.includes('function copyText(')),ctx);
  vm.runInContext(source.slice(source.indexOf('  function selectPostFightText('),source.indexOf('  function showPendingPostFightText(')),ctx);
  return ctx;
}
test('ordinary messages rotate across saves without consecutive senders or repeated threads',()=>{
  const h=inbox(),seen=new Set();let last;
  for(let n=0;n<75;n++){
    const thread=h.selectPostFightText({won:true,opponent:'Rival',bout:{method:'KO',finishRound:2}});
    assert.notEqual(thread.contact.id,last);
    last=thread.contact.id;
    if(n<5){assert.ok(!seen.has(thread.messages.join(' ')));seen.add(thread.messages.join(' '))}
    h.state=JSON.parse(JSON.stringify(h.state));
  }
  assert.equal(seen.size,5);
  assert.equal(h.state.recentTexts.length,5);
  const ordinary=inbox(.3);
  const used=new Set();
  for(let n=0;n<60;n++){
    const message=ordinary.selectPostFightText({won:false,opponent:'Rival'});
    if(n<50)assert.ok(!used.has(message.messages.join(' ')));
    used.add(message.messages.join(' '));
  }
  assert.equal(ordinary.state.recentTexts.length,50);
});
test('milestones, defense, title loss and Mom’s second fight override the ordinary chance',()=>{
  const h=inbox(1);
  for(const data of [{won:true},{won:false},{won:true,winStreak:4},{won:true,lowerLevelWin:true,titleWon:true},{forfeited:true,titleFight:true}]){
    assert.equal(h.selectPostFightText(data),null);
  }
  assert.equal(h.state.recentTexts.length,0);
  for(const [key,data] of [['streak',{won:true,winStreak:10}],['titleWin',{won:true,titleWon:true,titleFight:true}],['titleDefense',{won:true,titleFight:true}],['titleLoss',{titleFight:true}]]){
    const thread=h.selectPostFightText(data);
    assert.equal(h.state.recentTexts[0].split('/')[1],key);
    if(key==='streak')assert.match(thread.messages.join(' '),/10/);
    assert.notEqual(thread.contact.id,'unknown-number');
  }
  h.state.debut={stage:'active'};h.state.wins=1;h.state.losses=1;
  assert.equal(h.selectPostFightText({won:false}).contact.id,'mom');
  assert.match(h.state.recentTexts[0],/^mom\/secondLoss/);
  assert.equal(h.selectPostFightText({forfeited:true}),null);
});
test('fight-specific reactions match actual events and resolve all contact placeholders',()=>{
  const h=inbox(),data={won:true,opponent:'Rival'};
  for(const [key,bout,override] of [
    ['lastSwing',{lastChanceLanded:true}],['comeback',{comeback:true}],['upset',{upset:true}],
    ['splitLoss',{method:'SPLIT DECISION'},{won:false}],['splitWin',{method:'SPLIT DECISION'}],
    ['snapped',{}, {won:false,priorStreak:5}],['payback',{}, {priorMeeting:{won:false,method:'KO'}}],
    ['early',{method:'KO',finishRound:1}],['knockout',{method:'TKO',finishRound:2}],
    ['decision',{method:'UNANIMOUS DECISION'}],['submission',{method:'SUBMISSION',submissionMove:{name:'Armbar'}}]
  ]){
    const ids=new Set();
    for(let i=0;i<5;i++){
      const thread=h.selectPostFightText({...data,bout,...override});
      assert.equal(h.state.recentTexts[0].split('/')[1],key);
      assert.doesNotMatch(thread.messages.join(' '),/[{}]|undefined|NaN/);
      ids.add(thread.contact.id);
    }
    assert.ok(ids.size>=4);
  }
});
test('the post-fight library has distinct conversations assigned to valid contacts',()=>{
  const ids=new Set(texts.contacts.map(c=>c.id));
  const threads=[texts.firstWin,...texts.contacts.flatMap(c=>c.messages||[...c.win,...c.loss,...c.titleWin])];
  for(const [contact,...lines] of Object.values(texts.reactions).flat()){
    assert.ok(ids.has(contact));assert.equal(lines.length,2);
    threads.push(lines);
  }
  assert.ok(threads.length>=249);
  assert.equal(new Set(threads.map(t=>t.join(' '))).size,threads.length);
});
