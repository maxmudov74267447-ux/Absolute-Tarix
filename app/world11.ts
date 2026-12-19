import type {Lesson,Question} from "./data";
import {prepareTest} from "./rigor";
import {worldSource} from "./world11-source";
type F=[string,string];
type R={num:number;chapter:number;title:string;intro:string;tip:string;facts:F[];pages:string};
const chapters=["I bob. XX asr oxiri – XXI asr boshlarida dunyo mamlakatlari","II bob. 1991–2017-yillarda dunyo mamlakatlari","III bob. Yangi ming yillik boshlarida jahon sivilizatsiyasi muammolari"];
const pages=[4,9,15,19,23,29,33,38,44,48,52,55,60,64,68,72,77,81,85,90,94,98,104,109,113,118,124,130,135,141];
const records:R[]=worldSource.trim().split("\n---\n").map((chunk,i)=>{
 const [title,intro,tip,...lines]=chunk.split("\n").map(x=>x.trim()).filter(Boolean);
 return {num:i+1,title,intro,tip,chapter:i<3?1:i<26?2:3,pages:pages[i]+"–"+(pages[i+1]-1),facts:lines.map(x=>{const [a,b]=x.split("=");if(!a||!b)throw Error("Fact "+x);return [a,b]})};
});
const pair=(f:F)=>f.join(" — ");
const spans=new Map<string,R[]>();
function lesson(rec:R):Lesson{
 return {id:"world11-topic-"+String(rec.num).padStart(2,"0"),book:"11-jan",chapter:chapters[rec.chapter-1],title:rec.num+"-mavzu. "+rec.title,kind:"lesson",builtIn:true,difficulty:"hard",content:"## Mavzuning mazmuni\n"+rec.intro+"\n\n## Asosiy voqea va tushunchalar\n"+rec.facts.map(f=>"• "+pair(f)).join("\n")+"\n\n## Milliy sertifikat uchun tahlil\n"+rec.tip+"\n\n## Manba\nSh. Ergashev, B. Xodjayev, J. Abdullayev. Jahon tarixi (1991–2017-yillar), 11-sinf, 2018-yil, "+rec.pages+"-betlar. Ushbu konspekt tarixiy darslik davriga tegishli.",lazy:true,questionTotal:20,questions:[]};
}
function mock(num:number,from:number,to:number):Lesson{
 const rs=records.slice(from-1,to);
 spans.set("world11-mock-"+num,rs);
 return {id:"world11-mock-"+num,book:"11-jan",chapter:chapters[rs[0].chapter-1],title:"Jahon tarixi · MS Mock "+String(num).padStart(2,"0")+" ("+from+"–"+to+"-mavzular)",kind:"chapter",mock:true,builtIn:true,difficulty:"hard",content:"## Milliy sertifikat uslubidagi mock\n"+from+"–"+to+"-mavzular bo‘yicha 45 topshiriq, 55 javob maydoni. 1–32: yopiq testlar, jadval va moslashtirish; 33–35: umumiy A–F variantlar; 36–45: a/b yozma savollar. 101 xom ball, rasmiy Rasch bahosi emas.\n\n## Qamrov\n"+rs.map(t=>"• "+t.title).join("\n"),lazy:true,questionTotal:55,questions:[]};
}
const ranges=[[1,3],[4,9],[10,15],[16,21],[22,26],[27,29]];
const mocks=ranges.map(([a,b],i)=>mock(i+1,a,b));
const chapterTests=chapters.map((chapter,i):Lesson=>{

 const rs=records.filter(x=>x.chapter===i+1);
 spans.set("world11-chapter-"+(i+1),rs);
 return {id:"world11-chapter-"+(i+1),book:"11-jan",chapter,title:"Jahon tarixi · "+(i+1)+"-bob yakuniy sinovi",kind:"chapter",builtIn:true,difficulty:"hard",content:"## Bob sinovi\n20 ta savol, 15 ta yopiq va 5 ta yozma javob.\n"+rs.map(t=>"• "+t.title).join("\n"),lazy:true,questionTotal:20,questions:[]};
});
export const world11Lessons:Lesson[]=records.flatMap(rec=>[lesson(rec),...chapterTests.filter((_,i)=>[3,26,29][i]===rec.num),...mocks.filter((_,i)=>ranges[i][1]===rec.num)]);

export function worldFull(l:Lesson,attempt:string):Lesson{
 const rs=spans.get(l.id)??[records[Number(l.id.split("-").pop())-1]];
 return {...l,lazy:false,questions:prepareTest(l,rs.map(r=>["11-"+(r.num+21),r.title]),attempt)}
}
