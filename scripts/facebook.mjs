import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {setTimeout as sleep} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

const site='https://cagegrind.com/';
const graph='https://graph.facebook.com/v27.0/';

export function formatEdition({end,headline,paragraphs,stats},now=Date.now()){
  const age=now-Date.parse(end);
  if(!/^\d{4}-\d\d-\d\dT13:00:00\.000Z$/.test(end)||!(age>=0&&age<86400000))
    throw Error('Expected the current Daily Cage cutoff.');
  if(!Array.isArray(paragraphs)||paragraphs.length<2||paragraphs.length>4||
     !Array.isArray(stats)||stats.length!==3||
     ![headline,...paragraphs,...stats].every(t=>typeof t==='string'&&t.trim()&&!/[\r\n]/.test(t)))
    throw Error('Incomplete edition.');
  const marker='THE DAILY CAGE · DANNY CUTMAN\n'+end.slice(0,10);
  return {marker,message:[marker,headline,...paragraphs,stats.join(' · '),'Play Cage Grind at '+site].join('\n\n')};
}

export async function waitForLive(edition,request=fetch,pause=sleep){
  formatEdition(edition);
  for(let attempt=0;attempt<24;attempt++){
    if(attempt) await pause(15000);
    try {
      const response=await request(site+'daily-cage.json?v='+Date.now(),{
        redirect:'error',signal:AbortSignal.timeout(8000)
      });
      if(response.ok&&isDeepStrictEqual(await response.json(),edition)) return;
    } catch { /* Pages may still be deploying. */ }
  }
  throw Error('Published edition did not appear on cagegrind.com.');
}

export async function share(token,edition,request=fetch,photo){
  if(!token) throw Error('Missing CAGEGRIND_PAGE_TOKEN.');
  async function call(path,body){
    let response,data;
    try {
      response=await request(graph+path,{
        method:body?'POST':'GET',body,headers:{Authorization:'Bearer '+token},
        redirect:'error',signal:AbortSignal.timeout(20000)
      });
      data=await response.json();
    } catch {
      throw Error('Facebook request failed. Inspect the Page before retrying.');
    }
    if(!response.ok||!data||data.error) throw Error('Facebook request rejected. Check Page access.');
    return data;
  }
  const page=await call('me?fields=id,name');
  if(page.id!=='1282783591581030'||page.name!=='CageGrind')
    throw Error('Expected the @CageGrind Page token.');
  const since=Math.floor(Date.now()/1000)-172800;
  const recent=await call(page.id+'/published_posts?fields=id,message&limit=100&since='+since);
  if(!Array.isArray(recent.data)||recent.paging?.next) throw Error('Incomplete Page history.');
  if(!edition) return 'Verified @CageGrind and read access.';
  const {marker,message}=formatEdition(edition);
  if(recent.data.some(p=>p.message?.includes(marker))) return 'Already shared.';
  // A timeout can mean Facebook accepted the post. Never retry POST automatically.
  if(!photo?.length) throw Error('Missing edition artwork.');
  const body=new FormData();
  body.set('source',new Blob([photo],{type:'image/jpeg'}),'daily-cage.jpg');
  body.set('caption',message);
  body.set('published','true');
  const result=await call(page.id+'/photos',body);
  if(/^\d+_\d+$/.test(result.post_id))
    return 'Shared The Daily Cage https://www.facebook.com/'+result.post_id.replace('_','/posts/');
  if(/^\d+$/.test(result.id)) return 'Shared The Daily Cage https://www.facebook.com/photo/?fbid='+result.id;
  throw Error('Missing photo ID. Inspect the Page before retrying.');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2];
  const token=process.env.CAGEGRIND_PAGE_TOKEN;
  const read=()=>JSON.parse(readFileSync('daily-cage.json','utf8'));
  if(mode==='wait') await waitForLive(read());
  else if(mode==='post') console.log(await share(token,read(),fetch,readFileSync(process.argv[3])));
  else if(mode==='check') console.log(await share(token));
  else throw Error('Expected wait, post or check.');
}
