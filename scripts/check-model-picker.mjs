import assert from 'node:assert/strict';
import {normalizeModels,filterModels,loadModels,modelPickerMarkup} from '../public/model-picker.js';
const source=[
 {id:'a/text',name:'Text Model',architecture:{input_modalities:['text'],output_modalities:['text']},pricing:{prompt:'0',completion:'0'}},
 {id:'b/vision',name:'Vision Model',architecture:{input_modalities:['image','text'],output_modalities:['text']},pricing:{prompt:'0.01',completion:'0.02'}},
 {id:'c/image-generator',architecture:{input_modalities:['text'],output_modalities:['image']}},
 {id:'d/responses-only',architecture:{input_modalities:['image'],output_modalities:['text']},endpoints:['/api/v1/responses']},
 {id:'e/unknown-price',architecture:{input_modalities:['text'],output_modalities:['text']},pricing:{prompt:null,completion:null}},
 {id:'a/text',architecture:{output_modalities:['text']}}
];
const models=normalizeModels(source);assert.equal(models.length,3);assert.deepEqual(filterModels(models,{vision:true}).map(m=>m.id),['b/vision']);assert.deepEqual(filterModels(models,{free:true}).map(m=>m.id),['a/text']);assert.equal(filterModels(models,{query:'VISION b/'}).length,1);assert.equal(filterModels(models,{vision:true,free:true}).length,0);assert.throws(()=>normalizeModels(null));
assert.doesNotMatch(modelPickerMarkup('model','النموذج','evil/<script>'),/<script>/);
const calls=[];let fail=true;globalThis.fetch=async(url,options)=>{calls.push({url,options});if(fail)throw Error('offline');return {ok:true,json:async()=>({data:source})};};
await assert.rejects(loadModels(),/offline/);fail=false;const [a,b]=await Promise.all([loadModels(),loadModels()]);assert.equal(a,b);assert.equal(calls.length,2);await loadModels();assert.equal(calls.length,2);await loadModels(true);assert.equal(calls.length,3);assert.ok(calls.every(c=>!c.options.headers&&!c.options.body));
console.log('Model catalogue contract, image-only filtering, honest free badges, safe markup, shared loading, retry, cache and refresh passed; catalogue requests contain no API key.');
