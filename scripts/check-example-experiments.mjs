import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import katex from 'katex';
import {runExampleExperiment,experimentControls} from '../public/example-experiment.js';
import {createSourceExampleModel} from '../public/example-models.js';
const examples=JSON.parse(await readFile(new URL('../public/content/ce341-examples.json',import.meta.url))).books.flatMap(b=>b.examples),ex=id=>examples.find(e=>e.exampleId===id),p=(id,change={},mode='source')=>runExampleExperiment(ex(id),change,mode).example.scene.parameters;
globalThis.document={createElement(){return {getContext(){return {fillRect(){},fillText(){}};}};}};
const original=JSON.stringify(examples);let states=0,controlled=0,rejected=0;
for(const e of examples){const controls=experimentControls(e);if(!controls.length)continue;controlled++;const cases=[];try{const baseline=runExampleExperiment(e);assert.ok(baseline.results.every(r=>Number.isFinite(r.value)),e.exampleId);cases.push(baseline);}catch(err){assert.equal(e.exampleId,'2-ex2-11');assert.match(err.message,/اختناق/);rejected++;}for(const c of controls){try{cases.push(runExampleExperiment(e,{[c.key]:c.value*1.1}));}catch(err){assert.ok(err.message);rejected++;}}
 for(const s of cases){const model=createSourceExampleModel(s.example);model.update(null,null,1,.016,true);model.group.traverse(o=>{const a=o.geometry?.attributes.position;if(a)for(const n of a.array)assert.ok(Number.isFinite(n),e.exampleId+' invalid geometry');});model.dispose();states++;}}
assert.equal(JSON.stringify(examples),original,'experiments must never mutate source examples');
const y=p('3-sultan-ex3-7').depth_m;assert.ok(Math.abs(y-1.82)<.002);assert.ok(p('3-sultan-ex3-7',{discharge_m3s:40}).depth_m>y);assert.ok(p('3-sultan-ex3-7',{width_m:8}).depth_m<y);assert.ok(p('3-sultan-ex3-7',{roughness:.03}).depth_m>y);assert.ok(Math.abs(p('3-sultan-ex3-7',{depth_m:2},'discharge').discharge_m3s-23.876)<.1);
assert.ok(Math.abs(p('3-ex3-8').width_m-16.33)<.02);assert.ok(Math.abs(p('3-ex3-14').depth_m-2.83)<.01);assert.ok(Math.abs(p('3-ex3-16').depth_m-2.5)<.01);
assert.ok(Math.abs(p('5-ex6-1').depth2_m-2.08)<.01);assert.ok(Math.abs(p('8-ex-storm-phi-w').phi_mmhr-16.5)<1e-5);assert.ok(Math.abs(p('10-ex-confined-well').head1_m-11.492)<.001);assert.ok(Math.abs(p('0-ex2-5-1').netGroundwaterDepth_m-4.572)<1e-8);
assert.throws(()=>p('3-ex3-7',{roughness:0}));assert.throws(()=>p('2-ex5',{depth_m:7}));assert.throws(()=>p('10-ex-confined-well',{radius1_m:150}));
const notes=JSON.parse(await readFile(new URL('../public/content/ce341-example-explanations.json',import.meta.url)));let formulas=0;for(const e of examples){assert.ok(notes[e.exampleId]?.overview);assert.ok(notes[e.exampleId].steps.length>=3);for(const s of notes[e.exampleId].steps)if(s.formula){katex.renderToString(s.formula,{throwOnError:true});formulas++;}}
console.log(`${controlled} editable source examples, ${states} finite original/edited models, ${rejected} physically invalid combinations rejected; Manning, jumps, wells, phi, source immutability and ${formulas} teaching formulas passed.`);
