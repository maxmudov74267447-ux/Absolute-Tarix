import type { Lesson, Question } from "./data";
import {prepareTest} from "./rigor";
import {records11, chapters11, type Fact, type TopicRecord} from "./history11-catalog";
const pair=(f:Fact)=>f[0]+" — "+f[1];
function content(rec:TopicRecord){
 return "## Mavzuning mazmuni\n"+rec.intro+"\n\n## Asosiy voqealar va tushunchalar\n"+rec.facts.map(f=>"• "+pair(f)).join("\n")+"\n\n## Milliy sertifikat uchun tahlil\n"+rec.insight+"\n\n## Manba\nNarzulla Jo‘rayev, Akbar Zamonov. O‘zbekiston tarixi (Mustaqillik davri), 11-sinf, 2018-yil, "+rec.pages+"-betlar. Konspekt darslikdagi tarixiy davrga mos; bugungi kundagi amaldagi holatni bildirmaydi.";
}

const periods=[[1,2],[3,4],[5,6],[7,8],[9,9]];
const spans=new Map<string,TopicRecord[]>();
function add(id:string,title:string,chapter:string,rs:TopicRecord[],kind:Lesson['kind'],mock=false):Lesson{
 spans.set(id,rs);
 const text=kind==="lesson"?content(rs[0]):(mock?"## Milliy sertifikat formatidagi mock\n32 ta yopiq savol, 3 ta umumiy A–F variantli va 10 ta ikki qismli yozma topshiriq. Maksimal xom ball 101.":"## Bob yakuniy sinovi\n15 ta yopiq va 5 ta yozma topshiriq.")+"\n## Qamrov\n"+rs.map(t=>"• "+t.title).join("\n");
 return {id,book:"11-uz",chapter,title,kind,builtIn:true,difficulty:"hard",mock,lazy:true,questionTotal:mock?55:20,content:text,questions:[]};
}
export const history11Lessons:Lesson[]=chapters11.flatMap((c,i)=>{
 const rs=records11.filter(r=>r.chapter===i+1);
 return [...rs.map(r=>{const n=records11.indexOf(r)+1;return add("uz11-topic-"+String(n).padStart(2,"0"),n+"-mavzu. "+r.title,c,[r],"lesson")}),add("uz11-chapter-"+(i+1),"Bob sinovi · "+(i+1)+"-bob",c,rs,"chapter")];
});
export const mock11Lessons=periods.map(([a,b],i)=>add("uz11-mock-"+(i+1),"MS Mock "+String(i+1).padStart(2,"0")+" · "+(a===b?a+"-bob":a+"–"+b+"-boblar"),chapters11[b-1],records11.filter(r=>r.chapter>=a&&r.chapter<=b),"chapter",true));
export function historyFull(l:Lesson,attempt:string):Lesson{
 const rs=spans.get(l.id)!;
 return {...l,lazy:false,questions:prepareTest(l,rs.map(r=>["11-"+records11.indexOf(r),r.title]),attempt)}
}
