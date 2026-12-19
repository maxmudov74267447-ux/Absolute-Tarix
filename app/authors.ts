import sources from "./author-books.json";
import challengeData from "./author-challenges.json";
import type {Lesson, Question, SourceGroup} from "./data";

const library:Record<string,SourceGroup[]> = sources;
type Task = {refs:number[][],title:string,lines:string[][]};
const bank:Record<string,Task[]> = challengeData;
const intro:Record<string,string>={
 "7":"Nisba va asar nomi har doim ham muallifni aniqlash uchun yetarli bo‘lmaydi. Muhammad ibn Muso al-Xorazmiy hisob va astronomiya bilan, Abu Abdulloh al-Xorazmiy esa «Mafotih al-ulum» lug‘ati bilan bog‘liq. «Kitob surat al-arz» nomi Ibn Havqalda ham uchraydi. Jayxun irmoqlari haqidagi parcha aynan qaysi muallifga tegishli ekanini izohlardan toping.",
 "8":"Bir voqea turli manbalarda qanday bayon etilganiga e’tibor bering. O‘tror haqida Abulg‘oziy Chingizxonning xabarini, Juvayniy esa G‘oyirxonning so‘nggi jangini keltiradi. Ikki «Zafarnoma»ni ajratishda ham shu usulni qo‘llang. Yazdiy asari yoniga 1425-yilni, Shomiy asari yoniga Oqsaroy tasvirini yozib qo‘ying.",
 "9":"Muallif, buyurtmachi va asarni yakunlagan kishini ajrating. «Firdavs ul-iqbol»ni Eltuzarxon topshirig‘i bilan Munis boshlagan, Ogahiy tugatgan. «Shayboniynoma»da esa bir nom ostida ikki muallifning alohida asari bor. Muhammad Solih voqealarni she’riy yo‘sinda bayon qiladi, Binoiy Ko‘hak ko‘prigi haqida ma’lumot beradi."
};
export const authorLessons:Lesson[] = Object.keys(library).map(grade=>({
 id:"authors-"+grade,book:grade+"-authors",chapter:"Foydali ma’lumotlar",
 title:grade+"-sinf · Mualliflar va asarlar",kind:"lesson",difficulty:"hard",builtIn:true,
 lazy:true,questionTotal:bank[grade].length,questions:[],content:"",
 sourcePages:Math.max(...library[grade].flatMap(g=>g.rows.map(r=>r.page)))
}));

// The server replays the same permutations when it grades this attempt.
function permutation(key:string){
 let s=2166136261;
 for(const ch of key)s=Math.imul(s^ch.charCodeAt(0),16777619);
 return function shuffle<T>(input:T[]):T[]{
  const a=input.slice();
  for(let n=a.length-1;n>0;n--){
   s=(Math.imul(s,1664525)+1013904223)>>>0;
   const i=Math.floor((s/4294967296)*(n+1));
   [a[i],a[n]]=[a[n],a[i]];
  }
  return a;
 };
}
export function authorFull(lesson:Lesson,attempt:string):Lesson{
 const grade=lesson.book.split("-")[0],groups=library[grade];
 const shuffle=permutation(lesson.id+"|"+attempt);
 const questions=bank[grade].map(({title,lines,refs},i):Question=>{
  const pages=[...new Set(refs.map(([g,r])=>groups[g].rows[r].page))].sort((a,b)=>a-b);
  const topic=(groups[refs[0][0]].world?"Jahon tarixi":"O‘zbekiston tarixi")+" · "+groups[refs[0][0]].name;
  const facts=shuffle(lines);
  const explanation=facts.map(([x,y],j)=>(j+1)+". "+x+" — "+y+".").join(" ")+" ("+grade+"-sinf qo‘llanmasi, "+pages.join(", ")+(pages.length>1?"-betlar":"-bet")+")";
  const finish=(prompt:string,headers:string[],rows:string[][],choices:string[],context:string):Question=>{
   const options=shuffle(choices);
   return {topic,type:lines.length===4?"matching":"choice",prompt,context,table:{headers,rows},options,answer:options.indexOf(choices[0]),explanation};
  };
  if(facts.length===4){
   const indexes=shuffle([0,1,2,3]);
   if(i%2===0){
    const letter=(j:number)=>"abcd"[indexes.indexOf(j)];
    const codes=[[0,1,2,3],[1,0,2,3],[0,1,3,2],[1,0,3,2]].map(seq=>seq.map((n,k)=>(k+1)+"–"+letter(n)).join(", "));
    return finish(title,["№","Dalil yoki nom","Variantlar"],facts.map(([x],k)=>[String(k+1),x,"abcd"[k]+") "+facts[indexes[k]][1]]),codes,"To‘rtala qatorni moslang. Har bir harf bir marta ishlatiladi.");
   }
   const [a,b,c,d]=indexes;
   const yes=i%4===1;
   const format=(first:number,last:number)=>[first+1,last+1].sort().join(" va ");
   const options=[[a,b],[a,d],[c,b],[c,d]].map(([j,k])=>format(j,k));
   const [x,y]=yes?[c,d]:[a,b];
   const rows=facts.map(([left],k)=>[String(k+1),left,facts[k===x?y:k===y?x:k][1]]);
   return finish(yes?"Qaysi ikki qator to‘g‘ri bog‘langan?":"Qaysi ikki qatorda ma’lumotlar noto‘g‘ri bog‘langan?",["№","Dalil yoki nom","Taklif qilingan javob"],rows,options,title);
  }
  const rows=facts.map(([x],k)=>[String(k+1),x]);
  // Each component appears equally often. Identifying a single fact never gives away the answer.
  const triple=facts.length===3;
  const patterns=triple?["000","011","101","110"]:["00","01","10","11"];
  const choices=patterns.map(bits=>facts.map((v,j)=>v[1+Number(bits[j])]).join("  /  "));
  return finish(triple?"Uchala bandga ham mos ketma-ketlikni toping.":"Har ikki bandning javobi to‘g‘ri berilgan juftlikni toping.",["№","Topshiriq"],rows,choices,grade+"-sinf qo‘llanmasi bo‘yicha javoblarni jadval tartibida belgilang.");
 });
 return {...lesson,groups,content:intro[grade],lazy:false,questions:shuffle(questions)};
}
