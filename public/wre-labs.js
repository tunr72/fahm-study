// SI calculators for the authored CE341 labs. No generated code or remote services.
const g=9.81;
export const labDefinitions={
 infiltration:{title:'فائض المطر باستخدام مؤشر فاي',controls:[['phi','مؤشر فاي المفترض (مم/ساعة)',0,40,1,15]],note:'ثلاث فترات متتابعة، كل منها ساعة، بشدة 20 ثم 35 ثم 10 مم/ساعة. نفترض فاي ثابتًا؛ نجمع max(i−φ,0) Δt. هذا نموذج مؤشر فاي، ولا يمثل منحنى سعة التسرّب المتغيّر أو يحسب فواقد أخرى منفصلة.'},
 energy:{title:'منحنى الطاقة النوعية',controls:[['q','التصرّف لكل متر عرض (م²/ث)',.5,8,.1,2],['y','العمق (م)',.2,4,.05,1]],note:'قناة مستطيلة، توزيع سرعة منتظم، ومعامل طاقة يساوي 1. المنحنى عند تصرّف ثابت؛ لا يحسب فواقد انتقال بين مقطعين.'},
 manning:{title:'مختبر ماننج للقناة المستطيلة',controls:[['y','عمق الماء (م)',.2,3,.1,1],['n','معامل ماننج n',.01,.06,.002,.02],['s','ميل القاع S₀',.0002,.01,.0002,.002]],note:'عرض ثابت 3 م، جريان منتظم، Sƒ = S₀، ونظام SI. يُحسب Q من العمق؛ لا يحل المختبر العمق العادي لتصرّف مطلوب.'},
 gvf:{title:'ميل السطح المتغيّر تدريجيًا',controls:[['y','العمق المحلي (م)',.3,3,.05,1.5],['s','ميل القاع S₀',.0002,.008,.0002,.002]],note:'قناة مستطيلة منشورية بعرض 3 م وتصرّف 3 م³/ث وn=0.02، جريان مستقر وتوزيع ضغط هيدروستاتيكي. هذه مشتقة محلية dy/dx وليست حلًا لمنحنى السطح الكامل.'},
 jump:{title:'القفزة الهيدروليكية',controls:[['f','عدد فرود قبل القفزة',1.1,8,.1,3],['y','العمق قبل القفزة (م)',.1,1.5,.05,.4]],note:'قناة أفقية مستطيلة، ضغط هيدروستاتيكي قبل القفزة وبعدها، ومعامل زخم يساوي 1؛ نهمل احتكاك القاع عبر طول القفزة.'},
 rain:{title:'المطر الموزون على الحوض',controls:[['p1','مطر المحطة الأولى (مم)',0,100,1,30],['p2','مطر المحطة الثانية (مم)',0,100,1,70],['w','وزن المحطة الأولى (%)',0,100,5,40]],note:'أوزان مساحية مفترضة لمحطتين مجموعها 100%. هذا مثال على المتوسط الموزون، ولا يرسم مضلعات ثيسن ولا يستنتج أوزانها من إحداثيات.'},
 darcy:{title:'التدفّق خلال وسط مسامي',controls:[['k','الناقلية الهيدروليكية K (م/يوم)',.1,30,.1,5],['dh','فرق الرأس (م)',.1,10,.1,2],['length','طول المسار (م)',5,100,5,20]],note:'وسط متجانس مشبع وجريان دارسي صفحي، بمساحة مقطع 10 م². Q=K A Δh/L، والسرعة الظاهرية Q/A تختلف عن سرعة الماء داخل المسام.'},
 well:{title:'هبوط الرأس حول بئر محصور',controls:[['q','معدل الضخ (م³/يوم)',50,1000,25,300],['k','الناقلية K (م/يوم)',1,50,1,10],['r','البعد عن البئر (م)',1,150,1,20]],note:'معادلة ثيم لحالة مستقرة في خزان محصور متجانس سمكه 10 م وبئر كامل الاختراق. نصف قطر حد الرأس الثابت المفترض R=200 م. لا يُستخدم الحل للحالة العابرة أو الخزان غير المحصور.'},
 similarity:{title:'مقاييس التشابه وفق فرود',controls:[['scale','نسبة طول النموذج إلى الأصل',.01,.5,.01,.1]],note:'تشابه هندسي ومساواة عدد فرود؛ قوى الجاذبية والعطالة هي المهيمنة. لا يحقق المختبر تشابه رينولدز تلقائيًا ولا يأخذ تأثيرات اللزوجة والتوتر السطحي في الحسبان.'}
};
export function computeLab(type,v){
 switch(type){
 case 'infiltration':{const intensities=[20,35,10],excess=intensities.map(i=>Math.max(i-v.phi,0)),depth=excess.reduce((a,b)=>a+b,0);return {excess,depth,values:[['إجمالي المطر',65,'مم'],['فائض المطر',depth,'مم'],['الفواقد ضمن نموذج المؤشر',65-depth,'مم']],status:'إذا كانت شدة الفترة أقل من فاي، يكون فائضها صفرًا.'};}
 case 'energy':{const yc=Math.cbrt(v.q*v.q/g),energy=v.y+v.q*v.q/(2*g*v.y*v.y),fr=v.q/Math.sqrt(g*v.y**3);return {yc,energy,fr,values:[['الطاقة النوعية E',energy,'م'],['العمق الحرج y꜀',yc,'م'],['عدد فرود Fr',fr,'']],status:fr>1.005?'جريان فوق حرج':fr<.995?'جريان دون حرج':'قريب من الحالة الحرجة'};}
 case 'manning':{const area=3*v.y,r=area/(3+2*v.y),velocity=r**(2/3)*Math.sqrt(v.s)/v.n,q=area*velocity;return {q,velocity,values:[['التصرّف Q',q,'م³/ث'],['متوسط السرعة',velocity,'م/ث'],['نصف القطر الهيدروليكي R',r,'م']]};}
 case 'gvf':{const area=3*v.y,r=area/(3+2*v.y),sf=(3*.02/(area*r**(2/3)))**2,fr=1/Math.sqrt(g*v.y**3),den=1-fr**2,slope=Math.abs(den)<.05?null:(v.s-sf)/den;return {fr,sf,slope,values:[['عدد فرود',fr,''],['ميل الاحتكاك Sƒ',sf,''],['dy/dx',slope,'']],status:slope===null?'قريب من الحرج: المعادلة شديدة الحساسية؛ لا نعرض قيمة مضللة.':slope>0?'يزداد العمق في اتجاه الجريان':slope<0?'يقل العمق في اتجاه الجريان':'عمق ثابت محليًا'};}
 case 'jump':{const ratio=(Math.sqrt(1+8*v.f*v.f)-1)/2,y2=v.y*ratio,loss=(y2-v.y)**3/(4*v.y*y2);return {y2,loss,values:[['العمق اللاحق y₂',y2,'م'],['نسبة العمقين',ratio,''],['الطاقة النوعية المفقودة',loss,'م']]};}
 case 'rain':{const p=v.w/100*v.p1+(1-v.w/100)*v.p2;return {p,values:[['متوسط مطر الحوض',p,'مم'],['وزن المحطة الثانية',100-v.w,'%']]};}
 case 'darcy':{const gradient=v.dh/v.length,velocity=v.k*gradient,q=10*velocity;return {q,gradient,values:[['التدفّق Q',q,'م³/يوم'],['الميل الهيدروليكي i',gradient,''],['السرعة الظاهرية',velocity,'م/يوم']]};}
 case 'well':{const s=v.q*Math.log(200/v.r)/(2*Math.PI*v.k*10);return {s,values:[['الهبوط s عند البعد المختار',s,'م'],['النفاذية الناقلة T = Kb',v.k*10,'م²/يوم']],status:'يُقاس الهبوط بالنسبة إلى الرأس عند R=200 م.'};}
 case 'similarity':return {values:[['نسبة السرعة',Math.sqrt(v.scale),''],['نسبة الزمن',Math.sqrt(v.scale),''],['نسبة التصرّف',v.scale**2.5,'']],status:'كل النسب = قيمة النموذج ÷ قيمة الأصل.'};
 default:throw Error('Unknown lab');
 }
}
export const labScenarios={
 energy:[['ماء ضحل',{y:.35}],['ماء عميق',{y:2.5}]],
 manning:[['خشونة منخفضة',{n:.012}],['خشونة مرتفعة',{n:.05}]],
 gvf:[['قرب العمق الحرج',{y:.47}],['عمق أكبر',{y:2.5}]],
 jump:[['قفزة ضعيفة',{f:1.6}],['قفزة مستقرة',{f:6}]],
 rain:[['مطر متساوٍ',{p1:50,p2:50}],['فرق كبير',{p1:10,p2:90}]],
 infiltration:[['مؤشر فواقد منخفض',{phi:5}],['مؤشر فواقد مرتفع',{phi:35}]],
 darcy:[['نفاذية قليلة',{k:.5}],['نفاذية أعلى',{k:20}]],
 well:[['ضخ منخفض',{q:100}],['ضخ مرتفع',{q:900}]],
 similarity:[['مقياس 1:10',{scale:.1}],['مقياس 1:50',{scale:.02}]]
};
const fmt=x=>x===null?'غير معروض':Math.abs(x)<.001&&x!==0?x.toExponential(3):Number(x.toFixed(4)).toLocaleString('ar-SA',{maximumFractionDigits:4});
function svgPlot(type,v,result){
 if(type==='gvf'&&result.slope===null)return '<svg viewBox="0 0 440 120" class="wre-plot" role="img" aria-label="لا يُرسم ميل السطح قرب الحالة الحرجة"><text x="220" y="60" text-anchor="middle" fill="#58728d" font-family="Arial" font-size="13">لا يُرسم ميل السطح قرب الحالة الحرجة</text></svg>';
 const W=440,H=200,left=48,right=420,top=18,bottom=160;
 let xs=[],ys=[],xLabel='',yLabel='',point=null;
 if(type==='infiltration'){xs=[1,2,3];ys=result.excess;xLabel='الفترة: ١، ٢، ٣ (ساعة لكل فترة)';yLabel='الفائض (مم)';}
 else if(type==='energy'){for(let y=Math.min(v.y,Math.max(.15,result.yc*.35));y<=4;y+=.025){xs.push(y);ys.push(y+v.q*v.q/(2*g*y*y));}xLabel='العمق y (م)';yLabel='E (م)';point=[v.y,result.energy];}
 else if(type==='well'){for(let r=1;r<=200;r+=2){xs.push(r);ys.push(v.q*Math.log(200/r)/(2*Math.PI*v.k*10));}xLabel='البعد r (م)';yLabel='الهبوط s (م)';point=[v.r,result.s];}
 else if(type==='jump'){xs=[0,1,1.5,2.2,3];ys=[v.y,v.y,result.y2,result.y2,result.y2];xLabel='المسافة — تخطيطية';yLabel='العمق (م)';}
 else if(type==='rain'){xs=[0,1,2];ys=[v.p1,result.p,v.p2];xLabel='محطة ١ / المتوسط / محطة ٢';yLabel='المطر (مم)';}
 else if(type==='similarity'){for(let r=.01;r<=.5;r+=.01){xs.push(r);ys.push(r**2.5);}point=[v.scale,v.scale**2.5];xLabel='نسبة الطول';yLabel='نسبة Q';}
 else if(type==='manning'){for(let y=.2;y<=3;y+=.05){xs.push(y);ys.push(computeLab(type,{...v,y}).q);}point=[v.y,result.q];xLabel='العمق (م)';yLabel='Q (م³/ث)';}
 else if(type==='darcy'){for(let dh=.1;dh<=10;dh+=.1){xs.push(dh);ys.push(10*v.k*dh/v.length);}point=[v.dh,result.q];xLabel='فرق الرأس (م)';yLabel='Q (م³/يوم)';}
 else {const span=Math.min(20,.15*v.y/(Math.abs(result.slope||0)||.001));xs=[0,span/2,span];ys=[v.y,v.y+(result.slope||0)*span/2,v.y+(result.slope||0)*span];xLabel='x (م) — مماس محلي تقريبي';yLabel='العمق (م)';}
 const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(0,...ys),ymax=Math.max(.001,...ys),X=x=>left+(x-xmin)/(xmax-xmin||1)*(right-left),Y=y=>bottom-(y-ymin)/(ymax-ymin||1)*(bottom-top);
 const bars=['rain','infiltration'].includes(type)?xs.map((x,i)=>`<rect x="${X(x)-14}" y="${Y(ys[i])}" width="28" height="${bottom-Y(ys[i])}" fill="#4e978b" rx="3"/>`).join(''):null;
 const points=xs.map((x,i)=>`${X(x).toFixed(1)},${Y(ys[i]).toFixed(1)}`).join(' ');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${labDefinitions[type].title}؛ القيم الدقيقة في النتائج أدناه" class="wre-plot"><path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="#8d9b8a"/>${bars??`<polyline points="${points}" fill="none" stroke="#28776c" stroke-width="3"/>`}${point?`<circle cx="${X(point[0])}" cy="${Y(point[1])}" r="5" fill="#b05c36"/>`:''}<g fill="#53695e" font-family="Arial" font-size="10"><text x="${left}" y="${bottom+14}">${fmt(xmin)}</text><text x="${right}" y="${bottom+14}" text-anchor="end">${fmt(xmax)}</text><text x="${left-6}" y="${top+5}" text-anchor="end">${fmt(ymax)}</text><text x="220" y="194" text-anchor="middle">${xLabel}</text><text x="${left}" y="12">${yLabel}</text></g></svg>`;
}
export function mountLab(root,type,onChange){
 const def=labDefinitions[type];if(!def)return null;
 const defaults=Object.fromEntries(def.controls.map(c=>[c[0],c[5]])),values={...defaults};
 root.innerHTML=`<div class="lab-heading"><div><span class="lab-dot"></span><h4>${def.title}</h4></div><button class="lab-reset" type="button">إعادة القيم ↺</button></div><div class="lab-presets"><span>قارن سريعًا</span>${(labScenarios[type]||[]).map(([title],i)=>`<button type="button" data-scenario="${i}" aria-pressed="false">${title}</button>`).join('')}</div><div class="lab-console"><div class="lab-controls">${def.controls.map(([key,label,min,max,step,value])=>`<label><span>${label}</span><output data-value="${key}">${value}</output><input type="range" aria-label="${label}" data-param="${key}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join('')}<p class="wre-lab-status" role="status"></p></div><div class="lab-readings"><dl class="wre-results" aria-live="polite"></dl></div></div><details class="lab-graph"><summary>الرسم البياني</summary><div class="wre-chart"></div></details><details class="lab-assumptions"><summary>فرضيات التجربة ووحداتها</summary><p>${def.note}</p><small>القيم أمثلة تعليمية؛ حركة النقاط توضيحية.</small></details>`;
 function update(notify=false){root.querySelectorAll('[data-scenario]').forEach(b=>b.setAttribute('aria-pressed','false'));const result=computeLab(type,values);root.querySelector('.wre-chart').innerHTML=svgPlot(type,values,result);root.querySelector('.wre-results').innerHTML=result.values.map(([label,value,unit],i)=>`<div><dt>${label}</dt><dd><span>${fmt(value)}</span><small>${unit}</small></dd></div>`).join('');root.querySelector('.wre-lab-status').textContent=result.status||'غيّر قيمة وشاهد أثرها في المشهد والنتائج.';for(const el of root.querySelectorAll('[data-param]')){el.value=values[el.dataset.param];root.querySelector(`[data-value="${el.dataset.param}"]`).textContent=Number(el.value).toLocaleString('ar-SA',{maximumFractionDigits:4});const pct=(el.value-el.min)/(el.max-el.min)*100;el.style.setProperty('--range-fill',pct+'%');}onChange({type,values:{...values},result,interacted:notify});}
 function setValue(key,value){const c=def.controls.find(c=>c[0]===key);if(!c||!Number.isFinite(value))return;values[key]=Math.max(c[2],Math.min(c[3],Math.round(value/c[4])*c[4]));update(true);}
 root.querySelectorAll('[data-scenario]').forEach(el=>el.onclick=()=>{Object.assign(values,labScenarios[type][Number(el.dataset.scenario)][1]);update(true);root.querySelectorAll('[data-scenario]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));});
 root.querySelectorAll('[data-param]').forEach(el=>el.oninput=()=>{values[el.dataset.param]=Number(el.value);update(true);});root.querySelector('.lab-reset').onclick=()=>{Object.assign(values,defaults);update(true);};update();
 return {setValue,getState:()=>({type,values:{...values},result:computeLab(type,values)})};
}
