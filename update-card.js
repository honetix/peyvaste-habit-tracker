/* Peyvaste update card — PWA update + APK info. Never touches localStorage/IndexedDB. */
(function(){
 'use strict';
 const C=window.PEYVASTE_CONFIG||{};
 const isNative=!!window.Capacitor?.isNativePlatform?.();
 const S={status:'idle',current:'',latest:null,apkLatest:'',apkUrl:'',nativeVer:'',msg:''};
 const H=k=>{try{window.PeyvasteHaptic?.(k)}catch(e){}};
 const T=m=>{try{window.PeyvasteApp?.toast?.(m)}catch(e){}};
 const sv=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
 const I={up:sv('<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 4v5h-5"/>'),box:sv('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>'),tool:sv('<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>')};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const cmp=(a,b)=>{const x=String(a).match(/\d+/g)||[],y=String(b).match(/\d+/g)||[];for(let i=0;i<Math.max(x.length,y.length);i++){const d=(+x[i]||0)-(+y[i]||0);if(d)return d>0?1:-1;}return 0;};
 const PILL={idle:['sx-wait',''],checking:['sx-busy','در حال بررسی…'],available:['sx-ok','نسخه جدید موجود است'],uptodate:['sx-ok','به‌روز هستی'],offline:['sx-off','آفلاین'],applying:['sx-busy','در حال نصب…'],error:['sx-off','بررسی ناموفق بود']};
 function inner(){
  const [pc,pt]=PILL[S.status]||PILL.idle; const avail=S.status==='available';
  const apk=C.androidApkVersion||S.apkLatest;
  const apkNewer=isNative&&S.nativeVer&&S.apkLatest&&cmp(S.apkLatest,S.nativeVer)>0;
  return `<div class="sx-statusbar up-status"><div class="up-vers"><span>نسخه فعلی: <b dir="ltr">${esc(S.current||'—')}</b></span>${S.latest?`<span>آخرین نسخه: <b dir="ltr">${esc(S.latest)}</b></span>`:''}</div>${pt?`<span class="sx-pill ${pc}">${S.status==='checking'||S.status==='applying'?'<span class="sx-spin"></span>':'<i></i>'}${pt}</span>`:''}</div>
  ${S.msg?`<p class="sx-hint">${esc(S.msg)}</p>`:''}
  ${isNative?'':`<div class="up-actions">${avail?`<button class="btn btn-primary sx-btn sx-submit" type="button" data-upd="apply">${I.box} نصب نسخه جدید و بارگذاری</button>`:`<button class="btn btn-primary sx-btn sx-submit" type="button" data-upd="check" ${S.status==='checking'||S.status==='applying'?'disabled':''}>${I.up} بررسی و دریافت آخرین بروزرسانی</button>`}</div>`}
  ${apk?`<div class="sx-block up-apk"><div class="sx-block-head"><strong>نسخه اندروید (APK)</strong><span>${isNative&&S.nativeVer?`نصب‌شده: <b dir="ltr">${esc(S.nativeVer)}</b> · `:''}آخرین APK: <b dir="ltr">${esc(S.apkLatest||apk)}</b>${apkNewer?' — نسخه تازه‌تر موجود است':''}</span></div>${(S.apkUrl||C.androidApkUrl)?`<a class="btn ${apkNewer?"btn-primary":"btn-outline"} sx-btn" href="${esc(S.apkUrl||C.androidApkUrl)}" rel="noopener" download>${I.box} دانلود APK</a>`:''}</div>`:''}
  ${isNative?'':`<details class="sx-block sx-details up-repair"><summary>${I.tool} نصب مجدد کامل</summary><p class="sx-hint">اگر اپ درست بارگذاری نمی‌شود، فایل‌های ذخیره‌شده اپ پاک و از نو دریافت می‌شوند. روتین‌ها، ثبت‌ها و حسابت دست نمی‌خورند.</p><button class="btn btn-outline sx-btn" type="button" data-upd="reinstall">نصب مجدد کامل</button></details>`}`;
 }
 function html(){return `<section class="card card-pad sx-card up-card" id="updCard" aria-label="بروزرسانی"><header class="sx-head"><span class="sx-badge" aria-hidden="true">${I.up}</span><div class="sx-title"><h3>بروزرسانی</h3><p>همیشه آخرین نسخه پیوسته را داشته باش</p></div></header><div id="updInner">${inner()}</div></section>`;}
 function paint(){const el=document.getElementById('updInner');if(el)el.innerHTML=inner();}
 function set(p){Object.assign(S,p);paint();}
 function ask(worker){return new Promise(res=>{if(!worker)return res(null);const ch=new MessageChannel();const t=setTimeout(()=>res(null),1500);ch.port1.onmessage=e=>{clearTimeout(t);res(e.data);};try{worker.postMessage({type:'VERSION'},[ch.port2]);}catch(e){clearTimeout(t);res(null);}});}
 async function reg(){if(!('serviceWorker' in navigator))return null;return (await navigator.serviceWorker.getRegistration())||null;}
 async function readVersions(){
  const r=await reg(); const a=await ask(navigator.serviceWorker?.controller||r?.active); if(a)S.current=a.version;
  if(!S.current){try{const k=(await caches.keys()).filter(n=>n.startsWith('peyvaste-static-')).sort().pop();if(k)S.current=k.replace('peyvaste-static-v','');}catch(e){}}
  if(r?.waiting){const w=await ask(r.waiting);S.status='available';if(w)S.latest=w.version;}
  if(isNative){try{const i=await window.Capacitor?.Plugins?.App?.getInfo?.();if(i?.version)S.nativeVer=i.version;}catch(e){}}
  paint();
 }
 async function fetchLatest(){try{const r=await fetch('/version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();S.latest=j.version||S.latest;S.apkLatest=j.apkVersion||'';S.apkUrl=j.apkUrl||'';}catch(e){}}
 function waitInstalled(r,ms){return new Promise(res=>{if(r.waiting)return res(r.waiting);const done=()=>res(r.waiting||null);const t=setTimeout(done,ms);const watch=w=>{if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed'){clearTimeout(t);res(r.waiting||w);}if(w.state==='redundant'){clearTimeout(t);res(r.waiting||null);}});};if(r.installing)watch(r.installing);r.addEventListener('updatefound',()=>watch(r.installing),{once:true});});}
 async function check(){
  if(!navigator.onLine){H('error');return set({status:'offline',msg:'برای بررسی بروزرسانی به اینترنت وصل شو. اپ آفلاین هم کامل کار می‌کند.'});}
  H('light');set({status:'checking',msg:''});
  try{await fetchLatest();const r=await reg();if(!r){await readVersions();return set({status:S.current?'uptodate':'error'});}
   await r.update(); const w=await waitInstalled(r,r.installing?20000:2500);
   if(w){const v=await ask(w);H('celebrate');set({status:'available',latest:v?.version||S.latest,msg:''});}
   else set({status:(S.latest&&S.current&&cmp(S.latest,S.current)>0)?'checking':'uptodate',msg:(S.latest&&S.current&&cmp(S.latest,S.current)>0)?'نسخه تازه منتشر شده و در حال آماده شدن است؛ چند لحظه دیگر دوباره بزن.':''});
   if(S.status==='checking')S.status='idle',paint();
  }catch(e){set({status:'error',msg:'الان امکان بررسی نبود؛ کمی بعد دوباره امتحان کن.'});}
 }
 async function apply(){
  const r=await reg(); if(!r?.waiting)return check();
  H('light');set({status:'applying'});window.__pvUpdating=true;
  let done=false;const go=()=>{if(done)return;done=true;sessionStorage.setItem('pv_updated','1');location.reload();};
  navigator.serviceWorker.addEventListener('controllerchange',go,{once:true});
  r.waiting.postMessage({type:'SKIP_WAITING'}); setTimeout(()=>{if(!done)set({status:'error',msg:'نصب کامل نشد؛ صفحه را یک بار ببند و باز کن.'});},10000);
 }
 async function reinstall(){
  if(!confirm('فایل‌های ذخیره‌شده اپ پاک و از نو دریافت شوند؟ اطلاعات و روتین‌هایت حفظ می‌شود.'))return;
  if(!navigator.onLine){H('error');return set({status:'offline',msg:'برای نصب مجدد به اینترنت نیاز است.'});}
  H('light');set({status:'applying'});
  try{for(const k of await caches.keys())if(k.startsWith('peyvaste-static-'))await caches.delete(k);
   for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();}catch(e){}
  sessionStorage.setItem('pv_updated','1');location.reload();
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-upd]');if(!b||!b.closest('#updCard'))return;e.preventDefault();({check,apply,reinstall})[b.dataset.upd]?.();});
 // repaint when settings re-render
 new MutationObserver(()=>{const el=document.getElementById('updInner');if(el&&!el.dataset.v){el.dataset.v='1';readVersions();}}).observe(document.documentElement,{childList:true,subtree:true});
 window.addEventListener('online',()=>{if(S.status==='offline')set({status:'idle',msg:''});});
 window.PeyvasteUpdate={html,check,apply,_state:()=>({...S})};
 // on open: quiet check + toast
 window.addEventListener('load',()=>{
  if(sessionStorage.getItem('pv_updated')){sessionStorage.removeItem('pv_updated');setTimeout(()=>T('✓ پیوسته به‌روز شد'),900);}
  setTimeout(async()=>{await readVersions();if(!navigator.onLine||isNative)return;await fetchLatest();paint();const r=await reg();if(r?.waiting){S.status='available';paint();}},2500);
 });
})();
