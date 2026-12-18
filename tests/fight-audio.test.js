const test=require('node:test');
const assert=require('node:assert/strict');
const {cue,render,play,rate}=require('../js/fight-audio.js');

test('fight cues follow revealed events and leave commentary silent',()=>{
  assert.equal(cue({type:'roundStart'}),'bell');
  assert.equal(cue({type:'roundEnd'}),'doubleBell');
  assert.equal(cue({type:'action',className:'big'}),undefined);
  assert.equal(cue({type:'action',landed:false}),'miss');
  assert.equal(cue({type:'action',landed:true,big:true}),'down');
  for(const move of ['jab','cross','hook','kick','takedown']){
    assert.equal(cue({type:'action',landed:true,move}),move);
  }
  assert.equal(cue({type:'action',sound:null,landed:true}),null);
  assert.equal(cue({type:'submission'}),'tapOut');
  assert.equal(cue({type:'ko'}),'finish');
});

test('synthesized audio has headroom, silent edges and no combat RNG draws',()=>{
  const random=Math.random;
  try{
    Math.random=()=>assert.fail('audio consumed gameplay RNG');
    for(const name of ['bell','doubleBell','jab','cross','hook','kick','down','takedown','tapOut','finish','crowd','miss']){
      const data=render(name);
      assert.ok(data.length<=rate*2);
      assert.ok(data[0]===0&&data.at(-1)===0);
      assert.ok(data.some(v=>Math.abs(v)>.04),name);
      assert.ok(data.every(v=>Math.abs(v)<.95),name);
    }
  }finally{Math.random=random}
});

test('playback skips unavailable audio and reuses rendered sounds at lower gain in Quick Sim',()=>{
  const item={type:'action',move:'jab',landed:true};
  play(null,item);play({state:'suspended'},item);
  let buffers=0,starts=0;
  const gains=[];
  const ctx={state:'running',createBuffer(channels,length){
    buffers++;return {getChannelData:()=>new Float32Array(length)};
  },createBufferSource(){return {playbackRate:{},connect(){},start(){starts++}}},
  createGain(){const gain={};gains.push(gain);return {gain,connect(){}}}};
  play(ctx,item,false);play(ctx,item,true);
  assert.equal(buffers,1);
  assert.equal(starts,2);
  assert.ok(gains[1].value<gains[0].value);
});
