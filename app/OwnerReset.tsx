'use client';
import {useEffect,useState} from 'react';
export default function OwnerReset(){
 const [available,setAvailable]=useState(false),[count,setCount]=useState(0),[approved,setApproved]=useState(12),[code,setCode]=useState(''),[input,setInput]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
 useEffect(()=>{
  if(new URLSearchParams(location.search).get('reset')!=='1')return;
  let active=true;
  void fetch('/api/owner-reset',{cache:'no-store'}).then(r=>r.json()).then(x=>{if(active&&x.available){setAvailable(true);setCount(x.count);setApproved(x.approved);}}).catch(()=>{});
  return()=>{active=false;};
 },[]);
 async function action(action:'prepare'|'redeem'){
  setBusy(true);setMsg('');
  try{
   const res=await fetch('/api/owner-reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,code:action==='redeem'?input:undefined})});
   const x=await res.json();
   if(!res.ok){setMsg(x.error||'Amal bajarilmadi.');return;}
   if(action==='prepare'){setCode(x.code);setInput('');setCount(x.count);return;}
   setCode('');setInput('');setDone(true);setMsg(x.removed+' ta eski profil va natijalari o‘chirildi. Yangi katta admin profilingiz ochildi.');
  }catch{setMsg('So‘rov natijasini ololmadik. Qayta bosishdan oldin sahifani yangilang.');}
  finally{setBusy(false);}
 }
 if(!available&&!done)return null;
 return <section className="panel formpanel" aria-label="Profillarni bir martalik tozalash">
  <h2>Profillarni bir martalik tozalash</h2>
  {!done&&<p>{count} ta profil topildi. Tasdiqlangan son: {approved}. Profillar, natijalar va dars tarixi o‘chadi; darslar va savollar qoladi. Joriy Vercel hisobingiz o‘rniga bo‘sh katta admin profili ochiladi.</p>}
  {!done&&count===approved&&<button type="button" className="secondary" disabled={busy} onClick={()=>void action('prepare')}>{code?'Yangi kod olish':'Bir martalik kodni olish'}</button>}
  {!done&&count!==approved&&<p>Profillar soni o‘zgargani uchun tozalash bloklandi.</p>}
  {code&&!done&&<form onSubmit={e=>{e.preventDefault();void action('redeem');}}>
   <p>Bu kodni hech kimga yubormang. U faqat joriy katta admin sessiyasida 10 daqiqa amal qiladi.</p>
   <label>Bir martalik kod<input readOnly value={code} onFocus={e=>e.target.select()} /></label>
   <label>Kodni shu yerga kiriting<input type="password" value={input} onChange={e=>setInput(e.target.value)} autoComplete="off" required /></label>
   <button className="primary" disabled={busy||input.trim().length!==24}>Profillarni o‘chirish va yangi katta adminni ochish</button>
  </form>}
  {msg&&<p role="status">{msg}</p>}
  {done&&<a className="secondary" href="/?profil=1">Yangi profilni ochish</a>}
 </section>;
}
