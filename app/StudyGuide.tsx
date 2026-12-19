'use client';
import {useRef,useState} from "react";
import {Bookmark,CheckCircle2,ChevronRight,ChevronLeft,LibraryBig,BookOpen,Search,X,Eye,EyeOff,ArrowUpRight} from "lucide-react";
import type {Lesson} from "./data";

export function GuideShelf({lessons,progress,pending,open}:{lessons:Lesson[],progress:string[],pending:string,open:(l:Lesson)=>void}){
 if(!lessons.length)return null;
 return <section className="guideShelf" aria-label="Foydali ma’lumotlar">
  <div className="guideHeading"><LibraryBig size={21}/><h2>Foydali ma’lumotlar</h2></div>
  <div className="guideCards">{lessons.map(l=>{
   const grade=l.book.split("-")[0];
   return <button key={l.id} className={'guideCard year'+grade} disabled={!!pending} onClick={()=>open(l)}>
    <span className="folio" aria-hidden="true"><Bookmark size={14} fill="currentColor"/>{grade}</span>
    <span className="grow"><small>{grade}-sinf {progress.includes(l.id)&&<CheckCircle2 size={15}/>}</small>
     <strong>Mualliflar va asarlar</strong>
     <span>{pending===l.id?"Ochilyapti…":l.sourcePages+" bet · 30 ta murakkab savol"}</span>
    </span>
    <ChevronRight size={17}/>
   </button>
  })}</div>
 </section>
}

const normalize=(s:string)=>s.toLowerCase().replace(/[‘’ʻʼ`'«»"“”]/g,"").replace(/[-–—\s]+/g," ").trim();
export function GuideBody({lesson,start}:{lesson:Lesson;start:()=>void}){
 const [query,setQuery]=useState(""),[index,setIndex]=useState(0),[recall,setRecall]=useState(false);
 const head=useRef<HTMLDivElement>(null);
 const needle=normalize(query), groups=lesson.groups!;
 const filtered=groups.map((g,i)=>({
  ...g,i,rows:g.rows.map((row,n)=>({...row,n})).filter(r=>needle?normalize(r.label+" "+r.info).includes(needle):index===i)
 })).filter(g=>g.rows.length);
 function move(i:number){
  setQuery("");setIndex(i);
  head.current?.scrollIntoView({block:"start"});
 }
 return <div className="guide">
  <div className="guideTop">
   <span>O‘zbekiston tarixi va jahon tarixi · {lesson.sourcePages} bet</span>
   <button className="primary" onClick={start}>Testni boshlash · 30 savol <ArrowUpRight size={16}/></button>
  </div>
  <section className="guideIntro"><h2>Asarlarni qanday farqlash mumkin?</h2><p>{lesson.content}</p></section>
  <div ref={head} className="guideBar">
   <div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Muallif, asar yoki izohni qidiring" aria-label="Barcha bo‘limlardan qidirish"/>{query&&<button onClick={()=>setQuery("")} aria-label="Qidiruvni tozalash"><X size={17}/></button>}</div>
   <button className="secondary" aria-pressed={recall} onClick={()=>setRecall(!recall)}>{recall?<Eye size={17}/>:<EyeOff size={17}/>}{recall?"Javoblarni ko‘rsatish":"O‘zimni sinayman"}</button>
  </div>
  <label className="guideSelect">Dars bo‘limi
   <select value={needle?"":String(index)} onChange={e=>move(Number(e.target.value))}>
    {needle&&<option value="" disabled>Barcha bo‘limlarda qidirilmoqda</option>}
    {[false,true].map(w=><optgroup key={String(w)} label={w?"Jahon tarixi":"O‘zbekiston tarixi"}>{groups.map((g,i)=>w===g.world?<option value={i} key={i}>{i+1}. {g.name}</option>:null)}</optgroup>)}
   </select>
  </label>
  {needle&&<p role="status">{filtered.length?filtered.reduce((s,g)=>s+g.rows.length,0)+" ta yozuv topildi.":"Hech narsa topilmadi. Ism yoki sarlavhaning bir qismini yozib ko‘ring."}</p>}
  {recall&&<p>Avval o‘zingiz javob bering. Keyin sarlavhani bosib, javobingizni tekshiring.</p>}
  {filtered.map(g=><section key={g.i} className="guideSection">
   <div className="guideKicker"><BookOpen size={16}/>{g.world?"Jahon tarixi":"O‘zbekiston tarixi"} · {g.i+1} / {groups.length}</div>
   <h2>{g.name}</h2>
   <div className="guideColumns"><span>{g.columns[0]}</span><span>{g.columns[1]}</span></div>
   {g.rows.map(r=>{
    const label=<><small>{r.page}-bet · № {r.n+1}</small><strong>{r.label}</strong></>;
    const info=<div className="guideInfo">{r.info.split("\n").map((line,i)=><p key={i}>{line}</p>)}</div>;
    return recall?<details key={r.n}><summary>{label}</summary>{info}</details>:<div className="guideRow" key={r.n}><div>{label}</div>{info}</div>
   })}
  </section>)}
  {!needle&&<div className="guideNav"><button disabled={!index} onClick={()=>move(index-1)}><ChevronLeft size={16}/> Oldingi bo‘lim</button><span>{index+1} / {groups.length}</span><button disabled={index===groups.length-1} onClick={()=>move(index+1)}>Keyingi bo‘lim <ChevronRight size={16}/></button></div>}
  <p className="guideSource">Manba — «{lesson.book.split("-")[0]}-sinf mualliflar va asarlar» qo‘llanmasi. Bet va qator raqamlari PDFdagi jadvallarga mos. Bitta qatorda bir nechta asar yoki asarning boshqa nomlari uchrashi mumkin.</p>
 </div>
}
