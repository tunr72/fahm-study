import * as T from './vendor/three.module.js';
import {makeSurface,makeWater,animateWater} from './real-materials.js';
const clamp=T.MathUtils.clamp;
export function profileLevels(code){const family=code[0];return {normal:family==='M'?1.12:family==='S'?.62:family==='C'?.85:null,critical:family==='M'?.68:family==='S'?1.05:.85,bed:family==='M'?'mild':family==='S'?'steep':family==='C'?'critical':family==='H'?'horizontal':'adverse'};}
export function profileDepth(code,t,{normal:n,critical:c}=profileLevels(code)){
 const zone=code[1];t=clamp(t,0,1);
 if(code==='C2')return c;
 if(zone==='1')return Math.max(n??c,c)+.07+.62*(code[0]==='M'?t**2:Math.sqrt(t));
 if(zone==='2'&&code[0]==='M')return n-.04-(n-c-.1)*t*t;
 if(zone==='2'&&code[0]==='S')return n+(c-n-.06)*Math.exp(-3*t);
 if(zone==='2')return c+.055+.65*Math.sqrt(1-t);
 if(zone==='3'&&code[0]==='S')return n-(n-.18)*Math.exp(-3*t);
 if(zone==='3'&&code[0]==='C')return .2+(c-.25)*t;
 if(zone==='3'&&['H','A'].includes(code[0]))return c-.055-.57*Math.sqrt(1-t);
 return .18+(c-.24)*t*t;
}
export function sectionOutline(shape){
 if(shape==='rectangular')return [[-1.5,1.8],[-1.5,0],[1.5,0],[1.5,1.8]];
 if(shape==='trapezoidal')return [[-1.95,1.8],[-.8,0],[.8,0],[1.95,1.8]];
 if(shape==='triangular')return [[-1.8,1.8],[0,0],[1.8,1.8]];
 if(shape==='parabolic')return Array.from({length:65},(_,i)=>{const z=-1.75+3.5*i/64;return [z,1.8*(z/1.75)**2];});
 const r=1.65,semicircle=shape==='semicircular',extent=semicircle?Math.PI/2:Math.PI;return Array.from({length:97},(_,i)=>{const a=-extent+2*extent*i/96;return [r*Math.sin(a),r-r*Math.cos(a)];});
}
export function wetSection(shape,fill=.55){const outline=sectionOutline(shape),height=Math.max(...outline.map(p=>p[1])),level=height*clamp(fill,.12,shape==='semicircular'?1:.94),polygon=[];for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length],inside=a[1]<=level,nextInside=b[1]<=level;if(inside)polygon.push(a);if(inside!==nextInside){const t=(level-a[1])/(b[1]-a[1]);polygon.push([a[0]+t*(b[0]-a[0]),level]);}}const surface=polygon.filter(p=>Math.abs(p[1]-level)<1e-7);return {outline,polygon,level,height,width:Math.max(...surface.map(p=>p[0]))-Math.min(...surface.map(p=>p[0]))};}
export function createTransitionSampler(diagram){
 const sc=diagram.sourceCase||diagram,raw=sc.segments||[],c=.85,L=6.1;
 const normal=s=>s.bedCategory==='mild'?(s.relativeSlope==='greater'?1.15:s.relativeSlope==='smaller'?1.45:1.3):s.bedCategory==='steep'?(s.relativeSlope==='greater'?.42:s.relativeSlope==='smaller'?.64:.55):s.bedCategory==='critical'?c:null;
 const gradient=s=>s.bedCategory==='mild'?(s.relativeSlope==='smaller'?.025:.06):s.bedCategory==='steep'?(s.relativeSlope==='greater'?.2:.14):s.bedCategory==='adverse'?-.06:s.bedCategory==='critical'?.1:0;
 const parts=raw.map(s=>{const n=normal(s),code=s.profile;let a,b,curve='linear';if(code==='uniform')a=b=n??c;else if(code==='M1'){a=n+.035;b=n+.7;curve='convex';}else if(code==='M2'){a=n-.035;b=c;curve='convex';}else if(code==='M3'){a=.18;b=c-.09;curve='convex';}else if(code==='S1'){a=c+.05;b=c+.72;curve='concave';}else if(code==='S2'){a=c;b=n+.025;curve='concave';}else if(code==='S3'){a=.18;b=n-.025;curve='concave';}else if(code==='H3'){a=.18;b=c-.07;curve='convex';}else {a=c+.85;b=c+.04;curve='convex';}return {...s,n,a,b,curve};});
 const jumps=sc.jumps||[],hasJump=(a,b)=>jumps.some(j=>j.at>=a.end-.02&&j.at<=b.start+.02);
 for(let i=0;i<parts.length-1;i++){const a=parts[i],b=parts[i+1];if(hasJump(a,b))continue;if(a.profile==='uniform')b.a=a.b;else if(b.profile==='uniform')a.b=b.a;else if(sc.control?.type==='critical-depth'){a.b=c;b.a=c;}}
 const points=[...new Set([0,1,...parts.flatMap(s=>[s.start,s.end])])].sort((a,b)=>a-b),partAt=t=>parts.find(s=>t>=s.start&&t<=s.end)||[...parts].reverse().find(s=>t>=s.start)||parts[0];
 function bedAt(t){let drop=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(t<=a)break;drop+=(Math.min(t,b)-a)*gradient(partAt((a+b)/2))*L;}return 1.15-drop;}
 function partState(s,t){let u=clamp((t-s.start)/(s.end-s.start),0,1),f=s.curve==='convex'?u*u:s.curve==='concave'?1-(1-u)**2:u;return {depth:s.a+(s.b-s.a)*f,normal:s.n,critical:c,code:s.profile};}
 return t=>{t=clamp(t,0,1);let s=parts.find(s=>t>=s.start&&t<=s.end),state;if(s)state=partState(s,t);else{const prev=[...parts].reverse().find(s=>t>s.end),next=parts.find(s=>t<s.start);if(prev&&next){const u=(t-prev.end)/(next.start-prev.end),jump=hasJump(prev,next),f=jump?1/(1+Math.exp(-(u-.5)*12)):u;state={depth:prev.b+(next.a-prev.b)*f,normal:normal(partAt(t)),critical:c,code:jump?'jump':prev.profile};}else state=partState(prev||next,t);}
  if(sc.control?.type?.includes('sluice-gate')&&t<(parts[0]?.start||0)){const gate=sc.control.at,start=parts[0].start,opening=parts[0].a;state.depth=t<gate?1.65:1.65+(opening-1.65)*clamp((t-gate)/(start-gate),0,1);state.code='gate';}
  return {bed:bedAt(t),...state};};
}

export function createSourceDiagramModel(example){
 const spec=example.scene,diagram=spec.diagram||{},view=spec.view||{},group=new T.Group(),pickables=[],pins=[],anchors=[],geometries=new Set(),materials=new Set(),moving=[];
 const own=m=>{materials.add(m);return m;},concrete=own(makeSurface('concrete',{color:0xc2c5b8,side:T.DoubleSide})),glass=own(new T.MeshStandardMaterial({color:0xbbd6ce,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide})),water=own(makeWater({color:0x3c93a1,transmission:.35,roughness:.17,opacity:.9})),waterSide=own(new T.MeshStandardMaterial({color:0x55a4b0,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide})),gold=own(new T.MeshStandardMaterial({color:0xb28a3d,metalness:.25,roughness:.4}));
 function mesh(g,m=concrete,node=0){geometries.add(g);const o=new T.Mesh(g,m);o.userData.node=node;o.castShadow=m===concrete;o.receiveShadow=true;group.add(o);pickables.push(o);return o;}
 function box(w,h,d,x,y,z,m=concrete,node=0){const o=mesh(new T.BoxGeometry(w,h,d),m,node);o.position.set(x,y,z);return o;}
 function line(points,color,node=0,dashed=false){const geometry=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),material=own(dashed?new T.LineDashedMaterial({color,dashSize:.13,gapSize:.08}):new T.LineBasicMaterial({color}));geometries.add(geometry);const o=new T.Line(geometry,material);if(dashed)o.computeLineDistances();o.userData.node=node;group.add(o);return o;}
 function tube(points,r=.023,m=gold,node=0){const path=new T.CurvePath();for(let i=1;i<points.length;i++){const a=new T.Vector3(...points[i-1]),b=new T.Vector3(...points[i]);if(a.distanceTo(b)>1e-8)path.add(new T.LineCurve3(a,b));}if(!path.curves.length)return;return mesh(new T.TubeGeometry(path,Math.max(32,points.length*2),r,7,false),m,node);}
 function prism(poly,length,material,node=0){const vertices=[],uv=[],indices=[],n=poly.length;for(const end of [-1,1])for(const [z,y]of poly){vertices.push(end*length/2,y,z);uv.push(z,y);}for(let i=0;i<n;i++){const j=(i+1)%n;indices.push(i,j,n+i,j,n+j,n+i);}const faces=T.ShapeUtils.triangulateShape(poly.map(([z,y])=>new T.Vector2(z,y)),[]);for(const [a,b,c]of faces)indices.push(a,c,b,n+a,n+b,n+c);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return mesh(g,material,node);}
 const semantic={};
 if(spec.kind==='channel-shape'){
  const shape=diagram.shape,section=wetSection(shape,view.fillRatio??.55),outline=section.outline,L=4.8,mid=Math.floor(outline.length/2),splits=shape==='circular'?[outline.slice(0,mid+1),outline.slice(mid)]:[outline.slice(0,Math.ceil(outline.length/2)),outline.slice(Math.floor(outline.length/2))];
  // Split at the channel centre for the rectangular/trapezoidal paths too.
  if(shape==='rectangular')splits.splice(0,2,[outline[0],outline[1],[0,0]],[[0,0],outline[2],outline[3]]);
  if(shape==='trapezoidal')splits.splice(0,2,[outline[0],outline[1],[0,0]],[[0,0],outline[2],outline[3]]);
  for(let k=0;k<splits.length;k++){const path=splits[k],outer=path.map(([z,y],i)=>{const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)],dz=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dz,dy)||1;return [z+.105*dy/len,y-.105*dz/len];});const wall=prism([...path,...outer.reverse()],L,k?glass:concrete,k);wall.userData.diagramPart='wall';}
  const volume=prism(section.polygon,L,waterSide,1);volume.userData.diagramPart='water-volume';const half=section.width/2,surface=mesh(new T.PlaneGeometry(L,section.width,45,8),water,1);surface.rotation.x=-Math.PI/2;surface.position.y=section.level+.005;surface.userData.diagramPart='water-surface';
  
  for(let i=0;i<section.polygon.length;i++){const a=section.polygon[i],b=section.polygon[(i+1)%section.polygon.length];if(Math.abs(a[1]-section.level)<1e-7&&Math.abs(b[1]-section.level)<1e-7)continue;tube([[L/2+.025,a[1],a[0]],[L/2+.025,b[1],b[0]]],.019,gold,1);}
  tube(outline.map(([z,y])=>[L/2+.02,y,z]),.022,concrete,0);line([[L/2+.035,section.level,-half],[L/2+.035,section.level,half]],0x51a6bc,2);box(L+.3,.12,4.3,0,-.19,0);
  const a=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(-1.8,section.level+.18,0),1.1,0x397a8c,.15,.07);group.add(a);const side=outline.filter(p=>p[0]>=0).reduce((a,b)=>Math.abs(b[1]-section.level*.35)<Math.abs(a[1]-section.level*.35)?b:a);semantic.right=[L/2+.08,side[1],side[0]];
  Object.assign(semantic,{width:[L/2+.07,section.level+.12,0],depth:[L/2+.08,section.level/2,half+.12],surface:[L/2+.08,section.level+.1,0],water:[0,section.level+.1,0],normal:[0,section.height,.1],critical:[1.5,section.level,.1]});
  group.userData.diagram={type:'channel-shape',shape,fillRatio:view.fillRatio??.55,waterLevel:section.level,fullHeight:section.height,waterWidth:section.width};
 }else{
  const L=6.1,B=1.7,N=100,profile=diagram.profile||'M2';let levels=profileLevels(profile),segments=diagram.segments||[],sample;
  const bedGradient=bed=>bed==='steeper'?.22:bed==='steep'?.16:bed==='milder'?.025:bed==='mild'?.065:bed==='critical'?.11:bed==='adverse'?-.075:0;
  if(diagram.type==='transition')sample=createTransitionSampler(diagram);else sample=t=>({bed:.95-L*bedGradient(levels.bed)*t,depth:profileDepth(profile,t,levels),normal:levels.normal,critical:levels.critical,code:profile});
  const samples=Array.from({length:N+1},(_,i)=>{const t=i/N,s=sample(t);return {t,x:-L/2+t*L,...s};});
  const lowest=Math.min(...samples.map(s=>s.bed)),highest=Math.max(...samples.map(s=>s.bed+Math.max(s.depth,s.normal||0,s.critical)))+.22;
  const floorPoly=samples.map(s=>[s.x,s.bed]);const floorPoints=[...floorPoly,[L/2,lowest-.16],[-L/2,lowest-.16]];
  // Longitudinal solids use an extruded polygon rotated to make x the flow axis.
  function longitudinal(poly,width,material,node=0){const shape=new T.Shape(poly.map(([x,y])=>new T.Vector2(x,y))),g=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false,steps:1});const o=mesh(g,material,node);o.position.z=-width/2;return o;}
  longitudinal(floorPoints,B+.28,concrete,0).userData.diagramPart='bed';const waterPoly=[...samples.map(s=>[s.x,s.bed]),...[...samples].reverse().map(s=>[s.x,s.bed+s.depth])];longitudinal(waterPoly,B,waterSide,0).userData.diagramPart='water-volume';
  const positions=[],uv=[],indices=[];for(let i=0;i<=N;i++){const s=samples[i];positions.push(s.x,s.bed+s.depth,-B/2,s.x,s.bed+s.depth,B/2);uv.push(i/N*3,0,i/N*3,1);if(i<N){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}}const top=new T.BufferGeometry();top.setAttribute('position',new T.Float32BufferAttribute(positions,3));top.setAttribute('uv',new T.Float32BufferAttribute(uv,2));top.setIndex(indices);top.computeVertexNormals();mesh(top,water,0).userData.diagramPart='water-surface';
  const wallPoly=[...samples.map(s=>[s.x,s.bed]),[L/2,highest],[-L/2,highest]],wall=longitudinal(wallPoly,.065,glass,0);wall.position.z=B/2+.06;const rear=longitudinal(wallPoly,.065,glass,0);rear.position.z=-B/2-.1;
  line(samples.map(s=>[s.x,s.bed,B/2+.12]),0x6b7264,0);
  if(view.showNormal!==false){let run=[];for(const s of samples){if(s.normal===null){if(run.length>1)line(run,0x6c9454,1,true);run=[];}else run.push([s.x,s.bed+s.normal,B/2+.14]);}if(run.length>1)line(run,0x6c9454,1,true);}
  if(view.showCritical!==false)line(samples.map(s=>[s.x,s.bed+s.critical,B/2+.16]),0xb68c39,2,true);
  if(diagram.stepMethod)for(const i of [10,25,40,55,70,85]){const s=samples[i];line([[s.x,s.bed,B/2+.17],[s.x,s.bed+s.depth,B/2+.17]],0x658689,0,true);}
  const sourceCase=diagram.sourceCase||{},jump=sourceCase.jumps?.[0],control=sourceCase.control;if(jump){const j=samples[Math.round(clamp(jump.at,0,1)*N)];for(let i=0;i<12;i++){const foam=mesh(new T.SphereGeometry(.045,8,6),own(new T.MeshStandardMaterial({color:0xe9f6ee})),0);foam.position.set(j.x+(i%4)*.08-.12,j.bed+j.depth+.04,(Math.floor(i/4)-1)*.4);moving.push({mesh:foam,foam:true});}}
  if(control?.type.includes('sluice-gate')){const i=samples[Math.round(N*control.at)];box(.11,Math.max(.2,highest-i.bed-.25),B+.18,i.x,i.bed+.25+Math.max(.2,highest-i.bed-.25)/2,0,concrete,0);}
  if(control?.type==='weir'){const i=samples[Math.round(N*control.at)];box(.2,.72,B+.2,i.x,i.bed+.36,0,concrete,0);}
  if(control?.type.includes('drop')){const i=samples[Math.round(N*(control.downstreamAt??control.at))];box(.08,.4,B+.2,i.x,i.bed-.2,0,concrete,0);}
  for(let i=0;i<6;i++){const o=mesh(new T.SphereGeometry(.025,8,6),own(new T.MeshBasicMaterial({color:0xe1f6ef})),0);moving.push({mesh:o,offset:i/6,sample,L});}
  const mid=samples[N/2];const arr=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(-2.6,samples[8].bed+samples[8].depth+.2,0),.7,0x3e8594,.13,.06);group.add(arr);
  Object.assign(semantic,{water:[0,mid.bed+mid.depth+.08,0],surface:[0,mid.bed+mid.depth+.08,0],normal:[-1.4,samples[27].bed+(samples[27].normal??samples[27].depth),B/2+.14],critical:[1.4,samples[73].bed+samples[73].critical,B/2+.16],upstream:[-2.1,samples[16].bed+samples[16].depth,.1],downstream:[2.1,samples[84].bed+samples[84].depth,.1],bed:[0,mid.bed,B/2+.15],depth:[(sourceCase.transitionAt??.5)*L-L/2,mid.bed+mid.depth,0],jump:jump?[(-.5+jump.at)*L,mid.bed+mid.depth,0]:[0,mid.bed+mid.depth,0]});
  group.userData.diagram={type:diagram.type||'profile',profile,samples:samples.map(s=>({t:s.t,bed:s.bed,depth:s.depth,normal:s.normal,critical:s.critical,code:s.code})),showNormal:view.showNormal!==false,showCritical:view.showCritical!==false};
 }
 group.updateMatrixWorld(true);const verticalShift=new T.Box3().setFromObject(group).min.y;for(const child of group.children)child.position.y-=verticalShift;for(const a of Object.values(semantic))a[1]-=verticalShift;group.userData.diagram.verticalOffset=verticalShift;
 const defaultAnchors=Object.values(semantic);for(let i=0;i<3;i++){const a=semantic[spec.labels?.[i]?.anchor]||defaultAnchors[i];anchors.push(a);const pin=mesh(new T.SphereGeometry(.055,16,12),own(new T.MeshStandardMaterial({color:0x74b8c0,depthTest:false,depthWrite:false})),i);pin.position.set(...a);pin.renderOrder=6;pins.push(pin);}
 group.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(group);
 return {group,pickables,pins,anchors,baseLift:Math.max(0,-bounds.min.y+.025),mode:'pdf-example',kind:spec.kind,sourceSignature:JSON.stringify({id:example.exampleId,diagram,view}),update(state,flow,time,dt,playing){animateWater(time);if(playing)for(const item of moving){if(item.foam)item.mesh.scale.setScalar(1+.08*Math.sin(time*4+item.mesh.position.z));else{const t=(time*.11+item.offset)%1,s=item.sample(t);item.mesh.position.set((t-.5)*item.L,s.bed+s.depth+.02-verticalShift,0);}}},focusNode(i){pins.forEach((p,j)=>p.material.color.setHex(i===j?0xd5b05d:0x74b8c0));},dispose(){geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());group.clear();}};
}
