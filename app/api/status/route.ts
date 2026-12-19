import {transaction,database} from '../../store';
export const maxDuration=60;
export const dynamic='force-dynamic';
export function GET(){
 return transaction(async()=>{
 const counts=Object.fromEntries(['profiles','progress','attempts','lessons'].map(t=>[t,database().prepare("SELECT COUNT(*) n FROM "+t).first().n]));
 return Response.json({ready:true,counts},{headers:{'Cache-Control':'no-store'}})
 })
}
