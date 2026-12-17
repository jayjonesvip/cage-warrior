const test=require('node:test');
const assert=require('node:assert/strict');
const {directory}=require('../js/desktop.js');

const feed={
  ownId:'1',ownName:'Hammer',activeCount:2,
  fighters:[{id:'1',handle:'Hammer'},{id:'2',handle:'Cross'},{id:'3',handle:'Counter',seeded:true}],
  profiles:{media:{handle:'@CageReporter'}},sponsors:['@SurgeCore'],
  usernames:{fan:['CageSideSara'],hater:['TapeWatcher']}
};

test('desktop following counts other fighters, CPU, brands, officials and social accounts',()=>{
  const {accounts,total,extra}=directory(feed);
  assert.equal(total,6);
  assert.equal(extra,0);
  assert.deepEqual(accounts.Fighters,['@Cross','@Counter']);
  assert.deepEqual(accounts.Brands,['@SurgeCore']);
  assert.deepEqual(accounts['Cage Grind accounts'],['@CageReporter']);
  assert.deepEqual(accounts['Fans & critics'],['@CageSideSara','@TapeWatcher']);
});

test('one entry per handle across categories, independent of case and @ prefix',()=>{
  const {accounts,total}=directory({...feed,sponsors:['@Cross','@surgecore','SURGECORE','@hammer','@COUNTER']});
  assert.deepEqual(accounts.Brands,['@surgecore']);
  assert.equal(total,6);
});

test('unloaded human accounts are reported separately and CPU profiles do not displace them',()=>{
  const result=directory({...feed,activeCount:12});
  assert.equal(result.extra,10);
  assert.equal(result.total,16);
  assert.equal(result.accounts.Fighters.length,2);
  assert.equal(directory({...feed,activeCount:0}).total,6);
});
