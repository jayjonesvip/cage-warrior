// Desktop-only presentation. The career, roster, booking and feed remain owned by game.js.
(function(root){
  'use strict';

  function directory({profiles,usernames,sponsors,fighters,ownName,ownId,activeCount}){
    const seen=new Set([ownName.toLowerCase()]);
    function unique(names){
      return names.filter(Boolean).map(name=>'@'+name.replace(/^@/,'')).filter(name=>{
        const key=name.slice(1).toLowerCase();
        if(!key||seen.has(key))return false;
        seen.add(key);
        return true;
      });
    }
    const others=fighters.filter(p=>p.id!==ownId&&p.handle&&p.handle.toLowerCase()!==ownName.toLowerCase());
    const accounts={
      Fighters:unique(others.map(p=>p.handle)),
      Brands:unique(sponsors),
      'Cage Grind accounts':unique(Object.values(profiles).map(p=>p.handle)),
      'Fans & critics':unique(Object.values(usernames).flat())
    };
    // The ranked response is paginated. Only the human count can exceed the loaded list.
    const extra=Math.max(0,activeCount-1-others.filter(p=>!p.seeded).length);
    return {accounts,extra,total:seen.size-1+extra};
  }

  // Count only the exchanges already shown. Quick Sim computes the whole fight up front.
  function recordExchange(round,item){
    if(item.type==='roundStart'){
      const empty=()=>({attempts:0,landed:0,takedowns:0,knockdowns:0});
      return {player:empty(),opp:empty(),scripted:item.scripted};
    }
    if(item.type!=='action'||!item.move||!round?.[item.side])return round;
    const side=round[item.side];
    side.attempts++;
    if(item.landed){
      side.landed++;
      if(item.move==='takedown')side.takedowns++;
      if(item.big)side.knockdowns++;
    }
    return round;
  }

  function create(options){
    const {$,$$,esc,read,roster,portrait,stat,available,rewards,nav,preview,book,filter,energyCost}=options;
    const media=root.matchMedia('(min-width: 1100px)');
    const active=()=>media.matches&&!!$('#desktopHome')&&!$('#app').classList.contains('career-setup');
    const attributes=['power','speed','chin','cardio'];
    const colors=['#ff8d7d','#ffd269','#bf9cff','#66e4ad'];
    let selected='',posts=[],network=null,previousHome='';
    const bar=(v,max,color='var(--blue)')=>`<div class="bar"><i style="width:${100*v/max}%;--bar:${color}"></i></div>`;
    const avatar=src=>`<span class="avatar"><img src="${esc(src)}" alt=""></span>`;
    const name=o=>o.networkHandle||o.name;
    const meta=o=>`Level ${o.tier} &nbsp; · &nbsp; ${esc(o.tag||o.tendency)} &nbsp; · &nbsp; ${o.wins}–${o.losses}`;
    function series(o){
      if(o.globalChampionship)return 'World title';
      if(!o.rivalRecord)return o.network?'Ranked matchup':'Cage Circuit';
      const [wins,losses]=o.rivalRecord.split('–').map(Number);
      return (wins===losses?'Series tied ':wins>losses?'You lead ':'You trail ')+o.rivalRecord;
    }
    const panel=(title,action,body)=>`<section class="panel pad"><div class="head spread"><h2>${title}</h2>${action}</div>${body}</section>`;
    const link=(text,action)=>`<button type="button" class="link" data-desk="${action}">${text} →</button>`;
    const inspect=(o,content,cls)=>`<button type="button" class="${cls}" data-scout="${esc(o.key)}">${content}</button>`;
    function advice(o){
      if(o.speed>stat('speed')&&o.power<stat('power'))return 'They’re quicker, but you hit harder. Let them throw first and catch them on the way out.';
      if(o.cardio>stat('cardio'))return 'They’ve got the better gas tank. Start slow and save something for the third round.';
      if(o.chin<stat('power')&&o.speed<=stat('speed'))return 'You have the power to test that chin. Look for a clean opening and go for the finish.';
      if(o.power>stat('chin'))return 'Respect their power. Keep your guard up and take the safer shots.';
      return o.tendency==='grappler'?'Watch for the takedown. Make them work to close the distance.':'Keep moving after you throw. Don’t give them a clean counter.';
    }
    function coach(o){
      return `<div class="advice"><img src="assets/icons/coach-vega.png?v=2.7.246" alt=""><div><span class="cap blue">Coach Vega</span><p>${advice(o)}</p></div></div>`;
    }
    function home(state,rivals){
      const {daily}=state.careerGoals;
      const recent=state.fightHistory.slice(-3).reverse();
      const featured=posts.find(p=>options.incoming(p)&&roster().some(o=>o.sourceProfileId===p.profileId));
      const o=(featured&&roster().find(o=>o.sourceProfileId===featured.profileId))||rivals[0]||
        roster().find(f=>f.network&&f.tier===state.level&&available(f))||roster().find(available)||roster()[0];
      const label=featured?'Fighter callout':o?.rivalRecord?'Rivalry':'Matchup to watch';
      const matchup=o?`<section class="rival panel pad">
        <img class="character" src="${esc(portrait(o))}" alt="">
        <span class="cap gold">${label}</span><h2 title="${esc(name(o))}">${esc(name(o))}</h2>
        <small>${meta(o)}</small><div><span class="series">${esc(series(o))}</span></div>
        <div class="bottom"><p>${featured?esc(featured.text):advice(o)}</p>
          ${featured?`<button type="button" class="btn wide" data-desk="challenge" data-post="${esc(featured.id)}">Review callout →</button>`:inspect(o,'Review matchup →','btn wide')}
        </div></section>`:panel('Next fight','',link('Browse opponents','fight'));
      const numbers=[[state.wins+'–'+state.losses,'Pro record'],[state.winStreak,'Win streak'],[$('#auraText').textContent,'Aura']];
      const max=Math.max(20,...attributes.map(stat));
      const stats=attributes.map((k,i)=>`<div><div class="spread"><span class="cap">${k}</span>
        <b class="stat" style="color:${colors[i]}">${stat(k)}</b></div>${bar(stat(k),max,colors[i])}</div>`).join('');
      const goals=daily.goals.map(g=>`<div class="quest flex">
        <span class="${g.count>=g.target?'green':'muted'}">${g.count>=g.target?'✓':'○'}</span>
        <div>${esc(g.label)} ${g.target>1?`<small>${g.count}/${g.target}</small>`:''}</div><span class="cap gold">+1 Aura</span></div>`).join('');
      const fights=recent.map(b=>{
        const f=roster().find(item=>b.opponentId?(item.sourceProfileId||item.key)===b.opponentId:name(item)===b.opponent);
        const row=`${f?avatar(portrait(f)):''}<b>${esc(b.opponent)}</b><span class="tag ${b.won?'':'loss'}">${b.won?'W':'L'} · ${esc(b.method.replace('DECISION','DEC').replace('SUBMISSION','SUB'))}</span>`;
        return f?inspect(f,row,'recent flex wide'):`<button type="button" data-desk="history" class="recent flex wide">${row}</button>`;
      }).join('');
      const feed=posts.slice(0,3).map(p=>`<article class="post">
        ${p.avatarAsset?avatar(p.avatarAsset):`<span class="avatar initials">${esc(String(p.author||'?').slice(0,2))}</span>`}
        <div><div class="flex"><b>${esc(p.author)}</b><time>${esc(options.age(p))}</time></div>
        <p>${options.postText(p)}</p></div></article>`).join('');
      const content=`<div class="grid">
        <section class="banner panel"><img class="heroart" src="${esc($('#heroFighterArt').src)}" alt="">
          <div class="heroContent"><div class="eyebrow">Level ${state.level} &nbsp; / &nbsp; ${esc($('#homeStyleText').textContent)} &nbsp; / &nbsp; ${esc($('#homeCityText').textContent)}</div>
          <h1 title="${esc(state.name)}">${esc(state.name)}</h1><div class="nick">${esc($('#homeNickname').textContent||$('#rankText').textContent)}</div>
          <div class="heroNums">${numbers.map(([v,k])=>`<div><b>${v}</b><span class="cap">${k}</span></div>`).join('')}</div>
          <div class="flex"><button type="button" class="btn primary" data-desk="fight">Find a fight →</button>${options.sponsor()}</div></div>
        </section>${matchup}</div>
        <div class="grid lower"><div class="stack">
          ${panel('Attributes',link(state.attributePoints?'Spend '+state.attributePoints+' point'+(state.attributePoints===1?'':'s'):'Train','gym'),`<div class="stats">${stats}</div>`)}
          <div class="goals">${panel('Daily goals',link('Goals','goals'),goals)}
          ${panel('Recent fights',link('History','history'),fights||'<p class="muted">Your last three results will appear here.</p>')}</div></div>
          <section class="panel pad sidefeed"><div class="spread head"><h2>Cage Feed</h2>${link('View all','feed')}</div>
          ${feed||'<p class="muted">Your feed will fill up as your career gets going.</p>'}</section>
        </div>`;
      if(content!==previousHome){
        $('#desktopHome').innerHTML=content;
        previousHome=content;
        fitNames();
      }
    }
    function fitNames(){
      const names=$$('.desk [title]').filter(el=>el.clientWidth);
      for(const title of names)title.style.fontSize='';
      for(const title of names){
        if(title.scrollWidth<=title.clientWidth)continue;
        const ratio=(title.clientWidth-6)/title.scrollWidth;
        const size=Math.floor(parseFloat(getComputedStyle(title).fontSize)*ratio)-1;
        title.style.fontSize=Math.max(17,size)+'px';
      }
    }

    function feed(state,rivals){
      if(!network)return;
      $('#desktopAccount').innerHTML=`<div class="account pad">
        <img src="${esc($('#heroFighterArt').src)}" alt=""><span class="cap blue">Level ${state.level}</span>
        <h2 title="${esc(state.name)}">${esc(state.name)}</h2><span class="gold">${esc($('#homeNickname').textContent||$('#rankText').textContent)}</span></div>`;
      const rows=rivals.slice(0,3).map(o=>inspect(o,`${avatar(portrait(o))}<span><b>${esc(name(o))}</b><small class="gold">${esc(series(o))}</small></span> ›`,'nemesis flex wide')).join('');
      const counts=Object.entries(network.accounts).map(([label,users])=>`<div class="spread count"><span>${label}</span><b>${users.length+(label==='Fighters'?network.extra:0)}</b></div>`).join('');
      $('#desktopNetwork').innerHTML=panel('Rivalries','',rows||'<p class="muted">A loss or a second bout starts a rivalry.</p>')+
        panel('Following','',counts+link('View accounts','directory'));
      $('#feedFollowingCount').textContent=network.total.toLocaleString();
      fitNames();
    }
    function showDirectory(){
      const dialog=$('#desktopDirectory');
      dialog.innerHTML=`<form method="dialog" class="spread"><h2>Following · ${network.total}</h2><button class="link">Close ×</button></form>
        ${Object.entries(network.accounts).map(([k,users])=>`<div class="category"><div class="cap blue">${k} · ${users.length}</div>
          <div>${users.map(n=>`<span>${esc(n)}</span>`).join('')}</div></div>`).join('')}
        ${network.extra?`<p>${network.extra} other fighter accounts haven’t loaded.</p>`:''}`;
      dialog.showModal();
    }

    function scout(o){
      const host=$('#desktopScout');
      if(selected!==o?.key)host.scrollTop=0;
      const old=$('#rosterRows .selected');
      if(old){old.classList.remove('selected');old.setAttribute('aria-pressed','false')}
      selected=o?.key||'';
      if(!o){host.innerHTML='<p class="muted pad">Select an opponent to compare attributes.</p>';return}
      const row=$$('#rosterRows [data-fight-key]').find(b=>b.dataset.fightKey===selected);
      if(row){row.classList.add('selected');row.setAttribute('aria-pressed','true')}
      const max=Math.max(20,...attributes.flatMap(k=>[stat(k),o[k]]));
      const {xp,points,xpNote}=rewards(o);
      const stats=attributes.map(k=>`<div class="duel">
        <div class="stat-number">${stat(k)}${bar(stat(k),max)}</div>${k.toUpperCase()}
        <div class="stat-number">${bar(o[k],max,'#ff8173')}${o[k]}</div></div>`).join('');
      const reason=options.lock(o);
      const message=reason||`Uses up to ${energyCost} energy and commits you to the fight.`;
      const title=o.globalChampionship?(o.championDefense?'Defend title':'Fight for title'):'Book fight';
      host.innerHTML=`<div class="scout"><img class="character" src="${esc(portrait(o))}" alt="">
        <span class="cap">Scouting report</span><h2 title="${esc(name(o))}">${esc(name(o))}</h2>
        <small>${meta(o)}</small><div><span class="series">${esc(series(o))}</span></div></div>
        <div class="compare"><div class="spread"><strong class="blue">${esc(read().name)}</strong>
        ${link('Full profile','profile')}<strong class="red">${esc(name(o))}</strong></div>
        <div class="statrows">${stats}</div>${coach(o)}
        <div class="payout spread"><span class="cap">Win rewards</span>
        <span class="green">+${xp} XP &nbsp; · &nbsp; +${points} ATTRIBUTE PT${points===1?'':'S'}</span></div>
        ${xpNote?`<div class="cap gold">${esc(xpNote)}</div>`:''}
        <p class="cost">${esc(message)}</p>
        <button type="button" class="btn primary wide" data-desk="book" ${reason?'disabled':''}>${reason?'Unavailable':title+' & set plan →'}</button></div>`;
      fitNames();
    }
    const target=()=>roster().find(o=>o.key===selected);
    function update(){
      if(!active())return;
      $('#desktopAvatar').src=$('#heroFighterArt').src;
      if(options.screen()==='home')home(read(),options.rivals());
      if(options.screen()!=='fight')return;
      const rows=$$('#rosterRows [data-fight-key]');
      const row=rows.find(b=>b.dataset.fightKey===selected)||rows.find(b=>!b.classList.contains('locked'))||rows[0];
      scout(row&&roster().find(o=>o.key===row.dataset.fightKey));
      $$('#desktopFilters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===$('#rosterScope').value)));
    }
    function activate(event){
      if(!active())return;
      const button=event.target.closest('[data-scout],[data-desk],[data-scope]');
      if(!button)return;
      if(button.dataset.scope){
        $('#rosterScope').value=button.dataset.scope;
        filter();
      }else if(button.dataset.scout){
        const key=button.dataset.scout;
        selected=key;
        nav('fight');
        // A recent opponent can be beyond the first page of the rankings.
        const opponent=roster().find(o=>o.key===key);
        if(opponent&&selected!==key){
          selected=key;
          $('#rosterSearch').value=name(opponent);
          filter();
        }
        $('#rosterRows .selected')?.scrollIntoView({block:'nearest'});
      }else switch(button.dataset.desk){
        case 'history':
          $('.home-fight-history').open=true;
          $('.home-fight-history').scrollIntoView({block:'start'});break;
        case 'goals':
          $('[data-career-view="goals"]').click();
          $('#careerHub').scrollIntoView({block:'start'});break;
        case 'directory':showDirectory();break;
        case 'profile':if(target())preview(target());break;
        case 'challenge':{
          const post=posts.find(p=>String(p.id)===button.dataset.post);
          if(post)options.challenge(post.profileId,post.id);
          break;
        }
        case 'book':if(target()&&!options.lock(target()))book(target());break;
        default:nav(button.dataset.desk);
      }
    }
    function keys(event){
      if(!active()||event.altKey||event.metaKey||event.ctrlKey||!['ArrowUp','ArrowDown','Enter'].includes(event.key))return;
      if(!event.target.matches('#rosterSearch,[data-fight-key]'))return;
      const rows=$$('#rosterRows [data-fight-key]');
      if(!rows.length)return;
      event.preventDefault();
      if(event.key==='Enter'){
        // Keyboard confirmation opens the full profile before spending energy.
        const o=roster().find(o=>o.key===(event.target.dataset.fightKey||selected));
        if(o)preview(o);
        return;
      }
      const row=rows[rows.findIndex(b=>b.dataset.fightKey===selected)+(event.key==='ArrowUp'?-1:1)];
      if(row){
        scout(roster().find(o=>o.key===row.dataset.fightKey));
        if(event.target.tagName!=='INPUT')row.focus({preventScroll:true});
        row.scrollIntoView({block:'nearest'});
      }
    }
    let exchanges;
    function showExchanges(){
      const box=$('#roundExchanges');
      if(!box||!exchanges)return;
      const {player,opp}=exchanges;
      if(exchanges.scripted){box.replaceChildren();return}
      const metrics=[['Landed','landed'],['Attempts','attempts'],['Takedowns','takedowns'],['Knockdowns','knockdowns']];
      box.innerHTML='<h3>Round exchanges</h3><div class="spread cap"><span class="blue">You</span><span class="red">Opponent</span></div>'+
        metrics.map(([label,key])=>{
          const max=Math.max(player[key],opp[key],1);
          return `<div class="duel"><div class="stat-number">${player[key]}${bar(player[key],max)}</div>
            ${label}<div class="stat-number">${bar(opp[key],max,'#ff8173')}${opp[key]}</div></div>`;
        }).join('');
    }
    function mount(){
      if(!media.matches){
        if($('#desktopDirectory')?.open)$('#desktopDirectory').close();
        $$('[data-desktop-only]').forEach(el=>el.remove());
        ['role','tabindex','data-desk'].forEach(attr=>following.removeAttribute(attr));
        selected='';previousHome='';
        return;
      }
      function add(selector,html,position='beforeend'){
        $(selector).insertAdjacentHTML(position,html);
      }
      add('.home-career-scroll','<div data-desktop-only class="desk" id="desktopHome"></div>','afterbegin');
      add('.topbar','<img data-desktop-only id="desktopAvatar" alt="">');
      add('.roster-tools','<div data-desktop-only id="desktopFilters">'+
        Object.entries({all:'All fighters',tier:'My tier',rivals:'Rivals',available:'Available',circuit:'Circuit'}).map(([scope,title])=>
          `<button type="button" data-scope="${scope}">${title}</button>`).join('')+'</div>','afterbegin');
      add('#rosterScope','<option data-desktop-only value="rivals">Rivals</option>');
      add('.fight-ladder .page-help','<small id="desktopKeys" data-desktop-only>↑ ↓ Scout opponents &nbsp; · &nbsp; Enter opens profile</small>','beforebegin');
      add('.fight-ladder','<aside data-desktop-only class="desk panel" id="desktopScout" aria-label="Scouting report"></aside>','afterend');
      add('.feed-page-card','<section data-desktop-only class="desk" id="desktopAccount"></section><aside data-desktop-only id="desktopNetwork" class="desk stack"></aside>');
      add('body','<dialog class="desk" data-desktop-only id="desktopDirectory" aria-label="Following"></dialog>');
      add('#fightPlanHint','<div data-desktop-only class="desk" id="desktopCorner"></div>','afterend');
      add('#actionFeed','<aside data-desktop-only class="desk" id="roundExchanges"></aside>','afterend');
      showExchanges();
      following.dataset.desk='directory';
      following.setAttribute('role','button');
      following.tabIndex=0;
    }
    const following=$('#feedFollowingCount').parentElement;
    following.addEventListener('keydown',e=>{
      if(active()&&[' ','Enter'].includes(e.key)){e.preventDefault();showDirectory()}
    });
    $('#app').addEventListener('click',activate);
    $('.fight-ladder').addEventListener('keydown',keys);
    mount();
    const observer=root.ResizeObserver&&new ResizeObserver(fitNames);
    if(media.matches)observer?.observe($('.main'));
    $('#careerHub').addEventListener('click',event=>{
      if(active()&&event.target.closest('[data-swap]'))home(read(),options.rivals());
    });
    media.addEventListener('change',()=>{
      observer?.disconnect();
      mount();
      if(media.matches)observer?.observe($('.main'));
      options.resize();
    });
    return {
      active,update,scout,
      broadcast(item){
        if(item.type!=='roundStart'&&!item.move)return;
        exchanges=recordExchange(exchanges,item);
        if(media.matches)showExchanges();
      },
      social(items,accounts){
        posts=items;network=accounts;
        if(active()&&options.screen()==='feed')feed(read(),options.rivals());
        if(active()&&options.screen()==='home')home(read(),options.rivals());
      },
      refreshLock(){
        if(!active()||options.screen()!=='fight')return;
        const o=target();
        if(o&&Boolean(options.lock(o))!==$('[data-desk="book"]')?.disabled)scout(o);
      },
      corner(o){if(active())$('#desktopCorner').innerHTML=coach(o)}
    };
  }
  if(typeof module==='object')module.exports={create,directory,recordExchange};
  else root.CAGE_DESKTOP={create,directory};
})(globalThis);
