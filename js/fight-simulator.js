(function(root){
  'use strict';
  const node=typeof module==='object'&&module.exports;
  const logic=node?require('./game-logic.js'):root.CAGE_LOGIC;
  const rules=node?require('./fight-rules.js'):root.CAGE_FIGHT_RULES;
  const engine=node?require('./fight-engine.js'):root.CAGE_FIGHT_ENGINE;
  const builds=node?require('./onboarding.js'):root.CAGE_ONBOARDING;
  const keys=['power','speed','chin','cardio'];
  const options={pace:['slow','fast'],offense:['conservative','aggressive'],tactics:['stick','adapt']};
  function fighter(stats,plan){
    const style=logic.fighterArchetypeFromStats(stats);
    if(!style)throw Error('Allocate 20 points per corner.');
    const effective={...stats,power:stats.power+1};
    effective[style==='striker'?'speed':'cardio']++;
    return {style,stats:effective,plan:logic.normalizeFightPlan(plan)};
  }
  // The URL stores the inputs and random seed, never a claimed winner or a career ID.
  function encode(corners,seed){
    return corners.map(({stats,plan})=>keys.map(k=>stats[k]).join('')+
      Object.keys(options).map(k=>options[k].indexOf(plan[k])).join('')).join('-')+'-'+seed;
  }
  function decode(hash){
    if(!/^[2-8]{4}[01]{3}-[2-8]{4}[01]{3}-\d{1,10}$/.test(hash))return null;
    const [a,b,seed]=hash.split('-');
    const corners=[a,b].map(code=>({
      stats:Object.fromEntries(keys.map((key,i)=>[key,Number(code[i])])),
      plan:Object.fromEntries(Object.keys(options).map((key,i)=>[key,options[key][code[i+4]]]))
    }));
    return corners.every(c=>logic.validFighterAllocation(c.stats))&&Number(seed)<=4294967295?{corners,seed:Number(seed)}:null;
  }
  function run(corners,seed){
    const [a,b]=corners.map(c=>fighter(c.stats,c.plan));
    const rounds=rules.number('fightStructure.scheduledRounds',3);
    const {simulateRound,emptyFightStats}=engine.create({
      LOGIC:logic,FIGHT_ROUNDS:rounds,fightRule:rules.number,
      planDefs:['striker','grappler'].map(id=>({id,name:id})),
      getState:()=>({fighterStyle:a.style,fightPlanPreference:a.plan}),
      random:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    });
    const results=[a,b].map(()=>({wins:0,ko:0,submission:0,decision:0}));
    for(let i=0;i<100;i++){
      const sim={mode:'planned',o:{tendency:b.style},player:{name:'Blue',...a.stats},opp:{name:'Red',...b.stats},
        gamePlan:a.plan,opponentPlan:b.plan,playerCondition:100,oppCondition:100,playerAura:0,opponentAura:0,
        rounds:[],plans:[],timeline:[],totals:{player:emptyFightStats(),opp:emptyFightStats()}};
      for(let round=1;round<=rounds&&!sim.winner;round++)simulateRound(sim,round);
      const winner=results[sim.winner==='player'?0:1];
      winner.wins++;
      winner[sim.method.includes('DECISION')?'decision':sim.method==='SUBMISSION'?'submission':'ko']++;
    }
    return results;
  }
  if(node){module.exports={run,encode,decode,fighter};return}
  const form=document.querySelector('#matchup'),boxes=[...form.querySelectorAll('fieldset')];
  const output=document.querySelector('#results'),share=document.querySelector('#share'),status=document.querySelector('#shareStatus');
  const fields=box=>Object.fromEntries([...box.querySelectorAll('input,select')].map(el=>[el.name,el]));
  function read(box){
    const inputs=fields(box);
    const stats=Object.fromEntries(keys.map(k=>[k,inputs[k].valueAsNumber]));
    const plan=Object.fromEntries(Object.keys(options).map(k=>[k,inputs[k].value]));
    return {stats,plan};
  }
  function apply(box,values){
    const inputs=fields(box);
    for(const [key,value] of Object.entries(values))inputs[key].value=value;
  }
  function update(){
    let valid=true;
    for(const box of boxes){
      const controls=fields(box);
      const {stats}=read(box),total=Object.values(stats).reduce((sum,n)=>sum+n,0);
      const style=logic.fighterArchetypeFromStats(stats);
      for(const k of keys)controls[k].previousElementSibling.textContent=stats[k];
      controls.build.value=builds.preset(stats);
      box.querySelector('output').textContent=style?style+' · 20/20':total+'/20 · '+(total>20?'Remove ':'Add ')+Math.abs(20-total);
      if(!style)valid=false;
    }
    form.querySelector('button').disabled=!valid;
    output.hidden=true;
    form.querySelector('button').textContent='Simulate 100 fights';
    status.textContent='';
    if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);
  }
  function show(seed,focus){
    const corners=boxes.map(read),[blue,red]=run(corners,seed);
    const title=output.querySelector('h2');
    title.textContent=blue.wins===red.wins?'Even split · 50 wins each':(blue.wins>red.wins?'Blue':'Red')+' won '+Math.max(blue.wins,red.wins)+' of 100 fights';
    output.querySelector('.split').style.setProperty('--blue',blue.wins+'%');
    for(const row of output.querySelectorAll('[data-result]')){
      const key=row.dataset.result;
      row.cells[1].textContent=blue[key]+(key==='wins'?'%':'');
      row.cells[2].textContent=red[key]+(key==='wins'?'%':'');
    }
    history.replaceState(null,'','#'+encode(corners,seed));
    status.textContent='';
    output.hidden=false;
    form.querySelector('button').textContent='Simulate 100 more fights';
    if(focus){
      title.focus({preventScroll:true});
      output.scrollIntoView({block:'nearest'});
    }
    root.gtag?.('event',focus?'matchup_run':'matchup_replay');
  }
  share.onclick=async()=>{
    const url=location.href;
    try{
      if(navigator.share)await navigator.share({title:'Cage Grind',text:output.querySelector('h2').textContent,url});
      else{await navigator.clipboard.writeText(url);status.textContent='Matchup link copied.'}
    }catch(error){if(error.name!=='AbortError')status.textContent='Copy this link: '+url}
  };
  rules.ready.then(()=>{
    // Keep both corners aligned when the compact editor opens.
    const editors=boxes.map(box=>box.querySelector('details'));
    const compact=matchMedia('(max-width:620px)').matches;
    for(const editor of editors){
      editor.open=!compact;
      editor.ontoggle=()=>{for(const other of editors)other.open=editor.open};
    }
    boxes.forEach(box=>box.addEventListener('input',event=>{
      if(event.target.name==='build')apply(box,builds.presets[event.target.value]);
      update();
    }));
    form.onsubmit=event=>{event.preventDefault();show(crypto.getRandomValues(new Uint32Array(1))[0],true)};
    const shared=decode(location.hash.slice(1));
    if(shared)shared.corners.forEach(({stats,plan},i)=>apply(boxes[i],{...stats,...plan}));
    update();
    if(shared){
      if(shared.corners.some(c=>builds.preset(c.stats)==='custom'))editors.forEach(e=>e.open=true);
      show(shared.seed,false);
      output.scrollIntoView({block:'nearest'});
    }
  });
})(globalThis);
