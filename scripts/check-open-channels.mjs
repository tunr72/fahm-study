import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createSourceExampleModel} from '../public/example-models.js';
import {isOpenChannel,sectionMetrics} from '../public/channel-section.js';
import {runExampleExperiment} from '../public/example-experiment.js';
globalThis.document={createElement(){return {getContext(){return {fillRect(){},fillText(){}};}};}};
const examples=JSON.parse(await readFile(new URL('../public/content/ce341-examples.json',import.meta.url))).books.flatMap(b=>b.examples),channels=examples.filter(e=>isOpenChannel(e)&&e.entryType!=='figure'),snapshot=JSON.stringify(examples);let sections=0;
for(const e of channels){const model=createSourceExampleModel(e),walls=model.pickables.filter(m=>m.userData.channelPart==='wall'),surfaces=model.pickables.filter(m=>m.userData.channelPart==='water-surface');assert.equal(walls.length,model.group.userData.openChannels.length*2,e.exampleId);for(const wall of walls){assert.equal(wall.geometry.attributes.position.count,8);const ids=wall.geometry.index.array,edges=new Map();for(let i=0;i<ids.length;i+=3)for(const [a,b]of [[ids[i],ids[i+1]],[ids[i+1],ids[i+2]],[ids[i+2],ids[i]]]){const key=[a,b].sort((a,b)=>a-b).join(':');edges.set(key,(edges.get(key)||0)+1);}assert.ok([...edges.values()].every(n=>n===2),e.exampleId+' needs a closed solid wall');}
 for(const surface of surfaces){const normal=surface.geometry.attributes.normal;for(let i=0;i<normal.count;i++)assert.ok(normal.getY(i)>0,e.exampleId+' water must face upward');}
 for(const section of model.group.userData.openChannels){assert.ok(section.wallHeight>section.depth);assert.ok(section.width+2*section.sideSlope*section.wallHeight>0);sections++;}assert.ok(model.pickables.some(m=>m.userData.channelPart==='wetted-perimeter'));model.dispose();
}
const e=examples.find(e=>e.exampleId==='3-sultan-ex3-5-why-r'),m=sectionMetrics(e);assert.equal(m.area,43.5);assert.ok(Math.abs(m.wettedPerimeter-(10+6*Math.sqrt(3.25)))<1e-10);assert.ok(Math.abs(m.hydraulicRadius-2.08967)<.0001);const changed=runExampleExperiment(e,{discharge_m3s:60});assert.deepEqual(sectionMetrics(changed.example),m,'changing slope at fixed channel section must preserve A/P/R');
const inverted=sectionMetrics(examples.find(e=>e.exampleId==='2-ex5'));assert.ok(inverted.topWidth<inverted.bottomWidth);assert.equal(sectionMetrics(examples.find(e=>e.exampleId==='5-ex6-3')),null,'do not invent missing channel widths');assert.equal(JSON.stringify(examples),snapshot);
console.log(`${channels.length} open-channel examples, ${sections} sections: closed walls, upward water normals, positive freeboard, wetted edges, rectangular/trapezoidal/triangular geometry and unchanged A/P/R at fixed section passed.`);
