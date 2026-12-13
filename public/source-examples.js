let promise;
let explanationPromise;
export function loadExampleExplanations(){return explanationPromise||=fetch(new URL('./content/ce341-example-explanations.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('تعذّر تحميل شرح الأمثلة.');return r.json();}).catch(e=>{explanationPromise=null;throw e;});}
export function loadSourceExamples(){return promise||=fetch(new URL('./content/ce341-examples.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('تعذّر تحميل أمثلة المادة. أعد فتح الكتاب للمحاولة مجددًا.');return r.json();}).catch(e=>{promise=null;throw e;});}
export async function getSourceExamples(bookId){return (await loadSourceExamples()).books.find(b=>b.bookId===bookId)||null;}
export function exampleIndices(examples,filter='all'){return examples.flatMap((e,i)=>filter==='unsolved'&&e.hasSolution!==false||filter==='solved'&&e.hasSolution!==true||filter==='figures'&&e.entryType!=='figure'?[]:[i]);}
export function exampleStatus(e){return e.entryType==='figure'?'شكل من الملف · شرح توضيحي':e.hasSolution?e.unsolvedParts?.length?'مثال محلول يتبعه سؤال غير محلول':'محلول في الملف':e.exerciseType==='assignment'?'واجب غير محلول في الملف':'غير محلول في الملف';}
export function exampleProgress(bookId){try{return JSON.parse(localStorage.getItem(accountStorageKey('fahm-builtin-progress-'+bookId+'-examples'))||'{}');}catch{return {};}}
export function saveExampleProgress(bookId,index,revealed){const p=exampleProgress(bookId);p[index]={...p[index],touched:true,revealed:revealed||p[index]?.revealed===true,visited:[0]};localStorage.setItem(accountStorageKey('fahm-builtin-progress-'+bookId+'-examples'),JSON.stringify(p));}
import {accountStorageKey} from './account-storage.js';
