import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../public/vendor/three.module.js';
import {createPopupModel} from '../public/popup-models.js';
import {computeLab,labDefinitions} from '../public/wre-labs.js';
import {exportBuiltinProgress,importBuiltinProgress} from '../public/builtin-books.js';
import {surfaceMaps,makeWater} from '../public/real-materials.js';
// CPU geometry checks use a canvas stand-in only for text labels; no WebGL or raster claim.
globalThis.document={createElement(name){assert.equal(name,'canvas');return {width:512,height:96,getContext(){return {clearRect(){},fillText(){}};}};}};
const books=JSON.parse(await readFile(new URL('../public/content/ce341-books.json',import.meta.url),'utf8'));
const descriptors=JSON.parse(await readFile(new URL('../public/content/ce341-concepts.json',import.meta.url),'utf8'));
for(const type of ['concrete','soil','rock','grass','sand','steel','wood']){
 const maps=surfaceMaps(type);assert.equal(maps.map.colorSpace,T.SRGBColorSpace);assert.equal(maps.normalMap.colorSpace,T.NoColorSpace);assert.equal(maps.roughnessMap.colorSpace,T.NoColorSpace);
 for(const texture of Object.values(maps)){assert.equal(texture.image.width,512);assert.equal(texture.image.data.length,512*512*4);assert.equal(texture.wrapS,T.RepeatWrapping);assert.ok(texture.image.data.some(v=>v!==texture.image.data[0]));}
}
const physicalWater=makeWater();assert.ok(physicalWater.isMeshPhysicalMaterial);assert.equal(physicalWater.ior,1.333);assert.ok(physicalWater.transmission>0);physicalWater.dispose();
let tested=0,states=0;
for(const book of books)for(const [index,lesson]of book.lessons.entries()){
 const model=createPopupModel({...lesson,nodes:lesson.nodes?.length?lesson.nodes:['المدخل','المخرج','التدفق']},descriptors[`${book.id}:${index}`]);
 assert.equal(model.pins.length,3);assert.ok(model.pickables.length>=5);
 const candidates=[null];
 if(lesson.lab){const def=labDefinitions[lesson.lab],base=Object.fromEntries(def.controls.map(c=>[c[0],c[5]]));candidates.splice(0,1,{type:lesson.lab,values:base,result:computeLab(lesson.lab,base)});for(const c of def.controls)for(const edge of [c[2],c[3]]){const v={...base,[c[0]]:edge};candidates.push({type:lesson.lab,values:v,result:computeLab(lesson.lab,v)});}}
 for(const state of candidates){
  model.update(state,{diameter:5,rate:2},3,.016,true);model.group.updateMatrixWorld(true);states++;
  model.group.traverse(o=>{const attr=o.geometry?.attributes.position;if(attr)for(const value of attr.array)assert.ok(Number.isFinite(value),`${book.id}:${index} nonfinite vertex`);assert.ok(o.position.toArray().every(Number.isFinite));assert.ok(o.scale.toArray().every(Number.isFinite));});
  const box=new T.Box3().setFromObject(model.group),size=box.getSize(new T.Vector3());assert.ok(size.x>0&&size.y>0&&size.z>0,`${book.id}:${index} is not a spatial model`);
 }
 for(let i=0;i<3;i++)model.focusNode(i);model.dispose();tested++;
}
const map=new Map();globalThis.localStorage={get length(){return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
importBuiltinProgress({'fahm-builtin-progress-ce341-0':{0:{chosen:1,touched:true,revealed:true,visited:[0,1,2,2,-1,99,'x']}}});
assert.deepEqual(exportBuiltinProgress()['fahm-builtin-progress-ce341-0'][0],{chosen:1,touched:true,revealed:true,visited:[0,1,2]});
console.log(`${tested} raised 3D lesson models, ${states} default/boundary states: finite spatial geometry, 3 selectable parts, disposal and progress backup passed.`);
