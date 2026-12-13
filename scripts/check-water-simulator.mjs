import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {modules,defaultValues} from '../public/simulator-modules.js';
import {calculate,sanitizeState} from '../public/water-simulator-core.js';
import {channelGeometry,energyRoots,criticalDepth} from '../public/hydraulics-core.js';
import {computeRainfall,computeLosses} from '../public/hydrology-core.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),`${a} ≠ ${b}`);
const run=(id,v)=>calculate(id,{...defaultValues(id),...v});
let checks=0;for(const m of modules){const r=run(m.id,{});assert.ok(r.rows.length);checks++;for(const field of m.fields.filter(f=>f.type==='select'))for(const o of field.options){let v={...defaultValues(m.id),[field.key]:o.value};if(field.key==='mode'&&m.tables?.[o.value])v.table=m.tables[o.value][1];try{const r=calculate(m.id,v);assert.ok(r.rows.every(x=>x.value===null||Number.isFinite(x.value)));checks++;}catch(e){if(!['inverted','circular','semicircular','parabolic','width','best-fixed','best-free'].includes(o.value))throw Error(m.id+'/'+o.value+': '+e.message);}}}
// Expected values independently computed from the supplied PDF examples.
for(const [v,expected]of [[{shape:'rectangular',B:3,y:1},[3,5,3,.6,1]],[{shape:'trapezoidal',B:10,m:1.5,y:3},[43.5,20.816653826391967,19,2.089673026355918,2.289473684210526]],[{shape:'trapezoidal',B:3,m:-.5,y:1.6},[3.52,6.577708763999664,1.4,.5351407498102146,2.5142857142857147]],[{shape:'circular',D:2,y:.5},[.6141848493043786,2.0943951023931957,1.7320508075688772,.293251664216828,.3545997880780727]],[{shape:'parabolic',H:2,W:4,y:1},[1.885618083164127,3.595705577563767,2.8284271247461903,.5244083650591069,2/3]]]){const r=channelGeometry(v);['A','P','T','R','Dh'].forEach((k,i)=>near(r[k],expected[i]));checks++;}
const roots=energyRoots({shape:'rectangular',B:2.5},1.5,6.48);near(roots[0],.6258999640929296);near(roots[1],1.2961844074881699);
near(criticalDepth({shape:'triangular',m:.5},5),1.827562329690832);
const tr={mode:'discharge',B1:3.5,B2:2.5,y1:2,y2:1.55,dz:.25,alpha1:1.15,alpha2:1,loss:.1};near(run('transition',{...tr,lossMode:'none'}).Q,9.538614769772627);near(run('transition',{...tr,lossMode:'energy-velocity'}).Q,9.2892121856174);
near(run('transition',{mode:'discharge',B1:2,B2:2,y1:2.5,y2:.2,dz:0,lossMode:'depth',loss:.1}).Q,2.5449580731719137);
near(run('momentum',{B:2,y1:2.5,y2:.2,Q:2.695675549220764}).F,44206.76666666666);
near(run('manning',{mode:'discharge',B:10,m:1.5,y:3,n:.012,S:.0003}).Q,102.62524245603723);
near(run('manning',{}).y,1.820060270699472);
near(run('manning',{mode:'slope',B:10,m:1.5,y:3,Q:50,n:.012}).S,.00007121194882302097);
near(run('manning',{mode:'width',m:1,y:2.5,Q:100,n:.015,S:.0004}).B,16.326208931385175);
const gvf=run('gvf',{shape:'rectangular',B:4,Q:1.5,y:.3,n:.016,S:.0008});near(gvf.yn,.42610390534904885);near(gvf.yc,.242920691858001);near(gvf.slope,-.003410359226864158);assert.equal(gvf.code,'M2');assert.ok(gvf.profile.every(p=>p.y>0));
const uniform=run('gvf',{...defaultValues('manning'),y:1.820060270699472,length:500,boundary:'downstream'});assert.ok(uniform.profile.every(p=>Math.abs(p.y-1.820060270699472)<1e-5));
near(run('jump',{mode:'discharge',B:3,Q:7.8,y1:.28}).y2,2.082991489102752);near(run('jump',{mode:'loss',Fr:8.5,loss:5}).y1,.19745589694009594);near(run('jump',{mode:'depths',y1:.25,y2:1.5}).q,1.7941310570858529);
const rain=run('rainfall',{mode:'thiessen',width:1000,height:1000,table:'250,500,10\n750,500,30'});near(rain.mean,20);near(rain.weights[0],.5);near(rain.weights[1],.5);
near(run('losses',{}).phi,16.5);near(run('losses',{mode:'w'}).W,15.333333333333334);
const budget=run('budget',{basis:'flows',area:50,P:145,ET:61,Qin:6,Qout:6.5,G:0,days:30,initialLevel:103.2});near(budget.volume,2904000);near(budget.level,103.25808);
const darcy=run('darcy',{K:5,area:10,dh:2,length:20,porosity:.25});near(darcy.Q,5);near(darcy.seepageVelocity,2);near(darcy.travelDays,10);
near(run('storage',{mode:'confined',area:1,deltaH:-2,Ss:.0001,b:20}).volume,-4000);
near(run('well',{Q:4320,K:66.528,b:6,r1:50,r2:120,h2:13}).h1,11.492043538178642);
near(run('well',{aquifer:'unconfined',mode:'conductivity',Q:.02*86400,r1:17,r2:48,h1:31.4,h2:32.8}).K,6.352182910251783);
const sim=run('similarity',{mode:'reynolds',Lp:.001,Lm:.1,Vm:.3,rhop:998,rhom:1263,mup:.001,mum:1.5,Fm:1.3});near(sim.Vp,.02531062124248497);near(sim.Fp,7.31195724782899e-7);near(sim.ReP,sim.ReM);
assert.throws(()=>run('section',{y:-1}));assert.throws(()=>run('jump',{Fr:.5}));assert.throws(()=>run('rainfall',{mode:'thiessen',table:'1,1,10\n1,1,20'}));assert.throws(()=>run('losses',{runoff:900}));assert.throws(()=>run('wellfield',{x:0,y:0}));
const safe=sanitizeState({module:'evil',values:{section:{Q:20,apiKey:'secret'}},snapshots:{}});assert.equal(safe.module,'section');assert.ok(!JSON.stringify(safe).includes('secret'));
const map=JSON.parse(readFileSync(new URL('../public/content/simulator-sources.json',import.meta.url)));assert.equal(map.modules.length,modules.length);for(const m of modules)assert.ok(map.modules.some(s=>s.id===m.id));
console.log(`Water simulator: ${checks} default/mode/geometry cases + independent source calculations, conservation, boundaries, invalid input, and state isolation passed.`);
