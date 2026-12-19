import {database,transaction,type D1Database} from "../../store";
import {user} from "../../session";
export const maxDuration=60;
export async function GET(req:Request){return transaction(()=>read(req))}
export async function POST(req:Request){return transaction(()=>write(req))}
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
type Bindings={DB:D1Database;ADMIN_EMAIL?:string};
const bindings=():Bindings=>({DB:database()});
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
 const row=await bindings().DB.prepare("SELECT id,book,chapter,title,content,questions,kind FROM lessons WHERE id=?").bind(id).first<any>();return row?{...row,questions:JSON.parse(row.questions)}:null}
function owner(email:string){return !!bindings().ADMIN_EMAIL&&email===bindings().ADMIN_EMAIL!.toLowerCase()}
async function admin(id:string){const row=await bindings().DB.prepare("SELECT value FROM settings WHERE key='admin_user'").first<{value:string}>();const granted=bindings().DB.prepare("SELECT 1 FROM settings WHERE key=?").bind("role:admin:"+id).first();
 return {isOwner:row?.value===id,initialized:!!row,allowed:row?.value===id||!!granted};}
async function profile(u:{id:string,name:string}){await bindings().DB.prepare("INSERT OR IGNORE INTO profiles (id,name) VALUES (?,?)").bind(u.id,u.name).run();return bindings().DB.prepare("SELECT name,grade,goal,upper(substr(id,-8)) AS code FROM profiles WHERE id=?").bind(u.id).first()}
function overview(l:Lesson){
 if(l.demo||!l.builtIn)return sanitize(l);
 return {...l,lazy:true,content:"",questionTotal:l.questionTotal??l.questions.length,questions:[]};
}
const curriculum=JSON.stringify(builtInLessons.filter(l=>l.kind==="lesson"&&!l.demo).map(l=>l.id));
const realProgress="(lesson_id IN (SELECT value FROM json_each(?)) OR lesson_id IN (SELECT id FROM lessons WHERE kind='lesson'))";
// Both visit times and the presence window use D1's UTC clock.
const cutoff="datetime('now','-75 seconds')";
const statusColumns=`p.last_visit_at,p.last_seen_at,
 CASE WHEN p.last_seen_at >= ${cutoff} THEN 1 ELSE 0 END AS online,
 CASE WHEN p.last_visit_at IS NULL THEN NULLIF(MAX(
   COALESCE((SELECT MAX(created_at) FROM attempts WHERE user_id=p.id),''),
   COALESCE((SELECT MAX(created_at) FROM progress WHERE user_id=p.id),'')
 ),'') END AS last_study_at`;
async function recordPresence(db:D1Database,u:{id:string,name:string},entering:boolean){
 // A second tab or device never marks another open session offline.
 await db.prepare(`INSERT INTO profiles (id,name,last_visit_at,last_seen_at)
  VALUES(?,?,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
  ON CONFLICT(id) DO UPDATE SET
  last_visit_at=CASE WHEN ?=1 OR last_visit_at IS NULL OR last_seen_at IS NULL OR last_seen_at < ${cutoff}
    THEN CURRENT_TIMESTAMP ELSE last_visit_at END,
  last_seen_at=CURRENT_TIMESTAMP`).bind(u.id,u.name,entering?1:0).run();
 return json({ok:true,admin:(await admin(u.id)).allowed});
}
async function activity(req:Request,adminId:string){
 if(!(await admin(adminId)).allowed)return fail("Administrator ruxsati kerak.",403);
 const db=bindings().DB,params=new URL(req.url).searchParams;
 const page=Math.min(1000000,Math.max(0,Number.parseInt(params.get("page")||"0",10)||0));
 const limit=20,offset=page*limit,person=params.get("person");
 if(person){
  const lessons=params.get("tab")==="lessons";
  const query=lessons?
    db.prepare("SELECT lesson_id,created_at FROM progress WHERE user_id=? AND "+realProgress+" ORDER BY created_at DESC,lesson_id LIMIT ? OFFSET ?").bind(person,curriculum,limit+1,offset):
    db.prepare(`SELECT id,lesson_id,title,score,total,created_at,
      CASE WHEN total=55 THEN (SELECT ROUND(SUM(CASE WHEN json_extract(value,'$.correct') THEN json_extract(value,'$.points') ELSE 0 END),1) FROM json_each(attempts.details)) END AS points
      FROM attempts WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?`).bind(person,limit+1,offset);
  const [events,presence]=await Promise.all([
    query.all(),db.prepare(`SELECT ${statusColumns} FROM profiles p WHERE p.id=?`).bind(person).first()
  ]);
  const rows=events.results;
  return json({rows:rows.slice(0,limit),more:rows.length>limit,presence});
 }
 const search=(params.get("q")||"").trim().slice(0,60).toLowerCase();
 const status=params.get("status");
 const filter=" WHERE instr(lower(name),?)>0"+(status==="online"?` AND last_seen_at >= ${cutoff}`:
  status==="offline"?` AND (last_seen_at IS NULL OR last_seen_at < ${cutoff})`:"");
 const count=await db.prepare("SELECT COUNT(*) n FROM profiles"+filter).bind(search).first<{n:number}>();
 const query=db.prepare(`SELECT p.id,p.name,p.grade,p.goal,p.created_at,${statusColumns},
  EXISTS(SELECT 1 FROM settings WHERE key='admin_user' AND value=p.id) AS isOwner,
  p.id=? AS isSelf,
  EXISTS(SELECT 1 FROM settings WHERE (key='admin_user' AND value=p.id) OR key='role:admin:'||p.id) AS isAdmin,
  EXISTS(SELECT 1 FROM accounts WHERE id=p.id) AS registered,
  (SELECT COUNT(*) FROM progress WHERE user_id=p.id AND ${realProgress}) AS completed,
  (SELECT COUNT(DISTINCT lesson_id) FROM attempts WHERE user_id=p.id) AS tests,
  (SELECT COUNT(*) FROM attempts WHERE user_id=p.id) AS tries,
  (SELECT ROUND(AVG(100.0*score/NULLIF(total,0))) FROM attempts WHERE user_id=p.id) AS average
  FROM (SELECT * FROM profiles ${filter} ORDER BY created_at DESC,id LIMIT ? OFFSET ?) p ORDER BY p.created_at DESC,p.id`);
 return json({rows:(await query.bind(adminId,curriculum,search,limit,offset).all()).results,total:count?.n??0,more:(count?.n??0)>offset+limit});
}

async function read(req:Request){try{
 const u=user(req), db=bindings().DB;
 if(new URL(req.url).searchParams.has("activity"))return u?await activity(req,u.id):fail("Tizimga kiring.",401);
 const id=new URL(req.url).searchParams.get('lesson');
 if(new URL(req.url).searchParams.has("news")){
  const read=u?!!await db.prepare("SELECT 1 FROM settings WHERE key=?").bind('read:'+announcement.id+':'+u.id).first():false;
  return json({announcement,read,signedIn:!!u});
 }
 if(id){
  if(!u&&!builtInLessons.some(l=>l.id===id))return json({error:"Tizimga kiring."},401);
  const attempt=crypto.randomUUID();
  const l=await lesson(id,attempt);
  return l?json({...l,attempt,questions:l.questions.map(({answer,explanation,aliases,...q})=>({...q,topic:l.mock?"MS sinovi":q.type==="open"?"Yozma javob":q.table?"Jadval tahlili":"Tarixiy dalil"}))}):json({error:"Dars topilmadi."},404);
 }
 if(!u)return json({signedIn:false,profile:null,lessons:builtInLessons.map(overview),attempts:[],progress:[],leaderboard:[],admin:false,adminSetup:false});
 const p=await profile(u), a=await admin(u.id);
 const rows=await db.prepare("SELECT id,book,chapter,title,content,questions,kind FROM lessons ORDER BY created_at").all<any>();
 const all=[...builtInLessons,...rows.results.map(r=>({...r,questions:JSON.parse(r.questions)}))];
 const attempts=(await db.prepare("SELECT id,lesson_id,title,score,total,details,created_at FROM attempts WHERE user_id=? ORDER BY created_at DESC LIMIT 100").bind(u.id).all<any>()).results.map(r=>({...r,details:JSON.parse(r.details)}));
 const progress=(await db.prepare("SELECT lesson_id FROM progress WHERE user_id=?").bind(u.id).all<{lesson_id:string}>()).results.map(r=>r.lesson_id);
 const leaderboard=(await db.prepare("SELECT p.name, SUM(a.best) AS points, COUNT(*) AS tests, CASE WHEN p.id=? THEN 1 ELSE 0 END AS is_me FROM (SELECT user_id,lesson_id,MAX(score) AS best FROM attempts WHERE lesson_id NOT LIKE 'demo-%' GROUP BY user_id,lesson_id) a JOIN profiles p ON a.user_id=p.id GROUP BY p.id ORDER BY points DESC LIMIT 50").bind(u.id).all()).results;
 const userCount=a.allowed?(await db.prepare("SELECT COUNT(*) n FROM profiles").first<{n:number}>())?.n:undefined;
 return json({signedIn:true,profile:p,lessons:all.filter(l=>!l.demo).map(overview),attempts,progress,leaderboard,admin:a.allowed,adminSetup:!a.initialized&&owner(u.email),userCount});
 }catch(e){console.error("GET platform",e);return json({error:"Ma’lumotlar bazasiga ulanib bo‘lmadi. Qayta urinib ko‘ring."},503)}}
const fail=(s:string,status=400)=>json({error:s},status);
async function write(req:Request){try{
 const u=user(req);
 const origin=req.headers.get("origin"); if(origin&&origin!==new URL(req.url).origin)return fail("So‘rov manbasi ruxsat etilmagan.",403);
 if(Number(req.headers.get('content-length')||0)>1200000)return fail("So‘rov juda katta.",413);
 const b=await req.json() as any, db=bindings().DB;
 if(!u){
  // Anonymous practice is confined to public reference lessons and practice tests and never persists scores.
  if(b?.action!=="submit"||![...authorLessons,...variantLessons].some(l=>l.id===b.id))return fail("Avval tizimga kiring.",401);
  return submitTest(b,null,db);
 }
 if(b.action==="grant-admin"||b.action==="revoke-admin"){
  if(origin!==new URL(req.url).origin||!(await admin(u.id)).allowed)return fail("Administrator ruxsati kerak.",403);
  if(typeof b.id!=="string"||!b.id||b.id===u.id)return fail("Boshqa foydalanuvchini tanlang.");
  const target=db.prepare("SELECT p.name FROM profiles p JOIN accounts a ON a.id=p.id WHERE p.id=?").bind(b.id).first();
  if(!target)return fail("Bu profil hali yangi saytga bog‘lanmagan.",404);
  if(target.name!==b.name)return fail("Profil o‘zgardi. Ro‘yxatni yangilang.",409);
  const role=await admin(b.id);
  if(b.action==="revoke-admin"){
   if(role.isOwner)return fail("Asosiy administrator huquqini bekor qilib bo‘lmaydi.",403);
   if(!role.allowed)return fail("Bu foydalanuvchi admin emas.",409);
   db.prepare("DELETE FROM settings WHERE key=?").bind("role:admin:"+b.id).run();
   return json({ok:true});
  }
  if(!role.allowed)db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES (?,?)").bind("role:admin:"+b.id,JSON.stringify({by:u.id,at:new Date().toISOString()})).run();
  return json({ok:true});
 }
 if(b.action==="presence")return await recordPresence(db,u,b.entering===true);
 await profile(u);
 if(b.action==="read-news"){
  if(b.id!==announcement.id)return fail("Xabar topilmadi.",404);
  await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)").bind("read:"+announcement.id+":"+u.id,"1").run();
  return json({ok:true});
 }
 if(b.action==="setup-admin"){if(!owner(u.email))return fail("Faqat sayt egasi administratorni faollashtira oladi.",403);await db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('admin_user',?)").bind(u.id).run();const a=await admin(u.id);return a.allowed?json({ok:true}):fail("Administrator allaqachon belgilangan.",403);}
 if(b.action==="profile"){const name=String(b.name||"").trim().slice(0,60);const grade=String(b.grade);const goal=String(b.goal);if(!name||!['6','7','8','9','10','11','Bitiruvchi'].includes(grade)||!['C','C+','B','B+','A','A+'].includes(goal))return fail("Profil qiymatlarini tekshiring.");await db.prepare("UPDATE profiles SET name=?,grade=?,goal=? WHERE id=?").bind(name,grade,goal,u.id).run();return json({ok:true});}
 if(b.action==="progress"){const l=await lesson(String(b.id));if(!l||l.kind!=="lesson"||l.demo)return fail("Yozma dars topilmadi.",404);await db.prepare("INSERT OR IGNORE INTO progress (user_id,lesson_id) VALUES (?,?)").bind(u.id,l.id).run();return json({ok:true});}
 if(b.action==="submit")return await submitTest(b,u,db);
 if(b.action==="admin-save"||b.action==="admin-delete"||b.action==="admin-edit"){
  if(!(await admin(u.id)).allowed)return fail("Administrator ruxsati talab qilinadi.",403);
  if(b.action==="admin-delete"){if(builtInLessons.some(l=>l.id===b.id))return fail("Darslikka asoslangan materialni bu paneldan o‘chirib bo‘lmaydi.",403);await db.prepare("DELETE FROM lessons WHERE id=?").bind(String(b.id)).run();return json({ok:true});}
  if(b.action==="admin-edit"){const l=await lesson(String(b.id));return l&&!l.demo&&!l.builtIn?json(l):fail("Dars topilmadi.",404);}
  const l=b.lesson as Lesson;
  if(!l||typeof l.title!=='string'||!l.title.trim()||typeof l.content!=='string'||!l.content.trim()||typeof l.chapter!=='string'||!l.chapter.trim()||!/^([6-9]|10|11)-(uz|jan)$/.test(l.book)||!['lesson','chapter'].includes(l.kind)||!Array.isArray(l.questions)||l.questions.length<1||l.questions.length>100||(l.kind==='lesson'&&l.questions.length!==20))return fail("Dars va testni tekshiring: mavzu uchun aynan 20 ta savol, bob uchun kamida 1 ta savol kerak.");
  for(const q of l.questions){if(typeof q.prompt!=='string'||!q.prompt.trim()||typeof q.explanation!=='string'||!q.explanation.trim()||typeof q.topic!=='string'||!(typeof q.answer==='string'&&q.answer.trim()||typeof q.answer==='number'&&Array.isArray(q.options)&&q.options.length>=2&&q.options.every(x=>typeof x==='string')&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length))return fail("Har bir savolga matn, javob, mavzu va izoh kiriting.");}
  const id=typeof l.id==='string'&&/^[a-f0-9-]{36}$/.test(l.id)?l.id:crypto.randomUUID();
  await db.prepare("INSERT INTO lessons (id,book,chapter,title,content,questions,kind) VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET book=excluded.book,chapter=excluded.chapter,title=excluded.title,content=excluded.content,questions=excluded.questions,kind=excluded.kind").bind(id,l.book,l.chapter.trim().slice(0,200),l.title.trim().slice(0,200),l.content.slice(0,120000),JSON.stringify(l.questions),l.kind).run();return json({ok:true,id});
 }
 return fail("Noma’lum amal.");
 }catch(e){console.error("POST platform",e);return fail("Amal bajarilmadi. Qayta urinib ko‘ring.",503)}}

async function submitTest(b:any,u:{id:string}|null,db:D1Database){
  if(builtInLessons.some(l=>l.id===b.id&&!l.demo)&&!(/^[a-f0-9-]{36}$/.test(b.attempt||"")))return fail("Test yangilandi. Iltimos, sahifani yangilab sinovni qayta boshlang.",409);
  const l=await lesson(String(b.id),b.attempt);if(!l)return fail("Test topilmadi.",404);if(!Array.isArray(b.answers)||b.answers.length!==l.questions.length)return fail("Javoblar sonini tekshiring.");const details=l.questions.map((q,i)=>{const given=b.answers[i],correct=typeof q.answer==='number'?given===q.answer:typeof given==='string'&&[q.answer,...(q.aliases||[])].some(x=>normalize(given)===normalize(x)||(l.builtIn&&written(given)===written(x))||(/^\d+$/.test(x)&&normalize(given).replace(/[- ]?(yil|ta|yosh|chi)$/,'').trim()===x));return {label:q.label,points:q.points,context:q.context,table:q.table,venn:q.venn,prompt:q.prompt,topic:q.topic,given:typeof given==='number'?(q.options?.[given]||'—'):String(given??'—').slice(0,500),answer:typeof q.answer==='number'?q.options?.[q.answer]:q.answer,explanation:q.explanation,correct}});const score=details.filter(d=>d.correct).length;const id=u?crypto.randomUUID():"guest";if(u)await db.prepare("INSERT INTO attempts (id,user_id,lesson_id,title,score,total,details) VALUES (?,?,?,?,?,?,?)").bind(id,u.id,l.id,l.title,score,details.length,JSON.stringify(details)).run();return json({id,lesson_id:l.id,title:l.title,score,total:details.length,details,created_at:new Date().toISOString()});}
