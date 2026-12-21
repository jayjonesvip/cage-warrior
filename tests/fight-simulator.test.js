'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {run,encode,decode,fighter}=require('../js/fight-simulator.js');
const example='7643010-4367001-123456789';

test('a link replays all 100 decisions or stoppages without changing either build',()=>{
  const {corners,seed}=decode(example);
  const results=run(corners,seed);
  assert.equal(encode(corners,seed),example);
  assert.deepEqual(run(corners,seed),results);
  assert.equal(results[0].wins+results[1].wins,100);
  for(const side of results)assert.equal(side.ko+side.submission+side.decision,side.wins);
  assert.notDeepEqual(run(corners,seed+1),results);
});

test('custom builds apply the same two style bonuses as the career',()=>{
  const {corners}=decode('5555000-5456001-1');
  const [a,b]=corners.map(c=>fighter(c.stats,c.plan));
  assert.equal(a.style,'striker');
  assert.deepEqual(a.stats,{power:6,speed:6,chin:5,cardio:5});
  assert.equal(b.style,'grappler');
  assert.deepEqual(b.stats,{power:6,speed:4,chin:5,cardio:7});
  assert.equal(b.plan.tactics,'adapt');
});

test('invalid allocations, plans and seeds cannot supply a shared outcome',()=>{
  for(const invalid of ['','8888010-4367001-1','7643012-4367001-1','7643010-4367001-4294967296',example+'-100']){
    assert.equal(decode(invalid),null);
  }
  assert.throws(()=>fighter({power:9,speed:4,chin:4,cardio:3},{}));
});
