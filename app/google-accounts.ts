import {randomUUID} from 'node:crypto';
import type {D1Database} from './store';
export type GoogleMode='login'|'register'|'link';
type GoogleIdentity={sub:string;email:string;name:string};
type LocalIdentity={id:string;email:string};
export function resolveGoogleAccount(db:D1Database, mode:GoogleMode, google:GoogleIdentity, current:LocalIdentity|null, beforeWrite:()=>boolean){
 const subjectKey='google:subject:'+google.sub;
 const setting=(key:string)=>db.prepare('SELECT value FROM settings WHERE key=?').bind(key).first<{value:string}>()?.value;
 const linked=setting(subjectKey);
 if(mode==='link'){
  if(!current)return {error:'Avval eski profilingizga kiring.'};
  const already=setting('google:account:'+current.id);
  if((linked&&linked!==current.id)||(already&&already!==google.sub))return {error:'Bu Google akkaunti yoki profil boshqa akkauntga bog‘langan.'};
  if(!beforeWrite())return {error:'Kirish so‘rovi eskirgan. Sahifani yangilang.'};
  db.prepare('INSERT OR IGNORE INTO settings VALUES (?,?)').bind(subjectKey,current.id).run();
  db.prepare('INSERT OR IGNORE INTO settings VALUES (?,?)').bind('google:account:'+current.id,google.sub).run();
  return {id:current.id,email:current.email};
 }
 if(current)return {error:'Boshqa profilga kirishdan oldin joriy profildan chiqing.'};
 if(linked){
  const account=db.prepare('SELECT a.id,a.gmail AS email FROM accounts a JOIN profiles p ON p.id=a.id WHERE a.id=?').bind(linked).first<LocalIdentity>();
  if(!account)return {error:'Bog‘langan profil topilmadi.'};
  if(!beforeWrite())return {error:'Kirish so‘rovi eskirgan. Sahifani yangilang.'};
  return account;
 }
 if(mode!=='register')return {error:'Bu Google akkaunti hali bog‘lanmagan. Eski profilingizga kirib, uni kabinetdan bog‘lang yoki yangi profil oching.'};
 if(!beforeWrite())return {error:'Kirish so‘rovi eskirgan. Sahifani yangilang.'};
 const id='v-'+randomUUID();
 db.prepare('INSERT INTO profiles(id,name) VALUES (?,?)').bind(id,google.name).run();
 db.prepare('INSERT INTO accounts VALUES (?,?)').bind(id,google.email).run();
 db.prepare('INSERT INTO settings VALUES (?,?)').bind(subjectKey,id).run();
 db.prepare('INSERT INTO settings VALUES (?,?)').bind('google:account:'+id,google.sub).run();
 return {id,email:google.email};
}

