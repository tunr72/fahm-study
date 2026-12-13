const normalize=s=>String(s??'').replace(/\s+/g,' ').trim();
const arabic=/[\u0600-\u06ff]/;
let language='ar';try{if(typeof window!=='undefined')language=window.localStorage.getItem('fahm-language')==='en'?'en':'ar';}catch{}
let catalog={},patterns=[],fragments,loading,observer,scheduled=false;
const cache=new Map(),textSources=new WeakMap(),attributeSources=new WeakMap(),canvasLabels=new Set();
export const getLanguage=()=>language;
export const getLocale=()=>language==='en'?'en-US':'ar-SA';
const digits=s=>s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)>=1776?c.charCodeAt(0)-1776:c.charCodeAt(0)-1632)).replace(/٫/g,'.').replace(/٬/g,',');
const regexEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function installCatalog(data){
  catalog=data&&typeof data==='object'?data:{};cache.clear();patterns=[];
  for(const [source,target]of Object.entries(catalog)){
    if(!/⟦\d+⟧/.test(source)||typeof target!=='string')continue;
    const slots=[];let at=0,expression='^';for(const m of source.matchAll(/⟦(\d+)⟧/g)){expression+=regexEscape(source.slice(at,m.index))+'(.+?)';slots.push(m[1]);at=m.index+m[0].length;}expression+=regexEscape(source.slice(at))+'$';
    patterns.push({regex:new RegExp(expression,'u'),slots,target,weight:source.replace(/⟦\d+⟧/g,'').length});
  }
  patterns.sort((a,b)=>b.weight-a.weight);
  const words=Object.keys(catalog).filter(s=>s.length>=2&&s.length<=90&&!/⟦\d+⟧/.test(s)).sort((a,b)=>b.length-a.length);fragments=words.length?new RegExp('(?<![\\u0621-\\u064A])(?:'+words.map(regexEscape).join('|')+')(?![\\u0621-\\u064A])','gu'):null;
  if(typeof document!=='undefined')applyLanguage();
}
export function t(value){
  const raw=String(value??'');if(language!=='en')return raw;
  const key=normalize(raw);if(!arabic.test(key))return raw;if(cache.has(key))return cache.get(key);
  let translated=catalog[key];
  if(typeof translated!=='string')for(const p of patterns){const match=p.regex.exec(key);if(match){translated=p.target.replace(/⟦(\d+)⟧/g,(all,n)=>{const i=p.slots.indexOf(n);return i<0?all:match[i+1];});break;}}
  if(typeof translated!=='string')translated=fragments?raw.replace(fragments,s=>catalog[s]||s):raw;
  translated=digits(translated);if(cache.size>15000)cache.clear();cache.set(key,translated);return translated;
}
const protectedSelector='[translate="no"],[data-user-content],script,style,textarea,input,code,pre,.katex,.textLayer,.text-document:not(.demo-document),.message-content,.user-message,.vc-live[data-user-content],.vc-answer[data-user-content],.note-card>p,.note-edit,.source-detail blockquote';
function protectedNode(node){return node.parentElement?.closest(protectedSelector);}
function translateText(node){
  if(!node.data?.trim()||protectedNode(node))return;
  let record=textSources.get(node);if(!record||node.data!==record.last)record={source:node.data,last:node.data};
  const next=language==='en'?t(record.source):record.source;if(node.data!==next)node.data=next;record.last=next;textSources.set(node,record);
}
function translateAttributes(element){
  if(element.closest('[translate="no"],[data-user-content],.textLayer,.text-document:not(.demo-document),.katex'))return;
  let records=attributeSources.get(element);if(!records){records={};attributeSources.set(element,records);}
  for(const name of ['aria-label','title','placeholder','alt']){const value=element.getAttribute(name);if(value===null)continue;let record=records[name];if(!record||value!==record.last)record={source:value,last:value};const next=language==='en'?t(record.source):record.source;if(next!==value)element.setAttribute(name,next);record.last=next;records[name]=record;}
}
function walk(root){
  if(root.nodeType===3){translateText(root);return;}if(root.nodeType!==1||root.matches('script,style'))return;
  for(const dialog of root.matches('dialog')?[root]:root.querySelectorAll('dialog')){
    if(dialog.querySelector('[data-dialog-language]'))continue;
    const header=dialog.querySelector('.ib-topbar,.ib-header,.pe-header,.ws-header,.dialog-heading,header');if(!header)continue;
    const button=document.createElement('button');button.type='button';button.className='language-toggle dialog-language-toggle';button.dataset.dialogLanguage='true';button.translate=false;button.textContent=language==='en'?'العربية':'English';header.append(button);
  }
  translateAttributes(root);for(const el of root.querySelectorAll('[aria-label],[title],[placeholder],[alt]'))translateAttributes(el);
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode())translateText(node);
}
function observe(){observer?.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder','alt']});}
export function applyLanguage(root=typeof document!=='undefined'?document.body:null){
  if(!root)return;observer?.disconnect();walk(root);observe();
  const button=document.querySelector('#language-toggle');if(button){button.textContent=language==='en'?'العربية':'English';button.title=language==='en'?'Switch to Arabic':'التبديل إلى الإنجليزية';button.setAttribute('aria-label',button.title);}
  for(const button of document.querySelectorAll('[data-dialog-language]')){button.textContent=language==='en'?'العربية':'English';button.setAttribute('aria-label',language==='en'?'Switch to Arabic':'التبديل إلى الإنجليزية');}
}
export function setLanguage(next){
  language=next==='en'?'en':'ar';cache.clear();try{if(typeof window!=='undefined')window.localStorage.setItem('fahm-language',language);}catch{}
  if(typeof document!=='undefined'){document.documentElement.lang=language;document.documentElement.dir=language==='en'?'ltr':'rtl';document.title=language==='en'?'Fahm — Your study space':'فهم — مساحة مذاكرتك';applyLanguage();
    for(const entry of canvasLabels){const canvas=entry.canvas.deref(),texture=entry.texture.deref();if(!canvas||!texture){canvasLabels.delete(entry);continue;}entry.draw(canvas.getContext('2d'),t(entry.text));texture.needsUpdate=true;}
    window.dispatchEvent(new CustomEvent('fahm-language-change',{detail:{language}}));
  }
}
export function bindCanvasLabel(canvas,texture,text,draw){draw(canvas.getContext('2d'),t(text));canvasLabels.add({canvas:new WeakRef(canvas),texture:new WeakRef(texture),text,draw});}
export async function initI18n(){
  if(typeof document==='undefined')return;document.documentElement.lang=language;document.documentElement.dir=language==='en'?'ltr':'rtl';
  const button=document.querySelector('#language-toggle');if(button)button.onclick=()=>setLanguage(language==='ar'?'en':'ar');
  document.addEventListener('click',event=>{if(event.target.closest('[data-dialog-language]'))setLanguage(language==='ar'?'en':'ar');});
  observer=new MutationObserver(records=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;observer.disconnect();const roots=new Set();for(const r of records){if(r.type==='childList')for(const n of r.addedNodes)roots.add(n);else roots.add(r.target);}for(const node of roots)if(node.isConnected)walk(node);observe();});});observe();setLanguage(language);
  loading??=fetch(new URL('./content/ui.en.json',import.meta.url)).then(r=>r.ok?r.json():{}).then(installCatalog).catch(()=>{});await loading;
}
