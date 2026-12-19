import {transaction,database} from '../../store';
import {randomBytes,randomUUID} from 'node:crypto';
import {claim,digest,user} from '../../session';
export const maxDuration=60;
const error=(message:string)=>Response.json({error:message},{status:400});
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin)return error("So‘rovni tekshiring.");
 const input=await req.json();
 if(input.mode)return transaction(async()=>{
  const u=user(req);if(!u)return error("Tizimga kiring.");
  const db=database();
  if(input.mode==='logout'){
   const cookie=req.headers.get('cookie')!.match(/(?:^|;\s*)__Host-tarix=([a-f0-9]{64})(?:;|$)/)![1];
   db.prepare("DELETE FROM devices WHERE token=?").bind(digest(cookie)).run();
   return Response.json({ok:true},{headers:{'Set-Cookie':'__Host-tarix=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'}})
  }
  const proof=randomBytes(32).toString('hex');
  db.prepare("INSERT OR REPLACE INTO settings VALUES (?,?)").bind('restore:'+u.id,digest(proof)).run();
  return Response.json({proof},{headers:{'Cache-Control':'no-store'}})
 });
 const clean=(s:unknown)=>typeof s==='string'?s.trim():'';
 const first=clean(input.first),last=clean(input.last),gmail=clean(input.gmail).toLowerCase(),proof=clean(input.proof);
 if(!first||!last||first.length+last.length>60||!/^([a-z0-9.]{1,64})@gmail\.com$/.test(gmail)||proof.length>1024)return error("Ism, familiya va Gmail manzilini tekshiring.");
 return transaction(async()=>{
 const db=database();
 const id=proof?claim(proof):'v-'+randomUUID();
 if(!id)return error("Bog‘lash havolasi yaroqsiz yoki muddati tugagan. Yangi havola oling.");
 const token=randomBytes(32).toString('hex');
 db.prepare("INSERT INTO profiles(id,name) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name").bind(id,first+' '+last).run();
 db.prepare("INSERT OR REPLACE INTO accounts VALUES (?,?)").bind(id,gmail).run();
 db.prepare("DELETE FROM devices WHERE expires<?").bind(Date.now()).run();
 db.prepare("INSERT INTO devices VALUES (?,?,?,?)").bind(digest(token),id,gmail,Date.now()+31536000000).run();
 return Response.json({ok:true},{headers:{'Set-Cookie':'__Host-tarix='+token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000','Cache-Control':'no-store'}})
 })
}
