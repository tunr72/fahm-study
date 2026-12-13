// Small, deterministic helpers shared by retrieval, citations and reader anchors.
export function canonical(value) {return String(value||'').normalize('NFC').replace(/[\s\u200B\u200E\u200F\u0640]/gu,'');}
export function quoteLocation(text,quote) {
  const needle=canonical(quote);if(needle.length<6)return null;
  let normalized='',positions=[],offset=0;
  for(const char of String(text)){const part=canonical(char);normalized+=part;for(let i=0;i<part.length;i++)positions.push({start:offset,end:offset+char.length});offset+=char.length;}
  const start=normalized.indexOf(needle);if(start<0)return null;
  return {start:positions[start].start,end:positions[start+needle.length-1].end};
}
export function normalizeRect(rect) {
  if(!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isFinite))return null;
  const [x,y,w,h]=rect;if(w<=0||h<=0||x<0||y<0||x>=1||y>=1)return null;
  return [x,y,Math.min(w,1-x),Math.min(h,1-y)];
}
export function relativeRect(rect,parent) {return normalizeRect([(rect.left-parent.left)/parent.width,(rect.top-parent.top)/parent.height,rect.width/parent.width,rect.height/parent.height]);}
export function textBlocks(text,limit=1400) {
  const result=[];let start=0;
  while(start<text.length){let end=Math.min(start+limit,text.length);if(end<text.length){const tail=text.slice(start,end),breakAt=Math.max(tail.lastIndexOf('\n'),tail.lastIndexOf('. '),tail.lastIndexOf(' '));if(breakAt>limit*.5)end=start+breakAt+1;}let from=start,to=end;while(from<to&&/\s/.test(text[from]))from++;while(to>from&&/\s/.test(text[to-1]))to--;if(to>from)result.push({text:text.slice(from,to),start:from,end:to});start=end;}
  return result;
}
const stopwords=new Set('the a an of to and is are in for with this that what how explain summarize اشرح شرح المحدد الجزء من في على إلى عن ما هذا هذه التي الذي ثم مع و أو لي أكثر كيف'.split(' '));
function tokens(text) {return [...new Set((String(text).normalize('NFKC').toLowerCase().replace(/[أإآ]/g,'ا').match(/[\p{L}\p{N}_]{2,}/gu)||[]).map(t=>t.startsWith('ال')&&t.length>4?t.slice(2):t).filter(t=>!stopwords.has(t)))];}
export function retrieveMaterial(files,{fileId,folderId,page=1,chapter=false,selection=null,question='',budget=52000}={}) {
  const list=files.filter(f=>chapter?f.id===fileId:f.folderId===folderId),query=tokens(question+' '+(selection?.image?'':selection?.text||''));
  const candidates=[];let total=0,missing=0,limited=0;
  for(const f of list)for(let p=0;p<f.pages.length;p++){
    const text=f.pages[p]||'',detail=f.pageDetails?.[p];if(!text.trim()){missing++;continue;}total++;if(text.trim().length<180&&detail?.method!=='vision')limited++;
    let blocks=textBlocks(text);
    if(detail?.blocks?.length)blocks=detail.blocks.filter(b=>typeof b.text==='string'&&b.text.trim()).map(b=>({text:b.text,rect:normalizeRect(b.rect),kind:b.kind||'text',method:b.method,reviewed:b.reviewed}));
    for(const b of blocks){const hay=tokens(b.text),score=query.reduce((n,t)=>n+(hay.includes(t)?1:0),0);candidates.push({...b,fileId:f.id,name:f.name,page:p+1,method:b.method||detail?.method||'native',reviewed:b.reviewed??!!detail?.reviewed,score:4*score+(f.id===fileId&&p+1===(selection?.page||page)?3:0)});}
  }
  if(!chapter)candidates.sort((a,b)=>b.score-a.score);
  const sources=[];let length=0;
  // The user's actual selection is kept verbatim, even if it crosses native text blocks.
  if(selection?.text&&!selection.image&&fileId){sources.push({id:'S1',fileId,name:files.find(f=>f.id===fileId)?.name||'',page:selection.page,text:selection.text,rects:selection.rects||[],method:'selection'});length=selection.text.length;}
  for(const candidate of candidates){if(length+candidate.text.length>budget)continue;if(sources.length>=(chapter?60:32))break;sources.push({...candidate,id:'S'+(sources.length+1)});length+=candidate.text.length;}
  const pages=new Set(sources.map(s=>s.fileId+':'+s.page));
  return {sources,text:sources.map(s=>JSON.stringify({id:s.id,file:s.name,page:s.page,kind:s.kind||'text',text:s.text})).join('\n'),used:pages.size,total,missing,limited};
}
export function parseObject(text) {const raw=String(text).trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');try{return JSON.parse(raw);}catch{const start=raw.indexOf('{'),end=raw.lastIndexOf('}');if(start>=0&&end>start)return JSON.parse(raw.slice(start,end+1));throw Error('لم يصل رد منظّم يمكن التحقق من مراجعه. أعد المحاولة.');}}
export function validateAnswer(raw,sources,{expanded=false,visual=null}={}) {
  if(String(raw).trim()==='[[NEED_MORE]]')return {answer:'',needMore:true,citations:[]};
  const result=parseObject(raw);if(result.needMore===true)return {answer:'',needMore:true,citations:[]};
  if(typeof result.answer!=='string'||!result.answer.trim())throw Error('رد المساعد لا يحتوي شرحًا قابلًا للعرض. أعد المحاولة.');
  const citations=[],seen=new Set();let rejected=0;
  for(const c of Array.isArray(result.citations)?result.citations:[]){
    if(!c||typeof c.sourceId!=='string'||typeof c.quote!=='string'){rejected++;continue;}
    const source=sources.find(s=>s.id===c.sourceId),location=source&&quoteLocation(source.text,c.quote);
    if(!location){rejected++;continue;}const key=source.id+':'+location.start+':'+location.end;if(seen.has(key))continue;seen.add(key);
    citations.push({...source,quote:source.text.slice(location.start,location.end),quoteStart:location.start,quoteEnd:location.end,verified:true});
  }
  if(visual&&result.visualEvidence===true)citations.push({...visual,method:'visual',verified:false,visual:true,quote:'دليل بصري من المنطقة التي حدّدتها؛ راجع الصورة.'});
  if(!expanded&&!citations.length)throw Error('لم يقدّم المساعد اقتباسًا مطابقًا للمادة؛ لم نعرض الإجابة حتى لا ننسبها إلى مصدر غير مؤكّد. جرّب تحديد النص أو قراءة الصفحة علميًا.');
  return {answer:result.answer,citations,rejected,needMore:false,unverified:!citations.length};
}
export function validateScience(raw) {
  const result=parseObject(raw);if(!Array.isArray(result.blocks)||!result.blocks.length||result.blocks.length>150)throw Error('تعذّر استخراج محتوى علمي منظّم من الصفحة.');
  const blocks=result.blocks.map(b=>({kind:['text','equation','table'].includes(b.kind)?b.kind:'text',text:typeof b.text==='string'?b.text.trim():'',rect:normalizeRect(b.rect)})).filter(b=>b.text);
  if(!blocks.length||blocks.some(b=>b.text.length>18000))throw Error('نتيجة القراءة غير صالحة للحفظ. أعد المحاولة.');
  return {blocks,warnings:Array.isArray(result.warnings)?result.warnings.filter(w=>typeof w==='string').slice(0,12):[]};
}
