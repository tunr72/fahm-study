import assert from 'node:assert/strict';
import {cityScenarios,sanitizeCityPreferences} from '../public/city-learning.js';
import {calculate} from '../public/water-simulator-core.js';
import {defaultValues} from '../public/simulator-modules.js';
const signs={roughness:1,jump:1,rain:-1,loss:-1,well:-1,scale:-1};
for(const s of cityScenarios){const values={...defaultValues(s.module),...s.base},a=calculate(s.module,values),changed={...values,...s.change};if(s.critical){changed.mode='depth';changed.dz=a.hump+.15;const b=calculate(s.module,changed);assert.equal(b.choked,true);assert.ok(a.hump>0);}else{const b=calculate(s.module,changed);assert.equal(Math.sign(b[s.key]-a[s.key]),signs[s.id],s.id+' unexpected physical direction');assert.ok(Number.isFinite(b[s.key]));}assert.ok(s.options[s.correct]);}
const p=sanitizeCityPreferences({module:'evil',weather:'storm',quality:'high',labels:false,reduced:true,key:'secret',progress:{roughness:{answer:0,tried:true,key:'secret'},well:{answer:99,tried:true},injected:{answer:0}}});assert.equal(p.module,'section');assert.equal(p.weather,'storm');assert.deepEqual(p.progress,{roughness:{answer:0,tried:true}});assert.ok(!JSON.stringify(p).includes('secret'));console.log('Seven source-based guided comparisons, choking, monotonic physical responses, answer indices, and preference/backup whitelisting passed.');
