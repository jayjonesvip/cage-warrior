'use strict';

// Short mono cues, synthesized once per sound. Audio never draws from combat RNG.
(function(root){
  const rate=24000, tau=2*Math.PI;
  const impacts={
    // body pitch, decay, leather brightness, weight
    jab:[175,.025,4200,.56],cross:[140,.038,3300,.75],
    hook:[115,.049,2400,.86],kick:[96,.056,5200,.91],
    takedown:[74,.09,900,.95],down:[84,.075,3100,1]
  };
  function cue(item){
    if(item.sound!==undefined)return item.sound;
    switch(item.type){
      case 'roundStart':return 'bell';
      case 'roundEnd':return 'doubleBell';
      case 'submission':return 'tapOut';
      case 'ko':return 'finish';
      case 'rocked':return 'crowd';
      case 'action':
        if(item.big)return 'down';
        if(item.landed===false)return 'miss';
        if(item.landed)return Object.hasOwn(impacts,item.move)?item.move:'cross';
    }
  }

  function render(name){
    const duration={bell:1.3,doubleBell:1.5,crowd:.95,finish:1.55,tapOut:1.5,miss:.25}[name]||.55;
    const samples=new Float32Array(Math.ceil(rate*duration));
    let seed=947;
    function layer(start,length,fn){
      const offset=Math.round(start*rate),count=Math.min(samples.length-offset,Math.round(length*rate));
      for(let i=0;i<count;i++){
        const t=i/rate;
        samples[offset+i]+=fn(t)*Math.min(1,i/18,(count-i-1)/360);
      }
    }
    function pulse(start,hz,decay,volume){
      // A short pitch drop gives the low thump a sharp leading edge on phone speakers.
      layer(start,decay*6,t=>volume*Math.exp(-t/decay)*Math.sin(tau*hz*(t+.013*(1-Math.exp(-t/.008)))));
    }
    function rustle(start,length,low,high,volume,envelope){
      let slow=0,fast=0;
      const a=1-Math.exp(-tau*low/rate),b=1-Math.exp(-tau*high/rate);
      layer(start,length,t=>{
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const n=seed/2147483648-1;
        slow+=a*(n-slow);fast+=b*(n-fast);
        return volume*(fast-slow)*envelope(t);
      });
    }
    function hit(start,[hz,decay,bright,weight]){
      pulse(start,hz,decay,.44*weight);
      pulse(start+.003,hz*2.27,decay*.54,.21*weight);
      rustle(start,.09,760,bright,.48*weight,t=>Math.exp(-t/.013));
      rustle(start+.004,.24,110,1250,.58*weight,t=>Math.exp(-t/decay));
    }
    function bell(start){
      hit(start,[310,.01,5800,.25]);
      for(const [hz,vol,decay] of [[716,.085,.37],[721,.054,.33],[1083,.046,.24],[1795,.035,.2],[2674,.03,.11],[3912,.017,.06]]){
        layer(start,1.3,t=>vol*Math.sin(tau*hz*t)*Math.exp(-t/decay));
      }
    }
    function cheer(start,length,volume){
      // A rising band of overlapping voices behind the wider crowd noise.
      const swell=t=>Math.min(1,t/.14)*(1-t/length)**1.4;
      rustle(start,length,160,1100,volume,swell);
      rustle(start,length,950,3400,volume*.38,t=>swell(t)*(.8+.2*Math.sin(29*t)));
      const voices=Array.from({length:10},(_,i)=>({phase:i,step:tau*(270+23*i)/rate}));
      layer(start,length,t=>{
        let total=0;
        const rise=1+.18*Math.min(1,t/.28)-.12*t/length;
        for(const voice of voices){
          voice.phase+=voice.step*rise;
          total+=Math.sin(voice.phase);
        }
        return swell(t)*volume*.022*total;
      });
    }
    if(name==='bell'||name==='doubleBell'){
      bell(0);if(name==='doubleBell')bell(.2);
    }else if(name==='miss'){
      rustle(0,.21,350,2200,.18,t=>Math.sin(Math.PI*t/.21)**4);
    }else if(name==='tapOut'){
      for(const time of [0,.115,.225])hit(time,[224,.017,3600,.45]);
      cheer(.23,1.2,.29);
    }else if(name==='finish'){
      pulse(0,67,.12,.37);cheer(.02,1.5,.33);
    }else if(name==='crowd'){
      cheer(0,.93,.19);
    }else if(impacts[name]){
      const mat=name==='takedown';
      if(mat)rustle(0,.2,100,1600,.23,t=>Math.sin(Math.PI*t/.2));
      hit(mat?.095:0,impacts[name]);
      if(mat||name==='down')hit(mat?.18:.14,[88,.055,1550,.48]);
    }
    // Two quiet early reflections add space without leaving a reverb tail over the next strike.
    for(let i=720;i<samples.length;i++)samples[i]+=.14*samples[i-413]+.09*samples[i-720];
    for(let i=samples.length-360;i<samples.length;i++)samples[i]*=(samples.length-1-i)/360;
    return samples;
  }

  const buffers=new Map();
  let variation=0;
  function play(ctx,item,quick){
    if(!ctx||ctx.state!=='running')return;
    const name=cue(item);
    if(!name)return;
    if(!buffers.has(name)){
      const data=render(name),buffer=ctx.createBuffer(1,data.length,rate);
      buffer.getChannelData(0).set(data);buffers.set(name,buffer);
    }
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffers.get(name);
    if(item.type==='action')source.playbackRate.value=[1,.94,1.06,.98,1.03][variation++%5];
    gain.gain.value=quick?.56:.76;
    source.connect(gain);gain.connect(ctx.destination);source.start();
  }
  if(typeof module==='object')module.exports={cue,render,play,rate};
  else root.CAGE_FIGHT_AUDIO={play};
})(globalThis);
