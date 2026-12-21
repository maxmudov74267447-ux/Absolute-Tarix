import {randomBytes,randomUUID} from 'node:crypto';
import {database,transaction} from '../../store';
import {digest,user} from '../../session';
import {COUNT,PENDING,applyReset,done,ownerId,snapshot} from '../../owner-reset';
export const maxDuration=60;
export const dynamic='force-dynamic';
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const hasDevice=(req:Request)=>/(?:^|;\s*)__Host-tarix=[a-f0-9]{64}(?:;|$)/.test(req.headers.get('cookie')||'');
const deny=()=>reply({available:false,error:'Bu amal faqat joriy katta admin uchun va bir marta ishlaydi.'},403);
export async function GET(req:Request){
 if(!hasDevice(req))return deny();
 return transaction(async()=>{
  const u=user(req),db=database();
  if(!u||ownerId(db)!==u.id)return deny();
  return reply({available:!done(db),count:snapshot(db).count,approved:COUNT});
 });
}
export async function POST(req:Request){
 if(!hasDevice(req)||req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')?.split(';')[0]!=='application/json')return deny();
 const body=await req.json().catch(()=>null) as {action?:string;code?:string}|null;
 return transaction(async()=>{
  const u=user(req),db=database();
  if(!u||ownerId(db)!==u.id||done(db))return deny();
  const before=snapshot(db);
  if(before.count!==COUNT)return reply({error:'Tasdiqdan beri profillar soni o‘zgargan. Hech narsa o‘chirilmadi.'},409);
  if(body?.action==='prepare'){
   const code=randomBytes(12).toString('hex'),expires=Date.now()+600000;
   db.prepare('INSERT OR REPLACE INTO settings VALUES (?,?)').bind(PENDING,JSON.stringify([u.id,digest(code),expires,before.ids])).run();
   return reply({code,expires,count:before.count});
  }
  if(body?.action!=='redeem'||typeof body.code!=='string'||!/^[a-f0-9]{24}$/.test(body.code.trim()))return reply({error:'Saytda ko‘rsatilgan kodni kiriting.'},400);
  const row=db.prepare('SELECT value FROM settings WHERE key=?').bind(PENDING).first<{value:string}>();
  let p:unknown;
  try{p=JSON.parse(row?.value??'null');}catch{p=null;}
  if(!Array.isArray(p)||p[0]!==u.id||p[1]!==digest(body.code.trim())||typeof p[2]!=='number'||p[2]<=Date.now()||p[3]!==before.ids)
   return reply({error:'Kod noto‘g‘ri, eskirgan yoki profil ro‘yxati o‘zgargan. Hech narsa o‘chirilmadi.'},409);
  const token=randomBytes(32).toString('hex');
  if(!applyReset(db,{oldId:u.id,expected:before.ids,id:'v-'+randomUUID(),name:u.name,email:u.email,token:digest(token),runId:randomUUID(),expires:Date.now()+31536000000}))
   return reply({error:'Hech narsa o‘chirilmadi. Sahifani yangilang.'},409);
  const res=reply({ok:true,removed:COUNT,newAdmin:true});
  res.headers.append('Set-Cookie','__Host-tarix='+token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000');
  return res;
 });
}
