import {randomBytes} from 'node:crypto';
import {OAuth2Client} from 'google-auth-library';
import {database,transaction} from '../../store';
import {digest,user} from '../../session';
import {resolveGoogleAccount,type GoogleMode} from '../../google-accounts';

export const runtime='nodejs';
export const maxDuration=60;
const google=new OAuth2Client();
const nonceCookie='__Host-tarix-google';
const attrs='; Path=/; HttpOnly; Secure; SameSite=Lax';
const ttl=600;
function sameOrigin(req:Request){return req.headers.get('origin')===new URL(req.url).origin}
function reply(body:unknown,status=200,cookie?:string){
 const headers=new Headers({'Cache-Control':'no-store'});
 if(cookie)headers.append('Set-Cookie',cookie);
 return Response.json(body,{status,headers});
}
const disabled=()=>reply({enabled:false},404);
const invalid=()=>reply({error:'Google orqali kirish tasdiqlanmadi. Qayta urinib ko‘ring.'},400);
export async function POST(req:Request){
 const clientId=process.env.GOOGLE_CLIENT_ID;
 if(!clientId)return disabled();
 if(!sameOrigin(req))return invalid();
 const contentType=req.headers.get('content-type')?.split(';')[0]?.trim();
 if(contentType!=='application/json')return invalid();
 let body;
 try{
  const reader=req.body?.getReader();
  if(!reader)return invalid();
  const decoder=new TextDecoder();
  let size=0,input='';
  for(;;){
   const {value,done}=await reader.read();
   if(done)break;
   if((size+=value.byteLength)>16384){await reader.cancel();return invalid();}
   input+=decoder.decode(value,{stream:true});
  }
  body=JSON.parse(input+decoder.decode());
 }catch{return invalid();}
 const mode=body?.mode as GoogleMode;
 if(mode!=='login'&&mode!=='register'&&mode!=='link')return invalid();
 const session=req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-tarix=([a-f0-9]{64})(?:;|$)/)?.[1];
 if(mode==='link'&&!session)return invalid();
 const bound=session&&mode==='link'?digest(session):'-';
 if(body.action==='start'){
  const nonce=randomBytes(32).toString('hex');
  return reply({clientId,nonce},200,nonceCookie+'='+mode+'.'+nonce+'.'+bound+attrs+'; Max-Age='+ttl);
 }
 if(body.action!=='verify'||typeof body.credential!=='string'||body.credential.length>12000)return invalid();
 const challenge=req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-tarix-google=(login|register|link)\.([a-f0-9]{64})\.([a-f0-9]{64}|-)(?:;|$)/);
 if(!challenge||challenge[1]!==mode||challenge[3]!==bound)return invalid();
 let payload;
 try{payload=(await google.verifyIdToken({idToken:body.credential,audience:clientId})).getPayload();}catch{return invalid();}
 if(!payload||!('nonce' in payload)||payload.nonce!==challenge[2]||payload.email_verified!==true||typeof payload.sub!=='string'||!payload.sub||typeof payload.email!=='string'||payload.email.length>254)return invalid();
 const identity={sub:payload.sub,email:payload.email.toLowerCase(),name:(payload.name?.trim()||'O‘quvchi').slice(0,60)};
 const nonceKey='google:nonce:'+digest(challenge[2]);
 return transaction(async()=>{
  const db=database();
  const account=resolveGoogleAccount(db,mode,identity,user(req),()=>{
   db.prepare("DELETE FROM settings WHERE key LIKE 'google:nonce:%' AND CAST(value AS INTEGER) < ?").bind(Date.now()).run();
   return !!db.prepare('INSERT OR IGNORE INTO settings VALUES (?,?)').bind(nonceKey,String((payload.exp+600)*1000)).run().changes;
  });
  if('error' in account)return reply({error:account.error},409);
  const res=reply({ok:true},200,nonceCookie+'='+attrs+'; Max-Age=0');
  if(mode!=='link'){
   const token=randomBytes(32).toString('hex');
   db.prepare('DELETE FROM devices WHERE expires<?').bind(Date.now()).run();
   db.prepare('INSERT INTO devices VALUES (?,?,?,?)').bind(digest(token),account.id,account.email,Date.now()+31536000000).run();
   res.headers.append('Set-Cookie','__Host-tarix='+token+attrs+'; Max-Age=31536000');
  }
  return res;
 });
}

