import {experimentControls,experimentMode,runExampleExperiment} from './example-experiment.js';
const finite=Number.isFinite;
export function trainingTarget(e){
 const id=e.parentExampleId||e.exampleId,p=e.scene.parameters;
 if(e.exerciseType==='assignment'||e.entryType==='figure')return null;
 if(/^3(?:-sultan)?$/.test(e.sourceId))return {symbol:({depth:'y₀',discharge:'Q',slope:'S₀',roughness:'n',width:'B'})[experimentMode(e)],name:({depth:'العمق المنتظم',discharge:'التصريف',slope:'ميل القاع',roughness:'معامل ماننج',width:'عرض القاع'})[experimentMode(e)]};
 if(e.sourceId==='1'&&finite(p.width_m)&&finite(p.discharge_m3s))return e.parentExampleId?{symbol:'V₂',name:'سرعة الماء بعد البوابة'}:{symbol:'Q',name:'التصريف بإهمال الفواقد'};
 if(['2-ex1','2-ex2','2-ex2-10'].includes(id))return {symbol:'y₂',name:'العمق عند المقطع الثاني'};
 if(id==='2-ex3')return {symbol:'y꜀ مستطيل',name:'العمق الحرج للمقطع المستطيل'};
 if(['2-ex4','2-ex5'].includes(id))return {symbol:'Q',name:'التصريف الحرج'};
 if(id==='5-ex6-1')return {symbol:'y₂',name:'العمق بعد القفزة'};
 if(id==='5-ex6-2')return {symbol:'y₁',name:'العمق قبل القفزة'};
 if(id==='5-ex6-3')return e.parentExampleId?{symbol:'V₂',name:'السرعة بعد القفزة'}:{symbol:'Fr₁',name:'عدد فرود قبل القفزة'};
 if(e.scene.kind==='well')return {symbol:'h₁',name:'الرأس عند بئر الرصد الأول'};
 if(e.scene.kind==='infiltration')return {symbol:'φ',name:'مؤشر فاي'};
 if(e.scene.geometry==='lake-water-budget')return {symbol:'Gnet',name:'صافي التبادل الجوفي'};
 if(e.scene.geometry==='lake-water-level')return {symbol:'h₂',name:'منسوب الماء النهائي'};
 if(e.scene.geometry==='storm-catchment-outlet')return {symbol:'الفواقد',name:'حجم الفواقد'};
 if(e.scene.kind==='similarity'&&finite(p.modelDiameter_m))return {symbol:'F',name:'قوة السحب على الأصل'};
 if(p.stations_mm||e.scene.geometry==='isohyet-bands')return {symbol:'P̄',name:'متوسط المطر'};
 return null;
}
function targetResult(state,target){const r=state.results.find(r=>r.symbol===target.symbol);if(!r||!finite(r.value))throw Error('لا يتوفر حساب موثوق للمطلوب في هذه المسألة.');return r;}
function predictionReason(e){
 if(/^3(?:-sultan)?$/.test(e.sourceId))return 'في معادلة ماننج، التصريف يساوي المساحة × نصف القطر الهيدروليكي أسّ ثلثين × الجذر التربيعي للميل ÷ الخشونة. عند تغيير مدخل، يعاد حساب المطلوب لتحقيق هذه العلاقة؛ مثلًا زيادة عرض القناة عند ثبات التصريف تسمح عادة بعمق أصغر.';
 if(e.scene.kind==='well')return 'يربط قانون الجريان نحو البئر فرق الرأس بالتصريف والموصلية والمسافة بين نقطتي الرصد. أُعيد حساب الرأس مع تثبيت بقية المدخلات؛ في الخزان غير المحصور تُستخدم فروق مربعات الرؤوس.';
 if(e.scene.kind==='jump')return 'ترتبط أعماق القفزة بعدد فرود من معادلة كمية الحركة. تغيير المعطى يغيّر نسبة العمقين، والسرعة عند أي مقطع تساوي التصريف لكل وحدة عرض مقسومًا على العمق.';
 if(e.scene.kind==='infiltration')return 'يُحسب مؤشر فاي بحيث يساوي مجموع المطر الزائد فوقه حجم الجريان المعطى. لذلك يحتاج جريان أكبر، للمطر نفسه، إلى مؤشر فواقد أصغر.';
 if(e.scene.geometry==='lake-water-budget')return 'من موازنة الماء: صافي التبادل الجوفي = تغير التخزين − المطر + التبخر − الداخل السطحي + الخارج السطحي، وفق اتفاق الإشارات في المثال.';
 if(e.scene.geometry==='lake-water-level')return 'تغير المنسوب = المطر − التبخر + (التدفق الداخل − الخارج) × المدة ÷ المساحة. ثم يضاف إلى المنسوب الابتدائي.';
 if(e.scene.geometry==='storm-catchment-outlet')return 'الفواقد = حجم المطر − حجم الجريان. حجم المطر هو العمق × المساحة، وحجم الجريان هو التصريف × مدة الجريان؛ تُرفض الحالة إذا تجاوز الجريان المطر.';
 if(e.scene.parameters.stations_mm||e.scene.geometry==='isohyet-bands')return 'المتوسط يجمع مساهمات المطر. في المتوسط الحسابي تتساوى أوزان المحطات، وفي ثيسن وخطوط تساوي المطر ترجح المساهمة بمساحتها؛ تغير المساهمة يغيّر المتوسط وفق وزنها.';
 if(e.scene.kind==='similarity')return 'تُطابق أعداد رينولدز بين الأصل والنموذج أولًا لحساب السرعة، ثم تتحدد القوة من تشابه معامل السحب ونسبة الكثافة والسرعة والمساحة.';
 return 'تُستخدم علاقتا الاستمرارية والطاقة أو شرط الجريان الحرج وفق المثال. يتغير المطلوب ليحقق القانون بعد تعديل المدخل؛ المقارنة تخص هذه القيم والافتراضات، ولا تعني اتجاهًا واحدًا لكل حالات الجريان.';
}
export function makePractice(e,random=Math.random){
 const target=trainingTarget(e),controls=experimentControls(e).filter(c=>c.symbol!==target?.symbol&&c.value!==0);
 if(!target||!controls.length)throw Error('هذا المثال يحتاج إعداد تدريب حسابي خاص. يمكنك مراجعته شفهيًا أو استكشاف شرحه.');
 const original=targetResult(runExampleExperiment(e),target).value;
 for(let attempt=0;attempt<40;attempt++){
  const start=Math.floor(random()*controls.length),changes={};
  for(let j=0;j<Math.min(controls.length,attempt%3+1);j++){const c=controls[(start+j)%controls.length];changes[c.key]=+(c.value*(.8+random()*.45)).toPrecision(6);}
  try{const state=runExampleExperiment(e,changes),result=targetResult(state,target);if(Math.abs(result.value-original)<Math.max(1e-9,Math.abs(original)*1e-6))continue;
   return {target,result,state,changes,inputs:experimentControls(state.example).filter(c=>c.symbol!==target.symbol),note:state.note};
  }catch{}
 }
 throw Error('لم أجد أرقامًا جديدة تحقق شروط هذه المسألة؛ جرّب مرة أخرى أو اختر مثالًا آخر.');
}
export function makePrediction(e,random=Math.random){
 const target=trainingTarget(e),controls=experimentControls(e).filter(c=>c.symbol!==target?.symbol&&c.value!==0);
 if(!target||!controls.length)throw Error('لا تتوفر تجربة حسابية لهذا المثال؛ راجع سؤال التوقّع في دروس الشابتر.');
 const before=runExampleExperiment(e),a=targetResult(before,target),start=Math.floor(random()*controls.length);
 for(let i=0;i<controls.length*2;i++){const c=controls[(start+i)%controls.length],next=+(c.value*(i<controls.length?1.2:.8)).toPrecision(6);try{const after=runExampleExperiment(e,{[c.key]:next}),b=targetResult(after,target),delta=b.value-a.value;if(Math.abs(delta)<Math.max(1e-9,Math.abs(a.value)*1e-6))continue;return {target,input:c,next,before,after,initial:a,result:b,direction:delta>0?'increase':'decrease',reason:predictionReason(e)};}catch{}}
 throw Error('لا يتوفر تغيير واضح وصالح للمطلوب هنا؛ اختر مثالًا آخر.');
}
export function checkPracticeAnswer(value,expected){
 const normalized=String(value).trim().replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/٫/g,'.').replace(/٬/g,'').replace(/−/g,'-');
 if(!normalized||!finite(Number(normalized)))return {valid:false,correct:false};
 return {valid:true,correct:Math.abs(Number(normalized)-expected)<=Math.max(1e-8,Math.abs(expected)*.01)};
}
export function maskedPracticeExample(practice){const e=structuredClone(practice.state.example);e.scene.labels=[{text:practice.target.symbol+' = ؟',anchor:practice.result.anchor},...practice.inputs.slice(0,2).map(c=>({text:c.symbol+' = '+c.value+' '+c.unit,anchor:'width'}))];e.scene.features=['المطلوب: '+practice.target.name,...practice.inputs.slice(0,2).map(c=>c.label)];return e;}
