import forms from './mixed.json';
import type {Lesson,Question} from './data';

export const mixedLessons:Lesson[]=forms.map((form,i)=>({
 id:'mixed-ms-'+(i+1),book:'mixed',title:'Aralash MS Mock · '+(i+1)+'-variant',
 chapter:'6–11-sinf · O‘zbekiston va jahon tarixi',mock:true,kind:'chapter',builtIn:true,difficulty:'hard',
 content:[
 'Qadimgi davrdan XXI asrgacha bo‘lgan voqealarni qiyoslang. Sinovni boshlashdan oldin barcha topshiriqlarni bir urinishda bajarish uchun vaqt ajrating.',
 '## 1–32. Bitta to‘g‘ri javob',
 'Har bir savolga A–D variantlaridan birini tanlang. Jadval, xronologiya va Venn diagrammasida barcha bandlarni tekshiring.',
 '## 33–35. Moslashtirish',
 'Uch savol uchun bitta umumiy A–F javoblar ro‘yxati beriladi. Har bir savolga alohida javob belgilang.',
 '## 36–45. Qisqa yozma javob',
 'Har bir topshiriqning a va b qismlariga alohida javob yozing. Yil so‘ralsa, raqamning o‘zi kifoya. Har bir qism mustaqil baholanadi.',
 '## Natija',
 'Jami 45 ta topshiriq va 55 ta javob maydoni. Har bir savolning balli ko‘rsatiladi. Eng yuqori xom ball 101. Bu mashq natijasidan rasmiy sertifikat darajasi hisoblanmaydi.'
 ].join('\n'),questions:form as Question[]
}));

// Regenerate the same permutation when marking. Shared A–F choices move together.
export function mixedFull(l:Lesson,attempt:string):Lesson{
 let state=Array.from(attempt).reduce((s,c)=>Math.imul(s,31)+c.charCodeAt(0)|0,17);
 function order(size:number){
  const ns=Array.from({length:size},(_,n)=>n);
  for(let n=size-1;n>0;n--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=Math.floor(state/4294967296*(n+1));[ns[n],ns[j]]=[ns[j],ns[n]]}
  return ns;
 }
 const six=order(6);
 return {...l,questions:l.questions.map(q=>{
  if(!q.options||typeof q.answer!=="number")return q;
  const map=q.options.length===6?six:order(4);
  return {...q,answer:map.indexOf(q.answer),options:map.map(i=>q.options![i])}
 })};
}
