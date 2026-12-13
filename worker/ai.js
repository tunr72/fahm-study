// This module runs only on the Worker. Never import it into the public app.
export const LIMITS=Object.freeze({chat:{visitor:20,site:100,minute:6},speech:{visitor:40,site:200,minute:24}});
const MAX_BODY=3_000_000,MAX_TEXT=60_000,MAX_OUTPUT=1600;
const API='https://openrouter.ai/api/v1/';
const JSON_HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...JSON_HEADERS,...extra}});
const fail=(message,status=400)=>json({error:{message}},status);
const ready=env=>!!env.OPENROUTER_API_KEY?.trim()&&!!env.DB;
const dayStart=now=>Math.floor(now/86400)*86400;
async function digest(text){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('');}
async function identity(request,env){
  // Only Cloudflare's native network header is used. A missing IP fails closed
  // into one shared bucket; client cookies and forwarded-for cannot reset it.
  const ip=request.headers.get('CF-Connecting-IP')||'unknown-network';
  const user=request.headers.get('oai-authenticated-user-id');
  const salt=env.AI_QUOTA_SALT||env.OPENROUTER_API_KEY;
  return {network:await digest(salt+'|ip|'+ip),visitor:await digest(salt+'|visitor|'+(user||ip))};
}
export async function quotaStatus(db,{visitor,network},kind,now){
  const row=await db.prepare(`SELECT
    (SELECT count(*) FROM ai_requests WHERE kind=? AND created>=?) AS site,
    (SELECT count(*) FROM ai_requests WHERE kind=? AND visitor=? AND created>=?) AS visitor,
    (SELECT count(*) FROM ai_requests WHERE kind=? AND network=? AND created>=?) AS network
  `).bind(kind,dayStart(now),kind,visitor,dayStart(now),kind,network,dayStart(now)).first();
  const limit=LIMITS[kind];
  return {limit:limit.visitor,remaining:Math.max(0,Math.min(limit.visitor-Number(row.visitor),limit.visitor-Number(row.network),limit.site-Number(row.site))),resetsAt:new Date((dayStart(now)+86400)*1000).toISOString()};
}
export async function reserveQuota(db,{visitor,network},kind,now){
  const limit=LIMITS[kind],day=dayStart(now);
  // One conditional INSERT is atomic in SQLite, including concurrent Workers.
  // Neither visitor identity rotation nor simultaneous requests can evade the
  // site-wide cap. Failed/aborted provider attempts still count toward limits.
  const row=await db.prepare(`INSERT INTO ai_requests(id,visitor,network,kind,created)
    SELECT ?,?,?,?,? WHERE
    (SELECT count(*) FROM ai_requests WHERE kind=? AND created>=?) < ? AND
    (SELECT count(*) FROM ai_requests WHERE kind=? AND visitor=? AND created>=?) < ? AND
    (SELECT count(*) FROM ai_requests WHERE kind=? AND network=? AND created>=?) < ? AND
    (SELECT count(*) FROM ai_requests WHERE kind=? AND network=? AND created>=?) < ?
    RETURNING id`).bind(crypto.randomUUID(),visitor,network,kind,now,
      kind,day,limit.site,kind,visitor,day,limit.visitor,kind,network,day,limit.visitor,kind,network,now-60,limit.minute).first();
  return !!row;
}
async function readBody(request){
  if(Number(request.headers.get('Content-Length'))>MAX_BODY)throw Error('الطلب كبير جدًا. حدّد جزءًا أصغر من المادة.');
  if(!request.body)throw Error('الطلب فارغ.');
  const reader=request.body.getReader(),parts=[];let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY)throw Error('الطلب كبير جدًا. حدّد جزءًا أصغر من المادة.');parts.push(value);}}
  finally{try{await reader.cancel();}catch{}reader.releaseLock();}
  const bytes=new Uint8Array(size);let at=0;for(const part of parts){bytes.set(part,at);at+=part.length;}
  let body;try{body=JSON.parse(new TextDecoder().decode(bytes));}catch{throw Error('صيغة الطلب غير صالحة.');}
  if(!body||Array.isArray(body)||typeof body!=='object')throw Error('صيغة الطلب غير صالحة.');return body;
}
export function chatPayload(body,env){
  if(!Array.isArray(body.messages)||!body.messages.length||body.messages.length>32)throw Error('اختصر المحادثة أو ابدأ محادثة جديدة.');
  let chars=0,images=0;
  const messages=body.messages.map(m=>{
    if(!m||!['system','user','assistant'].includes(m.role))throw Error('رسالة غير مدعومة.');
    const text=t=>{if(typeof t!=='string')throw Error('النص غير صالح.');chars+=t.length;return t;};
    if(typeof m.content==='string')return {role:m.role,content:text(m.content)};
    if(m.role!=='user'||!Array.isArray(m.content)||m.content.length>8)throw Error('محتوى غير مدعوم.');
    return {role:'user',content:m.content.map(p=>{
      if(p?.type==='text')return {type:'text',text:text(p.text)};
      const url=p?.image_url?.url;
      if(p?.type!=='image_url'||typeof url!=='string'||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(url)||url.length>2_500_000||++images>2)throw Error('الصورة غير مدعومة أو كبيرة جدًا.');
      return {type:'image_url',image_url:{url,detail:'auto'}};
    })};
  });
  if(chars>MAX_TEXT)throw Error('النص طويل لهذه الخدمة. حدّد جزءًا أصغر أو استخدم مفتاحك الشخصي.');
  if(!messages.some(m=>m.role==='user'))throw Error('اكتب سؤالك أولًا.');
  // Client model, plugins, tools, provider routing and token limits are never
  // trusted for public spending. Images use the same server-owned router.
  return {model:env.OPENROUTER_MODEL||'openrouter/free',messages,temperature:.2,
    max_tokens:Math.max(64,Math.min(MAX_OUTPUT,Number(body.max_tokens)||MAX_OUTPUT)),stream:body.stream===true};
}
export function speechPayload(body,env){
  if(typeof body.input!=='string'||!body.input.trim()||body.input.length>1100)throw Error('اختر مقطعًا صوتيًا أقصر من ١١٠٠ حرف.');
  return {model:env.OPENROUTER_SPEECH_MODEL||'google/gemini-3.8-flash-lite-tts',voice:'Charon',response_format:'pcm',input:body.input,
    instructions:'Read only the supplied text as a calm male university tutor. Speak naturally in English for English text and Modern Standard Arabic for Arabic text. Preserve the language of the supplied text, pronounce technical terms clearly, and do not add content.'};
}
function safeEvent(raw){
  const data=raw.split('\n').filter(s=>s.startsWith('data:')).map(s=>s.slice(5).trimStart()).join('\n');
  if(!data)return '';
  if(data==='[DONE]')return 'data: [DONE]\n\n';
  let value;try{value=JSON.parse(data);}catch{return '';}
  if(value.error||value.choices?.[0]?.finish_reason==='error')return 'data: {"error":{"message":"انقطع رد المساعد. حاول بعد قليل."}}\n\n';
  const c=value.choices?.[0];if(!c)return '';
  const content=typeof c.delta?.content==='string'?c.delta.content:'';
  return 'data: '+JSON.stringify({choices:[{delta:{content},finish_reason:c.finish_reason||null}]})+'\n\n';
}
function safeStream(response,abort,cleanup,kind){
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',bytes=0,finished=false;
  const finish=()=>{if(!finished){finished=true;cleanup();}};
  return new ReadableStream({
    async pull(controller){
      try{
        const r=await reader.read();if(r.done){if(kind==='chat'&&buffer.trim()){const frame=safeEvent(buffer);if(frame)controller.enqueue(new TextEncoder().encode(frame));}finish();controller.close();return;}
        bytes+=r.value.byteLength;if(bytes>(kind==='chat'?512_000:8_000_000))throw Error('Response too large');
        if(kind==='speech'){controller.enqueue(r.value);return;}
        buffer+=decoder.decode(r.value,{stream:true}).replace(/\r\n/g,'\n');
        if(buffer.length>512_000)throw Error('Frame too large');
        let at;while((at=buffer.indexOf('\n\n'))>=0){const frame=safeEvent(buffer.slice(0,at));buffer=buffer.slice(at+2);if(frame)controller.enqueue(new TextEncoder().encode(frame));}
      }catch{finish();abort.abort();try{await reader.cancel();}catch{}controller.error(Error('انقطع رد المساعد. حاول مجددًا.'));}
    },
    async cancel(){finish();abort.abort();try{await reader.cancel();}catch{}}
  });
}
// The packaged iOS app (Capacitor) calls this API cross-origin. Origin is not
// authentication; spending is bounded by the quotas above.
const APP_ORIGIN='capacitor://localhost';
export async function handleAI(request,env,ctx={},fetchUpstream=fetch){
  const fromApp=request.headers.get('Origin')===APP_ORIGIN;
  if(!fromApp||!new URL(request.url).pathname.startsWith('/api/ai/'))return route(request,env,ctx,fetchUpstream);
  const cors={'Access-Control-Allow-Origin':APP_ORIGIN,'Vary':'Origin'};
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'GET, POST','Access-Control-Allow-Headers':'Content-Type, X-Title','Access-Control-Max-Age':'600'}});
  const response=await route(request,env,ctx,fetchUpstream);
  const headers=new Headers(response.headers);for(const [name,value] of Object.entries(cors))headers.set(name,value);
  return new Response(response.body,{status:response.status,headers});
}
async function route(request,env,ctx,fetchUpstream){
  const path=new URL(request.url).pathname;
  if(!path.startsWith('/api/ai/'))return null;
  const now=Math.floor(Date.now()/1000);
  if(path==='/api/ai/config'&&request.method==='GET'){
    if(!ready(env))return json({enabled:false});
    try{const id=await identity(request,env),chat=await quotaStatus(env.DB,id,'chat',now),speech=await quotaStatus(env.DB,id,'speech',now);
      return json({enabled:true,model:env.OPENROUTER_MODEL||'openrouter/free',chat,speech:{...speech,enabled:true,format:'pcm'},webSearch:false,maxOutput:MAX_OUTPUT});
    }catch{return json({enabled:false,temporarilyUnavailable:true});}
  }
  const kind=path==='/api/ai/chat'?'chat':path==='/api/ai/speech'?'speech':null;
  if(!kind)return fail('المسار غير موجود.',404);
  if(request.method!=='POST')return fail('استخدم POST.',405);
  if(request.headers.get('Origin')!==APP_ORIGIN&&(request.headers.get('Origin')!==new URL(request.url).origin||request.headers.get('Sec-Fetch-Site')==='cross-site'))return fail('هذا الطلب متاح من داخل الموقع فقط.',403);
  if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return fail('صيغة الطلب غير مدعومة.',415);
  if(request.headers.has('Authorization'))return fail('استخدم اتصال المفتاح الشخصي المباشر.',400);
  if(!ready(env))return fail('لم يُفعّل مساعد الموقع بعد. يمكنك إضافة مفتاحك الشخصي من الإعدادات.',503);
  let payload;try{const body=await readBody(request);payload=kind==='chat'?chatPayload(body,env):speechPayload(body,env);}catch(e){return fail(e.message);}
  let id;
  try{
    id=await identity(request,env);
    // Privacy retention: only salted hashes and counters, never material text.
    await env.DB.prepare('DELETE FROM ai_requests WHERE created < ?').bind(dayStart(now)-86400).run();
    if(!await reserveQuota(env.DB,id,kind,now))return json({error:{message:'بلغت حد الاستخدام. حاول بعد دقيقة أو بعد تجدد الحصة اليومية.'}},429,{'Retry-After':'60'});
  }catch{return fail('خدمة المساعد غير متاحة مؤقتًا. حاول لاحقًا.',503);}
  const abort=new AbortController(),cancel=()=>abort.abort();request.signal.addEventListener('abort',cancel,{once:true});
  const timer=setTimeout(cancel,90000),cleanup=()=>{clearTimeout(timer);request.signal.removeEventListener('abort',cancel);};
  try{
    if(request.signal.aborted)abort.abort();
    const response=await fetchUpstream(API+(kind==='chat'?'chat/completions':'audio/speech'),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.OPENROUTER_API_KEY,'X-Title':'Fahm Study'},body:JSON.stringify(payload),signal:abort.signal});
    if(!response.ok){cleanup();try{await response.body?.cancel();}catch{}return fail(response.status===429?'مزود الذكاء الاصطناعي مشغول. حاول لاحقًا.':response.status===402?'رصيد مساعد الموقع غير كافٍ. استخدم مفتاحك الشخصي أو حاول لاحقًا.':'تعذّر الاتصال بمساعد الموقع. حاول لاحقًا.',response.status===429?429:502);}
    const type=response.headers.get('Content-Type')||'';
    if(kind==='chat'&&!payload.stream){
      const body=await response.json();cleanup();const content=body.choices?.[0]?.message?.content;
      if(typeof content!=='string'||content.length>100_000)return fail('لم يصل رد نصي صالح.',502);
      return json({choices:[{message:{role:'assistant',content}}]});
    }
    if(!response.body||(kind==='chat'&&!type.includes('text/event-stream'))||(kind==='speech'&&!/^audio\//i.test(type))){cleanup();try{await response.body?.cancel();}catch{}return fail('وصلت استجابة غير مدعومة.',502);}
    return new Response(safeStream(response,abort,cleanup,kind),{headers:{'Content-Type':kind==='chat'?'text/event-stream; charset=utf-8':type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }catch{cleanup();return fail(abort.signal.aborted?'انتهت مهلة الطلب أو أُلغي. حاول مجددًا.':'تعذّر الوصول إلى مساعد الموقع. حاول لاحقًا.',502);}
}
