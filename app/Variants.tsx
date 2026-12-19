import {useState} from 'react';
import {ChevronRight,NotebookPen} from 'lucide-react';
import type {Lesson} from './data';
import tasks from './writing.json';

type Props={lessons:Lesson[],attempts:{lesson_id:string,score:number,total:number}[],signedIn:boolean,pending:string,start:(l:Lesson)=>void};
export function Variants({lessons,attempts,signedIn,pending,start}:Props){
 const [grade,setGrade]=useState(""),[subject,setSubject]=useState(""),[writing,setWriting]=useState(false);
 const available=lessons.filter(l=>l.chapter.startsWith(grade));
 const subjects=Array.from(new Set(available.map(l=>l.chapter.split(" · ")[1])));
 const list=available.filter(l=>!subject||l.chapter.split(" · ")[1]===subject);
 const chapters=Array.from(new Set(list.map(l=>l.chapter))).sort((a,b)=>a.localeCompare(b,"en",{numeric:true}));
 return <>
  <div className="pageheading"><h1>Testlar</h1><p>{signedIn?"Har bir variant natijasi profilingizda saqlanadi.":"Mehmon sifatida test ishlashingiz mumkin. Natijalarni saqlash uchun tizimga kiring."}</p></div>
  <div className="vfilters">
   {[false,true].map(w=><button key={String(w)} aria-pressed={writing===w} onClick={()=>setWriting(w)}>{w?'Yozma topshiriqlar':'Test variantlari'}</button>)}
  </div>
  {writing?<Writing/>:<>
   <div className="vfilters">
    <select aria-label="Sinf" value={grade} onChange={e=>{setGrade(e.target.value);setSubject("")}}>
     <option value="">Barcha sinflar</option>{[6,7,8].map(g=><option key={g}>{g}-sinf</option>)}
    </select>
    <select aria-label="Fan" value={subject} onChange={e=>setSubject(e.target.value)}>
     <option value="">Barcha fanlar</option>{subjects.map(s=><option key={s}>{s}</option>)}
    </select>
    <small>{list.length} ta variant · {list.reduce((n,l)=>n+(l.questionTotal||0),0)} ta savol</small>
   </div>
   <div className="vbank">{chapters.map(c=>{
    const group=list.filter(l=>l.chapter===c),[g,s,t]=c.split(" · ");
    return <section className="panel" key={c}>
     <span className="tag">{g} · {s}</span><h3>{t}</h3>
     <small>Har bir variantda {group[0].questionTotal} ta savol</small>
     <div className="vbuttons">{group.map(l=>{
      const result=attempts.find(r=>r.lesson_id===l.id);
      return <button key={l.id} disabled={!!pending} onClick={()=>start(l)}>
       <span>{pending===l.id?"Yuklanmoqda…":l.title.split(" · ").pop()}{result&&<small>Oxirgi natija · {result.score}/{result.total}</small>}</span>
       <ChevronRight size={15}/></button>
     })}</div>
    </section>
   })}</div>
  </>}
 </>
}

function Writing(){
 return <section className="panel vwrite">
  <span className="tag">7-sinf · Jahon tarixi</span>
  <h3>Tarixni o‘ylab yozamiz</h3>
  <p>Javobni daftaringizga yozing. Tarixiy faktlarni o‘z mulohazangizdan ajrating va kerakli o‘rinlarda darslik betini ko‘rsating.</p>
  <p>10 ballik baholash mezoni — tarixiy aniqlik uchun 4, tahlil va dalillar uchun 3, shartlarni bajarish uchun 2, ravonlik va imlo uchun 1 ball. Yozma javoblar avtomatik tekshirilmaydi.</p>
  {tasks.map(([title,...body],i)=><div key={title}>
   {(i===0||i===22)&&<h4>{i===0?"Mavzuli topshiriqlar · 15–25 daqiqa":"Umumlashtiruvchi topshiriqlar · 30–40 daqiqa"}</h4>}
   <details><summary><NotebookPen size={17}/>{title}</summary>{body.map(x=><p key={x}>{x}</p>)}</details>
  </div>)}
 </section>
}
