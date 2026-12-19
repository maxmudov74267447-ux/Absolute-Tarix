import {database} from './store';
import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
export const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export function user(req:Request){
 const cookie=req.headers.get("cookie")?.match(/(?:^|;\s*)__Host-tarix=([a-f0-9]{64})(?:;|$)/)?.[1];
 if(!cookie)return null;
 return database().prepare("SELECT p.id,p.name,a.gmail AS email FROM devices d JOIN profiles p ON p.id=d.user_id JOIN accounts a ON a.id=p.id WHERE d.token=? AND d.expires>?").bind(digest(cookie),Date.now()).first<{id:string,name:string,email:string}>()||null;
}
export function claim(proof:string){
 if(/^[0-9a-f]{64}$/.test(proof))return database().prepare("SELECT substr(key,9) id FROM settings WHERE key LIKE 'restore:%' AND value=?").bind(digest(proof)).first()?.id||null;
 const [msg,mac]=proof.split('.');
 if(!msg||!/^[a-f0-9]{64}$/.test(mac))return null;
 const expected=createHmac('sha256',process.env.MIGRATION_SECRET!).update(msg).digest();
 if(!timingSafeEqual(expected,Buffer.from(mac,'hex')))return null;
 const [id,ts]=JSON.parse(Buffer.from(msg,'base64').toString());
 if(!id||Math.abs(Date.now()-ts)>900000)return null;
 const db=database();
 if(!db.prepare("SELECT id FROM profiles WHERE id=?").bind(id).first())return null;
 return db.prepare("INSERT OR IGNORE INTO claims VALUES (?)").bind(digest(msg)).run().changes?id:null;
}
