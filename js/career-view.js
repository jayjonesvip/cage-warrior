(function(root){
  'use strict';
  function create({$,escapeHtml:esc,avatars,career,readState,gear,roster,save,today,inspect,notice}){
    const hub=$('#careerHub'),panel=$('#careerPanel');
    let view='goals',weekly=false,swapping=false,rendered='',period='',rivals=[];
    function cards(){
      try{
        const hall=career.readHall(localStorage).filter(c=>c.name!==readState().name);
        return hall.sort((a,b)=>b.score-a.score).map(c=>{
          const avatar=avatars.find(a=>a.id===c.fighterAvatar);
          const badges=Array.isArray(c.awards)?c.awards.filter(a=>Array.isArray(a)&&a[1]>0).map(a=>esc(a[0])).join(' · '):'';
          return `<article class="hall-card">
            ${avatar?'<img src="'+esc(avatar.asset)+'" alt="">':''}
            <div><small>${career.honor(c.score).toUpperCase()} · ${esc(new Date(c.date).toLocaleDateString())}</small>
            <strong>${esc(c.name)}</strong>${c.nickname?'<small>“'+esc(c.nickname)+'”</small>':''}
            <span>${esc(c.wins)}–${esc(c.losses)} · Level ${esc(c.level)} · Best streak ${esc(c.bestStreak)}</span></div>
            <b>${esc(c.score.toLocaleString())}<small>LEGACY</small></b>
            ${badges?'<p>'+badges+'</p>':''}</article>`;
        }).join('');
      }catch(e){return '<p class="hub-note">Hall of Fame unavailable. Check browser storage.</p>'}
    }
    const savedCards=cards();
    $('#landingHall').hidden=!savedCards;
    $('#landingHallCards').innerHTML=savedCards;
    function goals(progress){
      const {goals,swap}=weekly?progress.weekly:progress.daily;
      const done=goals.filter(g=>g.count===g.target).length;
      return `<div class="goal-head">
        <h3>${weekly?'Weekly':'Daily'} challenges <span>${done}/${goals.length}</span></h3>
        <button type="button" data-period>${weekly?'Daily':'Weekly'} <span aria-hidden="true">›</span></button></div>
        <div class="goal-list">${goals.map(({label,count,target},idx)=>{
          const complete=count===target;
          return `<div class="goal-row${complete?' earned':''}">
            <span class="goal-check" aria-hidden="true">${complete?'✓':String(idx+1).padStart(2,'0')}</span>
            <div><b>${esc(label)}</b><div class="goal-line"><i style="width:${100*count/target}%"></i></div></div>
            <span class="goal-count">${count}/${target}</span>
            ${swapping&&!complete?`<button type="button" data-swap="${idx}" aria-label="Replace ${esc(label)}">Swap</button>`:
                `<strong>${complete?'Done':'+'+(weekly?3:1)+' Aura'}</strong>`}
          </div>`;
        }).join('')}</div>
        <div class="goal-foot">
          <p>${swapping?'Choose one unfinished goal to replace. Its progress will reset.':
            'Fight at your level or higher. No forfeits.<br>Auto-awarded up to 100 Aura. Resets '+(weekly?'Monday.':'at midnight.')}</p>
          ${weekly?'':swap>=0?'<span>Reroll used</span>':done===goals.length?'<span>All done</span>':
            `<button type="button" data-reroll>${swapping?'Cancel':'↻ Reroll · 1'}</button>`}
        </div>`;
    }
    function rivalPanel(state){
      rivals=career.series(state.fightHistory).filter(r=>r.bouts.length>1||r.losses);
      return `<div class="goal-head"><h3>Rivalries <span>${rivals.length}</span></h3><small>YOUR W–L</small></div>
        ${rivals.length?rivals.map((r,i)=>`<details class="rival-card">
          <summary><div><small>${esc(r.label)}</small><strong>${esc(r.name)}</strong></div><b>${r.wins}–${r.losses}</b></summary>
          <p>${esc(r.line)}</p>
          ${[...r.bouts].reverse().map(b=>`<div class="rival-bout"><b class="${b.won?'won':'lost'}">${b.won?'W':'L'}</b>
            <span>${b.title?'Title · ':''}${esc(b.method)}${b.round?' · R'+b.round:''}</span><time>${esc(new Date(b.date).toLocaleDateString())}</time></div>`).join('')}
          ${roster().some(o=>career.matches(r,o))?
            '<button type="button" data-rival="'+i+'">View matchup →</button>':
            '<p class="hub-note">Currently off the roster</p>'}</details>`).join(''):
          '<p class="hub-empty">Meet an opponent twice or lose a bout to start a rivalry. Your results and rematch stories will appear here.</p>'}
        <p class="hub-note">Based on your last 200 saved bouts. Rematches follow normal booking rules.</p>`;
    }
    function legacyPanel(state){
      const {score,awards}=career.legacy(state,...gear());
      return `<div class="legacy-banner"><div><small>LEGACY SCORE · ${career.honor(score).toUpperCase()}</small>
        <strong>${score.toLocaleString()}</strong></div><div>Best streak <b>${state.bestStreak}</b><br>Defenses <b>${state.careerGoals.defenses}</b></div></div>
        <details class="legacy-details"><summary>How you earned it</summary>
        ${awards.map(([name,value],i)=>`<div><span>${esc(name)}</span><b>${value?'+'+value:['10 per win','5 each','25 each','500 pts','150 each','250 pts','300 pts','250 pts','1,000 pts'][i]}</b></div>`).join('')}
        <p class="hub-note">Defense credit starts with confirmed defenses in this update. Legacy points never change fight odds.</p></details>
        <h3>Hall of Fame</h3>
        ${savedCards||'<p class="hub-empty">Your first retired fighter will take this spot. A new career starts with fresh stats and gear.</p>'}
        <p class="hub-note">Retired cards stay in this browser. Clearing site data removes them.</p>`;
    }
    function render(){
      const state=readState();
      if(!state.nameLocked)return;
      if(period!==state.careerGoals.daily.key){period=state.careerGoals.daily.key;swapping=false}
      hub.querySelectorAll('[data-career-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.careerView===view)));
      const html=view==='goals'?goals(state.careerGoals):view==='rivals'?rivalPanel(state):legacyPanel(state);
      if(rendered===html)return;
      rendered=html;panel.innerHTML=html;
    }
    function preview(opponent){
      const rival=career.series(readState().fightHistory).find(r=>career.matches(r,opponent));
      const box=$('#rivalPreview');
      box.hidden=!rival;
      box.textContent=rival?`${rival.label} · You ${rival.wins}–${rival.losses} · ${rival.line}`:'';
    }
    hub.addEventListener('click',event=>{
      const b=event.target.closest('button');
      if(!b)return;
      const data=b.dataset;
      let focus='';
      if(data.careerView){view=data.careerView;swapping=false}
      if(b.hasAttribute('data-period')){weekly=!weekly;swapping=false;focus='[data-period]'}
      if(b.hasAttribute('data-reroll')){swapping=!swapping;focus=swapping?'[data-swap]':'[data-reroll]'}
      if(data.swap!==undefined&&swapping){
        swapping=false;
        const state=readState();
        if(career.reroll(state.careerGoals,Number(data.swap),today())){
          save();notice('NEW GOAL · '+state.careerGoals.daily.goals[Number(data.swap)].label);
        }
        focus='[data-period]';
      }
      if(data.rival!==undefined){
        const rival=rivals[Number(data.rival)],opponent=roster().find(o=>career.matches(rival,o));
        if(opponent)inspect(opponent);
        else notice('This opponent is no longer on the available roster.');
        return;
      }
      render();
      if(focus)panel.querySelector(focus)?.focus({preventScroll:true});
    });
    return {render,preview};
  }
  root.CAGE_CAREER_VIEW={create};
})(globalThis);
