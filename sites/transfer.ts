import {env} from 'cloudflare:workers';
export const dynamic='force-dynamic';
const cfg=()=>env as unknown as {MIGRATION_SECRET:string,DB:D1Database};
export async function GET(req:Request){
 const id=req.headers.get("oai-authenticated-user-id");
 if(!id||!cfg().MIGRATION_SECRET)return new Response(null,{status:401});
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",enc.encode(cfg().MIGRATION_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const msg=btoa(JSON.stringify([id,Date.now()]));
 const signature=await crypto.subtle.sign("HMAC",key,enc.encode(msg));
 const proof=Array.from(new Uint8Array(signature),x=>x.toString(16).padStart(2,"0")).join("");
 return Response.json({url:"https://absolute-tarix.vercel.app/login#"+encodeURIComponent(msg+"."+proof)},{headers:{"Cache-Control":"no-store"}});
}
