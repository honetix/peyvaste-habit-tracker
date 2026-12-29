/* پیوسته — حساب و همگام‌سازی اختیاری. اپ بدون حساب کاملاً محلی کار می‌کند. */
(() => {
 'use strict';
 const SK='peyvaste_sync_v1', API='/api';
 const CFG=window.PEYVASTE_CONFIG||{};
 let st={}; try{st=JSON.parse(localStorage.getItem(SK)||'{}')||{};}catch(e){st={};}
 let busy=false, timer=null, suppress=false, mode='login', msg='', gsiLoaded=false, googleId=String(CFG.googleClientId||'');
 const save=()=>{try{localStorage.setItem(SK,JSON.stringify(st));}catch(e){}};
 const A=()=>window.PeyvasteApp;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
 const ERR={bad_credentials:'نام کاربری یا رمز عبور درست نیست.',taken:'این نام کاربری قبلاً گرفته شده.',bad_username:'نام کاربری ۳ تا ۳۲ حرف انگلیسی، عدد، نقطه، خط تیره یا _ باشد.',bad_password:'رمز عبور حداقل ۸ نویسه باشد.',rate_limited:'تلاش‌ها زیاد بود؛ چند دقیقه بعد دوباره امتحان کن.',google_linked_elsewhere:'این حساب گوگل به حساب دیگری وصل است.',google_disabled:'ورود با گوگل هنوز فعال نشده.',bad_token:'تأیید گوگل انجام نشد.',offline:'اتصال اینترنت برقرار نیست.',too_large:'حجم اطلاعات بیش از حد مجاز است.'};
 async function call(method,path,body){
  if(!navigator.onLine)throw Object.assign(new Error('offline'),{code:'offline'});
  let r;
  try{r=await fetch(API+path,{method,cache:'no-store',headers:{'Content-Type':'application/json',...(st.token?{Authorization:'Bearer '+st.token}:{})},body:body?JSON.stringify(body):undefined});}
  catch(e){throw Object.assign(new Error('offline'),{code:'offline'});}
  let j={};try{j=await r.json();}catch(e){}
  if(r.status===401&&st.token&&path!=='/login'&&path!=='/account'){st={};save();refresh();}
  if(!r.ok)throw Object.assign(new Error(j.error||'error'),{code:j.error||'error',status:r.status,body:j});
  return j;
 }
 // ادغام بدون حذف: چیزی از هیچ طرف از دست نمی‌رود.
 function isPlain(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
 function mergeMind(r,l,path){
  if(isPlain(r)&&isPlain(l)){
   if(path.length>=2&&(typeof r.at==='number'||typeof l.at==='number'))return (Number(l.at)||0)>=(Number(r.at)||0)?l:r;
   const o={...r};for(const k of Object.keys(l))o[k]=k in r?mergeMind(r[k],l[k],[...path,k]):l[k];return o;
  }
  if(path[0]==='breath'&&typeof r==='number'&&typeof l==='number')return Math.max(r,l);
  return l===undefined?r:l;
 }
 function merge(local,remote){
  if(!remote)return local; if(!local)return remote;
  const out=JSON.parse(JSON.stringify(remote));
  const ids=new Set(out.routines.map(r=>r.id));
  for(const r of local.routines){
   if(!ids.has(r.id)){out.routines.push(r);ids.add(r.id);continue;}
   const t=out.routines.find(x=>x.id===r.id), hs=new Set(t.habits.map(h=>h.id));
   for(const h of r.habits)if(!hs.has(h.id))t.habits.push(h);
  }
  for(const [day,logs] of Object.entries(local.logs||{})){
   out.logs[day]??={};
   for(const [rid,e] of Object.entries(logs)){
    const t=out.logs[day][rid];
    if(!t){out.logs[day][rid]=e;continue;}
    t.done={...(e.done||{}),...(t.done||{})};
    for(const [k,v] of Object.entries(e.done||{}))if(v)t.done[k]=v;
    if(!t.level&&e.level)t.level=e.level;
    if(!t.notes&&e.notes)t.notes=e.notes;
    if(t.amount==null&&e.amount!=null)t.amount=e.amount; // 8.6.5: optional savings amount per day
    if(!t.mini&&e.mini)t.mini=e.mini; // 8.6.8: hard-day small version (kept like a done step)
    if(typeof t.t!=='number'&&typeof e.t==='number')t.t=e.t; else if(typeof t.t==='number'&&typeof e.t==='number'&&e.t<t.t)t.t=e.t; // 8.6.8: first-step minute
   }
  }
  out.activeRoutineIds=[...new Set([...(remote.activeRoutineIds||[]),...(local.activeRoutineIds||[])])];
  out.preferences={...(remote.preferences||{}),...(local.preferences||{})};
  const fs=new Map();for(const f of [...(remote.focusSessions||[]),...(local.focusSessions||[])])fs.set(JSON.stringify(f),f);
  out.focusSessions=[...fs.values()];
  out.checkins={...(local.checkins||{}),...(remote.checkins||{})};
  // 8.4.16: dated tasks (with optional images) and per-card day notes merge by id too.
  if(Array.isArray(local.datedTasks)||Array.isArray(remote.datedTasks)){
   const seen=new Set((out.datedTasks=Array.isArray(out.datedTasks)?out.datedTasks:[]).map(t=>t&&t.id));
   for(const t of (local.datedTasks||[])){if(t&&!seen.has(t.id)){out.datedTasks.push(t);seen.add(t.id);}else if(t&&t.done){const o=out.datedTasks.find(x=>x&&x.id===t.id);if(o)o.done=true;}}
  }
  if(local.dayNotes&&typeof local.dayNotes==='object'){out.dayNotes=out.dayNotes&&typeof out.dayNotes==='object'?out.dayNotes:{};for(const [d,bag] of Object.entries(local.dayNotes)){if(!bag||typeof bag!=='object')continue;out.dayNotes[d]={...bag,...(out.dayNotes[d]||{})};}}
  // 8.5.0: «خودشناسی و آرامش» — records merge by id/date (newer `at` wins, tombstones included), breathing minutes keep the larger value, prefs: this device wins.
  if(local.mind&&typeof local.mind==='object'){out.mind=mergeMind(out.mind&&typeof out.mind==='object'&&!Array.isArray(out.mind)?out.mind:{},local.mind,[]);}
  // 8.6.10 (r18): one-line journal (per day) and goal countdowns (per id) — newer `at` wins, tombstones included.
  if(isPlain(local.journal)){const o=isPlain(out.journal)?out.journal:{};for(const [k,v] of Object.entries(local.journal)){const t=o[k];if(!t||(Number(v&&v.at)||0)>=(Number(t&&t.at)||0))o[k]=v;}out.journal=o;}
  if(Array.isArray(local.goals)){const o=Array.isArray(out.goals)?out.goals:[];for(const g of local.goals){if(!g||!g.id)continue;const i=o.findIndex(x=>x&&x.id===g.id);if(i<0)o.push(g);else if((Number(g.at)||0)>=(Number(o[i].at)||0))o[i]=g;}out.goals=o;}
  // 8.6.11 (r19): planned rest days (per day), travel ranges (per id) and per-routine settings (per routine) — newer `at` wins.
  for(const key of ['plannedRest','rset']){if(isPlain(local[key])){const o=isPlain(out[key])?out[key]:{};for(const [k,v] of Object.entries(local[key])){const t=o[k];if(!t||(Number(v&&v.at)||0)>=(Number(t&&t.at)||0))o[k]=v;}out[key]=o;}}
  if(Array.isArray(local.travel)){const o=Array.isArray(out.travel)?out.travel:[];for(const g of local.travel){if(!g||!g.id)continue;const i=o.findIndex(x=>x&&x.id===g.id);if(i<0)o.push(g);else if((Number(g.at)||0)>=(Number(o[i].at)||0))o[i]=g;}out.travel=o;}
  for(const r of local.routines){if(!r.challenge)continue;const t=out.routines.find(x=>x.id===r.id);if(t&&!t.challenge)t.challenge=r.challenge;}
  if(local.createdAt&&local.createdAt<out.createdAt)out.createdAt=local.createdAt;
  return out;
 }
 function apply(d){suppress=true;try{return A()?.replace(d);}finally{suppress=false;}}
 async function push(){
  if(!st.token||busy)return; if(!navigator.onLine){st.dirty=true;save();refresh();return;}
  busy=true;refresh();
  try{
   let data=A().get();
   for(let i=0;i<3;i++){
    try{const r=await call('PUT','/data',{data,updatedAt:Date.now(),baseUpdatedAt:st.remoteUpdatedAt||0});st.remoteUpdatedAt=r.updatedAt;break;}
    catch(e){if(e.status!==409)throw e;data=merge(A().get(),e.body.data);apply(data);st.remoteUpdatedAt=e.body.updatedAt;}
   }
   st.dirty=false;st.lastSync=Date.now();msg='';
   try{window.PeyvasteImages&&setTimeout(()=>window.PeyvasteImages.flush(),800);}catch(e){}
  }catch(e){st.dirty=true;if(e.code!=='offline')msg=ERR[e.code]||'همگام‌سازی انجام نشد؛ دوباره تلاش می‌شود.';}
  finally{busy=false;save();refresh();}
 }
 async function pull(initialMerge){
  if(!st.token||busy||!navigator.onLine)return;
  busy=true;refresh();
  let needPush=false;
  try{
   const r=await call('GET','/data');
   if(!r.data||!A().valid(r.data)){needPush=true;}
   else if(initialMerge||st.dirty){apply(merge(A().get(),r.data));st.remoteUpdatedAt=r.updatedAt;needPush=true;}
   else if(r.updatedAt!==st.remoteUpdatedAt){apply(r.data);st.remoteUpdatedAt=r.updatedAt;}
   st.lastSync=Date.now();msg='';
   try{window.PeyvasteImages&&setTimeout(()=>window.PeyvasteImages.flush(),800);}catch(e){}
  }catch(e){if(e.code!=='offline')msg=ERR[e.code]||'دریافت اطلاعات انجام نشد.';}
  finally{busy=false;save();refresh();}
  if(needPush)await push();
 }
 async function signedIn(j){
  st={token:j.token,user:j.user,remoteUpdatedAt:0,dirty:true};save();
  A()?.haptic('celebrate');A()?.toast('وارد شدی؛ اطلاعات این دستگاه با حسابت ادغام می‌شود.');
  await pull(true);
 }
 function changed(){if(suppress||!st.token)return;st.dirty=true;save();clearTimeout(timer);timer=setTimeout(push,2500);}
 function ago(t){if(!t)return 'هنوز انجام نشده';const m=Math.round((Date.now()-t)/60000);if(m<1)return 'همین حالا';if(m<60)return fa(m)+' دقیقه پیش';const d=new Date(t);return d.toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'});}
 function status(){
  if(!navigator.onLine)return st.dirty?'📴 آفلاین — تغییرها در صف می‌مانند و با اتصال دوباره ارسال می‌شوند':'📴 آفلاین';
  if(busy)return '🔄 در حال همگام‌سازی…'; if(st.dirty)return '⏳ تغییرهای ارسال‌نشده'; return '✅ همگام است';
 }
 function dark(){const t=document.documentElement.dataset.theme;return t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);}
 const SV={user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4.5" y="10.5" width="15" height="10" rx="3"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/><path d="m9.5 13.5 2 2 3.5-3.5"/></svg>',off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8.8a15 15 0 0 1 4.2-2.6"/><path d="M10.7 5.1A15 15 0 0 1 22 8.8"/><path d="M5 12.5a10 10 0 0 1 5.2-2.6"/><path d="M15.5 10.6a10 10 0 0 1 3.5 1.9"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".6" fill="currentColor"/><path d="m3 3 18 18"/></svg>',g:'<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 32 15.1l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 32 15.1l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.5-5.2l-6.2-5.3A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4 5.5l6.2 5.3C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>'};
 const field=(name,label,icon,type,ac,extra='')=>`<label class="sx-field"><span class="sx-label">${label}</span><span class="sx-input"><i class="sx-ico" aria-hidden="true">${SV[icon]}</i><input name="${name}" type="${type}" autocomplete="${ac}" dir="ltr" ${extra} required>${type==='password'?`<button type="button" class="sx-eye" data-sync="eye" aria-label="نمایش رمز">${SV.eye}</button>`:''}</span></label>`;
 const spin=t=>busy?`<span class="sx-spin" aria-hidden="true"></span> لطفاً صبر کن…`:t;
 function pill(){const off=!navigator.onLine,cls=off?'off':busy?'busy':st.dirty?'wait':'ok';return `<span class="sx-pill sx-${cls}" role="status" aria-live="polite"><i></i>${off?(st.dirty?'آفلاین · در صف':'آفلاین'):busy?'در حال همگام‌سازی':st.dirty?'در انتظار ارسال':'همگام است'}</span>`;}
 function html(icon){
  const ic=n=>{try{return icon?icon(n):'';}catch(e){return '';}};
  const g=googleId?`<div class="sx-google">${navigator.onLine?'<div id="gsiBtn" class="gsi-slot"></div>':'<p class="sx-hint">برای ورود با گوگل به اینترنت وصل شو.</p>'}</div>`:`<p class="sx-hint">ورود با گوگل به‌زودی فعال می‌شود.</p>`;
  let inner;
  if(st.token){
   const u=st.user||{}, name=u.username||(u.email||'').split('@')[0]||'حساب پیوسته';
   inner=`<div class="sx-profile"><div class="sx-avatar" aria-hidden="true">${esc(name.trim().charAt(0).toUpperCase()||'پ')}</div><div class="sx-who"><strong dir="auto">${esc(name)}</strong><span dir="ltr">${esc(u.email||(u.username?'@'+u.username:''))}</span><div class="sx-chips">${u.google?`<span class="sx-chip">${SV.g} گوگل متصل</span>`:''}${u.hasPassword?`<span class="sx-chip">${SV.lock} رمز عبور</span>`:''}</div></div></div>
   <div class="sx-statusbar">${pill()}<span class="sx-last">آخرین همگام‌سازی: <b>${esc(ago(st.lastSync))}</b></span></div>
   ${msg?`<p class="sx-msg" role="alert">${esc(msg)}</p>`:''}
   <div class="sx-actions"><button class="btn btn-primary sx-btn" data-sync="now" ${busy?'disabled':''}>${busy?spin(''):ic('refresh')+' همگام‌سازی الان'}</button><button class="btn btn-outline sx-btn" data-sync="logout">خروج از حساب</button></div>
   ${!u.google&&googleId?`<div class="sx-block"><div class="sx-block-head"><strong>اتصال به حساب گوگل</strong><span>دفعه بعد در هر دستگاهی با یک لمس وارد شو.</span></div>${g}</div>`:''}
   ${!u.hasPassword?`<details class="sx-block sx-details"><summary>تعیین نام کاربری و رمز عبور</summary><form data-sync-form="password" class="sx-form">${field('username','نام کاربری','user','text','username','minlength="3" maxlength="32" placeholder="username"')}${field('password','رمز عبور','lock','password','new-password','minlength="8" placeholder="حداقل ۸ نویسه"')}<button class="btn btn-outline sx-btn" type="submit">ذخیره</button></form></details>`:''}
   <details class="sx-block sx-details sx-danger"><summary>${ic('trash')} حذف حساب</summary><p class="sx-hint">حساب و نسخه ابری برای همیشه پاک می‌شود؛ اطلاعات روی همین دستگاه می‌ماند.</p><form data-sync-form="delete" class="sx-form">${u.hasPassword?field('password','رمز عبور برای تأیید','lock','password','current-password'):''}<button class="btn sx-btn sx-btn-danger" type="submit">حذف همیشگی حساب</button></form></details>`;
  }else{
   const reg=mode==='register';
   inner=`<ul class="sx-benefits"><li><i>${SV.cloud}</i>همگام روی همه دستگاه‌ها</li><li><i>${SV.lock}</i>امن و رمزنگاری‌شده</li><li><i>${SV.off}</i>آفلاین هم کار می‌کند</li></ul>
   <div class="sx-seg" role="tablist" data-on="${mode}"><span class="sx-seg-thumb" aria-hidden="true"></span><button role="tab" class="${!reg?'on':''}" aria-selected="${!reg}" data-sync="mode-login">ورود</button><button role="tab" class="${reg?'on':''}" aria-selected="${reg}" data-sync="mode-register">ساخت حساب</button></div>
   <form data-sync-form="${mode}" class="sx-form">${field('username','نام کاربری','user','text','username','minlength="3" maxlength="32" placeholder="username"')}${field('password','رمز عبور','lock','password',reg?'new-password':'current-password',reg?'minlength="8" placeholder="حداقل ۸ نویسه"':'placeholder="••••••••"')}
   ${msg?`<p class="sx-msg" role="alert">${esc(msg)}</p>`:''}<button class="btn btn-primary sx-btn sx-submit" type="submit" ${busy?'disabled':''}>${spin(reg?'ساخت حساب و همگام‌سازی':'ورود به حساب')}</button></form>
   <div class="sx-or"><span>یا</span></div>${g}
   ${navigator.onLine?'':'<p class="sx-hint">📴 الان آفلاینی؛ برای ورود یا ساخت حساب به اینترنت نیاز است.</p>'}`;
  }
  return `<section class="card card-pad sync-card sx-card" id="syncCard" aria-label="حساب و همگام‌سازی"><header class="sx-head"><span class="sx-badge" aria-hidden="true">${ic('shield')}</span><div class="sx-title"><h3>حساب و همگام‌سازی</h3><p>${st.token?'روتین‌هایت در همه دستگاه‌ها به‌روز است':'بدون حساب هم پیوسته کامل کار می‌کند'}</p></div><span class="sx-optional">اختیاری</span></header><div id="syncInner">${inner}</div></section>`;
 }
 function refresh(){const el=document.getElementById('syncInner');if(!el)return;const t=document.createElement('div');t.innerHTML=html(window.__pvIcon);const ni=t.querySelector('#syncInner');const card=document.getElementById('syncCard'),nh=t.querySelector('.sx-head');if(card&&nh){const oh=card.querySelector('.sx-head');if(oh&&oh.innerHTML!==nh.innerHTML)oh.replaceWith(nh);}if(ni){const active=document.activeElement;if(active&&el.contains(active)&&active.tagName==='INPUT')return;el.replaceWith(ni);mountGoogle();}}
 function loadGsi(){return new Promise((res,rej)=>{if(window.google?.accounts?.id)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
 async function mountGoogle(){
  const slot=document.getElementById('gsiBtn'); if(!slot||!googleId||!navigator.onLine||slot.dataset.done)return; slot.dataset.done='1';
  try{await loadGsi();
   if(!gsiLoaded){google.accounts.id.initialize({client_id:googleId,callback:onGoogle,ux_mode:'popup',auto_select:false});gsiLoaded=true;}
   const w=Math.max(200,Math.min(400,Math.round((slot.closest('.sx-card')?.querySelector('.sx-form,.sx-actions')||slot).getBoundingClientRect().width||300)));google.accounts.id.renderButton(slot,{theme:dark()?'filled_black':'outline',size:'large',shape:'pill',text:st.token?'continue_with':'signin_with',logo_alignment:'center',locale:'fa',width:w});
  }catch(e){slot.innerHTML='<p class="helper">بارگذاری دکمه گوگل ممکن نشد.</p>';}
 }
 async function onGoogle(resp){
  busy=true;refresh();
  try{const j=await call('POST','/google',{credential:resp.credential});busy=false;
   if(j.linked){st.user=j.user;save();A()?.haptic('celebrate');A()?.toast('حساب گوگل به حسابت وصل شد.');refresh();}
   else await signedIn(j);
  }catch(e){busy=false;msg=ERR[e.code]||'ورود با گوگل انجام نشد.';A()?.haptic('error');refresh();}
 }
 document.addEventListener('submit',async e=>{
  const f=e.target.closest('[data-sync-form]');if(!f)return;e.preventDefault();
  const kind=f.dataset.syncForm, fd=Object.fromEntries(new FormData(f));
  if(kind==='delete'&&!confirm('حساب ابری برای همیشه حذف شود؟'))return;
  busy=true;msg='';document.activeElement?.blur();refresh();
  try{
   if(kind==='login'||kind==='register'){const j=await call('POST','/'+kind,{username:fd.username,password:fd.password});busy=false;await signedIn(j);}
   else if(kind==='password'){const j=await call('POST','/password',fd);st.user=j.user;save();busy=false;A()?.toast('نام کاربری و رمز ذخیره شد.');}
   else if(kind==='delete'){await call('DELETE','/account',fd);st={};save();busy=false;A()?.haptic('celebrate');A()?.toast('حساب حذف شد؛ اطلاعات این دستگاه سر جایش است.');}
  }catch(e){busy=false;msg=ERR[e.code]||'درخواست انجام نشد.';A()?.haptic('error');}
  refresh();
 });
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-sync]');if(!b)return;const a=b.dataset.sync;A()?.haptic(a==='eye'?'light':a.startsWith('mode')?'tab':'light');
  if(a==='eye'){const i=b.parentElement.querySelector('input');i.type=i.type==='password'?'text':'password';b.classList.toggle('on',i.type==='text');b.setAttribute('aria-label',i.type==='text'?'پنهان کردن رمز':'نمایش رمز');return;}
  if(a==='mode-login'||a==='mode-register'){mode=a.slice(5);msg='';refresh();}
  else if(a==='now'){if(!navigator.onLine){A()?.toast('آفلاینی؛ با اتصال دوباره خودکار همگام می‌شود.');return;}await pull(false);if(!msg)A()?.toast('همگام‌سازی انجام شد.');}
  else if(a==='logout'){if(st.dirty&&navigator.onLine)await push();try{await call('POST','/logout');}catch(e){}st={};save();msg='';A()?.toast('از حساب خارج شدی؛ اطلاعات روی این دستگاه می‌ماند.');refresh();}
 });
 window.addEventListener('online',()=>{refresh();if(st.dirty)push();else pull(false);});
 window.addEventListener('offline',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&st.token&&navigator.onLine)pull(false);});
 let lastDark=null;new MutationObserver(()=>{const d=dark();if(lastDark!==null&&d!==lastDark){const sl=document.getElementById('gsiBtn');if(sl){delete sl.dataset.done;sl.innerHTML='';}}lastDark=d;mountGoogle();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 new MutationObserver(()=>mountGoogle()).observe(document.documentElement,{childList:true,subtree:true});
 async function boot(){
  if(!googleId&&navigator.onLine){try{const r=await fetch(API+'/config',{cache:'no-store'});if(r.ok){const j=await r.json();if(j.googleClientId){googleId=j.googleClientId;refresh();}}}catch(e){}}
  if(st.token){if(st.dirty)push();else pull(false);}
 }
 window.PeyvasteSync={html(icon){if(icon)window.__pvIcon=icon;return html(icon);},changed,merge,_state:()=>st};
 window.addEventListener('load',()=>setTimeout(boot,300));
})();
