'use client';
import {useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight,RefreshCw,Search,ArrowLeft} from 'lucide-react';
import {books,type Lesson} from './data';

type Presence={online:0|1,last_visit_at:string|null,last_seen_at:string|null,last_study_at:string|null};
type Person=Presence & {isOwner:number,isSelf:number,isAdmin:number,registered:number,id:string,name:string,grade:string,goal:string,created_at:string,completed:number,tests:number,tries:number,average:number|null};
type StudyEvent={lesson_id:string,id?:string,created_at:string,title?:string,score:number,total:number,points?:number|null};
type Slice={rows:(Person|StudyEvent)[],total?:number,more:boolean,presence?:Presence|null};
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const utc=(v:string)=>v.replace(' ','T')+'Z';
const date=(v:string)=>clock.format(new Date(utc(v))).replaceAll('/','.');
const stamp=(v:string)=><time dateTime={utc(v)} title="Toshkent vaqti">{date(v)}</time>;

function Status({value,detail=false}:{value:Presence,detail?:boolean}){
 const online=value.online===1;
 return <div className={detail?"presence detailPresence":"presence"}>
  <span className={"presenceBadge "+(online?"isOnline":"isOffline")}>{online?"Onlayn":"Oflayn"}</span>
  {(!online||detail)&&(value.last_visit_at?
   <small>Oxirgi kirish {stamp(value.last_visit_at)}</small>:
   <small>Kirish vaqti qayd etilmagan{value.last_study_at&&<><br/>Oxirgi dars yoki test {stamp(value.last_study_at)}</>}</small>)}
  {detail&&!online&&value.last_seen_at&&<small>Oxirgi faollik {stamp(value.last_seen_at)}</small>}
 </div>
}

export function Activity({lessons}:{lessons:Lesson[]}){
 const [person,setPerson]=useState<Person|null>(null),[search,setSearch]=useState(''),[tab,setTab]=useState('tests');
 const [granting,setGranting]=useState(false),[feedback,setFeedback]=useState("");
 async function grant(p:Person,revoke=false){
  if(granting||!confirm(revoke?p.name+" ("+p.id.slice(-8).toUpperCase()+") ning admin huquqini bekor qilasizmi? Profil va natijalar saqlanadi.":p.name+" ("+p.id.slice(-8).toUpperCase()+") ga admin huquqini berasizmi? Bu foydalanuvchi barcha o‘quvchilar natijalarini ko‘ra oladi, darslarni boshqaradi va boshqalarga admin huquqini bera oladi."))return;
  setGranting(true);setFeedback("");
  try{
   const r=await fetch("/api/platform",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:revoke?"revoke-admin":"grant-admin",id:p.id,name:p.name})});
   if(!r.ok)throw Error((await r.json()).error||"Huquq berilmadi.");
   setPerson(current=>current?.id===p.id?{...current,isAdmin:revoke?0:1}:current);
   setFeedback(p.name+(revoke?" — admin huquqi bekor qilindi.":" — admin huquqi berildi."));setRevision(v=>v+1)
  }catch(e){setFeedback(e instanceof Error?e.message:"Qayta urinib ko‘ring.")}
  finally{setGranting(false)}
 }
 const [status,setStatus]=useState('all');
 const [page,setPage]=useState(0),[historyPage,setHistoryPage]=useState(0),[revision,setRevision]=useState(0);
 const [data,setData]=useState<Slice|null>(null),[error,setError]=useState(false);
 const index=person?historyPage:page,move=person?setHistoryPage:setPage;
 const params=new URLSearchParams({activity:'1',page:String(index),...(person?{person:person.id,tab}:{q:search,status})}).toString();
 const delay=search&&!person?220:0;
 useEffect(()=>{
  let alive=true,request:AbortController|undefined;
  setError(false);setData(null);
  async function refresh(){
   if(!alive||request||document.hidden)return;
   const controller=new AbortController();
   request=controller;
   const timeout=setTimeout(()=>controller.abort(),12000);
   try{
    const r=await fetch('/api/platform?'+params,{cache:'no-store',signal:controller.signal});
    if(!r.ok)throw new Error();
    const d=await r.json() as Slice;
    if(alive){setData(d);setError(false)}
   }catch{if(alive){setData(null);setError(true)}}
   finally{clearTimeout(timeout);request=undefined}
  }
  const handle=setTimeout(refresh,delay);
  const timer=setInterval(refresh,15000);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('online',refresh);
  return ()=>{
   alive=false;clearTimeout(handle);clearInterval(timer);request?.abort();
   document.removeEventListener('visibilitychange',refresh);
   window.removeEventListener('online',refresh);
  };
 },[params,revision,delay]);
 const show=(p:Person,t:string)=>{setTab(t);setHistoryPage(0);setPerson(p)};
 function describe(e:StudyEvent){
  const l=lessons.find(l=>l.id===e.lesson_id),b=books.find(b=>b.id===l?.book);
  return <div><strong>{e.title||l?.title||e.lesson_id}</strong><small>{b?b.grade+'-sinf · '+b.name:l?.chapter||'Test'} · {stamp(e.created_at)}</small></div>
 }
 return <section className="panel activity">
  <div className="activityhead"><h2>O‘quvchilar faolligi</h2><button className="iconbtn" title="Yangilash" aria-label="Yangilash" onClick={()=>setRevision(x=>x+1)}><RefreshCw size={16}/></button></div>
  {feedback&&<p role="status">{feedback}</p>}
  {person?<><button className="textbtn" onClick={()=>setPerson(null)}><ArrowLeft size={16}/> Ro‘yxatga qaytish</button>
   <h3>{person.name}</h3>
   <p>Profil kodi · <strong>{person.id.slice(-8).toUpperCase()}</strong></p>
   {person.isOwner?<span className="tag">Asosiy admin · himoyalangan</span>:person.isAdmin?<div>
    <span className="tag">Admin</span>
    {!person.isSelf&&<button type="button" className="secondary" disabled={granting} onClick={()=>grant(person,true)}>{granting?"Saqlanmoqda…":"Admin huquqini bekor qilish"}</button>}
   </div>:person.registered?<div>
    <p>Avval profil kodini foydalanuvchining kabinetidagi kod bilan solishtiring.</p>
    <button type="button" className="primary" disabled={granting} onClick={()=>grant(person)}>{granting?"Saqlanmoqda…":"Admin huquqini berish"}</button>
   </div>:<p>Foydalanuvchi avval profilini yangi saytga bog‘lashi kerak.</p>}
   {data?.presence&&<Status value={data.presence} detail/>}
   <p>{person.grade}{person.grade!=="Bitiruvchi"&&"-sinf"} · Maqsad {person.goal} · {person.tests} xil test · {person.tries} urinish · Toshkent vaqti</p>
   <div className="tabs"><button className={tab==="tests"?"active":""} onClick={()=>show(person,'tests')}>Test urinishlari</button><button className={tab==="lessons"?"active":""} onClick={()=>show(person,'lessons')}>Tugatilgan darslar</button></div>
  </>:<>
   <div className="activityFilters">
    <div className="searchbox"><Search size={17}/><input aria-label="Ism bo‘yicha qidirish" placeholder="Ism bo‘yicha qidirish" value={search} onChange={e=>{setPage(0);setSearch(e.target.value)}}/></div>
    <div className="tabs" role="group" aria-label="Holat bo‘yicha saralash">
     {([['all','Barchasi'],['online','Onlayn'],['offline','Oflayn']] as const).map(([id,label])=><button key={id} aria-pressed={id===status} className={id===status?"active":""} onClick={()=>{setPage(0);setStatus(id)}}>{label}</button>)}
    </div>
   </div>
   <p>Holat har 15 soniyada yangilanadi. Sayt 75 soniya davomida faollik haqida xabar olmasa, o‘quvchini oflayn ko‘rsatadi. Vaqt Toshkent bo‘yicha.</p>
  </>}
  {error?<p role="alert">Ma’lumotni olib bo‘lmadi. Yangilash tugmasini bosing.</p>:!data?<p role="status">Yuklanmoqda…</p>:!data.rows.length?<p>{!person?'Bu sahifada o‘quvchi topilmadi.':tab==='tests'?'Hali test topshirmagan.':'Hali darsni tugatmagan.'}</p>:!person?
  <div className="tablewrap"><table><thead><tr><th>Ism va sinf</th><th>Holat</th><th>Darslar</th><th>Testlar</th><th>Urinishlar</th><th>O‘rtacha</th><th>Qo‘shilgan</th></tr></thead><tbody>
   {(data.rows as Person[]).map(p=><tr key={p.id}>
    <td><button className="textbtn" onClick={()=>show(p,"tests")}>{p.name} {p.isAdmin===1&&<span className="tag">{p.isOwner?"Asosiy admin":"Admin"}</span>} <ChevronRight size={14}/></button><small>{p.grade}{p.grade!=="Bitiruvchi"&&"-sinf"} · {p.goal}</small></td>
    <td><Status value={p}/></td>
    <td><button className="activitycount" onClick={()=>show(p,"lessons")}>{p.completed}</button></td>
    <td><button className="activitycount" onClick={()=>show(p,"tests")}>{p.tests}</button></td>
    <td>{p.tries}</td><td>{p.average===null?'—':p.average+'%'}</td><td>{stamp(p.created_at)}</td>
   </tr>)}
  </tbody></table></div>:
  (data.rows as StudyEvent[]).map(e=><article key={e.id||e.lesson_id}>{describe(e)}{tab==='tests'&&<div className="activityscore"><strong>{e.score} / {e.total} · {Math.round(100*e.score/e.total)}%</strong>{e.points!=null&&<small>{e.points} ball</small>}</div>}</article>)}
  <footer><button className="iconbtn" aria-label="Oldingi sahifa" disabled={!index} onClick={()=>move(index-1)}><ChevronLeft size={17}/></button><span>{index+1}-sahifa {data?.total!=null&&' · '+data.total+' o‘quvchi'}</span><button className="iconbtn" aria-label="Keyingi sahifa" disabled={!data?.more} onClick={()=>move(index+1)}><ChevronRight size={17}/></button></footer>
  {!person&&<small>Darslar “O‘qidim” belgisi bo‘yicha sanaladi. Har bir qayta topshirish alohida urinish hisoblanadi.</small>}
 </section>
}
