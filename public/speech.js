// OpenRouter's dedicated Speech API. No browser TTS fallback is used here.
export const SPEECH_PROFILES = {
  studio: {model:'google/gemini-3.8-flash-tts',name:'Gemini 3.8 · صوت استوديو',format:'pcm',voices:[{id:'Charon',name:'شارون · هادئ وواضح'},{id:'Orus',name:'أوروس · ثابت وواثق'},{id:'Puck',name:'باك · ودود وحيوي'}]},
  fast: {model:'google/gemini-3.8-flash-lite-tts',name:'Gemini 3.8 Lite · استجابة أسرع',format:'pcm',voices:[{id:'Charon',name:'شارون · هادئ وواضح'},{id:'Orus',name:'أوروس · ثابت وواثق'},{id:'Puck',name:'باك · ودود وحيوي'}]},
  eleven: {model:'elevenlabs/eleven-v4',name:'Eleven v4 · أداء تعبيري',format:'mp3',voices:[{id:'george',name:'جورج'},{id:'daniel',name:'دانيال'},{id:'brian',name:'برايان'}]},
};
const speechStyles = {
  calm:'A calm, reassuring male university tutor. Warm, conversational delivery, natural breath and short pauses. No advertising tone or exaggerated acting.',
  explain:'An engaging male university tutor explaining to one student. Emphasize key ideas gently, vary intonation naturally, and pause between concepts.',
  focused:'A clear, composed male narrator. Precise pronunciation and a steady, focused rhythm for studying.',
};
export function speechText(text) {
  return String(text).replace(/```[\s\S]*?```/g,' [مقطع برمجي؛ راجعه في النص.] ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1')
    .replace(/https?:\/\/\S+/g,'').replace(/^\s{0,3}#{1,6}\s+/gm,'')
    .replace(/[*_`]/g,'').replace(/^\s*[-•]\s+/gm,'').replace(/\|/g,'، ')
    .replace(/\n{3,}/g,'\n\n').replace(/[ \t]+/g,' ').trim();
}
function spokenLanguage(text) {
  const value=String(text),ar=(value.match(/[\u0600-\u06ff]/g)||[]).length,en=(value.match(/[A-Za-z]/g)||[]).length;
  if(ar&&en)return ar>en*1.5?'ar':en>ar*1.5?'en':'mixed';
  if(ar)return 'ar';if(en)return 'en';return 'ar';
}
export function splitSpeech(text) {
  const result=[];let remaining=speechText(text);
  // Short first passage starts sooner; subsequent passages preserve sentence boundaries.
  while(remaining.length){const limit=result.length?1050:300;let end=Math.min(limit,remaining.length);
    if(end<remaining.length){const prefix=remaining.slice(0,end);let boundary=-1;for(const match of prefix.matchAll(/[.!?؟؛\n](?:\s|$)/g))if(match.index>limit*.4)boundary=match.index+match[0].length;if(boundary>0)end=boundary;else{const space=prefix.lastIndexOf(' ');if(space>limit*.4)end=space+1;}}
    result.push(remaining.slice(0,end).trim());remaining=remaining.slice(end).trimStart();
  }return result.filter(Boolean);
}
export function decodePCM(bytes) {
  if(bytes.byteLength%2)throw Error('وصل مقطع صوتي غير مكتمل.');
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),samples=new Float32Array(bytes.byteLength/2);
  for(let i=0;i<samples.length;i++)samples[i]=view.getInt16(i*2,true)/32768;
  return samples;
}
export class FahmSpeech {
  constructor(onChange=()=>{}) {this.onChange=onChange;this.context=null;this.run=null;this.sequence=0;this.state='idle';}
  emit(state,extra={}) {this.state=state;this.onChange({state,progress:this.progress(),...extra});}
  progress() {const r=this.run;if(!r||!r.total||!this.context)return 0;const now=this.context.currentTime;return Math.min(99,Math.round(r.segments.reduce((n,s)=>n+(s.end>s.start?s.length*Math.max(0,Math.min(1,(now-s.start)/(s.end-s.start))):0),0)/r.total*100));}
  async unlock() {const Context=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Context)throw Error('هذا المتصفح لا يدعم تشغيل الصوت المتقدم.');if(!this.context||this.context.state==='closed')this.context=new Context();if(this.context.state==='suspended'){let timer;try{await Promise.race([this.context.resume(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('اضغط «تجربة الصوت» أولًا للسماح بتشغيله في المتصفح.')),3000);})]);}finally{clearTimeout(timer);}}}
  stop() {const run=this.run;this.sequence++;if(run){run.abort.abort();clearInterval(run.timer);for(const source of run.sources){source.onended=null;try{source.stop();source.disconnect();}catch{}}run.resolveDrain?.();}this.run=null;this.emit('idle');}
  async togglePause() {if(!this.run)return;if(this.context.state==='suspended'){await this.context.resume();this.emit(this.run.sources.size?'playing':'loading');}else{await this.context.suspend();this.emit('paused');}}
  async speak(text,{key,hosted=false,profile='studio',voice='Charon',pace=1,style='calm'}={}) {
    this.stop();if(!key&&!hosted)throw Error('أضف مفتاح OpenRouter من إعدادات المساعد لتفعيل الصوت الطبيعي.');
    const preset=hosted?{model:'site-speech',format:'pcm',voices:[{id:'Charon'}]}:SPEECH_PROFILES[profile];if(!preset)throw Error('اختر نموذج صوت من الإعدادات.');
    const streaming=typeof text!=='string'&&!!text?.[Symbol.asyncIterator],chunks=streaming?text:splitSpeech(text);if(!streaming&&!chunks.length)return;
    const id=this.sequence;await this.unlock();if(id!==this.sequence)return;
    if(this.context.state!=='running')throw Error('اضغط «استئناف» أو جرّب الصوت لتسمح للمتصفح بتشغيله.');
    const run={id,abort:new AbortController(),sources:new Set(),segments:[],total:streaming?0:chunks.reduce((n,c)=>n+c.length,0),end:this.context.currentTime+.08,done:false};this.run=run;
    run.timer=setInterval(()=>{if(this.run===run&&this.state==='playing')this.emit('playing');},250);this.emit('loading');
    try {
      for await(const chunk of chunks) {
        // Bound queued audio, including when paused; do not synthesize an entire chapter ahead.
        while(run.end-this.context.currentTime>35){this.assertActive(run);await new Promise(resolve=>setTimeout(resolve,100));}
        this.assertActive(run);
        if(streaming)run.total+=chunk.length;const segment={start:Math.max(run.end,this.context.currentTime+.08),end:Math.max(run.end,this.context.currentTime+.08),length:chunk.length};run.segments.push(segment);
        const requestAbort=new AbortController(),cancel=()=>requestAbort.abort();run.abort.signal.addEventListener('abort',cancel,{once:true});const timeout=setTimeout(()=>requestAbort.abort(),90000);
        try {
          const body={model:preset.model,input:chunk,voice:preset.voices.some(v=>v.id===voice)?voice:preset.voices[0].id,response_format:preset.format};
          if(profile!=='eleven'){
            const lang=spokenLanguage(chunk);
            const languageInstruction=lang==='en'?'Read the entire passage in natural English. Pronounce every word, including technical terms, in English. Do not translate, add Arabic, or switch languages.':lang==='ar'?'اقرأ المقطع كاملًا بالعربية الفصحى الطبيعية. انطق المصطلحات الإنجليزية الواردة كما هي بوضوح، ولا تحوّل بقية الكلام إلى الإنجليزية.':'Preserve the language of each phrase exactly as supplied: read Arabic in Modern Standard Arabic and English in English. Do not translate or switch the whole passage to one language.';
            body.instructions=`Read only the supplied text; do not add or omit words. ${languageInstruction} ${speechStyles[style]||speechStyles.calm} ${pace<.95?'Use a relaxed, slightly slower speaking pace.':pace>1.05?'Use a slightly brisker speaking pace, keeping every word clear.':'Use a natural medium pace.'}`;
          }
          const response=await fetch(hosted?'/api/ai/speech':'https://openrouter.ai/api/v1/audio/speech',{method:'POST',credentials:hosted?'same-origin':'omit',headers:{...(hosted?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json','X-Title':'Fahm Study'},body:JSON.stringify(body),signal:requestAbort.signal});
          this.assertActive(run);
          if(!response.ok){let message='';try{message=(await response.json()).error?.message||'';}catch{}throw Error(response.status===401?'مفتاح OpenRouter غير صالح.':response.status===402?'رصيد OpenRouter غير كافٍ لتوليد الصوت.':response.status===429?'خدمة الصوت مشغولة؛ حاول بعد قليل.':`تعذّر توليد الصوت (${response.status}). ${message}`);}
          const type=(response.headers.get('content-type')||'').toLowerCase();if(type.includes('json')||type.includes('text/html'))throw Error('أرجعت خدمة الصوت استجابة غير صوتية. حاول مجددًا.');
          if(preset.format==='pcm'&&!/audio\/(wav|mpeg|mp3)/.test(type)) {
            if(!response.body)throw Error('لم يصل بث صوتي.');
            const reader=response.body.getReader();let carry=new Uint8Array(),count=0;
            const rate=Number(type.match(/(?:rate|samplerate)\s*=\s*(\d+)/)?.[1]||24000);if(rate<8000||rate>96000)throw Error('معدل الصوت الذي وصل غير مدعوم.');
            try{while(true){const {done,value}=await reader.read();this.assertActive(run);if(done)break;const bytes=new Uint8Array(carry.length+value.length);bytes.set(carry);bytes.set(value,carry.length);const complete=bytes.length-bytes.length%2;carry=bytes.slice(complete);if(!complete)continue;const samples=decodePCM(bytes.subarray(0,complete));count+=samples.length;const buffer=this.context.createBuffer(1,samples.length,rate);buffer.copyToChannel(samples,0);this.enqueue(run,buffer,segment);}}
            finally{try{await reader.cancel();}catch{}}
            if(carry.length)throw Error('انقطع البث قبل اكتمال المقطع. حاول مجددًا.');if(!count)throw Error('وصل مقطع صوتي فارغ.');
          } else {const bytes=await response.arrayBuffer();this.assertActive(run);if(!bytes.byteLength)throw Error('وصل مقطع صوتي فارغ.');const buffer=await this.context.decodeAudioData(bytes);this.assertActive(run);this.enqueue(run,buffer,segment);}
        } catch(error) {if(requestAbort.signal.aborted&&!run.abort.signal.aborted)throw Error('انتهت مهلة توليد الصوت. جرّب وضع الاستجابة الأسرع.');throw error;}
        finally {clearTimeout(timeout);run.abort.signal.removeEventListener('abort',cancel);}
      }
      this.assertActive(run);run.done=true;
      if(run.sources.size)await new Promise(resolve=>run.resolveDrain=resolve);
      this.assertActive(run);clearInterval(run.timer);this.run=null;this.emit('ended',{progress:100});
    } catch(error) {
      if(run.abort.signal.aborted||this.run!==run)return;
      this.stop();this.emit('error',{error:error.message||'تعذّر تشغيل الصوت الطبيعي. حاول مجددًا.'});throw error;
    }
  }
  assertActive(run) {if(this.run!==run||run.abort.signal.aborted)throw new DOMException('Stopped','AbortError');}
  enqueue(run,buffer,segment,rate=1) {
    this.assertActive(run);const source=this.context.createBufferSource();source.buffer=buffer;source.playbackRate.value=rate;source.connect(this.context.destination);
    const start=Math.max(run.end,this.context.currentTime+.05);if(segment.end===segment.start)segment.start=start;
    run.end=start+buffer.duration/rate;segment.end=run.end;run.sources.add(source);
    source.onended=()=>{run.sources.delete(source);source.disconnect();if(!run.sources.size){if(run.done)run.resolveDrain?.();else if(this.run===run)this.emit(this.context.state==='suspended'?'paused':'loading');}};source.start(start);
    this.emit(this.context.state==='suspended'?'paused':'playing');
  }
}
