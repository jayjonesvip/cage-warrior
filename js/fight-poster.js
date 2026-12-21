// One fight snapshot and one drawing routine for mobile, desktop and the 4:5 PNG.
(function(root){
  'use strict';
  const gold='#ffda82',white='#f8fbff',blue='#8ddfff',coral='#ff9987';
  const titleFont='"Bebas Neue", Impact, sans-serif',smallFont='"Oswald", sans-serif';
  const count=n=>Math.max(0,Math.floor(Number(n)||0));
  function series(state,o,headToHead=[]){
    const id=o.sourceProfileId||o.key;
    const meetings=(state.fightHistory||[]).filter(b=>b.opponentId?b.opponentId===id:
      b.opponent&&b.opponent===(o.networkHandle||o.name));
    const last=meetings.at(-1);
    let wins=meetings.filter(b=>b.won).length,losses=meetings.length-wins;
    const shared=o.sourceProfileId&&Array.isArray(headToHead)&&headToHead.find(row=>row.fighter_id===state.socialProfileId&&row.opponent_id===id);
    // Select the most complete source. They describe overlapping bouts.
    for(const [w,l] of [[o.lossesToPlayer,o.winsVsPlayer],[shared?.wins,shared?.losses]]){
      if(count(w)+count(l)>wins+losses){wins=count(w);losses=count(l)}
    }
    return {wins,losses,lastLoss:last?!last.won:losses>0&&!wins};
  }

  function billing(state,bout,history){
    const {wins,losses,lastLoss}=series(state,bout.o,history);
    const total=wins+losses,score=!total?'':wins===losses?'SERIES TIED '+wins+'–'+losses:
      (wins>losses?'YOU LEAD ':'YOU TRAIL ')+wins+'–'+losses;
    const defending=bout.championshipBout?.player_is_champion??bout.o.championDefense;
    if(bout.o.globalChampionship)return [defending?'DEFEND THE THRONE':'FOR THE CROWN','WORLD CHAMPIONSHIP'];
    if(wins===1&&losses===1)return ['THE TRILOGY','SERIES TIED 1–1'];
    if(bout.feedChallengePostId)return ['TALK IS OVER',score||'CALLOUT ACCEPTED'];
    if(lastLoss)return ['REDEMPTION',score];
    if(total)return ['RUN IT BACK',score];
    const record=count(state.wins)+count(state.losses);
    if(!record||bout.o.rookieShowcase||(record===1&&state.fightHistory?.[0]?.opponent==='VasoJoseMX'))
      return ['THE DEBUT',record?'FIRST BOUT UNDER CONTRACT':'PRO DEBUT'];
    const strength=f=>['power','speed','chin','cardio'].reduce((n,key)=>n+count(f[key]),0);
    const gap=strength(bout.opp)-strength(bout.player);
    if(gap>=Math.max(4,Math.ceil(strength(bout.player)*.15)))return ['AGAINST THE ODDS','UNDERDOG CHALLENGE'];
    if(state.winStreak>=5)return ['UNSTOPPABLE?',state.winStreak+' STRAIGHT WINS'];
    return bout.o.network?['HEAD TO HEAD','ROSTER BOUT']:['CAGE CIRCUIT','UNRANKED PRO BOUT'];
  }

  function snapshot(state,bout,history,art){
    const [headline,strap]=billing(state,bout,history);
    const fighter=(name,record,tag,src)=>({name,wins:count(record.wins),losses:count(record.losses),tag,src});
    return {headline,strap,date:art.date,logo:art.logo,title:!!bout.o.globalChampionship,
      player:fighter(bout.player.name,state,state.nickname?'“'+state.nickname+'”':art.style,art.player),
      opponent:fighter(bout.opp.name,bout.o,bout.o.nickname?'“'+bout.o.nickname+'”':bout.o.tag,art.opponent)};
  }

  function outcome(poster,bout,method,official){
    const won=bout.winner==='player';
    const player={...poster.player},opponent={...poster.opponent};
    (won?player:opponent).wins++;
    (won?opponent:player).losses++;
    const decision=/DECISION/i.test(method);
    const finish=decision||bout.forfeited?method:method+' · ROUND '+bout.finishRound+' · '+bout.finishClock;
    const verdict=official?.heading||(poster.title?'CONFIRMING TITLE RESULT':won?'YOU WIN':'YOU LOSE');
    return {...poster,player,opponent,result:true,won,finish,verdict,confirmed:!poster.title||official?.outcome==='win'};
  }

  function draw(canvas,model,images,height,exporting=false){
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('Canvas unavailable');
    const w=360,h=height;
    canvas.width=1080;canvas.height=Math.round(h*3);
    ctx.scale(3,3);
    const {title,headline,strap,player,opponent,result,won}=model;
    const compact=h<500,ink=title?gold:white;
    const left=title?'#bd842b':'#158ace',right=title?'#865528':'#cd3929';
    function rect(fill,x=0,y=0,width=w,size=h){ctx.fillStyle=fill;ctx.fillRect(x,y,width,size)}
    function glow(x,y,r,color){
      const fill=ctx.createRadialGradient(x,y,0,x,y,r);
      fill.addColorStop(0,color);fill.addColorStop(1,'transparent');
      rect(fill);
    }
    function lettering(text,x,y,size,max,color=white,display=false,slant=false,spacing=1){
      ctx.save();ctx.translate(x,y);if(slant)ctx.transform(1,0,-.13,1,0,0);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
      ctx.font=display?size+'px '+titleFont:'600 '+size+'px '+smallFont;
      if('letterSpacing' in ctx)ctx.letterSpacing=spacing+'px';
      ctx.shadowColor='#000b';ctx.shadowBlur=8;ctx.shadowOffsetY=4;
      ctx.fillText(String(text||'').toUpperCase(),0,0,max);
      ctx.restore();
    }
    function rule(y,x1,x2,color){
      const fade=ctx.createLinearGradient(x1,0,x2,0);
      fade.addColorStop(0,'transparent');fade.addColorStop(1,color);
      rect(fade,Math.min(x1,x2),y,Math.abs(x2-x1),.75);
    }
    const top=exporting?40:20;
    const artTop=top+(compact?61:93);
    const bottom=h-(compact?138:178),artHeight=bottom-artTop+39;
    rect('#040810');
    glow(35,artTop+artHeight*.56,235,left);
    glow(330,artTop+artHeight*.56,222,right);
    ctx.save();ctx.lineWidth=.5;ctx.strokeStyle='#b0def81a';
    for(let x=-h;x<w+h;x+=19){
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+h*.54,h);ctx.moveTo(x,0);ctx.lineTo(x-h*.54,h);ctx.stroke();
    }
    ctx.restore();
    const shade=ctx.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#050912ed');shade.addColorStop(.35,'#09122405');
    shade.addColorStop(.5,'#090e1600');shade.addColorStop(.83,'#03060c');rect(shade);
    if(title){rect(gold,0,0,w,2);rect(gold,0,h-2,w,2)}
    if(exporting){
      ctx.drawImage(images.logo,146,6,68,34);
      lettering(model.date,66,22,10,111);
      lettering('LAS VEGAS, NV',294,22,10,111);
    }else{
      lettering(title?'MAIN EVENT':'MAIN CARD',55,top,11,92,ink);
      lettering('3 ROUNDS',312,top,11,74);
      rule(top,104,180,title?gold:blue);rule(top,265,180,title?gold:coral);
    }
    const heading=!result?headline:exporting?model.verdict.replace('YOU WIN','VICTORY').replace('YOU ARE WORLD CHAMPION','WORLD CHAMPION'):model.verdict;
    lettering(heading,180,top+(compact?26:42),compact?38:55,318,ink,true,true);
    const subtitle=result?headline:strap,subY=top+(compact?48:75);
    lettering(subtitle,180,subY,compact?11:13,210,gold,false,false,1.7);
    rule(subY,26,67,gold);rule(subY,334,293,gold);

    function portrait(img,side){
      const lit=!result||(side==='player')===won,flip=side==='opponent';
      const mid=flip?267:93;
      if(lit)glow(mid,artTop+artHeight*.43,148,result?'#ffe8a9ac':flip?'#ffae7970':'#71dbff91');
      if(!img)return;
      const scale=Math.min(artHeight/img.naturalHeight,305/img.naturalWidth);
      const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
      ctx.save();ctx.translate(mid,artTop+Math.max(0,artHeight-ih)*.86);
      if(flip)ctx.scale(-1,1);
      if(!lit){ctx.globalAlpha=.42;ctx.filter='grayscale(90%)'}
      // Keep the foreground silhouette opaque where the fighters overlap. Fade only into the billing below.
      const layer=document.createElement('canvas');layer.width=Math.ceil(iw*3);layer.height=Math.ceil(ih*3);
      const brush=layer.getContext('2d');
      // Round off the frame edge on wide portraits cropped at the elbow.
      if(!result&&!flip&&brush.roundRect){
        brush.beginPath();
        brush.roundRect(0,0,layer.width,layer.height,[0,0,{x:layer.width*.13,y:layer.height*.30},0]);
        brush.clip();
      }
      brush.drawImage(img,0,0,layer.width,layer.height);
      brush.globalCompositeOperation='destination-in';
      const bottomMask=brush.createLinearGradient(0,0,0,layer.height);
      bottomMask.addColorStop(.80,'black');bottomMask.addColorStop(1,'transparent');
      brush.fillStyle=bottomMask;brush.fillRect(0,0,layer.width,layer.height);
      ctx.drawImage(layer,-iw/2,0,iw,ih);ctx.restore();
    }
    if(!result||won){portrait(images.opponent,'opponent');portrait(images.player,'player')}
    else{portrait(images.player,'player');portrait(images.opponent,'opponent')}
    const shadow=ctx.createLinearGradient(0,bottom-45,0,bottom+52);
    shadow.addColorStop(0,'transparent');shadow.addColorStop(.52,'#03060c91');shadow.addColorStop(1,'#03060c');
    rect(shadow,0,bottom-45,w,h-bottom+45);

    const tag=f=>[f.tag,f.wins+'–'+f.losses].filter(Boolean).join('   |   ');
    if(result){
      const victor=won?player:opponent,other=won?opponent:player;
      const y=bottom+(compact?2:8);
      ctx.save();ctx.translate(180,y);ctx.rotate(-.045);
      rect('#090d15f5',-158,-15,316,30);rect(gold,-158,-15,316,1);rect(gold,-158,14,316,1);
      lettering('WINNER  ·  '+model.finish,0,0,14,296,gold);ctx.restore();
      lettering(victor.name,180,y+(compact?42:48),compact?36:47,330,white,true);
      lettering(tag(victor),180,y+(compact?61:77),13,320,gold);
      lettering('DEF.  '+other.name,180,y+(compact?82:103),15,320,'#bccdda');
    }else{
      const spacing=compact?1:1.33;
      lettering(tag(player),180,bottom+5,13,314,title?gold:blue);
      lettering(player.name,180,bottom+28*spacing,compact?30:36,328,white,true);
      lettering('VS',180,bottom+49*spacing,20,38,gold,true,true);
      rule(bottom+49*spacing,86,158,gold);rule(bottom+49*spacing,274,202,gold);
      lettering(opponent.name,180,bottom+70*spacing,compact?30:36,328,white,true);
      lettering(tag(opponent),180,bottom+91*spacing,13,314,title?gold:coral);
    }
    rect('#8bc4ed50',16,h-32,328,.7);
    if(exporting)lettering('CageGrind.com',180,h-15,15,288,gold,false,false,2);
    else lettering(model.date+'   •   CAGE GRIND ARENA   •   LAS VEGAS',180,h-16,10,326,'#d4dfef');
  }

  function loadImage(src){
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=()=>reject(Error('Poster art unavailable'));
      image.src=src;
    });
  }
  let active=null;
  function clear(){
    if(!active)return;
    active.observer?.disconnect();
    active.host.classList.remove('poster-ready');
    active.canvas.remove();
    active=null;
  }

  // Warm the PNG before the tap so mobile share sheets retain user activation.
  async function show(host,model,button){
    clear();
    const canvas=document.createElement('canvas');
    const job={host,model,canvas,button};
    active=job;
    button.disabled=true;
    const allowShare=!model.result||(model.won&&model.confirmed);
    button.hidden=!allowShare;
    try{
      const [player,opponent,logo]=await Promise.all([
        loadImage(model.player.src),loadImage(model.opponent.src),loadImage(model.logo),
        document.fonts?.load('40px '+titleFont),document.fonts?.load('600 12px '+smallFont)
      ]);
      if(job!==active)return;
      const images={player,opponent,logo};
      canvas.className='fight-poster-art';
      canvas.setAttribute('role','img');
      const record=f=>[f.name,f.tag,f.wins+' wins, '+f.losses+' losses'].filter(Boolean).join(', ');
      canvas.setAttribute('aria-label',[model.headline,model.strap,record(model.player),'versus',record(model.opponent),
        model.date,model.verdict,model.finish].filter(Boolean).join('. '));
      host.appendChild(canvas);
      host.classList.add('poster-ready');
      const redraw=()=>{
        if(job!==active||!canvas.clientWidth)return;
        const height=Math.max(320,Math.round(360*canvas.clientHeight/canvas.clientWidth));
        if(!job.drawn||canvas.height!==height*3){draw(canvas,model,images,height);job.drawn=true}
      };
      redraw();
      if(typeof ResizeObserver==='function'){
        job.observer=new ResizeObserver(redraw);
        job.observer.observe(canvas);
      }
      if(!allowShare)return;
      const exportCanvas=document.createElement('canvas');
      draw(exportCanvas,model,images,450,true);
      job.png=await new Promise(resolve=>exportCanvas.toBlob(resolve,'image/png'));
    }catch(error){
      if(job===active&&!job.drawn){job.observer?.disconnect();host.classList.remove('poster-ready');canvas.remove()}
      console.warn('Fight poster unavailable',error);
    }finally{
      if(job===active){
        button.disabled=false;
        if(!job.png&&!model.result)button.hidden=true;
      }
    }
  }

  async function share(button){
    const job=active;
    if(!job?.png||job.button!==button||button.disabled||button.hidden)return false;
    button.disabled=true;
    const fileName=job.model.result?'cage-grind-victory.png':'cage-grind-matchup.png';
    try{
      if(navigator.share&&navigator.canShare&&typeof File==='function'){
        const files=[new File([job.png],fileName,{type:'image/png'})];
        if(navigator.canShare({files})){
          await navigator.share({files,title:'Cage Grind · '+job.model.headline});
          return 'shared';
        }
      }
    }catch(error){
      if(error.name==='AbortError')return 'cancelled';
    }finally{
      if(active===job)button.disabled=false;
    }
    try{
      const url=URL.createObjectURL(job.png);
      const link=document.createElement('a');
      link.href=url;link.download=fileName;
      document.body.appendChild(link);
      try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
      return 'downloaded';
    }catch{return false}
  }
  const api={billing,snapshot,outcome,show,share,clear};
  if(typeof module==='object'&&module.exports)module.exports=api;
  root.CAGE_POSTER=api;
})(globalThis);
