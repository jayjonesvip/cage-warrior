const test=require('node:test');
const assert=require('node:assert/strict');
const api=import('../scripts/facebook.mjs');
const cutoff=new Date();
cutoff.setUTCHours(13,0,0,0);
if(cutoff>Date.now()) cutoff.setUTCDate(cutoff.getUTCDate()-1);
const edition={...require('../daily-cage.json'),end:cutoff.toISOString()};
const photo=Buffer.from([0xff,0xd8,0xff,0xd9]);
const page={id:'1282783591581030',name:'CageGrind'};
function mock(...responses){
  const calls=[];
  return Object.assign(async(url,options)=>{
    calls.push({url,...options});
    const data=responses.shift();
    if(data instanceof Error) throw data;
    return {ok:true,json:async()=>data};
  },{calls});
}

test('share the exact column and scorecard once per cutoff',async()=>{
  const {share}=await api;
  const request=mock(page,{data:[]},{id:'45',post_id:'123_45'});
  await share('test',edition,request,photo);
  const post=request.calls[2];
  assert.equal(post.method,'POST');
  assert.ok(post.url.endsWith('/1282783591581030/photos'));
  const image=post.body.get('source');
  assert.equal(image.type,'image/jpeg');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()),photo);
  const message=post.body.get('caption');
  assert.ok(message.includes('https://cagegrind.com/'));
  for(const part of [edition.end.slice(0,10),edition.headline,...edition.paragraphs,edition.stats.join(' · ')])
    assert.ok(message.includes(part));
  const retry=mock(page,{data:[{message}]});
  assert.equal(await share('test',edition,retry),'Already shared.');
  assert.equal(retry.calls.length,2);
});

test('wrong Page, incomplete history and expired or invalid issues fail closed',async()=>{
  const {share,formatEdition}=await api;
  for(const request of [mock({...page,id:'1180463418490582'}),mock(page,{data:[],paging:{next:'more'}}),mock(page,{})]){
    await assert.rejects(share('test',edition,request,photo));
    assert.ok(request.calls.every(c=>c.method==='GET'));
  }
  for(const offset of [-1,86400000]) assert.throws(()=>formatEdition(edition,+cutoff+offset));
  assert.throws(()=>formatEdition({...edition,paragraphs:[]}));
  await assert.rejects(share('',edition,mock()));
});

test('check is read only and ambiguous failures never retry or echo secrets',async()=>{
  const {share}=await api;
  const check=mock(page,{data:[]});
  await share('test',null,check);
  assert.deepEqual(check.calls.map(c=>c.method),['GET','GET']);
  const request=mock(page,{data:[]},Error('sensitive'));
  await assert.rejects(share('test',edition,request,photo),/^Error: Facebook request failed\. Inspect the Page before retrying\.$/);
  assert.equal(request.calls.length,3);
});

test('wait for matching site content before sharing',async()=>{
  const {waitForLive}=await api;
  const request=mock({...edition,headline:'Old'},edition);
  await waitForLive(edition,request,async()=>{});
  assert.equal(request.calls.length,2);
  await assert.rejects(waitForLive(edition,mock(),async()=>{}),/did not appear/);
});
