export const isOpenChannel=e=>['channel','sections','gate','jump','gvf','channel-shape'].includes(e?.scene?.kind);
export function sectionMetrics(e){
 if(!isOpenChannel(e)||e.entryType==='figure')return null;
 const p=e.scene.parameters,shape=String(e.scene.geometry).toLowerCase(),triangle=shape==='triangle',rectangular=shape.includes('rectangular'),b=triangle?0:p.width_m,y=p.depth_m,m=rectangular?0:typeof p.sideSlope==='number'?p.sideSlope:0;
 if(!Number.isFinite(b)||!Number.isFinite(y)||b<0||y<=0||b+2*m*y<=0)return null;
 const area=(b+m*y)*y,perimeter=b+2*y*Math.sqrt(1+m*m);if(area<=0||perimeter<=0)return null;
 return {bottomWidth:b,depth:y,sideSlope:m,topWidth:b+2*m*y,area,wettedPerimeter:perimeter,hydraulicRadius:area/perimeter};
}
