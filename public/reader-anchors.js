import {canonical,relativeRect,normalizeRect} from './study-core.js';
export function selectionRects(range,page) {const bounds=page.getBoundingClientRect();if(!bounds.width||!bounds.height)return [];const rects=[...range.getClientRects()].filter(r=>r.width>1&&r.height>1&&r.left>=bounds.left-2&&r.right<=bounds.right+2&&r.top>=bounds.top-2&&r.bottom<=bounds.bottom+2).map(r=>relativeRect(r,bounds)).filter(Boolean);return rects.filter((r,i)=>!rects.slice(0,i).some(p=>p.every((v,n)=>Math.abs(v-r[n])<.001)));}
export function quoteRects(root,quote,page) {
  const needle=canonical(quote);if(needle.length<6)return [];
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),positions=[];let node,hay='';
  while(node=walker.nextNode()){if(node.parentElement?.closest('.doc-meta,.evidence-layer'))continue;let offset=0;for(const char of node.textContent){const part=canonical(char);hay+=part;for(let i=0;i<part.length;i++)positions.push({node,start:offset,end:offset+char.length});offset+=char.length;}}
  const at=hay.indexOf(needle);if(at<0)return [];const range=document.createRange();range.setStart(positions[at].node,positions[at].start);const end=positions[at+needle.length-1];range.setEnd(end.node,end.end);return selectionRects(range,page);
}
export function paintRects(page,rects,className='evidence-layer') {
  page.querySelector('.'+className)?.remove();const layer=document.createElement('div');layer.className=className;layer.setAttribute('aria-hidden','true');
  for(const raw of rects){const r=normalizeRect(raw);if(!r)continue;const box=document.createElement('span');Object.assign(box.style,{left:r[0]*100+'%',top:r[1]*100+'%',width:r[2]*100+'%',height:r[3]*100+'%'});layer.append(box);}
  if(layer.children.length)page.append(layer);return layer;
}
