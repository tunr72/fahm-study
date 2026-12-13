import * as T from './vendor/three.module.js';

// Seamless, deterministic PBR maps. Local data textures require no image service.
const cache=new Map(),SIZE=512;
const fract=x=>x-Math.floor(x),mix=(a,b,t)=>a+(b-a)*t;
function hash(x,y){let n=Math.imul(x+71,374761393)^Math.imul(y+97,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
export function periodicNoise(u,v,scale=16){const x=fract(u)*scale,y=fract(v)*scale,ix=Math.floor(x),iy=Math.floor(y);let a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hash(ix%scale,iy%scale),hash((ix+1)%scale,iy%scale),a),mix(hash(ix%scale,(iy+1)%scale),hash((ix+1)%scale,(iy+1)%scale),a),b);}
const fbm=(u,v)=>periodicNoise(u,v,4)*.48+periodicNoise(u,v,16)*.29+periodicNoise(u,v,64)*.15+periodicNoise(u,v,128)*.08;
function dataTexture(data,n,color=false){const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;t.needsUpdate=true;return t;}
export function surfaceMaps(type){
 if(cache.has(type))return cache.get(type);
 const n=SIZE,albedo=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4),height=new Float32Array(n*n);
 const bases={concrete:[161,163,154],soil:[105,72,43],rock:[116,119,105],grass:[69,91,41],wood:[116,87,57],steel:[166,177,180],sand:[157,136,96],water:[255,255,255]};const base=bases[type]||bases.concrete;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,i=y*n+x,f=fbm(u,v),fine=hash(x,y);let h=f,c=.72+f*.5,r=.84;
  if(type==='concrete'){const pits=fine>.993?.2:0;h=f*.6+fine*.12-pits;c=.88+(f-.5)*.35+(fine-.5)*.13-pits;r=.8+fine*.13;}
  if(type==='soil'||type==='sand'){h=f*.8+fine*.23;c=.68+f*.6+(fine-.5)*.2;r=.92;}
  if(type==='rock'){const vein=Math.abs(Math.sin(u*18+f*8+Math.sin(v*15)));h=f*.7+fine*.12+vein*.1;c=.64+f*.61+vein*.1;r=.84+fine*.12;}
  if(type==='grass'){h=f*.65+fine*.3;c=.56+f*.8+(fine-.5)*.23;r=.95;}
  if(type==='wood'){const grain=Math.sin(u*220+periodicNoise(u,v,8)*9+Math.sin(v*6)*2);h=.4+grain*.06+fine*.04;c=.85+grain*.028+(f-.5)*.1;r=.62+fine*.15;}
  if(type==='steel'){h=.5+periodicNoise(u*.2,v,128)*.025;c=.9+periodicNoise(u*.2,v,128)*.12;r=.28+fine*.13;}
  if(type==='water'){h=Math.sin(u*Math.PI*12+Math.cos(v*Math.PI*8))*.18+Math.sin(v*Math.PI*16-u*Math.PI*8)*.12+periodicNoise(u,v,16)*.15;c=1;r=.12;}
  height[i]=h;const at=i*4;for(let k=0;k<3;k++)albedo[at+k]=Math.min(255,Math.max(0,base[k]*c));albedo[at+3]=255;rough[at]=rough[at+1]=rough[at+2]=Math.round(r*255);rough[at+3]=255;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,dx=height[y*n+(x+1)%n]-height[y*n+(x+n-1)%n],dy=height[((y+1)%n)*n+x]-height[((y+n-1)%n)*n+x],strength=type==='water'?5:type==='wood'?1.3:2.7;const v=new T.Vector3(-dx*strength,-dy*strength,1).normalize();normal[i]=(v.x*.5+.5)*255;normal[i+1]=(v.y*.5+.5)*255;normal[i+2]=(v.z*.5+.5)*255;normal[i+3]=255;}
 const maps={map:dataTexture(albedo,n,true),normalMap:dataTexture(normal,n),roughnessMap:dataTexture(rough,n)};cache.set(type,maps);return maps;
}
export function makeSurface(type,props={}){const maps=surfaceMaps(type);const m=new T.MeshStandardMaterial({color:0xffffff,...maps,roughness:type==='steel'?.36:.86,metalness:type==='steel'?.86:0,normalScale:new T.Vector2(type==='soil'?.62:.42,type==='soil'?.62:.42),envMapIntensity:.75,...props});m.userData.outlineParameters={visible:false};m.userData.surfaceType=type;return m;}
export function makeWater(props={}){const {normalMap}=surfaceMaps('water');const m=new T.MeshPhysicalMaterial({color:0x6fadb1,roughness:.105,metalness:0,transmission:.78,thickness:.32,ior:1.333,attenuationColor:new T.Color(0x4f8c7e),attenuationDistance:2.2,clearcoat:1,clearcoatRoughness:.09,normalMap,normalScale:new T.Vector2(.18,.18),transparent:true,opacity:.92,depthWrite:false,envMapIntensity:1.25,side:T.DoubleSide,...props});m.userData.outlineParameters={visible:false};m.userData.surfaceType='water';return m;}
export function makeGlass(props={}){const m=new T.MeshPhysicalMaterial({color:0xe4f0ef,roughness:.065,transmission:.94,thickness:.035,ior:1.48,transparent:true,opacity:.38,metalness:0,envMapIntensity:.8,depthWrite:false,side:T.DoubleSide,...props});m.userData.outlineParameters={visible:false};m.userData.surfaceType='glass';return m;}
export function animateWater(time){const maps=cache.get('water');if(maps){maps.normalMap.offset.set((time*.013)%1,(time*.008)%1);}}
