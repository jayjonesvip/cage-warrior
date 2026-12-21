'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const pages=['index.html','origins.html','how-to-play.html','fighter-builds.html','privacy.html','fight-simulator.html','striker-vs-grappler.html','power-vs-speed.html','fight-scoring.html','ko-vs-tko.html','knockout-build.html','world-championship.html','fighter-nicknames.html','legendary-gear.html','guides.html'];
test('all landing and information pages link to the official Facebook page',()=>{
  for(const file of pages){
    assert.match(read(file),/href="https:\/\/facebook.com\/CageGrind" target="_blank" rel="noopener noreferrer"/);
  }
});
test('landing information pages are linked, discoverable, and cached',()=>{
  for(const file of pages.filter(f=>!['index.html','origins.html'].includes(f))){
    const page=read(file);
    assert.ok((read('index.html')+read('guides.html')).includes('href="'+file+'"'),file);
    assert.ok(read('sitemap.xml').includes('https://cagegrind.com/'+file));
    assert.ok(read('service-worker.js').includes("'./"+file+"'"));
    assert.match(page,/<main>/);
    if(['how-to-play.html','fighter-builds.html','privacy.html','guides.html','fight-simulator.html'].includes(file))assert.match(page,/aria-current="page"/);
    assert.match(page,/css\/info-pages.css\?v=/);
    for(const match of page.matchAll(/(?:href|src)="([^"]+)"/g)){
      const url=new URL(match[1],'https://cagegrind.com/'+file);
      if(url.origin!=='https://cagegrind.com')continue;
      const target=url.pathname.slice(1)||'index.html';
      assert.ok(fs.existsSync(path.join(root,target)),match[1]);
      if(target==='fight-simulator.html'&&url.hash)assert.ok(require('../js/fight-simulator.js').decode(url.hash.slice(1)),match[1]);
      else if(url.hash)assert.ok(read(target).includes('id="'+url.hash.slice(1)+'"'),match[1]);
    }
  }
});
test('guide covers daily fights and privacy distinguishes local and online data',()=>{
  assert.match(read('how-to-play.html'),/12 fights/);
  assert.match(read('how-to-play.html'),/three extra fights/);
  assert.match(read('privacy.html'),/Google Analytics/);
  assert.match(read('privacy.html'),/Supabase/);
  assert.match(read('privacy.html'),/does not automatically erase/);
});

test('sitemap lists each canonical public page once with distinct search previews',()=>{
  const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
  const base='https://cagegrind.com/';
  assert.ok(read('robots.txt').includes('Sitemap: '+base+'sitemap.xml'));
  assert.deepEqual(urls.sort(),pages.map(file=>base+(file==='index.html'?'':file)).sort());
  const titles=new Set(),descriptions=new Set();
  for(const file of pages){
    const page=read(file);
    const canonical=base+(file==='index.html'?'':file);
    assert.ok(page.includes('rel="canonical" href="'+canonical+'"'),file);
    assert.ok(page.includes('property="og:url" content="'+canonical+'"'),file);
    const title=page.match(/<title>([^<]+)<\/title>/)[1];
    const description=page.match(/<meta name="description" content="([^"]+)"/)[1];
    assert.ok(page.includes('property="og:title" content="'+title+'"'),file);
    assert.ok(page.includes('property="og:description" content="'+description+'"'),file);
    assert.doesNotMatch(page,/<meta name="robots"[^>]*noindex/);
    titles.add(title);
    descriptions.add(description);
  }
  assert.equal(titles.size,pages.length);
  assert.equal(descriptions.size,pages.length);
});

test('the game and website share linked structured data while player UI stays out of snippets',()=>{
  const page=read('index.html');
  const [game,site]=[...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  assert.ok(game['@type'].includes('VideoGame'));
  assert.equal(game.isPartOf['@id'],site['@id']);
  assert.equal(site.about['@id'],game['@id']);
  assert.equal(game.url,site.url);
  assert.equal(game.isAccessibleForFree,true);
  for(const id of ['app','landingHallCards','landingDetails']){
    assert.match(page,new RegExp('<div [^>]*id="'+id+'"[^>]*data-nosnippet'));
  }
  assert.match(page,/<section [^>]*class="landing-world"[^>]*data-nosnippet/);
  for(const id of ['landingEyebrow','landingDescription']){
    const text=page.match(new RegExp('id="'+id+'">([^<]+)'))[1];
    assert.ok(read('js/landing.js').includes(text),id);
  }
});

test('the build comparison matches the game even without JavaScript',()=>{
  const page=read('fighter-builds.html');
  const {presets}=require('../js/onboarding.js');
  const {fighterArchetypeFromStats}=require('../js/game-logic.js');
  const rows=[...page.matchAll(/<th scope="row">(\w+)<\/th>(.*?)<\/tr>/g)];
  assert.equal(rows.length,4);
  for(const [,stat,cells] of rows){
    const values=[...cells.matchAll(/<td>(\d+)<\/td>/g)].map(m=>Number(m[1]));
    assert.deepEqual(values,['striker','balanced','grappler'].map(name=>presets[name][stat.toLowerCase()]));
  }
  assert.equal(fighterArchetypeFromStats(presets.balanced),'striker');
  assert.equal(fighterArchetypeFromStats({power:5,speed:4,chin:5,cardio:6}),'grappler');
  for(const [,src] of page.matchAll(/<script defer src="([^"]+)"/g)){
    assert.ok(read('service-worker.js').includes("'./"+src+"'"),src);
  }
});
