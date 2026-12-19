import bank from './variants.json';
import type {Lesson} from './data';

export const variantLessons: Lesson[] = bank.map(({id,chapter,number,items})=>({
  id, chapter, title: chapter+" · "+number+"-variant", book:'variants', kind:'chapter',
  builtIn:true, content:'', questions:[], questionTotal:items.length
}));

export function variantFull(summary:Lesson):Lesson {
  const {items,key,maximum}=bank.find(b=>b.id===summary.id)!;
  return {...summary,questions:items.map(([prompt,...options],i)=>({
    prompt, options, answer:'ABCD'.indexOf(key[i]), topic:summary.chapter,
    points:maximum===48 ? (i<10?0.9:i<20?1.3:2.6) : maximum===100 ? (i<10?1.3:i<25?2.4:3.4) : 1,
    explanation:'Javoblar kaliti bo‘yicha '+(i+1)+'-savolning javobi — '+key[i]+'.'
  }))};
}
