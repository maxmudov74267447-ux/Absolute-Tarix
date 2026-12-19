import {prepareTest} from "./rigor";
import source from "./school.json";
import {books,type Lesson,type Question} from "./data";
type Entry=[string,string,number,string];
type Row={id:string,book:string,num:string,title:string,ch:number,section:string,overview:string,q:string,why:string,read:[number,string][],e:Entry[],a:number,b:number};
type Fact={r:Row,s:string,a:string,p:number,k:string};
const rows=source as Row[];
const bookId=(r:Row)=>r.book==='6u'?'6-jan':r.book.replace(/u$/,'-uz').replace(/j$/,'-jan');
const year=(r:Row)=>r.book==='8u'?2023:/^[89]/.test(r.book)?2024:2022;
const origin=(r:Row)=>{const b=books.find(b=>b.id===bookId(r))!;return b.grade+'-sinf · '+b.name};
const full=(f:Fact)=>f.s.replace('[…]',f.a);
const proof=(f:Fact)=>full(f)+' ('+f.p+'-bet)';
const facts=(r:Row):Fact[]=>r.e.map(([s,a,p,k])=>({r,s,a,p,k}));
const plan=new Map<string,Row[]>();
export const schoolLessons:Lesson[]=[];
const distinct=<T,>(v:T[])=>[...new Set(v)];
for(const key of distinct(rows.map(r=>r.book+'-'+r.ch))){
 const group=rows.filter(r=>r.book+'-'+r.ch===key),r=group[0];
 const chapter=r.ch+'-bob · '+r.section, book=bookId(r);
 function add(id:string,title:string,rs:Row[],kind:Lesson['kind'],mock=false){
  plan.set(id,rs);
  schoolLessons.push({id,title,book,chapter,kind,mock,builtIn:true,difficulty:'hard',content:'',questions:[],questionTotal:mock?55:20,lazy:true});
 }
 const parts=group.length>10?2:1;
 for(let j=0;j<parts;j++){
  const rs=group.slice(Math.ceil(j*group.length/parts),Math.ceil((j+1)*group.length/parts));
  for(const t of rs)add('school-'+t.id,t.num+'-mavzu · '+t.title,[t],'lesson');
  if(j===parts-1)add('exam-'+key,origin(r)+' · '+r.ch+'-bob sinovi',group,'chapter');
  add('practice-'+key+'-'+j,'MS Mock · '+origin(r)+' · '+r.ch+'-bob'+(parts>1?' · '+(j+1)+'-qism':''),rs,'chapter',true);
 }
}
function reading(r:Row){
 const lines=[origin(r)+' · '+year(r)+'-yilgi nashr · '+(r.a===r.b?r.a:r.a+'–'+r.b)+'-betlar','## '+r.q,r.why,'## Bobdagi boshqa mavzular bilan bog‘lanishi',r.overview];
 const anchors=distinct(r.e.filter(e=>!['word','number'].includes(e[3])).map(e=>e[1]+(e[3]==='year'?'-yil':e[3]==='century'?(/avvalgi|avv[.]/.test(e[0])?' asr (mil. avv.)':' asr'):''))).slice(0,7);
 if(anchors.length>=3)lines.push('## Tayanch sanalar va tushunchalar',anchors.join('  ·  '));
 lines.push('## Darslikdan tanlangan parchalar');
 for(const p of distinct(r.read.map(e=>e[0])))lines.push('@'+p+'-bet',...r.read.filter(e=>e[0]===p).map(e=>e[1]));
 lines.push('## Mustaqil tahlil',r.q+' Javobingizni yuqoridagi matndan ikkita dalil bilan asoslang. Har bir dalil xulosangizni qanday tasdiqlashini tushuntiring.');
 return lines.join('\n');
}
export function schoolFull(id:string,attempt="0"):Lesson|undefined{
 const rs=plan.get(id);if(!rs)return;
 const l=schoolLessons.find(t=>t.id===id)!;
 const content=l.kind==='lesson'?reading(rs[0]):[l.mock?'45 ta topshiriq uchun 55 ta javob kiriting. Dastlab 32 ta yopiq savol, keyin umumiy oltita variantli 3 ta moslashtirish va 10 ta ikki qismli yozma topshiriq beriladi. Ballar mashq uchun hisoblanadi.':'15 ta variantli va 5 ta qisqa javobli topshiriq.','## Sinovga kirgan mavzular',...rs.map(r=>r.num+'. '+r.title+' · '+(r.a===r.b?r.a+'-bet':r.a+'–'+r.b+'-betlar'))].join('\n');
 return {...l,lazy:false,content,questions:prepareTest(l,rs.map(r=>[r.id,r.title]),attempt),recall:l.kind==='lesson'?facts(rs[0]).slice(0,12).map(f=>[f.s,proof(f)]):undefined};
}
