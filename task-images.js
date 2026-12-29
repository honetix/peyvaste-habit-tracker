/* پیوسته — تصویر کارهای تاریخ‌دار (8.4.16). تصویر کامل در IndexedDB، تصویر کوچک داخل خود کار.
   اگر وارد حساب باشی، تصویر کامل جدا از داده‌ها با /api/image/<id> همگام می‌شود. */
(() => {
 'use strict';
 const DBN='peyvaste-images', ST='images', MAX_SIDE=1280, THUMB=112, TARGET=260*1024, ID_RE=/^[A-Za-z0-9_-]{8,64}$/;
 const DEL_KEY='peyvaste_img_deletes';
 const mem=new Map();              // id -> Blob (cache + not-yet-written)
 const urls=new Map();             // id -> objectURL
 const drafts={};                  // scope -> undefined (unchanged) | null (removed) | {id,blob,thumb,w,h}
 const A=()=>window.PeyvasteApp;
 const toast=m=>{try{A()?.toast(m);}catch(e){}};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const token=()=>{try{return (JSON.parse(localStorage.getItem('peyvaste_sync_v1')||'{}')||{}).token||'';}catch(e){return '';}};
 const newId=()=>'img_'+Date.now().toString(36)+'_'+Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(36).padStart(2,'0')).join('');
 // ---------- IndexedDB ----------
 let dbp=null;
 function idb(){
  if(dbp)return dbp;
  dbp=new Promise((res,rej)=>{
   if(!('indexedDB' in window))return rej(new Error('no_idb'));
   const r=indexedDB.open(DBN,1);
   r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(ST))d.createObjectStore(ST,{keyPath:'id'});};
   r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error);
  });
  dbp.catch(()=>{dbp=null;});
  return dbp;
 }
 async function tx(mode,fn){
  const d=await idb();
  return new Promise((res,rej)=>{const t=d.transaction(ST,mode);const s=t.objectStore(ST);let out;const q=fn(s);if(q)q.onsuccess=()=>{out=q.result;};t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});
 }
 const idbGet=id=>tx('readonly',s=>s.get(id)).catch(()=>null);
 const idbPut=rec=>tx('readwrite',s=>s.put(rec));
 const idbDel=id=>tx('readwrite',s=>s.delete(id)).catch(()=>{});
 const idbAll=()=>tx('readonly',s=>s.getAll()).catch(()=>[]);
 // ---------- compression ----------
 async function decode(blob){
  if('createImageBitmap' in window){try{return await createImageBitmap(blob,{imageOrientation:'from-image'});}catch(e){}}
  // CSP allows data: (not blob:) images
  const img=new Image();img.decoding='async';img.src=await dataUrl(blob);await img.decode();return img;
 }
 const toBlob=(c,type,q)=>new Promise(r=>c.toBlob(b=>r(b),type,q));
 async function compress(file){
  if(!file||!/^image\//.test(file.type||'image/'))throw new Error('not_image');
  if(file.size>40*1024*1024)throw new Error('too_big');
  const src=await decode(file);
  const sw=src.width||src.naturalWidth, sh=src.height||src.naturalHeight;
  if(!sw||!sh)throw new Error('decode');
  let scale=Math.min(1,MAX_SIDE/Math.max(sw,sh)), blob=null, w=0, h=0;
  const webp=await (async()=>{const c=document.createElement('canvas');c.width=c.height=2;const b=await toBlob(c,'image/webp',.8);return !!(b&&b.type==='image/webp');})();
  const type=webp?'image/webp':'image/jpeg';
  for(let pass=0;pass<5;pass++){
   w=Math.max(1,Math.round(sw*scale)); h=Math.max(1,Math.round(sh*scale));
   const c=document.createElement('canvas'); c.width=w; c.height=h;
   const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.imageSmoothingQuality='high'; x.drawImage(src,0,0,w,h);
   for(const q of [.82,.72,.62]){blob=await toBlob(c,type,q);if(blob&&blob.size<=TARGET)break;}
   if(blob&&blob.size<=TARGET)break;
   scale*=.8;
  }
  if(!blob)throw new Error('encode');
  // thumbnail: square cover crop, small enough to live inside the task (and sync with the data)
  const t=document.createElement('canvas'); t.width=t.height=THUMB;
  const tx2=t.getContext('2d'); tx2.imageSmoothingQuality='high';
  const side=Math.min(sw,sh); tx2.drawImage(src,(sw-side)/2,(sh-side)/2,side,side,0,0,THUMB,THUMB);
  const thumb=t.toDataURL('image/jpeg',.7);
  try{src.close&&src.close();}catch(e){}
  return {id:newId(),blob,thumb,w,h};
 }
 // ---------- storage & sync ----------
 async function store(id,blob,synced){mem.set(id,blob);try{await idbPut({id,blob,type:blob.type,synced:!!synced,created:Date.now()});}catch(e){console.warn('image store failed',e);}}
 async function blobFor(id){
  if(!ID_RE.test(id||''))return null;
  if(mem.has(id))return mem.get(id);
  const rec=await idbGet(id);
  if(rec&&rec.blob){mem.set(id,rec.blob);return rec.blob;}
  const tk=token();
  if(!tk||!navigator.onLine)return null;
  try{
   const r=await fetch('/api/image/'+id,{cache:'no-store',headers:{Authorization:'Bearer '+tk}});
   if(!r.ok)return null;
   const b=await r.blob(); if(!b.size)return null;
   await store(id,b,true); return b;
  }catch(e){return null;}
 }
 const dataUrl=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(blob);});
 async function urlFor(id,blob){if(urls.has(id))return urls.get(id);const u=await dataUrl(blob);if(urls.size>12)urls.delete(urls.keys().next().value);urls.set(id,u);return u;}
 function pendingDeletes(){try{const a=JSON.parse(localStorage.getItem(DEL_KEY)||'[]');return Array.isArray(a)?a.filter(x=>ID_RE.test(x)).slice(-500):[];}catch(e){return [];}}
 function setDeletes(a){try{localStorage.setItem(DEL_KEY,JSON.stringify(a));}catch(e){}}
 async function remove(id){
  if(!ID_RE.test(id||''))return;
  mem.delete(id); urls.delete(id);
  await idbDel(id);
  if(token()){const a=pendingDeletes();if(!a.includes(id))a.push(id);setDeletes(a);flush();}
 }
 let flushing=false, flushAgain=false;
 async function flush(){
  const tk=token(); if(!tk||!navigator.onLine)return;
  if(flushing){flushAgain=true;return;} flushing=true;
  try{
   const dels=pendingDeletes(), left=[];
   for(const id of dels){try{const r=await fetch('/api/image/'+id,{method:'DELETE',cache:'no-store',headers:{Authorization:'Bearer '+tk}});if(!(r.ok||r.status===404))left.push(id);}catch(e){left.push(id);}}
   setDeletes(left);
   const refs=referenced();
   for(const rec of await idbAll()){
    if(rec.synced||!refs.has(rec.id))continue;
    try{
     const r=await fetch('/api/image/'+rec.id,{method:'PUT',cache:'no-store',headers:{Authorization:'Bearer '+tk,'Content-Type':rec.type||rec.blob.type||'image/jpeg'},body:rec.blob});
     if(r.ok){rec.synced=true;await idbPut(rec);}
     else if(r.status===413||r.status===507){const j=await r.json().catch(()=>({}));if(j.error==='quota')toast('فضای تصویرهای حسابت پر است؛ این تصویر فقط روی همین دستگاه می‌ماند.');rec.synced=true;await idbPut(rec);}
     else if(r.status===401)break;
    }catch(e){break;}
   }
   // fetch full images of synced tasks we only know by thumbnail, so they work offline later
   for(const id of refs){if(!mem.has(id)&&!(await idbGet(id)))await blobFor(id);}
  }finally{flushing=false;if(flushAgain){flushAgain=false;setTimeout(flush,500);}}
 }
 function referenced(){
  const s=new Set();
  try{for(const t of (A()?.get().datedTasks||[]))if(t&&t.image&&ID_RE.test(t.image.id))s.add(t.image.id);}catch(e){}
  return s;
 }
 async function gc(){
  // drop local blobs no task points to any more (older than a day, so drafts/merges in flight are safe)
  const refs=referenced(), cutoff=Date.now()-864e5;
  for(const rec of await idbAll())if(!refs.has(rec.id)&&(rec.created||0)<cutoff){await idbDel(rec.id);mem.delete(rec.id);}
 }
 // ---------- drafts (add / edit forms) ----------
 function draft(scope){return drafts[scope];}
 function clearDraft(scope){delete drafts[scope];}
 function current(scope,existing){const d=drafts[scope];return d===undefined?(existing||null):d;}
 /** Persist the draft; returns the image meta for the task (or null). Deletes a replaced image. */
 function commit(scope,existing){
  const d=drafts[scope]; delete drafts[scope];
  if(d===undefined)return existing||null;
  if(existing&&existing.id&&(!d||d.id!==existing.id))remove(existing.id);
  if(!d)return null;
  store(d.id,d.blob,false).then(()=>setTimeout(flush,3000));
  return {id:d.id,thumb:d.thumb,w:d.w,h:d.h};
 }
 const ICON={img:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m4.5 17.5 5-5 3.5 3.5 2.5-2.5 4 4"/></g></svg>',
  paste:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4.5" width="14" height="16" rx="2.6"/><path d="M9 4.5V3.8c0-.7.5-1.3 1.2-1.3h3.6c.7 0 1.2.6 1.2 1.3v.7M9 11h6M9 15h4"/></g></svg>',
  x:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'};
 const canRead=()=>!!(navigator.clipboard&&navigator.clipboard.read&&window.isSecureContext);
 const existingBy={};
 function pickerHtml(scope,existing){
  existingBy[scope]=existing||null;
  const cur=current(scope,existing);
  const body=cur?`<button type="button" class="ti-preview" data-ti-view="${esc(cur.id)}" data-ti-title="${esc('تصویر کار')}" aria-label="نمایش تمام‌صفحهٔ تصویر"><img src="${esc(cur.thumb)}" alt="" width="64" height="64"></button><div class="ti-preview-actions"><label class="btn btn-soft btn-mini ti-btn">${ICON.img}<span>تعویض تصویر</span><input type="file" accept="image/*" class="ti-file" data-ti-input="${esc(scope)}"></label><button type="button" class="btn btn-outline btn-mini ti-btn" data-ti-remove="${esc(scope)}">${ICON.x}<span>حذف تصویر</span></button></div>`
   :`<label class="btn btn-soft btn-mini ti-btn">${ICON.img}<span>افزودن تصویر</span><input type="file" accept="image/*" class="ti-file" data-ti-input="${esc(scope)}"></label>${canRead()?`<button type="button" class="btn btn-soft btn-mini ti-btn" data-ti-paste="${esc(scope)}">${ICON.paste}<span>چسباندن از کلیپ‌بورد</span></button>`:''}`;
  return `<div class="ti-picker" data-ti-scope="${esc(scope)}"><span class="field-label ti-label">تصویر <small>(اختیاری)</small></span><div class="ti-row">${body}</div><p class="helper ti-hint" data-ti-status>${cur?'با زدن روی تصویر، تمام‌صفحه باز می‌شود.':'از دوربین یا گالری انتخاب کن، یا تصویر کپی‌شده را این‌جا بچسبان.'}</p></div>`;
 }
 function refreshPicker(scope,existing){
  const el=document.querySelector(`.ti-picker[data-ti-scope="${scope}"]`); if(!el)return;
  const tmp=document.createElement('div'); tmp.innerHTML=pickerHtml(scope,existing!==undefined?existing:existingBy[scope]);
  el.replaceWith(tmp.firstElementChild);
 }
 let busy=false;
 async function accept(scope,file){
  if(busy)return; busy=true;
  const el=document.querySelector(`.ti-picker[data-ti-scope="${scope}"]`);
  const st=el&&el.querySelector('[data-ti-status]'); if(st)st.textContent='در حال آماده‌سازی تصویر…';
  el&&el.classList.add('is-busy');
  try{
   const r=await compress(file);
   drafts[scope]=r; refreshPicker(scope);
   const kb=Math.max(1,Math.round(r.blob.size/1024));
   const n=document.querySelector(`.ti-picker[data-ti-scope="${scope}"] [data-ti-status]`); if(n)n.textContent=`تصویر آماده است (${String(kb).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])} کیلوبایت). با ذخیرهٔ کار ثبت می‌شود.`;
  }catch(e){
   toast(e.message==='not_image'?'این فایل تصویر نیست.':e.message==='too_big'?'این تصویر خیلی بزرگ است.':'خواندن تصویر انجام نشد؛ تصویر دیگری را امتحان کن.');
   if(st)st.textContent=''; el&&el.classList.remove('is-busy');
  }finally{busy=false;}
 }
 function activeScope(target){
  if(document.querySelector('.ti-picker[data-ti-scope="deck"]'))return 'deck';
  const p=target&&target.closest&&target.closest('#datedBoard');
  if(p&&document.querySelector('.ti-picker[data-ti-scope="dated"]'))return 'dated';
  return '';
 }
 async function pasteFromClipboard(scope){
  if(!canRead()){toast('مرورگر اجازهٔ خواندن کلیپ‌بورد را نمی‌دهد؛ در کادر عنوان انگشت را نگه دار و «چسباندن» را بزن یا Ctrl+V.');return;}
  try{
   const items=await navigator.clipboard.read();
   for(const it of items){const t=it.types.find(x=>/^image\//.test(x));if(t){const b=await it.getType(t);await accept(scope,new File([b],'clipboard',{type:b.type||t}));return;}}
   toast('در کلیپ‌بورد تصویری نیست.');
  }catch(e){toast('دسترسی به کلیپ‌بورد داده نشد؛ در کادر عنوان انگشت را نگه دار و «چسباندن» را بزن یا Ctrl+V.');}
 }
 document.addEventListener('change',e=>{
  const inp=e.target.closest&&e.target.closest('[data-ti-input]'); if(!inp)return;
  e.stopPropagation();
  const f=inp.files&&inp.files[0]; if(f)accept(inp.dataset.tiInput,f); inp.value='';
 },true);
 document.addEventListener('click',e=>{
  const rm=e.target.closest&&e.target.closest('[data-ti-remove]');
  if(rm){e.preventDefault();drafts[rm.dataset.tiRemove]=null;refreshPicker(rm.dataset.tiRemove);return;}
  const ps=e.target.closest&&e.target.closest('[data-ti-paste]');
  if(ps){e.preventDefault();pasteFromClipboard(ps.dataset.tiPaste);return;}
  const v=e.target.closest&&e.target.closest('[data-ti-view]');
  if(v){e.preventDefault();e.stopPropagation();const img=v.querySelector('img');open(v.dataset.tiView,img&&img.src,v.dataset.tiTitle||'');}
 },true);
 document.addEventListener('paste',e=>{
  const scope=activeScope(e.target); if(!scope)return;
  const files=[...(e.clipboardData&&e.clipboardData.items||[])].filter(i=>i.kind==='file'&&/^image\//.test(i.type)).map(i=>i.getAsFile()).filter(Boolean);
  if(!files.length)return;            // text paste stays untouched
  e.preventDefault(); accept(scope,files[0]);
 });
 // ---------- full-screen viewer ----------
 let viewer=null, pushed=false, zoom={s:1,x:0,y:0}, pts=new Map(), pinch0=null, lastTap=0, lastFocus=null;
 function applyZoom(){const img=viewer&&viewer.querySelector('.ti-full');if(img)img.style.transform=`translate(${zoom.x}px,${zoom.y}px) scale(${zoom.s})`;viewer&&viewer.classList.toggle('is-zoomed',zoom.s>1.01);}
 function open(id,thumb,title){
  close(true);
  lastFocus=document.activeElement;
  zoom={s:1,x:0,y:0};
  viewer=document.createElement('div');
  viewer.className='ti-viewer'; viewer.setAttribute('role','dialog'); viewer.setAttribute('aria-modal','true'); viewer.setAttribute('aria-label',title||'تصویر');
  viewer.innerHTML=`<div class="ti-stage"><img class="ti-full is-thumb" alt="${esc(title||'تصویر کار')}" src="${esc(thumb||'')}" draggable="false"></div><button type="button" class="ti-close" aria-label="بستن">${ICON.x}</button><p class="ti-note" hidden></p>`;
  document.body.appendChild(viewer);
  document.documentElement.classList.add('ti-open');
  requestAnimationFrame(()=>{viewer&&viewer.classList.add('is-in');viewer&&viewer.querySelector('.ti-close').focus({preventScroll:true});});
  try{history.pushState({...(history.state||{}),peyvasteImage:true},'');pushed=true;}catch(e){pushed=false;}
  const v=viewer;
  blobFor(id).then(async b=>{
   if(v!==viewer)return;
   const img=v.querySelector('.ti-full');
   const u=b?await urlFor(id,b).catch(()=>''):'';
   if(v!==viewer)return;
   if(u){img.src=u;img.classList.remove('is-thumb');}
   else{const n=v.querySelector('.ti-note');n.hidden=false;n.textContent=navigator.onLine?'تصویر کامل پیدا نشد؛ تصویر کوچک نمایش داده می‌شود.':'تصویر کامل پس از اتصال به اینترنت دریافت می‌شود.';}
  });
 }
 function close(silent){
  if(!viewer)return;
  const v=viewer; viewer=null; pts.clear(); pinch0=null;
  v.classList.remove('is-in'); setTimeout(()=>v.remove(),180);
  document.documentElement.classList.remove('ti-open');
  if(pushed&&!silent){pushed=false;if(history.state&&history.state.peyvasteImage)history.back();}
  pushed=false;
  try{lastFocus&&lastFocus.isConnected&&lastFocus.focus({preventScroll:true});}catch(e){}
 }
 window.addEventListener('popstate',()=>{if(viewer){pushed=false;close(true);}});
 window.addEventListener('keydown',e=>{if(!viewer)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}else if(e.key!=='Tab'){e.stopImmediatePropagation();}},true);
 // keep app gestures (deck wheel / pinch) away while the viewer is open
 for(const t of ['touchstart','touchmove','touchend','touchcancel','pointerdown','pointermove','pointerup','pointercancel','wheel'])
  window.addEventListener(t,e=>{if(viewer&&viewer.contains(e.target)){e.stopPropagation();onGesture(e);}},{capture:true,passive:false});
 function onGesture(e){
  const t=e.type;
  if(t==='wheel'){e.preventDefault();zoom.s=Math.min(5,Math.max(1,zoom.s*(e.deltaY<0?1.15:1/1.15)));if(zoom.s===1)zoom.x=zoom.y=0;applyZoom();return;}
  if(t.startsWith('touch')){if(e.cancelable&&(e.touches.length>1||zoom.s>1))e.preventDefault();return;}
  if(t==='pointerdown'){
   if(e.target.closest('.ti-close'))return;
   pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:Date.now()});
   if(pts.size===2){const [a,b]=[...pts.values()];pinch0={d:Math.hypot(a.x-b.x,a.y-b.y)||1,s:zoom.s};}
   return;
  }
  if(t==='pointermove'){
   const p=pts.get(e.pointerId); if(!p)return;
   const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY;
   if(pts.size>=2&&pinch0){const [a,b]=[...pts.values()];zoom.s=Math.min(5,Math.max(1,pinch0.s*(Math.hypot(a.x-b.x,a.y-b.y)/pinch0.d)));if(zoom.s===1)zoom.x=zoom.y=0;applyZoom();}
   else if(zoom.s>1){zoom.x+=dx;zoom.y+=dy;applyZoom();}
   return;
  }
  if(t==='pointerup'||t==='pointercancel'){
   const p=pts.get(e.pointerId); pts.delete(e.pointerId); if(pts.size<2)pinch0=null;
   if(!p||t==='pointercancel'||pts.size)return;
   const moved=Math.hypot(e.clientX-p.x0,e.clientY-p.y0)>10, quick=Date.now()-p.t<350;
   if(moved||!quick)return;
   const now=Date.now();
   if(now-lastTap<300){lastTap=0;clearTimeout(tapTimer);zoom=zoom.s>1?{s:1,x:0,y:0}:{s:2.4,x:0,y:0};applyZoom();return;}
   lastTap=now;
   const onImg=e.target.classList&&e.target.classList.contains('ti-full');
   clearTimeout(tapTimer); tapTimer=setTimeout(()=>{if(!onImg&&zoom.s<=1.01)close();},310);
  }
 }
 let tapTimer=0;
 document.addEventListener('click',e=>{if(viewer&&e.target.closest&&e.target.closest('.ti-close')){e.preventDefault();e.stopPropagation();close();}},true);
 // ---------- lifecycle ----------
 window.addEventListener('online',()=>setTimeout(flush,1500));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(flush,2000);});
 window.addEventListener('load',()=>{setTimeout(()=>{gc();flush();},4000);});
 setInterval(()=>{if(!document.hidden)flush();},5*60*1000);
 function thumbHtml(image,title,cls){
  if(!image||!image.thumb||!ID_RE.test(image.id||''))return '';
  return `<button type="button" class="ti-thumb ${cls||''}" data-ti-view="${esc(image.id)}" data-ti-title="${esc(title||'')}" aria-label="${esc('نمایش تصویر: '+(title||''))}"><img src="${esc(image.thumb)}" alt="" width="52" height="52" loading="lazy" decoding="async"></button>`;
 }
 window.PeyvasteImages={pickerHtml,thumbHtml,commit,draft,clearDraft,current,remove,flush,gc,open,close,compress,_blob:blobFor,_drafts:drafts};
})();
