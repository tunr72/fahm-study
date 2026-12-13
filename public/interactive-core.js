import {quoteLocation} from './study-core.js';
export const flowValues=(diameter,rate)=>{const area=Math.PI*(diameter/100)**2/4;return {area,velocity:rate/1000/area};};
export function parseLessons(raw,sources){
  const data=JSON.parse(raw.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
  if(!Array.isArray(data.lessons)||!data.lessons.length)throw Error('لم يتكوّن درس صالح. حاول مجددًا.');
  const text=(v,n=1500)=>typeof v==='string'?v.trim().slice(0,n):'';
  return data.lessons.slice(0,8).map(l=>{
    const page=Number(l.page),source=sources.find(s=>s.page===page);
    const quote=text(l.quote,800);
    if(!source||!quoteLocation(source.text,quote))throw Error('تعذّر توثيق أحد الدروس في الصفحات المختارة. جرّب عدد صفحات أقل.');
    const options=Array.isArray(l.options)?l.options.slice(0,4).map(v=>text(v,250)):[];
    if(!text(l.title)||!text(l.summary)||options.length<2||options.some(v=>!v)||!Number.isInteger(l.correct)||l.correct<0||l.correct>=options.length||!text(l.question)||!text(l.why))throw Error('بيانات السؤال غير مكتملة. أعد المحاولة.');
    return {title:text(l.title,120),summary:text(l.summary),principle:text(l.principle,500),terms:Array.isArray(l.terms)?l.terms.slice(0,4).map(v=>text(v,180)):[],question:text(l.question,400),options,correct:l.correct,why:text(l.why),nodes:Array.isArray(l.nodes)?l.nodes.slice(0,4).map(v=>text(v,90)):[],page,quote,scene:'concept'};
  });
}
export const flowLesson={title:'استمرارية تدفّق المياه',summary:'عندما يمر ماء بتدفّق حجمي ثابت داخل أنبوب، تتغيّر سرعته مع مساحة المقطع. جرّب تغيير قطر المخرج مع تثبيت التدفّق.',principle:'$$Q=A v, \\qquad A=\\frac{\\pi d^2}{4}$$',terms:['Q: التدفّق الحجمي بوحدة م³/ث','A: مساحة المقطع بوحدة م²','v: متوسط السرعة بوحدة م/ث'],question:'عند تنصيف قطر المخرج وثبات التدفّق، كيف تتغيّر السرعة؟',options:['تتضاعف مرتين','تصبح أربعة أمثالها','تبقى ثابتة'],correct:1,why:'المساحة تتناسب مع مربع القطر؛ تنصيف القطر يجعل المساحة ربع قيمتها. وبما أن Q ثابت، تصبح السرعة أربعة أمثالها.',scene:'flow',nodes:[],page:null,quote:'',example:true};
