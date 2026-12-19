import { demoLessons, type Lesson, type Question } from "../../data";
import {authorFull,authorLessons} from "../../authors";
import {announcement} from "../../news";
import {historyFull,history11Lessons,mock11Lessons} from "../../history11";
import {worldFull,world11Lessons} from "../../world11";
import {schoolFull,schoolLessons} from "../../school";
import {mixedFull,mixedLessons} from "../../mixed";
import {variantLessons,variantFull} from "../../variantBank";
const builtInLessons=[...schoolLessons,...mixedLessons,...demoLessons,...history11Lessons,...mock11Lessons,...world11Lessons,...authorLessons,...variantLessons];
export const dynamic='force-dynamic';
function json(x:unknown,status=200){return Response.json(x,{status,headers:{'Cache-Control':'no-store'}})}
const normalize=(x:string)=>x.toLowerCase().normalize('NFKC').replace(/[‘’ʻʼ`']/g,'').replace(/\s+/g,' ').trim();
const written=(x:string)=>normalize(x).replace(/[.‐‑–—-]/g,' ').replace(/\s+/g,' ').trim();
function sanitize(l:Lesson){return {...l,questions:l.questions.map(({answer,explanation,aliases,...q})=>q)}}
async function lesson(id:string,attempt="0"):Promise<Lesson|null>{
 const demo=builtInLessons.find(x=>x.id===id);
 if(demo){
  if(demo.book==="variants")return variantFull(demo);
  if(demo.demo)return demo;
  if(authorLessons.includes(demo))return authorFull(demo,attempt);
  if(demo.book==="11-uz")return historyFull(demo,attempt);
  if(demo.book==="11-jan")return worldFull(demo,attempt);
  if(demo.book==="mixed")return mixedFull(demo,attempt);
  return schoolFull(id,attempt)??null;
 }
 return null;
}
function overview(l:Lesson){
 if(l.demo||!l.builtIn)return sanitize(l);
 return {...l,lazy:true,content:"",questionTotal:l.questionTotal??l.questions.length,questions:[]};
}
export async function GET(req:Request){try{
 const id=new URL(req.url).searchParams.get('lesson');

 if(new URL(req.url).searchParams.has("news"))return json({announcement,read:false,signedIn:false});
 if(id){
  const attempt=crypto.randomUUID();
  const l=await lesson(id,attempt);
  return l?json({...l,attempt,questions:l.questions.map(({answer,explanation,aliases,...q})=>({...q,topic:l.mock?"MS sinovi":q.type==="open"?"Yozma javob":q.table?"Jadval tahlili":"Tarixiy dalil"}))}):json({error:"Dars topilmadi."},404);
 }
 return json({signedIn:false,profile:null,lessons:builtInLessons.map(overview),attempts:[],progress:[],leaderboard:[],admin:false,adminSetup:false});

 }catch{return json({error:"Yuklab bo‘lmadi."},503)}
}
const fail=(s:string,status=400)=>json({error:s},status);
export async function POST(req:Request){try{
 const origin=req.headers.get("origin"); if(origin&&origin!==new URL(req.url).origin)return fail("So‘rov manbasi ruxsat etilmagan.",403);
 if(Number(req.headers.get('content-length')||0)>1200000)return fail("So‘rov juda katta.",413);

 const b=await req.json() as any;
  if(b?.action!=="submit"||![...authorLessons,...variantLessons].some(l=>l.id===b.id))return fail("Avval tizimga kiring.",401);

 return submitTest(b)
 }catch{return fail("So‘rovni tekshiring.")}
}
async function submitTest(b:any){
  if(builtInLessons.some(l=>l.id===b.id&&!l.demo)&&!(/^[a-f0-9-]{36}$/.test(b.attempt||"")))return fail("Test yangilandi. Iltimos, sahifani yangilab sinovni qayta boshlang.",409);
  const l=await lesson(String(b.id),b.attempt);if(!l)return fail("Test topilmadi.",404);if(!Array.isArray(b.answers)||b.answers.length!==l.questions.length)return fail("Javoblar sonini tekshiring.");const details=l.questions.map((q,i)=>{const given=b.answers[i],correct=typeof q.answer==='number'?given===q.answer:typeof given==='string'&&[q.answer,...(q.aliases||[])].some(x=>normalize(given)===normalize(x)||(l.builtIn&&written(given)===written(x))||(/^\d+$/.test(x)&&normalize(given).replace(/[- ]?(yil|ta|yosh|chi)$/,'').trim()===x));return {label:q.label,points:q.points,context:q.context,table:q.table,venn:q.venn,prompt:q.prompt,topic:q.topic,given:typeof given==='number'?(q.options?.[given]||'—'):String(given??'—').slice(0,500),answer:typeof q.answer==='number'?q.options?.[q.answer]:q.answer,explanation:q.explanation,correct}});const score=details.filter(d=>d.correct).length;return json({id:"guest",lesson_id:l.id,title:l.title,score,total:details.length,details,created_at:new Date().toISOString()})
}
