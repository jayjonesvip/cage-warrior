import {createCanvas,GlobalFonts,loadImage} from '@napi-rs/canvas';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const local=p=>fileURLToPath(new URL(p,import.meta.url));
for(const [alias,path] of [
  ['DisplayFace','anton/400Regular/Anton_400Regular'],
  ['LabelFace','barlow-condensed/700Bold/BarlowCondensed_700Bold']
]) assert(GlobalFonts.registerFromPath(local('./node_modules/@expo-google-fonts/'+path+'.ttf'),alias));

const gold='#ffb733',white='#fff9ec',ink='#090e16';

function wrap(ctx,headline){
  for(let size=103;size>=42;size--){
    ctx.font=size+'px DisplayFace';
    const lines=[];
    let line='';
    for(const word of headline.toUpperCase().split(/\s+/)){
      let next=line?line+' '+word:word;
      if(ctx.measureText(next).width>600 && line){
        lines.push(line);
        next=word;
      }
      line=next;
    }
    lines.push(line);
    if(lines.length*size*1.16<=478&&lines.every(l=>ctx.measureText(l).width<=(size===42?1500:660)))
      return {size,lines};
  }
  throw Error('Headline exceeds card capacity');
}

export async function draw({end,headline,stats}){
  const canvas=createCanvas(1200,1000),c=canvas.getContext('2d');
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function text(label,x,y,size,color=white,width=1100,font='LabelFace'){
    c.fillStyle=color;
    c.font=size+'px '+font;
    c.fillText(label,x,y,width);
  }
  rect(0,0,1200,1000,ink);
  c.drawImage(await loadImage(local('../../assets/danny-cutman.webp')),488,28,858,858);
  const fade=c.createLinearGradient(485,0,785,0);
  fade.addColorStop(0,ink);fade.addColorStop(.46,'#090e16ea');fade.addColorStop(1,'#090e1600');
  rect(485,0,305,890,fade);
  const bottom=c.createLinearGradient(0,582,0,841);
  bottom.addColorStop(0,'#090e1600');bottom.addColorStop(1,ink);
  rect(0,582,1200,305,bottom);
  const top=c.createLinearGradient(0,26,0,61);
  top.addColorStop(0,ink);top.addColorStop(1,'#090e1600');
  rect(0,0,1200,62,top);
  rect(0,0,1200,12,gold);
  for(let i=0;i<3;i++){
    c.save();c.translate(69+i*22,59);c.transform(1,0,-.23,1,0,0);
    rect(0,0,14,61,gold);c.restore();
  }
  text('THE DAILY CAGE',144,120,68,gold,500,'DisplayFace');
  const date=new Date(end).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
  text('DANNY CUTMAN',58,178,36);
  text(' / ',272,178,36,gold);
  text(date.toUpperCase(),306,178,36,'#bbc6d4');
  rect(58,214,520,2,'#3b424b');
  const {size,lines}=wrap(c,headline);
  const step=size*1.16;
  lines.forEach((line,i)=>text(line,55,505-(lines.length-1)*step/2+size*.43+i*step,size,white,600,'DisplayFace'));
  c.drawImage(await loadImage(local('../../assets/cage-grind-logo.png')),803,674,245,126);
  rect(58,827,1084,4,gold);
  stats.forEach((stat,i)=>{
    const x=[58,380,850][i],width=[280,430,290][i];
    if(i) rect(x-37,871,2,87,'#424850');
    const [,number,label]=stat.match(/^(\d+) (.+)$/);
    text(number,x,951,84,gold,125,'DisplayFace');
    const offset=Math.min(125,c.measureText(number).width)+20;
    text(label.toUpperCase(),x+offset,936,46,white,width-offset);
  });
  return canvas.toBuffer('image/jpeg',94);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  writeFileSync(process.argv[2],await draw(JSON.parse(readFileSync('daily-cage.json','utf8'))));
