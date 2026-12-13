import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {trainingTarget,makePractice,makePrediction,checkPracticeAnswer,maskedPracticeExample} from '../public/example-training.js';
import {createSourceExampleModel} from '../public/example-models.js';
const data=JSON.parse(await readFile(new URL('../public/content/ce341-examples.json',import.meta.url))),all=data.books.flatMap(b=>b.examples),snapshot=JSON.stringify(all);let seed=1234567,count=0,predictions=0;
const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
globalThis.document={createElement(){return {getContext(){return {fillRect(){},fillText(){}};}};}};
for(const e of all){if(!trainingTarget(e)){assert.throws(()=>makePractice(e));continue;}for(let i=0;i<20;i++){const p=makePractice(e,random);assert.ok(p.inputs.length);assert.ok(Number.isFinite(p.result.value),e.exampleId);assert.ok(Object.keys(p.changes).length);assert.equal(checkPracticeAnswer(p.result.value,p.result.value).correct,true);assert.equal(checkPracticeAnswer(p.result.value+Math.max(1,Math.abs(p.result.value)),p.result.value).correct,false);assert.match(maskedPracticeExample(p).scene.labels[0].text,/؟/);count++;}
 const p=makePrediction(e,random);assert.notEqual(p.result.value,p.initial.value);assert.equal(p.direction,p.result.value>p.initial.value?'increase':'decrease');predictions++;for(const state of [makePractice(e,random).state,p.after]){const model=createSourceExampleModel(state.example);model.group.traverse(o=>{const pos=o.geometry?.attributes.position;for(const n of pos?.array||[])assert.ok(Number.isFinite(n),e.exampleId);});model.dispose();}
}
assert.equal(JSON.stringify(all),snapshot);assert.equal(checkPracticeAnswer('١٫٨٢',1.82).correct,true);assert.equal(checkPracticeAnswer('۱٫۸۲',1.82).correct,true);for(const x of ['',' ','hello','Infinity'])assert.equal(checkPracticeAnswer(x,0).valid,false);
const e=all.find(e=>e.exampleId==='3-ex3-7'),p=makePractice(e,random),v=p.state.example.scene.parameters,A=(v.width_m+v.sideSlope*v.depth_m)*v.depth_m,R=A/(v.width_m+2*v.depth_m*Math.sqrt(1+v.sideSlope**2));assert.ok(Math.abs(A*R**(2/3)*Math.sqrt(v.slope)/v.roughness-v.discharge_m3s)<1e-6);
console.log(`${count} generated exercises, ${predictions} verified predictions; finite diagrams, Arabic answers, hidden targets, independent Manning check and source immutability passed.`);
