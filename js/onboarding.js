(function(root){
  'use strict';
  const presets={
    striker:{power:7,speed:6,chin:4,cardio:3},
    balanced:{power:5,speed:5,chin:5,cardio:5},
    grappler:{power:4,speed:3,chin:6,cardio:7}
  };
  function draftStats(raw){
    const keys=Object.keys(presets.balanced);
    if(!keys.every(key=>Number.isInteger(raw?.[key])&&raw[key]>=2&&raw[key]<=8))return null;
    if(keys.reduce((sum,key)=>sum+raw[key],0)>20)return null;
    return Object.fromEntries(keys.map(key=>[key,raw[key]]));
  }
  function preset(stats){
    return Object.keys(presets).find(id=>Object.keys(presets[id]).every(key=>stats?.[key]===presets[id][key]))||'custom';
  }
  function restore(raw,s){
    if(!s.fighterAvatar||!raw||typeof raw!=='object')return null;
    const choice=['pressure','control'].includes(raw.choice)?raw.choice:'';
    if(!s.nameLocked&&s.wins+s.losses===0){
      if(raw.stage==='contract'&&choice&&/^[0-9a-f-]{36}$/i.test(raw.resultId)){
        return {stage:'contract',choice,resultId:raw.resultId};
      }
      return {stage:raw.stage==='offer'?'offer':'plan'};
    }
    if(s.nameLocked&&s.wins>=1){
      const stage=s.wins+s.losses===1&&['signed','pack'].includes(raw.stage)?raw.stage:'active';
      return {stage,choice,drop:typeof raw.drop==='string'?raw.drop:'',upgrade:!!raw.upgrade&&s.attributePoints>0&&s.wins+s.losses===1};
    }
    return null;
  }
  function plan(choice){
    return choice==='control'?{pace:'slow',offense:'conservative',tactics:'adapt'}:{pace:'fast',offense:'aggressive',tactics:'stick'};
  }
  function comeback(f){
    if(f.winner!=='player')return false;
    return !!f.lastChanceLanded||f.rounds.slice(0,-1).some(r=>r.scoreP<r.scoreO);
  }
  const names=['The Giant Killer','The Survivor','Payback','The Finisher','The Closer','The Blitz',
    'The Hammer','The Anaconda','The Technician','The Phenom','The Chameleon','Iron Will'];
  function nickname(state){
    if(state.wins+state.losses<5)return '';
    if(names.includes(state.nickname))return state.nickname;
    const bouts=state.fightHistory.slice(0,5);
    if(bouts.length<5)return '';
    const wins=bouts.filter(b=>b.won);
    if(wins.filter(b=>b.upset).length>=2)return 'The Giant Killer';
    if(wins.filter(b=>b.comeback).length>=2)return 'The Survivor';
    const losses=new Set();
    for(const bout of bouts){
      if(!bout.opponentId)continue;
      if(!bout.won)losses.add(bout.opponentId);
      else if(losses.has(bout.opponentId))return 'Payback';
    }
    const knockouts=wins.filter(b=>/KO/i.test(b.method));
    const submissions=wins.filter(b=>/SUBMISSION/i.test(b.method));
    const stops=knockouts.concat(submissions);
    if(stops.length===5&&knockouts.length&&submissions.length)return 'The Finisher';
    if(stops.filter(b=>b.round===3).length>=2)return 'The Closer';
    if(stops.filter(b=>b.round===1).length>=3)return 'The Blitz';
    const counts=[
      {name:'The Hammer',count:knockouts.length},
      {name:'The Anaconda',count:submissions.length},
      {name:'The Technician',count:wins.filter(b=>/DECISION/i.test(b.method)).length}
    ].sort((a,b)=>b.count-a.count);
    if(counts[0].count>=3)return counts[0].name;
    if(wins.length===5)return 'The Phenom';
    if(counts.every(c=>c.count>0))return 'The Chameleon';
    if(counts[0].count>=2&&counts[0].count>counts[1].count)return counts[0].name;
    return 'Iron Will';
  }
  function nextOpponents(options,rating){
    const total=o=>o.power+o.speed+o.chin+o.cardio;
    const sorted=options.filter(o=>!o.selfProfile&&!o.globalChampionship&&!o.rookieShowcase&&!o.firstContract)
      .sort((a,b)=>Math.abs(total(a)-rating)-Math.abs(total(b)-rating));
    const rows=[];
    for(const [label,accept] of [['Favorable',gap=>gap<0],['Even',gap=>gap===0],['Underdog',gap=>gap>0]]){
      const match=sorted.find(o=>accept(total(o)-rating));
      if(match)rows.push({label,opponent:match});
    }
    return rows;
  }
  const api={presets,preset,draftStats,restore,plan,comeback,nickname,nextOpponents};
  if(typeof module==='object')module.exports=api;
  root.CAGE_ONBOARDING=api;
})(globalThis);
