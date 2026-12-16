(function(root){
  'use strict';
  const logic=typeof module==='object'?require('./game-logic.js'):root.CAGE_LOGIC;
  const number=value=>Number.isSafeInteger(value)&&value>=0?value:0;
  const nameKey=value=>String(value||'').replace(/^@/,'').toLowerCase();
  const day=86400000;
  const tasks={
    double:['Win two bouts',2], rounds:['Complete three bouts',3], variety:['Beat two different fighters',2],
    fast:['Win with Fast pace',1],slow:['Win with Slow pace',1],
    aggressive:['Win with Aggressive offense',1],conservative:['Win with Conservative offense',1],
    adapt:['Win with Adapt',1],stick:['Win with Stick to Style',1],
    finish:['Win by KO, TKO or submission',1],cards:['Win by decision',1],
    edge:['Beat a higher-rated opponent',1],early:['Win before round three',1],
    tour:['Beat ten different fighters',10],closer:['Earn four finishes',4],
    technique:['Win twice by submission',2],distance:['Win three decisions',3],
    momentum:['Win eight bouts',8],mix:['Win with four different plans',4]
  };
  const daily=[['double','rounds','variety'],['fast','slow','aggressive','conservative','adapt','stick'],['finish','cards','edge','early']];
  const weekly=[['tour','momentum','mix'],['closer','technique','distance']];

  // Calendar arithmetic stays on local dates even across daylight saving changes.
  function period(date,weeklyMode){
    const serial=Date.parse(date+'T00:00:00Z')/day;
    const monday=serial-(serial+3)%7;
    return weeklyMode?{key:new Date(monday*day).toISOString().slice(0,10),index:Math.floor(monday/7)}:{key:date,index:serial};
  }
  function board(saved,date,weeklyMode){
    const {key,index}=period(date,weeklyMode),groups=weeklyMode?weekly:daily;
    const current=saved?.key===key?saved:{};
    const swap=!weeklyMode&&Number.isInteger(current.swap)&&daily[current.swap]?current.swap:-1;
    const goals=groups.map((pool,i)=>{
      const id=pool[(index+i+(swap===i?1:0))%pool.length], [label,target]=tasks[id];
      const old=current.goals?.[i]?.id===id?current.goals[i]:{};
      const unique=['tour','variety','mix'].includes(id);
      const seen=unique&&Array.isArray(old.seen)?[...new Set(old.seen.filter(v=>typeof v==='string'&&v.length<=140))].slice(0,target):[];
      return {id,label,target,seen,count:unique?seen.length:Math.min(target,number(old.count))};
    });
    return {key,swap,goals};
  }
  function normalize(saved,date=logic.localDateKey()){
    return {daily:board(saved?.daily,date,false),weekly:board(saved?.weekly,date,true),
      dailyDone:number(saved?.dailyDone),weeklyDone:number(saved?.weeklyDone),
      defenses:number(saved?.defenses),lastTitle:number(saved?.lastTitle),
      million:saved?.million===true,
      recent:Array.isArray(saved?.recent)?saved.recent.filter(v=>typeof v==='string'&&v.length<=64).slice(-120):[]};
  }
  function reroll(progress,index,date){
    const current=progress.daily,goal=current.goals[index];
    if(current.key!==date||current.swap!==-1||!goal||goal.count>=goal.target)return false;
    progress.daily=board({...current,swap:index},date,false);
    return true;
  }
  function credit(progress,event){
    const {id,won,forfeited,lower,opponent,method,round,plan={},edge}=event;
    if(!id||progress.recent.includes(id)||forfeited||lower)return [];
    progress.recent=[...progress.recent.slice(-119),id];
    const finish=/KO|SUBMISSION/i.test(method),cards=/DECISION/i.test(method);
    const match={rounds:true,double:won,momentum:won,variety:opponent,tour:opponent,
      finish,closer:finish,technique:/SUBMISSION/i.test(method),cards,distance:cards,edge,
      early:finish&&round>0&&round<3,mix:[plan.pace,plan.offense,plan.tactics].join('/'),
      [plan.pace]:true,[plan.offense]:true,[plan.tactics]:true};
    const completed=[];
    for(const group of ['daily','weekly']){
      for(const task of progress[group].goals){
        const value=match[task.id];
        if(!value||(!won&&task.id!=='rounds')||task.count>=task.target)continue;
        if(typeof value==='string'){
          if(task.seen.includes(value))continue;
          task.seen.push(value);
        }
        if(++task.count===task.target){
          progress[group+'Done']++;
          completed.push({group,label:task.label,aura:group==='daily'?1:3});
        }
      }
    }
    return completed;
  }
  function titleResult(state,pending,official){
    const goals=state.careerGoals;
    if(official.outcome!=='win'||!goals||goals.lastTitle===pending.challengeId)return;
    state.hasHeldWorldTitle=true;
    if(pending.mode==='defense')goals.defenses++;
    goals.lastTitle=pending.challengeId;
  }

  function story(bouts){
    const last=bouts.at(-1),prior=bouts.at(-2),wins=bouts.filter(b=>b.won).length,losses=bouts.length-wins;
    let label='First meeting',line=last.won?'You took the opener.':'They took the opener. A rematch could even the series.';
    if(bouts.filter(b=>b.title).length>=2&&bouts.some(b=>b.title&&b.won)&&bouts.some(b=>b.title&&!b.won)){
      label='Legendary rivalry';line='Both fighters have won a title bout in this series.';
    }else if(bouts.length>=3&&bouts.slice(-3).every(b=>b.won)){
      label='Complete domination';line='You won the last three meetings.';
    }else if(!last.won&&prior&&!prior.won){
      label='Your kryptonite';line='Back-to-back losses. Change your plan for the rematch.';
    }else if(wins===losses){
      label='Settle the score';line=last.won&&/KO/i.test(prior?.method)?'Redemption after a knockout loss. The next win breaks the tie.':'The series is level. The next win breaks the tie.';
    }else if(last.won&&prior&&!prior.won){
      label='Redemption';line=/KO/i.test(prior.method)?'You avenged a knockout loss.':'You got one back after the last loss.';
    }else if(prior){
      label=wins>losses?'In control':'Chasing the series';line=last.won?'You took the latest meeting.':'They took the latest meeting.';
    }
    return {label,line,wins,losses,bouts,name:last.opponent};
  }
  function series(history){
    const groups=new Map(),aliases=new Map();
    for(const b of history){
      if(!b.opponentId)continue;
      const name=nameKey(b.opponent),id=b.opponentId;
      aliases.set(name,aliases.has(name)&&aliases.get(name)!==id?null:id);
    }
    for(const b of history){
      const name=nameKey(b.opponent),key=b.opponentId||aliases.get(name)||'name:'+name;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(b);
    }
    return [...groups].map(([key,bouts])=>({key,...story(bouts)})).sort((a,b)=>b.bouts.at(-1).date-a.bouts.at(-1).date);
  }
  function matches(rival,opponent){
    return rival.key===opponent.sourceProfileId||rival.key===opponent.key||
      (rival.key.startsWith('name:')&&rival.key==='name:'+nameKey(opponent.networkHandle||opponent.name));
  }
  function legacy(state,collected,total,retiring=false){
    const g=state.careerGoals;
    const awards=[
      ['Pro wins',number(state.wins)*10],['Daily goals',g.dailyDone*5],['Weekly goals',g.weeklyDone*25],
      ['World champion',state.hasHeldWorldTitle?500:0],['Title defenses',g.defenses*150],
      ['20 straight wins',state.bestStreak>=20?250:0],['Million followers',g.million||state.fans>=1000000?300:0],
      ['Full gear collection',total>0&&collected===total?250:0],
      ['Retire 25–0 or better',retiring&&state.wins>=25&&!state.losses?1000:0]
    ];
    return {score:awards.reduce((n,[,value])=>n+value,0),awards};
  }
  function honor(score){
    if(score>=2000)return 'Immortal';
    if(score>=1000)return 'Legend';
    if(score>=500)return 'Headliner';
    if(score>=100)return 'Veteran';
    return 'Debut';
  }
  const hallKey='cage-grind-hall-v1';
  function readHall(storage){
    const raw=storage.getItem(hallKey);
    const cards=raw===null?[]:JSON.parse(raw);
    if(!Array.isArray(cards))throw Error('Invalid Hall of Fame');
    return cards.filter(c=>typeof c?.name==='string'&&Number.isSafeInteger(c.score)&&Number.isFinite(c.date));
  }
  function archive(storage,state,collected,total){
    const previous=storage.getItem(hallKey),hall=readHall(storage);
    const {name,fighterAvatar,wins,losses,bestStreak,level}=state;
    const card={name,nickname:state.nickname||'',fighterAvatar,wins,losses,bestStreak,level,date:Date.now(),...legacy(state,collected,total,true)};
    // Write before posting retirement so a full device cannot erase the career.
    storage.setItem(hallKey,JSON.stringify([card,...hall.filter(c=>nameKey(c.name)!==nameKey(name))]));
    return ()=>previous===null?storage.removeItem(hallKey):storage.setItem(hallKey,previous);
  }
  const api={normalize,reroll,credit,titleResult,series,matches,legacy,honor,archive,readHall};
  root.CAGE_CAREER=api;
  if(typeof module==='object')module.exports=api;
})(globalThis);
