'use client';
import {useEffect,useRef} from 'react';

// The visitor may read a long lesson or work on a test without any other requests.
export function usePresence(signedIn:boolean,onRole:(admin:boolean)=>void){
 const role=useRef(onRole);role.current=onRole;
 useEffect(()=>{
  if(!signedIn)return;
  let entering=true,stopped=false,request:AbortController|undefined;
  async function heartbeat(){
   if(stopped||document.hidden||request||!navigator.onLine)return;
   const controller=new AbortController();
   request=controller;
   const timeout=setTimeout(()=>controller.abort(),12000);
   try{
    const response=await fetch('/api/platform',{
     method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({action:'presence',entering}),signal:controller.signal
    });
    if(response.ok){entering=false;const result=await response.json();if(!stopped&&typeof result.admin==="boolean")role.current(result.admin)}
    if(response.status===401)stopped=true;
   }catch{
    // Retry on the next interval or whenever connectivity returns.
   }finally{clearTimeout(timeout);request=undefined}
  }
  void heartbeat();
  const timer=setInterval(heartbeat,30000);
  document.addEventListener('visibilitychange',heartbeat);
  window.addEventListener('online',heartbeat);
  window.addEventListener('pageshow',heartbeat);
  return ()=>{
   stopped=true;clearInterval(timer);request?.abort();
   document.removeEventListener('visibilitychange',heartbeat);
   window.removeEventListener('online',heartbeat);
   window.removeEventListener('pageshow',heartbeat);
  };
 },[signedIn]);
}
