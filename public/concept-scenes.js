// Subject-specific, qualitative diagrams. No inferred numerical simulation.
import {conceptVariant,variantAnchors} from './concept-variants.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let descriptorsPromise;
export const conceptKinds=['cycle','basin','reservoir','groundwater','porous','head','channel','geometry','velocity','force','dimensions','pump','beam','rainfall','budget','infiltration','climate'];
export async function getConceptDescriptor(book,index){
 if(!book.builtin)return null;
 descriptorsPromise??=fetch(new URL('./content/ce341-concepts.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('تعذّر تحميل الرسوم');return r.json();}).catch(e=>{descriptorsPromise=null;throw e;});
 const d=(await descriptorsPromise)[`${book.id}:${index}`];
 if(!d||!conceptKinds.includes(d.kind)||!d.parts?.length)throw Error('لا يوجد رسم لهذا الدرس');
 return d;
}
const path=(d,cls='cs-line')=>`<path d="${d}" class="${cls}"/>`;
const rect=(x,y,w,h,cls='cs-earth')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="${cls}"/>`;
const text=(x,y,t,cls='cs-label')=>`<text x="${x}" y="${y}" class="${cls}">${esc(t)}</text>`;
const arrow=d=>path(d,'cs-route');
const cloud=(x,y)=>`<g transform="translate(${x} ${y})"><path class="cs-cloud" d="M-43 10C-65 10-61-21-39-21C-38-52 5-57 18-33C48-40 64 5 40 10Z"/></g>`;
const drops=(x,y)=>Array.from({length:6},(_,i)=>path(`M${x+i*17} ${y+(i%2)*8}l-7 19`,'cs-rain')).join('');
const ground=()=>path('M45 205Q160 173 255 208T555 195L555 311H45Z','cs-earth')+path('M45 255Q160 238 255 265T555 256L555 311H45Z','cs-aquifer');
const grains=()=>Array.from({length:28},(_,i)=>`<circle cx="${65+(i%7)*75+(Math.floor(i/7)%2)*20}" cy="${95+Math.floor(i/7)*57}" r="${18+i%3*3}" class="cs-grain"/>`).join('');
const sections=()=>path('M60 105L125 240H265L330 105','cs-wall')+path('M86 160H304L265 240H125Z','cs-water')+path('M390 105V240H540V105','cs-wall')+rect(391,160,148,78,'cs-water');
export function conceptArtwork(kind){
 switch(kind){
 case 'cycle':return ground()+cloud(300,88)+drops(275,115)+path('M45 205L121 111L211 203','cs-mountain')+path('M65 215Q125 185 188 211T303 211','cs-water-line')+arrow('M160 181Q129 135 190 84')+arrow('M355 100Q420 110 431 188')+arrow('M335 218V280H452')+arrow('M460 268Q480 228 532 222')+text(170,67,'تبخّر')+text(319,53,'تكاثف')+text(448,125,'هطول')+text(391,303,'ماء جوفي');
 case 'basin':return path('M76 164Q54 62 166 68Q232 24 294 71Q439 27 512 132Q570 234 452 288Q297 324 149 276Q68 256 76 164Z','cs-basin')+path('M104 163Q91 84 190 97Q242 62 298 103Q418 70 472 144Q514 220 434 251Q292 286 163 248Z','cs-contour')+path('M143 164Q140 119 215 127Q273 105 311 131Q399 108 434 160Q469 202 418 221Q297 250 186 218Z','cs-contour')+arrow('M173 127L253 173L336 211L453 259')+arrow('M375 112L336 211')+arrow('M176 225L253 173')+text(177,53,'حدود الحوض')+text(477,288,'المخرج');
 case 'reservoir':return path('M40 190L145 102L240 184L326 127L420 194V290H40Z','cs-mountain')+path('M55 205H315V278H55Z','cs-water')+path('M310 154H343L369 291H300Z','cs-concrete')+rect(438,166,36,91,'cs-earth')+rect(480,140,35,117,'cs-earth')+rect(521,184,34,73,'cs-earth')+arrow('M343 232H415V221H462')+arrow('M516 266V298H392')+text(170,233,'مخزون مائي')+text(328,134,'منشأ تحكّم')+text(497,118,'المستخدمون');
 case 'groundwater':return ground()+path('M45 177Q159 162 254 193T555 171','cs-wall')+path('M45 218Q171 203 261 228T555 211','cs-water-line')+path('M45 275Q181 257 282 280T555 270','cs-confining')+path('M367 96V282H392V96','cs-well')+path('M367 99H408V130','cs-line')+arrow('M196 241H343')+arrow('M433 243H402')+arrow('M379 254V133')+text(158,155,'سطح الأرض')+text(161,201,'منسوب الماء')+text(476,300,'طبقة قليلة النفاذية');
 case 'porous':return rect(44,58,513,255,'cs-aquifer')+grains()+arrow('M48 136Q109 97 152 140T256 143T366 142T475 146H548')+arrow('M53 248Q125 210 185 247T308 246T430 246H548')+text(300,39,'حبيبات صلبة ومسارات الماء');
 case 'head':return ground()+path('M156 223V77H181V223M397 258V124H422V258','cs-well')+rect(158,115,21,106,'cs-water')+rect(399,151,21,105,'cs-water')+path('M98 312H512M168 113H413M410 151H472','cs-dashed')+arrow('M290 169L351 190')+path('M115 309V223M103 223H127M103 309H127','cs-dimension')+path('M468 308V152M456 152H480M456 308H480','cs-dimension')+text(102,269,'z')+text(481,225,'h')+text(277,95,'فرق الرأس يوجّه الجريان');
 case 'channel':return sections()+arrow('M144 181H250')+arrow('M413 192H516')+path('M345 159V239M338 159H352M338 239H352','cs-dimension')+text(357,203,'y')+text(194,274,'مجرى مفتوح')+text(466,274,'سطح حر')+path('M40 160H560','cs-dashed');
 case 'geometry':return sections()+path('M122 256H267M122 249V264M267 249V264','cs-dimension')+text(195,282,'b')+path('M193 107V238','cs-dashed')+text(210,134,'A')+text(457,282,'P = b + 2y')+text(300,52,'الشكل يحدّد المساحة والمحيط المبتل');
 case 'velocity':return path('M70 79V282H530V79','cs-wall')+rect(72,120,456,160,'cs-water')+Array.from({length:5},(_,i)=>arrow(`M${155+i*62} 257V${152+Math.abs(2-i)*20}`)).join('')+path('M112 126Q286 145 486 126','cs-dashed')+text(300,52,'السرعة تتغيّر داخل المقطع')+text(300,309,'V = Q / A');
 case 'force':return rect(67,126,405,142,'cs-water')+path('M65 110V270H542','cs-wall')+path('M321 65V205H352V65','cs-concrete')+path('M196 100H452V282H196Z','cs-control')+arrow('M82 183H186')+arrow('M367 234H510')+arrow('M307 163H257')+text(133,166,'دخول')+text(463,215,'خروج')+text(326,46,'بوابة')+text(245,304,'حجم السيطرة والقوى الخارجية');
 case 'dimensions':return `<g class="cs-matrix">${['M','L','T'].map((l,i)=>rect(94+i*147,84,116,83,'cs-cell')+text(152+i*147,138,l,'cs-symbol')).join('')}</g>`+path('M99 217H507M99 254H507','cs-dashed')+text(151,210,'ρ')+text(300,210,'V')+text(447,210,'D')+text(151,247,'M L⁻³')+text(300,247,'L T⁻¹')+text(447,247,'L')+text(300,295,'π = ρ V D / μ')+arrow('M151 175V192')+arrow('M300 175V192')+arrow('M447 175V192');
 case 'pump':return path('M45 225H221V185M379 185V96H548','cs-pipe')+`<circle cx="300" cy="185" r="82" class="cs-pump"/><g class="cs-rotor" style="transform-origin:300px 185px">${[0,120,240].map(a=>`<path d="M300 185Q266 142 304 117Q320 155 300 185Z" transform="rotate(${a} 300 185)" class="cs-blade"/>`).join('')}</g>`+arrow('M66 225H174')+arrow('M428 96H524')+text(132,264,'دخول')+text(487,68,'خروج')+text(300,302,'D · Q · N · H');
 case 'beam':return rect(83,75,36,204,'cs-concrete')+path('M117 160H519V178H117Z','cs-earth')+path('M117 178Q326 174 519 245','cs-deformed')+arrow('M515 64V146')+text(544,100,'P')+path('M123 285H515M123 277V293M515 277V293','cs-dimension')+text(320,309,'L')+text(512,269,'δ')+text(293,139,'E · I');
 case 'rainfall':return cloud(156,85)+drops(113,109)+path('M97 159H214L195 188V278H117V188Z','cs-gauge')+rect(119,224,74,52,'cs-water')+path('M293 80V280H554','cs-axis')+Array.from({length:7},(_,i)=>rect(307+i*33,260-[38,89,149,105,76,45,23][i],23,[38,89,149,105,76,45,23][i],'cs-bar')).join('')+text(420,309,'الزمن')+text(291,59,'الهطول')+text(157,309,'قياس مطري');
 case 'budget':return rect(199,112,206,155,'cs-glass')+rect(201,188,202,77,'cs-water')+arrow('M58 139H180')+arrow('M423 226H551')+arrow('M300 104V48')+text(111,120,'دخول')+text(490,207,'خروج')+text(324,63,'فقد')+text(302,237,'ΔS')+text(300,309,'التغيّر في المخزون = الداخل − الخارج');
 case 'infiltration':return ground()+cloud(281,67)+drops(241,94)+path('M169 153V223M426 153V223M169 160Q298 137 426 160','cs-cylinder')+path('M170 180Q300 161 426 180V204H170Z','cs-water')+arrow('M222 215V274')+arrow('M300 220V285')+arrow('M379 215V272')+path('M149 281Q290 309 442 279','cs-wetting')+text(300,132,'سطح التربة')+text(482,268,'جبهة البلل');
 case 'climate':return `<circle cx="290" cy="177" r="108" class="cs-globe"/><ellipse cx="290" cy="177" rx="46" ry="108" class="cs-contour"/>`+path('M185 151H395M185 203H395M290 68V285','cs-contour')+path('M214 110L260 92L283 124L258 146L270 179L227 164L205 138Z M312 182L355 159L381 201L355 243L329 228Z','cs-land')+`<circle cx="483" cy="76" r="29" class="cs-sun"/>`+arrow('M452 95L403 117')+arrow('M175 216Q110 154 160 100')+text(290,316,'المناخ والماء والاستهلاك');
 default: return '';
 }
}
const anchors={cycle:[[300,101],[339,220],[453,275]],basin:[[130,105],[296,176],[446,253]],reservoir:[[177,225],[333,183],[493,220]],groundwater:[[161,185],[285,244],[379,140]],porous:[[142,95],[257,141],[410,246]],head:[[170,112],[410,150],[284,212]],channel:[[146,160],[265,236],[465,161]],geometry:[[150,163],[267,235],[465,190]],velocity:[[156,216],[279,153],[435,218]],force:[[150,182],[322,137],[460,234]],dimensions:[[152,116],[299,116],[446,116]],pump:[[134,225],[300,186],[480,96]],beam:[[514,85],[279,167],[507,241]],rainfall:[[157,204],[382,181],[479,239]],budget:[[126,138],[303,215],[487,225]],infiltration:[[222,183],[302,237],[397,278]],climate:[[251,122],[354,202],[483,76]]};
export function conceptSVG(descriptor){
 const {kind,title,parts}=descriptor;
 const spots=descriptor.anchors||variantAnchors[descriptor.variant]||anchors[kind]||anchors.budget;
 const hotspots=parts.map((part,i)=>{const [x,y]=spots[i%spots.length];return `<g class="cs-hotspot" data-part="${i}" role="button" tabindex="0" aria-pressed="false" aria-label="${esc('استكشف: '+part.label)}" transform="translate(${x} ${y})"><circle r="40" fill="transparent" stroke="none"/><circle r="20" class="cs-halo"/><circle r="12" class="cs-pin"/><text y="4" class="cs-number">${i+1}</text></g>`;}).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" class="concept-diagram" viewBox="0 0 600 350" role="group" aria-label="${esc(title)}"><defs><marker id="cs-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#74dfff"/></marker></defs><g class="cs-art">${conceptVariant(descriptor.variant)||conceptArtwork(kind)}</g>${hotspots}</svg>`;
}
export function createConceptScene(container,descriptor,onSelect){
 container.classList.add('concept-canvas');container.innerHTML=conceptSVG(descriptor);
 let disposed=false;
 const nodes=[...container.querySelectorAll('[data-part]')];
 nodes.forEach(el=>{const select=()=>onSelect({node:Number(el.dataset.part)});el.onclick=select;el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select();}};});
 return {
  focusNode(i){if(disposed)return;nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)));container.dataset.selected=String(i);},
  setPlaying(value){container.classList.toggle('cs-playing',value);},
  setLesson(){},view(){},reset(){this.focusNode(0);},
  dispose(){disposed=true;container.classList.remove('concept-canvas','cs-playing');delete container.dataset.selected;container.replaceChildren();}
 };
}
