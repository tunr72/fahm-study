import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import katex from 'katex';
import {computeLab,labDefinitions} from '../public/wre-labs.js';
import {conceptKinds,conceptSVG} from '../public/concept-scenes.js';
import {conceptVariant} from '../public/concept-variants.js';
const books=JSON.parse(await readFile(new URL('../public/content/ce341-books.json',import.meta.url),'utf8'));
const diagrams=JSON.parse(await readFile(new URL('../public/content/ce341-concepts.json',import.meta.url),'utf8'));
assert.equal(books.length,13);assert.equal(new Set(books.map(b=>b.id)).size,13);
let equations=0,lessons=0;
const diagramKeys=[];
for(const book of books){
 assert.match(book.sourceHash,/^[0-9a-f]{64}$/);assert.ok(book.lessons.length>=6);
 for(const [index,lesson]of book.lessons.entries()){
  lessons++;assert.ok(lesson.page>=1&&lesson.page<=book.pageCount);
  assert.ok(lesson.quote.length>=6);assert.ok(lesson.summary.length>=200);
  assert.ok(lesson.options.length>=2&&lesson.correct>=0&&lesson.correct<lesson.options.length);
  assert.ok((lesson.sourcePages||[lesson.page]).every(p=>p>=1&&p<=book.pageCount));
  if(lesson.lab)assert.ok(labDefinitions[lesson.lab]);
  else if(lesson.scene!=='flow'){
   const key=`${book.id}:${index}`,d=diagrams[key];diagramKeys.push(key);
   assert.ok(d,`Missing authored drawing: ${key}`);assert.equal(d.title,lesson.title);
   assert.ok(conceptKinds.includes(d.kind));assert.equal(d.parts.length,lesson.nodes.length);
   assert.equal(new Set(d.parts.map(p=>p.detail)).size,d.parts.length);
   for(const [i,part]of d.parts.entries()){assert.equal(part.label,lesson.nodes[i]);assert.ok(part.detail.length>20);}
   if(d.variant)assert.ok(conceptVariant(d.variant),`Unknown variant: ${key}`);
   if(d.anchors)for(const [x,y]of d.anchors)assert.ok(x>20&&x<580&&y>20&&y<330);
   const svg=conceptSVG(d);assert.equal((svg.match(/data-part=/g)||[]).length,d.parts.length);
   assert.ok(!svg.includes('undefined')&&!svg.includes('NaN'));
   assert.ok(svg.includes('tabindex="0"')&&svg.includes('role="button"'));
  }
  for(const [,math]of (lesson.principle+'\n'+lesson.summary+'\n'+lesson.why).matchAll(/\$\$([\s\S]*?)\$\$/g)){katex.renderToString(math,{throwOnError:true,trust:false,strict:'ignore'});equations++;}
 }
}
assert.deepEqual(Object.keys(diagrams).sort(),diagramKeys.sort());
assert.equal(diagramKeys.length,67);
const escaped=conceptSVG({kind:'budget',title:'<unsafe>',parts:[{label:'"<&'}]});
assert.ok(!escaped.includes('<unsafe>'));assert.ok(escaped.includes('&lt;unsafe&gt;'));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
near(computeLab('energy',{q:2,y:1}).energy,1+4/19.62);
near(computeLab('energy',{q:2,y:Math.cbrt(4/9.81)}).fr,1);
near(computeLab('jump',{f:1,y:.4}).loss,0);
near(computeLab('jump',{f:3,y:.4}).y2,.2*(Math.sqrt(73)-1));
near(computeLab('rain',{p1:30,p2:70,w:40}).p,54);
near(computeLab('infiltration',{phi:15}).depth,25);
near(computeLab('darcy',{k:5,dh:2,length:20}).q,5);
near(computeLab('well',{q:300,k:10,r:200}).s,0);
near(computeLab('similarity',{scale:.04}).values[0][1],.2);
const normal=computeLab('manning',{y:1,n:.02,s:.002});
assert.ok(computeLab('manning',{y:1,n:.04,s:.002}).q<normal.q);
assert.equal(computeLab('gvf',{y:Math.cbrt(1/9.81),s:.002}).slope,null);
for(const [type,definition]of Object.entries(labDefinitions)){
 const values=Object.fromEntries(definition.controls.map(c=>[c[0],c[5]]));
 for(const control of definition.controls)for(const edge of [control[2],control[3]])for(const [label,value]of computeLab(type,{...values,[control[0]]:edge}).values)assert.ok(value===null||Number.isFinite(value),`${type}: ${label}`);
}
console.log(`${books.length} books, ${lessons} lessons, ${equations} equations; schema, SI identities, boundaries and critical-flow guard passed.`);
console.log(`${diagramKeys.length} authored diagrams: complete lesson coverage, matching nodes, accessible hotspots, safe SVG and known variants passed.`);
