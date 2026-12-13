// Only non-secret capability metadata crosses this boundary.
export function createHostedAI(onChange=()=>{},fetcher=fetch){
  let config={enabled:false},pending;
  const refresh=()=>pending||(pending=(async()=>{try{const r=await fetcher('/api/ai/config',{cache:'no-store',credentials:'same-origin'});if(r.ok){const c=await r.json();if(typeof c.enabled==='boolean')config=c;}}catch{}finally{pending=null;onChange(config);}return config;})());
  return {refresh,get config(){return config;},async complete(body,signal){
    const response=await fetcher('/api/ai/chat',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});
    void refresh();return response;
  }};
}
export function hostedMarkup(config,escape){
  const head='<h3>مساعد الموقع</h3>';
  if(!config.enabled)return head+'<p>لم يُفعّل الاتصال المشترك بعد. يمكنك استخدام مفتاحك الشخصي أدناه.</p>';
  return head+`<p>جاهز لجميع الزوّار. لا تحتاج إلى إدخال مفتاح.</p><div class="hosted-ai-quotas"><span><strong>${config.chat.remaining}</strong> من ${config.chat.limit} سؤالًا متاحًا اليوم</span><span><strong>${config.speech.remaining}</strong> من ${config.speech.limit} مقطعًا صوتيًا</span></div><small>النموذج: <bdi>${escape(config.model)}</bdi>. يتجدد الحد يوميًا بتوقيت UTC. قد يشترك مستخدمو الشبكة نفسها في الحصة. توجد حصة إجمالية للموقع أيضًا، وتُحتسب محاولات الاتصال.</small><small>الصوت المشترك يستخدم صوتًا رجاليًا ثابتًا، وإعدادات النموذج والصوت أدناه تخص المفتاح الشخصي. في الاتصال المشترك، الشرح الموسّع يستخدم معرفة النموذج دون بحث ويب. المفتاح الشخصي يتيح نماذجك وخياراتك الخاصة.</small>`;
}
