import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import * as T from '../public/vendor/three.module.js';
import {createPopupModel} from '../public/popup-models.js';
import {EXAMPLE_KINDS} from '../public/example-models.js';
import {saveExampleProgress} from '../public/source-examples.js';
import {exportBuiltinProgress,importBuiltinProgress} from '../public/builtin-books.js';
globalThis.document={createElement(name){assert.equal(name,'canvas');return {width:768,height:96,getContext(){return {clearRect(){},fillText(){},fillRect(){}};}};}};
const source=JSON.parse(await readFile(new URL('../public/content/ce341-examples.json',import.meta.url),'utf8'));
const books=JSON.parse(await readFile(new URL('../public/content/ce341-books.json',import.meta.url),'utf8'));
const seen=new Set(),pages=new Set();let tested=0;
for(const b of source.books){const original=books.find(v=>v.id===b.bookId);assert.ok(original);assert.equal(b.sourceHash,original.sourceHash);assert.equal(b.pageCount,original.pageCount);
 for(const e of b.examples){assert.ok(!seen.has(e.exampleId));seen.add(e.exampleId);assert.ok(Array.isArray(e.givens)&&e.requested.length);assert.ok(e.givens.length||e.exerciseType==='assignment'||e.entryType==='figure');assert.ok(EXAMPLE_KINDS.includes(e.scene.kind));assert.ok(e.sourcePages.length);assert.deepEqual(e.sourceImages.map(i=>i.page),e.sourcePages);
  for(const im of e.sourceImages){assert.ok(im.page>=1&&im.page<=b.pageCount);const f=new URL('../public/'+im.url.replace(/^\.\//,''),import.meta.url);assert.ok((await stat(f)).size>1000);pages.add(im.url);}
  if(e.figureImage)assert.ok((await stat(new URL('../public/'+e.figureImage.replace(/^\.\//,''),import.meta.url))).size>1000);
  const model=createPopupModel({sourceExample:e,scene:e.scene.kind});assert.equal(model.mode,'pdf-example');assert.equal(model.kind,e.scene.kind);assert.equal(model.pins.length,3);assert.equal(model.anchors.length,3);assert.match(model.sourceSignature,new RegExp(e.exampleId));
  model.update(null,null,2,.016,true);model.group.updateMatrixWorld(true);model.group.traverse(o=>{const a=o.geometry?.attributes.position;if(a)for(const v of a.array)assert.ok(Number.isFinite(v),e.exampleId+' has invalid vertex');assert.ok(o.position.toArray().every(Number.isFinite));assert.ok(o.scale.toArray().every(v=>Number.isFinite(v)&&v>0));});const box=new T.Box3().setFromObject(model.group),size=box.getSize(new T.Vector3());assert.ok(size.x>0&&size.y>.1&&size.z>.1);assert.ok(size.x<15&&size.y<10&&size.z<15,e.exampleId+' unbounded geometry');for(let i=0;i<3;i++)model.focusNode(i);
  if(e.exampleId==='1-ex1-10')assert.ok(model.pickables.some(o=>o.userData.sourceFeature==='baffle'),'The source momentum example needs its bed baffle, rather than a sluice gate.');
  // Data series must not silently truncate a 30-year source to a smaller default chart.
  if(e.scene.parameters.stations_mm&&e.scene.kind==='graph')assert.equal(model.pickables.filter(o=>Number.isFinite(o.userData.sourceValue)).length,e.scene.parameters.stations_mm.length);
  model.dispose();tested++;
 }
}
assert.equal(source.books.flatMap(b=>b.examples).filter(e=>e.entryType==='figure').length,77);assert.equal(source.books.length,13);assert.equal(tested,135);assert.equal(pages.size,119);assert.equal(source.books.flatMap(b=>b.examples).filter(e=>e.hasSolution===false).length,11);assert.equal(source.books.find(b=>b.sourceId==='9').examples.length,0);
const examples=source.books.flatMap(b=>b.examples),inverted=examples.find(e=>e.exampleId==='2-ex5');assert.ok(inverted.scene.parameters.sideSlope<0);assert.equal(inverted.scene.parameters.width_m,3);
assert.equal(examples.find(e=>e.exampleId==='5-chute-jump-p18').scene.parameters.discharge_m3s,undefined);assert.equal(examples.find(e=>e.exampleId==='5-chute-jump-p18').hasSolution,false);
const map=new Map();globalThis.localStorage={get length(){return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
saveExampleProgress('ce341-2',3,true);const backup=exportBuiltinProgress();map.clear();importBuiltinProgress(backup);assert.equal(JSON.parse(map.get('fahm-builtin-progress-ce341-2-examples'))[3].revealed,true);
console.log(`${tested} PDF example figures: finite spatial geometry, source-only parameters, complete chart series, ${pages.size} source pages, empty chapter handling and progress backup passed.`);
