'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=file=>fs.readFileSync(require.resolve('../'+file),'utf8');
const game=read('js/game.js'),definitions=read('js/definitions.js');
const catalog=definitions.slice(definitions.indexOf('const gearItems ='),definitions.indexOf('const endorsementDefs ='));
const gearItems=vm.runInNewContext(catalog+'\ngearItems');
const product=gearItems.find(item=>item.id==='fight-fuel-protein');

function harness(){
  const events=[],copies=[];
  const context={
    gearItems,events,copies,document:{activeElement:null},
    state:{level:20,equippedGear:[],equippedPerks:[],unseenGear:[product.id,'rope']},
    CAGE_PILOT_SPONSOR:require('../js/pilot-sponsor.js'),
    CAGE_CAREER_FEEDBACK:require('../js/career-feedback.js'),
    escapeHtml:String,gameIcon:()=>'',sfx:{tap(){}},$$:()=>copies,
    saveState(){context.saved=true},
    trackEvent:(event,params)=>events.push({event,...params})
  };
  const section=(from,to)=>game.slice(game.indexOf('  function '+from+'('),game.indexOf('  function '+to+'('));
  vm.runInNewContext(section('collectibleBackHtml','undiscoveredCardHtml')+section('toggleCollectibleCard','openLoadoutFullDialog'),context);
  return context;
}

function makeCard(id){
  const classes=new Set(['new-gear-spotlight']);
  const front={setAttribute(){}},copy={scrollTop:20,querySelector:()=>null},back={setAttribute(){},querySelector:()=>copy};
  return {
    dataset:{collectibleId:id},front,back,copy,contains:()=>false,
    classList:{
      contains:key=>classes.has(key),remove:key=>classes.delete(key),
      toggle(key){if(classes.has(key)){classes.delete(key);return false}classes.add(key);return true}
    },
    querySelector:key=>({'.collectible-front':front,'.collectible-back':back})[key]
  };
}

test('opening an unseen card clears only its copies and tracks each details view once',()=>{
  const h=harness(),card=makeCard(product.id),second=makeCard(product.id),other=makeCard('rope');
  h.copies.push(card,second,other);
  h.toggleCollectibleCard(card);
  assert.deepEqual(h.state.unseenGear,['rope']);
  assert.equal(h.saved,true);
  assert.deepEqual(h.copies.map(c=>c.classList.contains('new-gear-spotlight')),[false,false,true]);
  assert.equal(card.front.inert,true);
  assert.equal(card.back.inert,false);
  assert.equal(card.copy.scrollTop,0);
  h.toggleCollectibleCard(card);
  assert.equal(card.front.inert,false);
  assert.equal(card.back.inert,true);
  assert.deepEqual(h.events,[{event:'collectible_details_viewed',gear_id:product.id,sponsored:true,has_qr:true}]);
  h.toggleCollectibleCard(card);
  assert.equal(h.events.length,2);
});

test('only sponsored cards with approved HTTPS URLs show a shopping action',()=>{
  const h=harness();
  for(const item of gearItems){
    const html=h.collectibleCardHtml(item);
    assert.ok(html.includes(item.name));
    assert.equal(html.includes('data-gear-shop'),item.sponsored===true&&!!item.shopUrl,item.id);
    assert.ok(fs.existsSync(require('node:path').join(__dirname,'../assets/icons', (item.iconName||item.id)+'.'+(item.assetExt||'png'))),item.id);
  }
  const drop=h.collectibleCardHtml(product,{dropStatus:'ADDED TO GEAR'});
  assert.ok(drop.includes('href="'+product.shopUrl+'"'));
  assert.match(drop,/target="_blank" rel="sponsored nofollow noopener noreferrer"/);
  assert.ok(drop.includes(product.sponsorDisclosure)&&drop.includes(product.qrAsset));
  for(const shopUrl of ['',undefined,'javascript:void(0)','http://example.com','https://user@example.com']){
    assert.doesNotMatch(h.collectibleCardHtml({...product,shopUrl}),/data-gear-shop/);
  }
  assert.doesNotMatch(h.collectibleCardHtml({...product,sponsored:false}),/data-gear-shop|collectible-qr/);
});

test('shopping tracks the placement without flipping or equipping the card',()=>{
  const h=harness(),card=makeCard(product.id);
  const target=selector=>({closest:key=>key==='[data-collectible-flip]'?card:key===selector?{}:null});
  assert.equal(h.handleCollectibleClick(target('[data-equip],details')),false);
  assert.equal(h.events.length,0);
  for(const placement of ['gear','drop']){
    if(placement==='drop')card.classList.toggle('drop-claim-card');
    assert.equal(h.handleCollectibleClick(target('[data-gear-shop]')),true);
    assert.deepEqual(h.events.at(-1),{event:'collectible_shop_clicked',gear_id:product.id,sponsored:true,placement});
  }
  assert.equal(h.events.length,2);
  assert.equal(card.classList.contains('flipped'),false);
  assert.equal(h.saved,undefined);
});
