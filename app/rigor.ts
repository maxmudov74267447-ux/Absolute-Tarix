import bank from './rigor.json';
import type {Question,Lesson} from './data';

type Item=[string,string,string[],string,string];
type Fact={prompt:string;answer:string;near:string[];page:string;kind:string;topic:string;key:string};
const items=bank as unknown as Record<string,Item[]>;
const weights=[1.3,2.2,1.3,3.2,3.2,3.2,2.2,2.2,2.2,2.2,3.2,1.3,3.2,1.3,2.2,2.2,2.2,3.2,3.2,3.2,1.3,2.2,2.2,1.3,1.3,2.2,2.2,1.3,1.3,2.2,2.2,1.3];
function random(seed:string){
 let s=12345;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619);
 return function shuffle<T>(xs:T[]):T[]{
  const copy=xs.slice();
  for(let i=copy.length-1;i>0;i--){
   s=(Math.imul(s,1664525)+1013904223)>>>0;
   const j=Math.floor(s/4294967296*(i+1));
   [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
 }
}
function explain(f:Fact){
 const t=f.prompt.includes('[…]')?f.prompt.replace('[…]',f.answer):f.prompt+' — '+f.answer+'.';
 return t+(f.page?' ('+f.page+')':'');
}
function year(f:Fact){
 if(!['detail','year'].includes(f.kind)||/–|\d{3,4}|\[…\]-yillar/i.test(f.prompt))return 0;
 return (/avvalgi|avv\.|milodgacha/i.test(f.prompt)?-1:1)*Number(f.answer.match(/^([1-9]\d{2,3})(?:-yil\b|$)/)?.[1]||0);
}
function unique(xs:Fact[],key:(v:Fact)=>string){
 const seen=new Set<string>();return xs.filter(f=>{const val=key(f);if(seen.has(val))return false;seen.add(val);return true})
}
export function prepareTest(l:Lesson,sections:[string,string][],attempt:string):Question[]{
 const shuffle=random(l.id+'-'+attempt);
 const countries:Record<string,string>={'11-25':'Rossiya','11-26':'Ukraina','11-31':'AQSH','11-32':'Germaniya','11-33':'Buyuk Britaniya','11-34':'Fransiya','11-35':'Italiya','11-37':'Xitoy','11-38':'Yaponiya','11-40':'Hindiston','11-41':'Turkiya','11-42':'Eron','11-45':'Falastin'};
 // Pick one close foil for each fact for the whole attempt. Otherwise comparing
 // two versions of the same fact would reveal the key by intersection.
 function alternatives(answer:string,near:string[],kind:string,prompt:string){
  const calendar=answer.match(/^(\d{4})-yil (\d{1,2})-([a-z]+)$/);
  const yearOnly=answer.match(/^([1-9]\d{2,3})(-yil)?$/);
  if(calendar){
   const [,y,d,m]=calendar;
   const otherDate=Number(d)+(Number(d)<=1?1:Number(d)>=28?-1:shuffle([-1,1])[0]);
   const otherYear=Number(y)+(Number(y)>=2018?-1:shuffle([-1,1])[0]);
   return shuffle([y+'-yil '+otherDate+'-'+m,otherYear+'-yil '+d+'-'+m,otherYear+'-yil '+otherDate+'-'+m]);
  }
  if((kind==='year'||kind==='detail')&&yearOnly&&Number(yearOnly[1])<=2018&&!/–|-yillar/.test(prompt)){
   const y=Number(yearOnly[1]),k=shuffle([0,1,2,3].filter(n=>y+3-n<=2018))[0];
   return shuffle([-k,1-k,2-k,3-k].filter(Boolean).map(n=>String(y+n)+(yearOnly[2]||'')));
  }
  const filtered=near.filter(n=>!prompt.toLowerCase().includes(n.toLowerCase()));
  const pool=filtered.length>=3?filtered:near;
  const head=shuffle(pool.slice(0,kind==='name'?4:2))[0];
  return [head,...shuffle(pool.filter(n=>n!==head).slice(0,4))];
 }
 const groups=shuffle(sections).map(([key,topic])=>shuffle(items[key].map(([prompt,answer,near,page,kind])=>({prompt:l.kind==='chapter'&&countries[key]&&!prompt.includes(countries[key])?'('+countries[key]+') '+prompt:prompt,answer,near:alternatives(answer,near,kind,prompt),page,kind,topic,key}))));
 const blocks:Fact[]=[];
 for(let i=0;i<Math.max(...groups.map(g=>g.length));i++)for(const g of groups)if(g[i])blocks.push(g[i]);
 const pool=unique(blocks,f=>f.prompt);
 const used=new Map<Fact,number>(),reserved=new Set<Fact>();
 const count=(f:Fact)=>used.get(f)||0;
 const costs=(f:Fact)=>count(f)*5+(reserved.has(f)?30:0)+Number(/^(?:Osiyo|Yevropa|Afrika|Amerika|Rim|Misr)$/.test(f.answer))*2+Number(/\b(?:u|Bu|Unda|shunday|ular|Ular|ushbu|Natijada)\b/i.test(f.prompt.slice(0,10)));
 const pick=(xs:Fact[])=>shuffle(xs).sort((a,b)=>costs(a)-costs(b));
 const detail:Question[]=[],out:Question[]=[];
 const eligible=(f:Fact)=>f.answer.length<=30&&!/[/,;:]/.test(f.answer)&&!['Osiyo','Yevropa','Amerika','Afrika'].includes(f.answer);
 const dates=unique(pool.filter(year),f=>String(year(f)));
 const closedCount=l.mock?32:l.kind==='chapter'?15:20;
 if(l.id==="world11-mock-6"){
  const names=shuffle(["Paulo Koelyo","Xolid Husayniy","Joan Rouling","Orhan Pamuk","Umberto Eko","Gabriel Garsia Markes"]);
  pool.filter(f=>names.includes(f.answer)).slice(0,3).forEach((f,i)=>{reserved.add(f);detail.push({label:String(33+i),points:2.2,type:"matching",topic:f.topic,context:"33–35. Asarlarni mualliflar bilan moslang.",prompt:f.prompt,options:names,answer:names.indexOf(f.answer),explanation:explain(f)})});
 }else if(l.mock){
  // Keep the shared answer set homogeneous and independent of the written tasks.
  // Pick a tight time window rather than mixing centuries, people and place names.
  const bc=dates.filter(f=>year(f)<0),ad=dates.filter(f=>year(f)>0);
  const cohort=bc.length>ad.length?bc:ad;
  const years=cohort.length>=3;
  const val=(f:Fact)=>years?String(Math.abs(year(f))):f.answer;
  const candidates=years?cohort.slice().sort((a,b)=>year(a)-year(b)):unique(pool.filter(f=>f.kind==="century"),f=>f.answer);
  const windows=candidates.slice(2).map((_,i)=>candidates.slice(i,i+3));
  const chosen=shuffle(windows).sort((a,b)=>(year(a[2])-year(a[0]))-(year(b[2])-year(b[0])))[0];
  if(!chosen)throw Error('No comparable A-F block '+l.id);
  const six=new Set(chosen.map(val));
  const roman='I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ');
  for(const delta of [1,-1,2,-2,3,-3,4,-4,5,-5]){
   for(const f of shuffle(chosen)){
    const v=years?(Math.abs(year(f))+delta<=2018?String(Math.abs(year(f))+delta):''):roman[roman.indexOf(f.answer)+delta];
    if(v&&six.size<6)six.add(v);
   }
  }
  const options=shuffle([...six]);
  shuffle(chosen).forEach((f,i)=>{
   reserved.add(f);
   detail.push({label:String(33+i),points:2.2,type:'matching',topic:f.topic,context:years?'33–35. A–F variantlaridan voqea yilini tanlang.':'33–35. A–F variantlaridan mos asrni tanlang.',prompt:f.prompt,options,answer:options.indexOf(val(f)),explanation:explain(f)});
  });
 }
 if(l.kind==='chapter'){
  const openCount=l.mock?20:5;
  for(let i=0;i<openCount;i++){
   const j=l.mock?Math.floor(i/2):i;
   const group=groups[j%groups.length];
   const available=(f:Fact)=>!reserved.has(f)&&eligible(f)&&!detail.some(q=>q.prompt===f.prompt);
   const f=group.find(g=>available(g)&&pool.includes(g))||pool.find(available)||pool.find(g=>!reserved.has(g)&&!detail.some(q=>q.prompt===g.prompt))!;
   reserved.add(f);
   const a=f.answer,aliases:string[]=[];
   const amount=a.match(/^(\d+)(?: ta| yil| yosh|-modda)$/);
   if(amount)aliases.push(amount[1]);
   const range=a.match(/^(\d+)–(\d+)/);
   if(range)aliases.push(range[1]+'–'+range[2]);
   if(f.kind==='century'){const n='I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ').indexOf(a)+1;if(n)aliases.push(String(n))}
   if(/^\d{4}-yil$/.test(a))aliases.push(a.slice(0,4));
   if(/-yil /.test(a))aliases.push(a.replace('-yil ',' '),a.replace(/^(\d{4})-yil (.+)/,'$2 $1'));
   const hint=f.kind==='century'?'Asrni rim raqamida yozing.':amount?'Faqat sonni yozing.':range?'Oraliqni ikki son bilan yozing.':/^\d{1,2}-[a-z]/.test(a)?'Kun va oyni yozing.':/^\d+$|^\d{4}-yil$/.test(a)?'Faqat raqamni yozing.':/^\d{4}-yil \d/.test(a)?'Yil, kun va oyni yozing.':/–\d{4}/.test(a)?'Davrni ikkala yil bilan yozing.':/^\d{4}-yil /.test(a)?(a.endsWith('kuz')||a.endsWith('oxiri')?'Yil va davrni yozing.':'Yil va oyni yozing.'):'Darslikdagi nom yoki iborani yozing.';
   detail.push({type:'open',topic:f.topic,context:hint,prompt:f.prompt,answer:a,aliases,explanation:explain(f),label:l.mock?String(36+j)+(i%2?'b':'a'):String(16+i),points:l.mock?(j>=1&&j<=3?(i%2?1.7:1.5):1.1):1});
  }
 }
 const signatures=new Set<string>();
 function commit(fs:Fact[],prompt:string,raw:string[],extra:Partial<Question>,tag:string){
  const sig=tag+'|'+fs.map(f=>f.prompt).sort().join('|');
  if(signatures.has(sig)||new Set(raw).size!==4)return false;
  signatures.add(sig);fs.forEach(f=>used.set(f,count(f)+1));
  const options=shuffle(raw);
  out.push({type:'choice',topic:[...new Set(fs.map(f=>f.topic))].join(' · '),prompt,options,answer:options.indexOf(raw[0]),explanation:fs.map(explain).join(' '),...extra});
  return true;
 }
 // No correct position can be inferred by taking the most frequent component.
 const grid=(fs:Fact[])=>fs.map((f,i)=>[String(i+1),f.prompt]);
 for(let pass=0;out.length<closedCount&&pass<240;pass++){
  const i=out.length;
  const ordered=pass>i+3?shuffle(pool):pick(pool);
  if(i%6===3&&dates.length>=4&&pass<60){
   const fs=pick(dates).slice(0,4),seq=fs.slice().sort((a,b)=>year(a)-year(b));
   const nums=seq.map(f=>fs.indexOf(f)+1);
   const codes=[[0,1,2,3],[1,0,2,3],[0,1,3,2],[1,0,3,2]].map(v=>v.map(k=>nums[k]).join(' → '));
   if(commit(seq,'Voqealarni eng avvalgisidan boshlab tartiblang.',codes,{table:{headers:['№','Voqea'],rows:fs.map((f,n)=>[String(n+1),f.prompt.replace(/ — \[…\]$/,'')])}},'time'))continue;
  }
  if(i%4===0&&pass<70){
   const f=ordered.find(g=>g.near.length>=3&&!reserved.has(g)&&!signatures.has('solo|'+g.prompt));
   if(f){
    const near=f.near.slice(0,3);
    if(commit([f],f.prompt,[f.answer,...near],{context:f.prompt.includes('[…]')?'Bo‘sh joyga mos ma’lumotni aniqlang.':'Bitta javobni tanlang.'},'solo'))continue;
   }
  }
  const review=i%6===1;
  const size=review?4:i%5===2?3:i%5===4?4:2;
  const fs:Fact[]=[];
  for(const f of ordered){
   if(fs.some(g=>g.answer===f.answer||g.prompt===f.prompt))continue;
   if(pass<40&&fs.some(g=>g.near[0]===f.answer||g.answer===f.near[0]||g.near[0]===f.near[0]))continue;
   if(pass<45&&fs.some(g=>g.prompt.includes(f.answer)||f.prompt.includes(g.answer)))continue;
   fs.push(f);if(fs.length===size)break;
  }
  if(fs.length<2)continue;
  const wrong=fs.map(f=>f.near[0]);
  // Balanced binary contrasts. Each alternative agrees with the key on at least one item in triples.
  const patterns=fs.length===2?['00','01','10','11']:fs.length===3?['000','011','101','110']:shuffle([['0000','0110','1001','1111'],['0000','0011','1100','1111'],['0000','1010','0101','1111']])[0];
  if(review&&fs.length===4){
   const order=shuffle([0,1,2,3]),key=new Set(order.slice(0,2)),positive=i%12===1;
   const fmt=(a:number,b:number)=>[a+1,b+1].sort().join(' va ');
   const combos=[[0,1],[0,3],[2,1],[2,3]].map(([x,y])=>fmt(order[x],order[y]));
   const rows=grid(fs).map((r,n)=>r.concat(key.has(n)===positive?fs[n].answer:wrong[n]));
   commit(fs,positive?'Faqat to‘g‘ri bog‘langan ikkita qatorni belgilang.':'Noto‘g‘ri bog‘langan ikkita qatorni belgilang.',combos,{table:{headers:['№','Savol yoki dalil','Taklif qilingan javob'],rows}},'review');
  }else if(fs.length===2){
   const ans=patterns.map(bits=>fs.map((f,n)=>bits[n]==='0'?f.answer:wrong[n]).join('  /  '));
   commit(fs,'Har ikki bandga ketma-ket mos keladigan juftlikni toping.',ans,{table:{headers:['№','Savol yoki dalil'],rows:grid(fs)}},'pair');
  }else{
   const flip=fs.map(()=>shuffle([0,1])[0]);
   const rows=grid(fs).map((row,n)=>row.concat(flip[n]?[wrong[n],fs[n].answer]:[fs[n].answer,wrong[n]]));
   const ans=patterns.map(bits=>fs.map((_,n)=>(n+1)+'–'+(Number(bits[n])===flip[n]?'I':'II')).join(', '));
   commit(fs,'Har bir qatorda I yoki II ustundagi ma’lumotlardan qaysi biri to‘g‘ri? Barcha qatorlar uchun mos javobni belgilang.',ans,{type:'matching',table:{headers:['№','Savol yoki dalil','I','II'],rows}},'match');
  }
 }
 if(out.length!==closedCount)throw Error('Question count: '+l.id);
 const result=shuffle(out);
 if(l.mock)result.forEach((q,i)=>{q.points=weights[i];q.label=String(i+1)});
 return [...result,...detail];
}

