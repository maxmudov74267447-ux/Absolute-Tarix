import {DatabaseSync} from 'node:sqlite';
import {get,put} from '@vercel/blob';
import {randomUUID} from "node:crypto";
import {AsyncLocalStorage} from 'node:async_hooks';
import {writeFileSync,readFileSync,rmSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import schema from './schema.json';
const file="school-v1.sqlite.gz";
class DB {
 dirty=false;
 constructor(public sql:DatabaseSync){}
 prepare(query:string){
  const st=this.sql.prepare(query);
  const db=this;
  function bind(...a:any[]){return {
   bind,first:<T=any>()=>st.get(...a) as T|undefined,
   all:<T=any>()=>({results:st.all(...a) as T[]}),
   run:()=>{const r=st.run(...a);if(r.changes)db.dirty=true;return r}
  }}
  return bind()
 }
}
export type D1Database=DB;
const ctx=new AsyncLocalStorage<DB>();
export function database(){return ctx.getStore()!}
async function seed(db:DB){
 const key=process.env.MIGRATION_SECRET;
 if(!key)throw Error("Missing import configuration");
 db.sql.exec(schema);
 for(const table of ['profiles','settings','progress','lessons','attempts']){
  for(let offset=0;;offset+=25){
   const r=await fetch("https://tarix-akademiya-ms.maxmudov74267447.chatgpt.site/api/transfer",{method:"POST",headers:{"Content-Type":"application/json","x-transfer-key":key},body:JSON.stringify({table,offset}),redirect:'error',cache:"no-store"});
   if(!r.ok)throw Error('Import '+table+' '+r.status);
   const rows=await r.json() as any[];
   if(!Array.isArray(rows))throw Error("Invalid import");
   for(const row of rows){
    const names=Object.keys(row);
    if(!names.every(n=>/^[a-z_]+$/.test(n)))throw Error("Invalid field");
    db.sql.prepare("INSERT INTO "+table+" ("+names.join(",")+") VALUES ("+names.map(()=>"?").join(",")+")").run(...Object.values(row) as any[]);
   }
   if(rows.length<25)break;
  }
 }
 if(!db.sql.prepare("SELECT 1 FROM profiles LIMIT 1").get())throw Error("Empty import");
 db.dirty=true;
}
export async function transaction(fn:()=>Promise<Response>){
 for(let i=0;i<5;i++){
 const path='/tmp/'+randomUUID()+'.db';
 let sql:DatabaseSync|undefined;
 try{
  const existing=await get(file,{access:'private',useCache:false});
  if(existing){
   if(!existing.stream||!existing.blob.etag)throw Error("Missing snapshot");
   writeFileSync(path,gunzipSync(Buffer.from(await new Response(existing.stream).arrayBuffer())),{mode:0o600});
  }
  sql=new DatabaseSync(path);
  const db=new DB(sql);
  if(!existing)await seed(db);
  const res=await ctx.run(db,fn);
  sql.close();sql=undefined;
  if(db.dirty&&res.ok){
   try{await put(file,gzipSync(readFileSync(path)),{access:'private',addRandomSuffix:false,...existing?{allowOverwrite:true,ifMatch:existing.blob.etag}:{allowOverwrite:false}})}
   catch(e){if(i<4){await new Promise(r=>setTimeout(r,250*(i+1)));continue}throw e}
  }
  return res;
 }catch(e){console.error('Storage',e instanceof Error?e.name+' '+e.message.slice(0,120):'error');break}
 finally{sql?.close();rmSync(path,{force:true})}
 }
 return Response.json({error:"Saqlash xizmati vaqtincha band. Qayta urinib ko‘ring."},{status:503})
}
