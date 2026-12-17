import {readFileSync,writeFileSync,appendFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {writeCopy,plain} from './column-cli.mjs';
import {pathToFileURL} from 'node:url';

const file='daily-cage.json';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const save=(p,v)=>writeFileSync(p,JSON.stringify(v,null,2)+'\n');
const latest=()=>existsSync(file)?read(file):null;
export function prepare(data){
  const {end,fights,newFighters,upsets,biggest,titles}=data;
  const names={};
  function alias(name){
    if(!/^[a-z0-9_]{1,32}$/i.test(name||'')) name='a fighter';
    const key=Object.keys(names).find(k=>names[k]===name) || '[F'+(Object.keys(names).length+1)+']';
    names[key]=name;
    return key;
  }
  const facts={fights,newFighters,upsets,
    biggest:biggest?{winner:alias(biggest.winner),opponent:alias(biggest.opponent),gap:biggest.gap}:null,
    titles:titles.map(t=>({action:t.action,fighter:alias(t.fighter)}))};
  return {end:new Date(end).toISOString(),facts,names};
}
export function render({end,facts,names,copy}){
  const {fights,newFighters,upsets,titles,biggest}=facts;
  assert.ok([fights,newFighters,upsets].every(n=>Number.isInteger(n)&&n>=0));
  assert.ok(fights||newFighters||titles.length);
  const count=kind=>titles.filter(t=>t.action===kind).length;
  const allowed=[0,1,fights,newFighters,upsets,biggest?.gap,count('defense'),count('transfer'),count('succession')];
  function fill(value,min,max){
    let s=plain(value,min,max);
    for(const n of s.replace(/\[F\d+\]/g,'').match(/\d+/g)||[])assert.ok(allowed.includes(Number(n)),'Unsupported count');
    s=s.replace(/\[F\d+\]/g,k=>{assert.ok(Object.hasOwn(names,k));return plain(names[k],1,32)});
    assert.doesNotMatch(s,/\[|\]|\bF\d+\b/);
    return s;
  }
  assert.ok(Array.isArray(copy.paragraphs)&&copy.paragraphs.length>=2&&copy.paragraphs.length<=4);
  const headline=fill(copy.headline,6,104),paragraphs=copy.paragraphs.map(s=>fill(s,16,620));
  const article=[headline,...paragraphs].join(' ');
  assert.ok(article.length<1600);
  if(!upsets)assert.doesNotMatch(article,/\b(upset of the day|biggest upset)\b/i);
  const stats=[fights+' '+(fights===1?'fight':'fights'),newFighters+' new '+(newFighters===1?'fighter':'fighters'),upsets+' '+(upsets===1?'upset':'upsets')];
  return {end,headline,paragraphs,stats};
}
async function run(mode){
  if(mode==='plan'){
    const config=readFileSync('js/cage-social.js','utf8');
    const url=config.match(/url:'(https:\/\/[a-z]+\.supabase\.co)'/)[1];
    const apikey=config.match(/key:'([^']+)'/)[1];
    assert.ok(process.env.CAGE_PRESS_KEY);
    const response=await fetch(url+'/rest/v1/rpc/cage_press_edition',{method:'POST',
      headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({press_key:process.env.CAGE_PRESS_KEY})});
    if(!response.ok)throw Error('Press summary unavailable '+response.status);
    const plan=prepare(await response.json());
    const {fights,newFighters,titles}=plan.facts;
    if(latest()?.end>=plan.end||!(fights||newFighters||titles.length)) return console.log('No new activity to cover');
    save('source.json',plan);
    appendFileSync(process.env.GITHUB_OUTPUT,'ready=true\n');
  }else if(mode==='draft'){
    const plan=read('source.json');
    save('column.json',{...plan,copy:writeCopy('prompts/danny-cutman.md',plan.facts)});
  }else if(mode==='apply'){
    const edition=render(read('column.json'));
    const age=Date.now()-Date.parse(edition.end);
    assert.ok(age>=0&&age<86400000&&(!latest()||latest().end<edition.end),'Expired or duplicate daily edition');
    save(file,edition);
  }else throw Error('Unknown mode');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await run(process.argv[2]);
