import {bindCanvasLabel} from './i18n.js';
import * as T from './vendor/three.module.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {makeSurface,makeWater,makeGlass,animateWater,periodicNoise} from './real-materials.js';
import {createSourceExampleModel} from './example-models.js';

// Authored scientific maquettes with physical surfaces; geometry remains illustrative.
export function createPopupModel(lesson,descriptor){
 if(lesson.sourceExample)return createSourceExampleModel(lesson.sourceExample);
 const group=new T.Group(),owned=new Set(),geometries=new Set(),animated=[],pickables=[],anchors=[];
 const mode=lesson.lab||lesson.scene,kind=descriptor?.kind||'dimensions',variant=descriptor?.variant;
 const material=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.55,...extra});m.userData.outlineParameters={visible:false};owned.add(m);return m;};
 const adopt=m=>{owned.add(m);return m;},paper=adopt(makeSurface('concrete')),soil=adopt(makeSurface('soil')),rock=adopt(makeSurface('rock')),ink=adopt(makeSurface('steel',{color:0x535d62})),leaf=adopt(makeSurface('grass')),sand=adopt(makeSurface('sand')),glass=adopt(makeGlass()),gold=material(0x9e8757,{metalness:.75,roughness:.32});
 const blue=adopt(['dimensions','beam','climate','rainfall'].includes(kind)&&!lesson.lab?new T.MeshPhysicalMaterial({color:0x277685,roughness:.26,metalness:.42,clearcoat:.6}):makeWater());blue.userData.outlineParameters={visible:false};
 const edge=new T.LineBasicMaterial({color:0x283d36,transparent:true,opacity:.76});owned.add(edge);
 function mesh(geo,mat=paper,x=0,y=0,z=0,node,outline=true){geometries.add(geo);const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=mat!==blue&&mat!==glass;m.receiveShadow=true;if(Number.isInteger(node))m.userData.node=node;group.add(m);pickables.push(m);return m;}
 const box=(w,h,d,x=0,y=h/2,z=0,mat=paper,node)=>mesh(mat===blue?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,2,Math.min(.035,w*.12,h*.12,d*.12)),mat,x,y,z,node);
 const sphere=(radius,x,y,z,mat=paper,node)=>{const geo=mat===rock||mat===soil?new T.IcosahedronGeometry(radius,2):new T.SphereGeometry(radius,24,18);if(mat===rock||mat===soil){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.12*Math.sin(x*29+y*17+z*23);p.setXYZ(i,x*n,y*n,z*n);}geo.computeVertexNormals();}return mesh(geo,mat,x,y,z,node,false);};
 function line(points,mat=ink){const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),m=new T.LineBasicMaterial({color:mat.color||mat,transparent:true,opacity:.8});geometries.add(g);owned.add(m);const l=new T.Line(g,m);group.add(l);return l;}
 function tube(points,r=.035,mat=blue,node){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const m=mesh(new T.TubeGeometry(curve,36,r,6,false),mat,0,0,0,node,false);return m;}
 function arrow(from,to,node){const a=new T.Vector3(...from),b=new T.Vector3(...to),dir=b.clone().sub(a);const out=new T.ArrowHelper(dir.clone().normalize(),a,dir.length(),0x477d8c,.16,.09);out.userData.node=node;group.add(out);return out;}
 function label(value,x,y,z,size=.32,overlay=false){const c=document.createElement('canvas');c.width=512;c.height=96;const tex=new T.CanvasTexture(c);bindCanvasLabel(c,tex,String(value),(cx,label)=>{cx.clearRect(0,0,512,96);cx.font='500 38px Tahoma';cx.fillStyle='#263e37';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(label,256,48,500);});owned.add(tex);const mat=new T.SpriteMaterial({map:tex,depthTest:!overlay,depthWrite:false});owned.add(mat);const m=new T.Sprite(mat);m.position.set(x,y,z);m.scale.set(size*5.33,size,1);m.renderOrder=overlay?6:1;group.add(m);return m;}
 function hatch(x,y,z,w,d){}
 function scatter(count,mat,positions,size=.06){const geo=new T.IcosahedronGeometry(size,1);geometries.add(geo);const m=new T.InstancedMesh(geo,mat,count),o=new T.Object3D();for(let i=0;i<count;i++){const p=positions(i);o.position.set(p[0],p[1],p[2]);o.rotation.set(i*.61,i*1.7,i*.31);o.scale.set(.6+(i%5)*.19,.5+(i%3)*.21,.7+(i%4)*.18);o.updateMatrix();m.setMatrixAt(i,o.matrix);}m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
 function terrain(cutaway=false){const depth=cutaway?1.32:2.75,z=cutaway?-.71:0;box(4.05,.19,depth,0,.1,z,soil,1);box(4.06,.035,depth+.01,0,.208,z,leaf,1);box(4.05,cutaway?.11:.34,2.75,0,cutaway?-.28:-.17,0,sand,2);if(!cutaway)box(4.06,.3,2.76,0,-.17,0,blue,2);box(4.05,.2,2.75,0,-.44,0,rock,2);scatter(90,rock,i=>[Math.sin(i*32.7)*1.91,-.07-(Math.sin(i*13.1)+1)*.13,1.38+Math.cos(i*5)*.01],.027);if(cutaway)scatter(85,rock,i=>[Math.sin(i*13.7)*1.9,-.2,Math.abs(Math.cos(i*19.4))*1.28],.034);scatter(28,soil,i=>[Math.sin(i*13.2)*1.9,.23,cutaway?-.7+Math.cos(i*7.3)*.55:Math.cos(i*7.3)*1.25],.025);}
 function mountain(x,y,z,node=1,ice=false){const g=new T.PlaneGeometry(1.8,1.65,34,30);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const px=p.getX(i),pz=p.getZ(i),radius=Math.sqrt((px/.95)**2+(pz/.85)**2);const rise=Math.max(0,1-radius);p.setY(i,Math.pow(rise,.86)*(.85+periodicNoise(px+.5,pz+.5,8)*.24)+Math.max(0,1-radius)*Math.sin(px*15+pz*9)*.055);}g.computeVertexNormals();const m=mesh(g,ice?adopt(makeSurface('rock',{color:0xd9eff0,roughness:.37})):rock,x,y,z,node);return m;}
 function river(points,width=.22,node=1){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),vertices=[],uv=[],indices=[],length=64;for(let i=0;i<=length;i++){const q=curve.getPoint(i/length),t=curve.getTangent(i/length),side=new T.Vector3(-t.z,0,t.x).normalize();for(const sign of [-1,1]){vertices.push(q.x+side.x*width/2*sign,q.y+.008,q.z+side.z*width/2*sign);uv.push(i/length*3,sign<0?0:1);}if(i<length){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const m=mesh(g,blue,0,0,0,node);scatter(38,rock,i=>{const q=curve.getPoint((i+.2)/38),t=curve.getTangent((i+.2)/38),sign=i%2?1:-1;return [q.x-t.z*width*.72*sign,q.y+.015,q.z+t.x*width*.72*sign];},.028);return m;}
 function cloud(x,y,z,node=0){const c=new T.Group(),mat=material(0xf5f6f1,{roughness:1,transparent:true,opacity:.86,depthWrite:false,envMapIntensity:.2});for(let i=0;i<12;i++){const o=sphere(.18+(i%4)*.045,x+Math.sin(i*2.4)*.5,y+Math.cos(i*1.1)*.12,z+Math.cos(i*2.4)*.19,mat,node);o.scale.set(1.1,.75,1);o.castShadow=false;c.add(o);}group.add(c);return c;}
 function rain(x,y,z,n=24){for(let i=0;i<n;i++){const m=mesh(new T.CylinderGeometry(.009,.015,.11,5),blue,x+Math.sin(i*9.2)*.6,y-(i%6)*.22,z+Math.cos(i*7.7)*.4,0,false);animated.push({type:'drop',obj:m,top:y,bottom:.28,seed:i*.17});}}
 function well(x=0,z=0,node=0){mesh(new T.CylinderGeometry(.105,.105,1.6,32,1,true),ink,x,.42,z,node).material.side=T.DoubleSide;mesh(new T.CylinderGeometry(.21,.21,.13,32),paper,x,.86,z,node);mesh(new T.TorusGeometry(.125,.025,12,40),ink,x,1.24,z,node).rotation.x=Math.PI/2;mesh(new T.CylinderGeometry(.155,.155,.06,32),ink,x,1.04,z,node);for(let i=0;i<6;i++)sphere(.018,x+Math.cos(i*Math.PI/3)*.13,1.08,z+Math.sin(i*Math.PI/3)*.13,gold,node);tube([[x,1.24,z],[x+.3,1.24,z],[x+.4,1.09,z]],.055,ink,node);mesh(new T.CylinderGeometry(.072,.072,.7,24),blue,x,.52,z,node);}
 function bed(){box(4.25,.17,2.65,0,.02,0,paper,0);box(4.25,1.6,.14,0,.87,-1.29,paper,0);box(4.25,1.6,.07,0,.87,1.29,glass,1);box(4.32,.05,.09,0,1.7,-1.31,ink);box(4.32,.05,.09,0,1.7,1.31,ink);for(const x of [-1.97,1.97])for(const y of [.2,1.55])sphere(.028,x,y,1.34,ink);for(let i=0;i<=12;i++)line([[1.78,.2+i*.105,1.35],[1.78+(i%3===0?.17:.085),.2+i*.105,1.35]],0xeff1e4);box(.025,1.48,.018,1.74,.92,1.35,ink);for(let x=-1.8;x<=1.9;x+=.6)line([[x,.108,-1.18],[x,.108,1.18]],0x7b857e);}
 let water=null,surface=null,waterGeo=null,particles=null,channel=false,waterTop=null;
 function makeParticles(){const m=new T.MeshBasicMaterial({color:0xc3e7e1,transparent:true,opacity:.37,depthWrite:false});m.userData.outlineParameters={visible:false};owned.add(m);const geo=new T.SphereGeometry(.012,6,4);geometries.add(geo);particles=new T.InstancedMesh(geo,m,48);particles.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(particles);}
 function channelWater(){channel=true;bed();water=box(4.02,.7,2.38,0,.45,0,blue,1);water.material=material(0x1e7780,{transparent:true,opacity:.18,depthWrite:false,roughness:.2});waterGeo=water.geometry.attributes.position;const g=new T.PlaneGeometry(4.02,2.38,48,20);g.rotateX(-Math.PI/2);waterTop=mesh(g,adopt(makeWater({color:0xc7ded8,transmission:.94,opacity:1,roughness:.055,thickness:.11,transparent:false,normalScale:new T.Vector2(.65,.65)})),0,0,0,1);makeParticles();label(mode==='jump'?'y₁    →    y₂':'Q  →',0,.15,1.55,.23);anchors.push([-1.15,.8,0],[.5,1.02,.7],[1.6,.3,-.9]);}
 function cutChannel(shape='trapezoid',x=0,z=0,scale=1){const points=shape==='triangle'?[[-.8,.9],[0,0],[.8,.9]]:shape==='circle'?Array.from({length:21},(_,i)=>[Math.cos(Math.PI+i/20*Math.PI)*.74,.74+Math.sin(Math.PI+i/20*Math.PI)*.74]):[[-.9,.9],[-.5,0],[.5,0],[.9,.9]];const s=new T.Shape();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.lineTo(...points[0]);const g=new T.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false});const m=mesh(g,blue,x,.15,z,0);m.scale.setScalar(scale);line(points.map(p=>[x+p[0]*scale,.15+p[1]*scale,z]),ink);return m;}
 function curveGraph(type){const base=box(4,.08,2.6,0,.04,0,paper,0);const axes=()=>{line([[-1.7,.12,.9],[1.7,.12,.9]]);line([[-1.7,.12,.9],[-1.7,1.75,.9]]);};axes();
  if(['phi','cumulative','rainfall','network'].includes(type)){const heights=[.4,.8,1.35,.95,.5,.7,1.05];heights.forEach((h,i)=>box(.27,h,.35,-1.45+i*.47,h/2+.13,.5,blue,i%3));if(type==='phi')line([[-1.7,.65,.15],[1.7,.65,.15]],gold);}
  else {for(let k=0;k<(type==='idf'?3:2);k++){const points=Array.from({length:25},(_,i)=>{const x=i/24;const h=type==='risk'?1.4*(1-Math.exp(-x*3)):type==='probability'?1.4/(1+x*7):type==='moving'?.3+x+Math.sin(x*17)*.12:(1.4-k*.3)/(1+x*2.6);return [-1.65+x*3.3,.18+h,.6-k*.55];});tube(points,.026,k===1?ink:blue,k%3);}}
  label(type==='idf'?'i   /   D':type==='risk'?'R   /   n':type==='probability'?'P = 1/T':'القيم والاتجاه',0,.13,1.32,.23);anchors.push([-1.25,.6,.6],[0,1,.1],[1.2,.5,-.5]);return base;
 }
 const graphVariants=['network','cumulative','moving','probability','idf','risk','phi'];
 let prototype=null,model=null;
 if(mode==='similarity'){prototype=box(1.4,.8,1,-1.05,.4,0,paper,0);model=box(1.4,.8,1,1.15,.4,0,blue,1);label('الأصل',-1.05,1.1,0,.25);label('النموذج',1.15,1.1,0,.25);anchors.push([-1.05,1.1,0],[1.15,.65,0],[0,.1,1]);}
 else if(['energy','manning','gvf','jump'].includes(mode))channelWater();
 else if(mode==='flow'||variant==='pipe'){
  const m=mesh(new T.CylinderGeometry(.46,.46,2.7,24,1,true),glass,-.55,.68,0,0);m.rotation.z=Math.PI/2;
  water=mesh(new T.CylinderGeometry(.25,.46,1.35,24,1,true),blue,1.25,.68,0,1);water.rotation.z=Math.PI/2;makeParticles();box(4,.1,2,0,.05,0,paper);anchors.push([-.9,1.15,0],[.6,.9,0],[1.6,.68,.2]);label('Q = A v',0,.13,1.3,.23);
 }else if(['rain','infiltration'].includes(mode)||kind==='infiltration'){
  terrain();if(variant==='pet'){for(const x of [-1.1,1.1]){box(.035,1,.035,x,.65,0,leaf);for(let i=0;i<3;i++){const m=mesh(new T.SphereGeometry(.2,10,7),leaf,x+Math.sin(i*3)*.18,.6+i*.2,0,i%3,false);m.scale.set(1.6,.7,.4);}arrow([x,1.2,0],[x,1.8,0],2);}}
  else if(variant==='ring'){for(const radius of [.9,.44]){const m=mesh(new T.CylinderGeometry(radius,radius,.42,40,1,true),paper,0,.42,0,0);m.material.side=T.DoubleSide;}water=mesh(new T.CylinderGeometry(.42,.42,.15,32),blue,0,.43,0,0);for(const x of [-.25,.25])arrow([x,.2,0],[x,-.33,0],2);}
  else{cloud(0,1.8,0);rain(0,1.65,0);for(const x of [-1,0,1])arrow([x,.15,.4],[x,-.32,.4],1);water=box(3.9,.08,2.5,0,.25,0,blue);}
  anchors.push([-.8,1.65,0],[0,.25,.7],[1,-.18,.8]);
 }else if(variant==='pressure'){
  bed();box(3.9,.58,2.2,0,.4,0,blue,0);arrow([.9,.95,.7],[.9,.16,.7],1);line([[-1.5,.15,1.4],[1.5,.15,1.4]],gold);const inclined=new T.Group();for(const child of [...group.children])inclined.add(child);inclined.rotation.z=-.13;group.add(inclined);anchors.push([-.8,.8,0],[.9,.85,.7],[1.5,.16,1.4]);
 }else if(['darcy','well'].includes(mode)||['groundwater','head'].includes(kind)||['confined','perched','exchange','storage','multiwell'].includes(variant)){
  terrain(true);if(variant==='confined'){box(4,.13,1.3,0,.26,-.7,rock,0);box(4,.09,2.7,0,-.37,0,rock,0);}
  well(variant==='multiwell'?-.9:.3,0,0);if(variant==='multiwell')well(1.1,0,1);
  if(variant==='perched'){box(1.25,.06,1,-1,.38,0,rock,0);box(1.15,.1,.9,-1,.46,0,blue,0);}
  if(variant==='exchange'){box(1.4,.1,2.7,-.8,.24,0,blue,0);arrow([.5,.24,0],[-.1,.25,0],2);arrow([-1.7,.25,0],[-1.4,.25,0],2);}
  if(variant==='storage'){box(1.3,.45,.8,-1,.48,.25,glass,1);water=box(1.23,.25,.73,-1,.39,.25,blue,1);}
  if(kind==='head'){for(const x of [-1.4,1.3]){mesh(new T.CylinderGeometry(.09,.09,1.3,12,1,true),glass,x,.8,0,0);mesh(new T.CylinderGeometry(.065,.065,x<0?1:.65,12),blue,x,x<0?.72:.56,0,1);}arrow([-.7,.5,0],[.7,.5,0],2);}
  else {const g=new T.PlaneGeometry(4,2.7,32,20);g.rotateX(-Math.PI/2);surface=mesh(g,blue,0,-.04,0,1);surface.material.side=T.DoubleSide;makeParticles();}
  anchors.push([.3,1.2,0],[-1,.26,.6],[1.2,-.1,.9]);
 }else if(kind==='porous'){
  box(4,.12,2.6,0,.06,0,paper,0);for(let i=0;i<24;i++){const x=-1.55+i%6*.61,z=-.8+Math.floor(i/6)*.52;sphere(.24,x,.4+(i%3)*.08,z,soil,i%3);}
  tube([[-1.9,.35,-.45],[-1.2,.5,-.2],[-.4,.3,.15],[.4,.55,-.1],[1.1,.4,.2],[1.9,.4,.2]],.04,blue,1);arrow([-1.8,.7,.9],[1.8,.7,.9],2);makeParticles();anchors.push([-1.25,.65,0],[0,.55,0],[1.35,.55,.5]);
 }else if(variant==='network'){
  box(4,.12,2.7,0,.06,0,soil);line([[-1.8,.14,-1],[-.5,.14,-1.3],[1.7,.14,-.8],[1.8,.14,.95],[0,.14,1.2],[-1.8,.14,-1]],gold);for(let i=0;i<6;i++){const x=-1.4+i%3*1.35,z=-.7+Math.floor(i/3)*1.25;mesh(new T.CylinderGeometry(.16,.16,.52,14,1,true),paper,x,.4,z,i%3).material.side=T.DoubleSide;mesh(new T.CylinderGeometry(.14,.14,.15+(i%3)*.07,14),blue,x,.28+(i%3)*.035,z,i%3);}anchors.push([-1.4,.8,-.7],[0,.8,.55],[1.3,.8,-.7]);
 }else if(graphVariants.includes(variant)||kind==='rainfall'){curveGraph(variant||'rainfall');if(variant==='cumulative')tube([[-1.65,.25,-.8],[-1,.45,-.8],[-.35,.8,-.8],[.4,1.25,-.8],[1.65,1.5,-.8]],.028,ink,0);}
 else if(kind==='dimensions'){
  if(variant==='units'){box(1.1,.8,1,-1.15,.4,0,paper,0);box(1.1,.8,1,1.15,.4,0,paper,2);arrow([-.45,.65,0],[.45,.65,0],1);label('وحدات',-1.1,1.1,0,.25);label('متسقة',1.1,1.1,0,.25);}
  else {['M','L','T'].forEach((s,i)=>{const x=(i-1)*1.25;box(.95,1.1,.7,x,.55,0,paper,i);label(s,x,1.4,0,.4);hatch(x,1.105,0,.8,.6);});label('π',0,.15,1.25,.35);}
  anchors.push([-1.25,1.1,0],[0,1.1,0],[1.25,1.1,0]);
 }else if(kind==='beam'){
  box(.25,1.6,1.3,-1.7,.8,0,rock,1);box(3.4,.16,.45,0,.9,0,paper,2);tube([[-1.6,.85,0],[-.6,.8,0],[.5,.6,0],[1.65,.25,0]],.035,blue,0);arrow([1.65,1.8,0],[1.65,1.03,0],0);anchors.push([1.65,1.65,0],[-1.7,1.3,0],[.2,.9,0]);
 }else if(kind==='pump'){
  box(3.9,.1,2.5,0,.05,0,paper);const body=mesh(new T.CylinderGeometry(.8,.8,.5,48),glass,0,1,0,2);body.rotation.x=Math.PI/2;const casing=mesh(new T.TorusGeometry(.8,.065,12,60),ink,0,1,.27,2);for(let i=0;i<8;i++)sphere(.035,Math.cos(i*Math.PI/4)*.75,1+Math.sin(i*Math.PI/4)*.75,.34,gold,2);const motor=mesh(new T.CylinderGeometry(.52,.52,.7,32),ink,0,1,-.58,2);motor.rotation.x=Math.PI/2;box(.8,.32,.9,0,.25,-.5,ink,2);const rotor=new T.Group();rotor.position.set(0,1,.28);for(let i=0;i<4;i++){const geo=new RoundedBoxGeometry(.17,.57,.05,2,.02);geometries.add(geo);const b=new T.Mesh(geo,ink);b.position.set(Math.sin(i*Math.PI/2)*.3,Math.cos(i*Math.PI/2)*.3,0);b.rotation.z=-i*Math.PI/2;rotor.add(b);pickables.push(b);b.userData.node=2;}group.add(rotor);animated.push({type:'rotor',obj:rotor});tube([[-2,.4,0],[-1,.4,0],[-.8,1,0]],.16,ink,1);tube([[.5,1.5,0],[.8,1.8,0],[1.8,1.8,0]],.15,blue,0);anchors.push([1.4,1.8,0],[-1.5,.5,0],[0,1,.4]);
 }else if(kind==='geometry'||variant==='shapes'){
  cutChannel('triangle',-1.35,0,.72);cutChannel('trapezoid',-.05,0,.72);cutChannel('circle',1.4,0,.78);label('A(y)  ·  T(y)  ·  P(y)',0,.08,1.4,.23);anchors.push([-1.3,.7,0],[0,.7,0],[1.3,.7,0]);
 }else if(variant==='time'){
  for(const [i,x]of [[0,-1.1],[1,1.1]]){box(1.6,.1,2.3,x,.05,0,paper,i);for(const z of [-.6,.2,.8])tube([[x-.6,.5,z],[x+.6,.5,z]],.025,blue,i);label(i?'x':'t',x,.15,1.4,.28);}anchors.push([-1.1,.65,0],[1.1,.65,0],[0,.15,1.1]);
 }else if(kind==='velocity'||kind==='channel'){
  bed();water=box(3.95,.6,2.2,0,.4,0,blue,1);if(variant==='rough')for(let i=0;i<28;i++)sphere(.05,-1.8+i%10*.4,.15,-.9+Math.floor(i/10)*.85,rock,0);
  for(let i=0;i<5;i++){const z=-.8+i*.4;arrow([-1,.55,z],[.5+(2-Math.abs(i-2))*.35,.55,z],i%3);}anchors.push([-1.3,.7,0],[0,.7,.75],[1.35,.7,0]);
 }else if(kind==='force'){
  bed();if(variant==='drag'){sphere(.6,0,.8,0,paper,0);for(const z of [-.9,0,.9])arrow([-1.7,.75,z],[-.8,.75,z],1);arrow([.75,.75,0],[1.8,.75,0],2);}
  else {box(.18,1.5,2.35,.1,.85,0,paper,0);box(1.8,.9,2.2,-1,.6,0,blue,1);box(1.8,.3,2.2,1.1,.3,0,blue,2);arrow([-1.7,1.4,0],[-.3,1.4,0],0);}anchors.push([0,1.5,0],[-1.1,.95,0],[1.3,.6,0]);
 }else if(kind==='cycle'||kind==='basin'){
  terrain();mountain(-1.1,.225,-.5,1);cloud(.1,1.9,-.4);rain(.2,1.7,-.4,18);river([[-1,.23,-.3],[-.4,.23,0],[.3,.23,.25],[1.65,.23,.8]],.24,1);arrow([.8,.18,.4],[.8,-.23,.4],2);if(kind==='basin'){line([[-1.9,.24,-1.25],[.1,.24,-1.15],[1.8,.24,-.8],[1.8,.24,1.15],[-1.5,.24,1.15],[-1.9,.24,-1.25]],gold);river([[.2,.23,-1.1],[.1,.23,-.4],[.3,.23,.25]],.14,1);}anchors.push([.15,1.8,-.4],[-.2,.25,.3],[.85,-.1,.8]);
 }else if(kind==='climate'||variant==='sustainable'){
  if(variant==='sustainable'){box(.9,1,1,-1.2,.5,0,glass,0);box(.8,.5,.9,-1.2,.3,0,blue,0);box(.9,1,1,1.2,.5,0,glass,1);box(.8,.5,.9,1.2,.3,0,blue,1);arrow([-.5,.8,0],[.5,.8,0],2);}
  else {const globe=sphere(1,0,1.1,0,blue,0);for(let i=0;i<5;i++){const tor=mesh(new T.TorusGeometry(Math.sqrt(1-((i-2)*.32)**2),.009,5,40),ink,0,1.1+(i-2)*.32,0,1,false);tor.rotation.x=Math.PI/2;}const ring=mesh(new T.TorusGeometry(1,.014,5,50),leaf,0,1.1,0,2,false);ring.rotation.y=.6;sphere(.23,1.7,2,-.4,gold,2);}anchors.push([-1.1,1,0],[.5,1.4,.65],[1.6,1.9,-.4]);
 }else if(kind==='budget'){
  box(1.6,1.3,1.6,0,.65,0,glass,2);water=box(1.45,.55,1.45,0,.36,0,blue,2);arrow([-2,.9,0],[-.95,.9,0],0);arrow([.95,.5,0],[2,.5,0],1);arrow([0,1.45,0],[0,2,0],1);anchors.push([-1.5,.9,0],[1.5,.5,0],[0,.8,.4]);
 }else if(kind==='reservoir'){
  if(variant==='earth'){box(1.1,.5,2,-1.35,.25,0,blue,0);mountain(0,.05,0,1,true);box(1.15,.7,2,1.35,.35,0,soil,2);box(1.15,.25,2,1.35,.28,0,blue,2);}
  else if(variant==='pan'){mesh(new T.CylinderGeometry(.6,.6,.6,32,1,true),paper,-1.2,.3,0,0).material.side=T.DoubleSide;mesh(new T.CylinderGeometry(.56,.56,.14,32),blue,-1.2,.2,0,0);mesh(new T.CylinderGeometry(.8,.8,.1,32),blue,1.2,.15,0,2);arrow([-.4,.4,0],[.4,.4,0],1);arrow([-1.2,.7,0],[-1.2,1.6,0],0);arrow([1.2,.4,0],[1.2,1.6,0],2);}
  else if(variant==='saudi'){box(1.05,.2,1.9,-1.4,.1,0,paper,0);box(.95,.17,1.8,-1.4,.25,0,blue,0);box(1.05,.8,1.9,0,.4,0,soil,1);box(1.06,.25,1.91,0,.3,0,blue,1);box(.9,.9,1.1,1.4,.45,0,paper,2);tube([[1,.3,.9],[1.4,.3,.9],[1.4,.7,0]],.05,blue,2);}
  else{box(2.15,.45,2.6,-.9,.3,0,blue,0);box(.25,1,2.7,.4,.5,0,paper,2);for(let i=0;i<3;i++)box(.4,.6+i*.18,.45,1+i*.35,.3+i*.09,-.3+i*.45,paper,1);tube([[.5,.3,.7],[1,.3,.7],[1,.2,1.1],[1.7,.2,1.1]],.05,blue,1);}anchors.push([-1.2,.6,0],[.2,1,0],[1.4,.65,.3]);
 }else { // Other user-generated books get a literal labelled mechanism, not invented physics.
  (lesson.nodes||[]).slice(0,4).forEach((n,i)=>{const x=(i-1)*1.2;box(.85,.65,.65,x,.325,0,paper,i);label(n,x,.95,0,.22);anchors.push([x,.85,0]);});
 }
 while(anchors.length<Math.max(3,lesson.nodes?.length||0))anchors.push([(anchors.length-1)*1.15,1,0]);
 const pins=[];for(let i=0;i<(lesson.nodes?.length||3);i++){const [x,y,z]=anchors[i%anchors.length],pin=sphere(.09,x,y+.15,z,material(0x6aafc5,{emissive:0x287d98,emissiveIntensity:.15,depthTest:false,depthWrite:false}),i);pin.userData.pin=true;pin.renderOrder=5;pins.push(pin);label(String(i+1),x,y+.39,z,.16,true);}
 const dummy=new T.Object3D();let focused=-1,lastState=null;
 function update(state,flow,time=0,dt=0,playing=true){lastState=state;const v=state?.values||{},r=state?.result||{};
  animateWater(time);
  for(const item of animated)if(playing){if(item.type==='drop')item.obj.position.y=item.top-((time*(mode==='rain'?.18+(r.p||0)/100:.5)+item.seed)%(item.top-item.bottom));if(item.type==='rotor')item.obj.rotation.z=time*.7;}
  let h=.65;if(channel){h=.35+(v.y||1)*.32;const y2=r.y2||v.y||1,normalize=mode==='jump'?Math.min(.45,1.4/y2):1;for(let i=0;i<waterGeo.count;i++){const x=waterGeo.getX(i);let depth=h;if(mode==='jump')depth=normalize*((v.y||.4)+(y2-(v.y||.4))/(1+Math.exp(-x*5)));if(mode==='gvf')depth=.35+Math.max(.02,(v.y||1.5)+(r.slope||0)*x)*.32;waterGeo.setY(i,waterGeo.getY(i)>0?Math.max(.08,depth)/2:-.35);}
   waterGeo.needsUpdate=true;water.geometry.computeVertexNormals();water.position.y=.45;if(waterTop){const p=waterTop.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let depth=h;if(mode==='jump')depth=normalize*((v.y||.4)+(y2-(v.y||.4))/(1+Math.exp(-x*5)));if(mode==='gvf')depth=.35+Math.max(.02,(v.y||1.5)+(r.slope||0)*x)*.32;const wave=(Math.sin(x*7+time*1.8+z*2.7)+Math.cos(z*8-time*1.3))*.006;p.setY(i,.45+Math.max(.08,depth)/2+.008+wave);}p.needsUpdate=true;waterTop.geometry.computeVertexNormals();}}
  if(mode==='flow'&&water){const s=(flow?.diameter||5)/5;water.scale.set(s,1,s);}
  if(mode==='similarity'){/* handled by the explicit similarity construction below */}
  if(['infiltration','rain'].includes(mode)&&water){water.scale.y=.2+(mode==='rain'?(r.p||0)/100:(r.depth||0)/65)*3;water.position.y=.24+water.scale.y*.04;}
  if(surface){const pp=surface.geometry.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i),z=pp.getZ(i);const depression=mode==='well'?Math.min(.22,(r.s||0)*.035)*Math.exp(-Math.hypot(x-.3,z)*1.5):variant==='multiwell'?.12*Math.exp(-Math.hypot(x+.9,z)*2)+.12*Math.exp(-Math.hypot(x-1.1,z)*2):kind==='groundwater'?.15*Math.exp(-Math.hypot(x-.3,z)*2):0;pp.setY(i,-depression+(mode==='darcy'?-(v.dh||1)*x*.008:0));}pp.needsUpdate=true;surface.geometry.computeVertexNormals();}
  if(particles){const rate=mode==='darcy'?Math.min(.45,.025+(r.q||0)*.01):mode==='flow'?Math.min(.45,(flow?.rate||2)/(flow?.diameter||5)**2):Math.min(.4,.035+(r.velocity||(v.q||1)/(v.y||1))*.025);for(let i=0;i<48;i++){const phase=(i/48+time*rate)%1;let x=-1.9+phase*3.8,z=Math.sin(i*6.4)*.8,y=.14+((Math.sin(i*36.3)+1)/2)*Math.max(.05,.45+h/2-.18);if(['well','darcy'].includes(mode)||kind==='groundwater'){if(mode==='well'){const angle=i*2.39,rad=.16+(1-phase)*1.8;x=.3+Math.cos(angle)*rad;z=Math.sin(angle)*rad*.6;}y=-.13;}if(mode==='flow'){y=.68+Math.sin(i)*.16;z=Math.cos(i)*.17;}dummy.position.set(x,y,z);dummy.updateMatrix();particles.setMatrixAt(i,dummy.matrix);}particles.instanceMatrix.needsUpdate=true;}
  pins.forEach((p,i)=>p.scale.setScalar(i===focused?1.45:1));
 }
 // Froude similarity has a genuinely scaled pair, distinct from dimension symbols.
 group.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(group),baseLift=Math.max(0,-bounds.min.y+.025);
 return {group,pickables,anchors,pins,mode,kind,baseLift,
  update(s,f,t,dt,playing){update(s,f,t,dt,playing);if(model){const ratio=s?.values?.scale||.1;model.scale.setScalar(ratio);model.position.y=.4*ratio;}},
  focusNode(i){focused=i;for(const obj of pickables){if(!Number.isInteger(obj.userData.node)||obj.userData.pin||!obj.material?.emissive)continue;if(!obj.userData.focusMaterial){obj.userData.focusMaterial=obj.material.clone();owned.add(obj.userData.focusMaterial);obj.material=obj.userData.focusMaterial;}const selected=obj.userData.node===i;obj.material.emissive.setHex(selected?0x39635e:0x000000);obj.material.emissiveIntensity=selected?.065:0;}pins.forEach((p,j)=>{p.material.color.setHex(i===j?0xd4a648:0x6aafc5);p.material.emissiveIntensity=i===j?.4:.1;});},
  dispose(){geometries.forEach(g=>g.dispose());owned.forEach(o=>o.dispose());group.clear();}
 };
}
