import type {D1Database} from './store';
export const COUNT=12,PENDING='owner-reset:pending',DONE='owner-reset:complete';
export function snapshot(db:D1Database){
 const rows=db.prepare('SELECT id FROM profiles ORDER BY id COLLATE BINARY').all<{id:string}>().results;
 return {count:rows.length,ids:JSON.stringify(rows.map(x=>x.id))};
}
export function ownerId(db:D1Database){
 return db.prepare("SELECT value FROM settings WHERE key='admin_user'").first<{value:string}>()?.value;
}
export function done(db:D1Database){return !!db.prepare('SELECT 1 FROM settings WHERE key=?').bind(DONE).first()}
export function applyReset(db:D1Database,x:{oldId:string;expected:string;id:string;name:string;email:string;token:string;runId:string;expires:number}){
 const before=snapshot(db);
 if(ownerId(db)!==x.oldId||done(db)||before.count!==COUNT||before.ids!==x.expected)return false;
 // Caller commits the whole private Blob snapshot against its previous ETag.
 for(const table of ['attempts','progress','devices','accounts','claims','profiles'])db.prepare('DELETE FROM '+table).run();
 db.prepare("DELETE FROM settings WHERE key IN ('admin_user',?) OR key LIKE 'read:%' OR key LIKE 'restore:%' OR key LIKE 'role:admin:%' OR key LIKE 'google:%'").bind(PENDING).run();
 db.prepare('INSERT INTO profiles(id,name) VALUES (?,?)').bind(x.id,x.name).run();
 db.prepare('INSERT INTO accounts(id,gmail) VALUES (?,?)').bind(x.id,x.email).run();
 db.prepare('INSERT INTO devices VALUES (?,?,?,?)').bind(x.token,x.id,x.email,x.expires).run();
 db.prepare("INSERT INTO settings VALUES ('admin_user',?)").bind(x.id).run();
 db.prepare('INSERT INTO settings VALUES (?,?)').bind(DONE,x.runId).run();
 return true;
}
