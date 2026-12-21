'use client';
import {useEffect,useRef,useState} from 'react';
import type {GoogleMode} from './google-accounts';

type GoogleUI={initialize:(options:{client_id:string;nonce:string;callback:(value:{credential?:string})=>void;auto_select:boolean})=>void;renderButton:(container:HTMLElement,options:Record<string,string>)=>void};
let script:Promise<GoogleUI>|undefined;
function loadGoogle(){
 if(!script)script=new Promise<GoogleUI>((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src='https://accounts.google.com/gsi/client';tag.async=true;
  tag.onload=()=>{
   const ui=(window as Window&{google?:{accounts?:{id?:GoogleUI}}}).google?.accounts?.id;
   if(ui)resolve(ui);else reject(Error());
  };
  tag.onerror=()=>{tag.remove();reject(Error());};
  document.head.appendChild(tag);
 }).catch(error=>{script=undefined;throw error;});
 return script;
}
const request=(body:object)=>fetch('/api/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
export default function GoogleSignIn({mode}:{mode:'link'|'login'}){
 const [available,setAvailable]=useState(false),[selected,setSelected]=useState<GoogleMode>(mode),[message,setMessage]=useState(''),[done,setDone]=useState(false),[version,retry]=useState(0);
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  let active=true;
  if(done)return;
  const el=host.current;
  void(async()=>{
   try{
    const r=await request({action:'start',mode:selected});
    if(!active||r.status===404)return;
    if(!r.ok)throw Error();
    const {clientId,nonce}=await r.json();
    if(!active)return;
    setAvailable(true);
    const api=await loadGoogle();
    if(!el||!active)return;
    api.initialize({client_id:clientId,nonce,auto_select:false,callback:async({credential})=>{
     if(!active||!credential)return;
     setMessage('Tekshirilmoqda…');
     try{
      const res=await request({action:'verify',mode:selected,credential});
      if(!active)return;
      if(!res.ok){setMessage((await res.json()).error||'Google orqali kirib bo‘lmadi.');return;}
      setDone(true);
      if(mode==='link'){setMessage('Google akkaunti shu profilga bog‘landi.');return;}
      const dest=new URLSearchParams(location.search).get('return_to');
      location.replace(dest?.startsWith('/?')?dest:'/');
     }catch{if(active)setMessage('Ulanib bo‘lmadi. Qayta urinib ko‘ring.');}
    }});
    api.renderButton(el,{theme:'outline',size:'large',text:selected==='register'?'signup_with':'continue_with'});
   }catch{if(active)setMessage('Google orqali kirish yuklanmadi. Qayta urinib ko‘ring.');}
  })();
  return()=>{active=false;el?.replaceChildren();};
 },[mode,selected,done,version]);
 return <div hidden={!available} style={{margin:'16px 0'}}>
  {mode==='link'&&!done&&<p>Google akkauntini shu profilga bog‘lang. Natijalaringiz va huquqlaringiz o‘zgarmaydi.</p>}
  {mode==='login'&&!done&&<p>{selected==='register'?'Yangi o‘quvchi profili ochiladi. Eski natijalar avtomatik ko‘chmaydi.':'Avval bog‘langan Google akkauntingiz bilan kiring.'}</p>}
  <div ref={host}/>
  {mode==='login'&&!done&&<button type="button" className="textbtn" onClick={()=>{setMessage('');setSelected(selected==='register'?'login':'register')}}>{selected==='register'?'Eski profilga kirish':'Google bilan yangi profil ochish'}</button>}
  {message&&<p role="status">{message}</p>}
  {message&&!done&&message!=='Tekshirilmoqda…'&&<button type="button" className="textbtn" onClick={()=>{setMessage('');retry(v=>v+1)}}>Qayta urinish</button>}
 </div>;
}

