'use client';
import {useState,useEffect} from 'react';
import {Landmark} from 'lucide-react';
import GoogleSignIn from '../GoogleSignIn';
export default function Login(){
 const [proof,setProof]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{if(location.hash){setProof(decodeURIComponent(location.hash.slice(1)));history.replaceState(null,'','/login')}},[]);
 return <main style={{maxWidth:490,margin:'6vh auto',padding:18}}>
 <section className="panel formpanel"><a href="/" style={{display:'flex',alignItems:'center',gap:10,color:'var(--green)'}}><Landmark/>Absolute Tarix</a>
 <h1>{proof?'Profilni bog‘lash':'Kirish'}</h1>
 <p>{proof?'Saqlangan natijalaringizni shu qurilmada oching.':'Yangi profil shu qurilmada saqlanadi. Eski profilingiz uchun shaxsiy havolangizdan foydalaning.'}</p>
 {!proof&&<GoogleSignIn mode="login"/>}
 <form onSubmit={async e=>{
 e.preventDefault();setBusy(true);setError('');
 try{const data=Object.fromEntries(new FormData(e.currentTarget));const r=await fetch('/api/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,proof})});
 if(!r.ok){setError((await r.json()).error);return}
 const dest=new URLSearchParams(location.search).get('return_to');
 location.replace(dest?.startsWith('/?')?dest:'/');
 }catch{setError('Ulanib bo‘lmadi. Qayta urinib ko‘ring.')}finally{setBusy(false)}
 }}>
 <label>Ism<input name="first" maxLength={30} autoComplete="given-name" required/></label>
 <label>Familiya<input name="last" maxLength={30} autoComplete="family-name" required/></label>
 <label>Gmail<input type="email" name="gmail" placeholder="ism@gmail.com" autoComplete="email" required/></label>
 {error&&<p role="alert">{error}</p>}
 <button className="primary" disabled={busy}>{busy?'Kutilmoqda…':'Kirish'}</button></form>
 <p style={{fontSize:13,color:'var(--muted)'}}>Gmail tasdiqlanmaydi. Boshqa qurilmada kirish uchun kabinetdagi shaxsiy havolani saqlang.</p>
 </section></main>
}
