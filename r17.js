/* Peyvaste 8.6.9 (r17) — «استودیوی تم»: one full-screen place for background, buttons, card, colour, sounds and display mode.
   Live preview; «ذخیره» keeps, «انصراف» reverts, «بازنشانی» returns to defaults. Own photo lives in IndexedDB (never synced). */
(function(){
  'use strict';
  const KEYS=['look','theme','themeTime','accent','accentBeforeIran','deckMaterial','deckTone','soundSet','finishSet','deckSound','lookSaved'];
  const THEME_KEYS=['look','theme','themeTime','accent','deckMaterial','deckTone','soundSet','finishSet'];
  const ACC={aurora:['شفق سبزآبی','linear-gradient(135deg,#17c3b2,#4a5bd4)'],sage:['سبز رشد','linear-gradient(135deg,#5f9d6b,#2f6d4f)'],lavender:['بنفش آرامش','linear-gradient(135deg,#a58be0,#6b4fc0)'],ocean:['آبی تمرکز','linear-gradient(135deg,#4ea3ec,#1f5fb8)'],iran:['ایران','linear-gradient(180deg,#239f40 0 33%,#fff 33% 66%,#da0000 66%)']};
  const SHAPES={rounded:['گرد','▢'],soft:['نرم','⬭'],pill:['کپسولی','💊'],square:['چهارگوش','◻️']};
  const STYLES={filled:['توپر','●'],frosted:['مات شیشه‌ای','❄️'],outline:['دورخط','○'],flat:['تخت','▬']};
  const SIZES={s:['کوچک','A'],m:['معمولی','A'],l:['بزرگ','A']};
  const SECTIONS=[['bg','🖼️','پس‌زمینه'],['btn','🔘','دکمه‌ها'],['card','🃏','کارت'],['color','🎨','رنگ'],['sound','🎵','صداها'],['mode','🌗','حالت نمایش'],['mine','⭐','تم‌های من']];
  let A=null,root=null,snap=null,imgSnap=null,ambSnap=null,ambChanged=false,imgChanged=false,lastFocus=null,busy=false,keyH=null;
  const P=()=>A.db.preferences;
  const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
  const kb=n=>n>=1048576?fa((n/1048576).toFixed(1))+' مگابایت':fa(Math.max(1,Math.round(n/1024)))+' کیلوبایت';
  const look=()=>A.lookPrefs();
  function setLook(patch,fast){const cur=P().look&&typeof P().look==='object'?P().look:{};P().look={...cur,...patch};if(fast)A.applyLook();else live();}
  function live(){A.applyAppearance();paintState();}
  function themeMode(){return A.themeTimeOn()?'time':(P().theme||'auto');}
  function esc(s){return A.esc(String(s==null?'':s));}
  const seg=(name,obj,cur,label)=>`<div class="r17-seg" role="radiogroup" aria-label="${label}">${Object.entries(obj).map(([k,[lb,ic]])=>`<button type="button" role="radio" data-s="${name}" data-v="${k}" aria-checked="${cur===k}"><span aria-hidden="true" class="r17-seg-ic r17-ic-${name}-${k}">${ic}</span>${lb}</button>`).join('')}</div>`;
  const slider=(name,label,min,max,step,val,fmt,hint)=>`<label class="r17-slider"><span class="r17-sl-top"><b>${label}</b><output data-out="${name}">${fmt(val)}</output></span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-sl="${name}" aria-label="${label}">${hint?`<small>${hint}</small>`:''}</label>`;
  const FMT={blur:v=>v?fa(v)+' px':'بدون مات',dim:v=>fa(v)+'٪',card:v=>v>=100?'کامل':fa(100-v)+'٪ شفاف',radius:v=>v?fa(v)+' px':'پیش‌فرض'};
  function thumbOf(img){return './'+img.src+'-thumb.webp';}
  function bgTiles(){const L=look(),ps=A.bgPresets(),d=A.lookImg.day,n=A.lookImg.night;
    const tile=(id,inner,label,extra)=>`<button type="button" class="r17-bgt ${extra||''}" data-s="bg" data-v="${id}" aria-pressed="${L.bg===id}" aria-label="${esc(label)}">${inner}<span class="r17-bgt-lb">${esc(label)}</span></button>`;
    const pair=(a,b)=>`<span class="r17-bgt-img"><i style="background-image:url('${a}')"></i><i style="background-image:url('${b}')"></i></span>`;
    return `<div class="r17-bg-grid">${tile('default','<span class="r17-bgt-img r17-bgt-def"><i></i><i></i></span>','پیش‌فرض پیوسته')}${ps.map(p=>tile(p.id,pair(thumbOf(p.day),thumbOf(p.night)),p.name)).join('')}${tile('custom',d?pair(d.url,(L.split&&n?n:d).url):'<span class="r17-bgt-img r17-bgt-up"><i>📷</i></span>','عکس خودم','r17-bgt-custom')}</div>`;}
  function customHtml(){const L=look(),d=A.lookImg.day,n=A.lookImg.night;
    const row=(slot,label,rec)=>`<div class="r17-up-row"><span class="r17-up-th" ${rec?`style="background-image:url('${rec.url}')"`:''} aria-hidden="true">${rec?'':'🖼️'}</span><div class="r17-up-info"><b>${label}</b><small>${rec?`${fa(rec.w)}×${fa(rec.h)} · ${kb(rec.size)}`:'هنوز عکسی انتخاب نشده'}</small></div><label class="btn btn-soft btn-mini r17-file"><input type="file" accept="image/*" data-file="${slot}" hidden>${rec?'عوض کن':'انتخاب عکس'}</label>${rec?`<button type="button" class="btn btn-soft btn-mini r17-del" data-s="img-del" data-v="${slot}" aria-label="حذف ${label}">حذف</button>`:''}</div>`;
    return `<div class="r17-custom" ${L.bg==='custom'||d?'':'hidden'}><p class="helper">عکس فقط روی همین دستگاه می‌ماند (در حافظهٔ مرورگر) و همگام‌سازی نمی‌شود؛ خودکار کوچک و فشرده می‌شود (حدود ۱۲۸۰ پیکسل).</p>${row('day',L.split?'عکس حالت روشن':'عکس پس‌زمینه',d)}<button type="button" class="r17-switch" data-s="split" aria-pressed="${L.split}"><span class="hm-switch" data-on="${L.split}" aria-hidden="true"><i></i></span>عکس جدا برای حالت تاریک</button>${L.split?row('night','عکس حالت تاریک',n):''}${L.bg==='custom'&&!d?'<p class="r17-warn" role="status">روی این دستگاه عکسی نیست؛ تا انتخاب عکس، پس‌زمینهٔ پیش‌فرض نشان داده می‌شود.</p>':''}</div>`;}
  function sectionHtml(id){const L=look(),p=P();
    if(id==='bg') return `${bgTiles()}${customHtml()}<div class="r17-sliders">${slider('blur','مات کردن پس‌زمینه',0,24,1,L.blur,FMT.blur)}${slider('dim','کم‌رنگ / تیره کردن (خوانایی)',0,100,1,L.dim,FMT.dim,'پوشش خودکار بر اساس روشنی عکس تنظیم می‌شود؛ این‌جا کمش یا زیادش کن.')}</div><button type="button" class="btn btn-soft btn-mini r17-reset-adj" data-s="bg-adj-reset">↺ بازنشانی مات و تیرگی</button>`;
    if(id==='btn') return `<h4 class="r17-h">شکل</h4>${seg('btnShape',SHAPES,L.btnShape,'شکل دکمه‌ها')}<h4 class="r17-h">سبک</h4>${seg('btnStyle',STYLES,L.btnStyle,'سبک دکمه‌ها')}<h4 class="r17-h">اندازه</h4>${seg('btnSize',SIZES,L.btnSize,'اندازهٔ دکمه‌ها')}`;
    if(id==='card') return `<h4 class="r17-h">جنس کارت‌های تمرکز</h4><div class="deck-materials r17-mats" role="radiogroup" aria-label="جنس کارت">${A.DECK_MATERIALS.map(k=>`<button type="button" role="radio" data-s="material" data-v="${k}" data-material="${k}" aria-checked="${A.deckMaterial()===k}"><i class="deck-mat-swatch" aria-hidden="true"></i><span>${esc(A.deckMaterialName(k))}</span></button>`).join('')}</div><h4 class="r17-h">رنگ کارت‌های تمرکز</h4>${seg('tone',{auto:['هماهنگ','🌗'],day:['روشن','☀️'],night:['تیره','🌙']},A.deckTonePref(),'رنگ کارت')}<div class="r17-sliders">${slider('card','شفافیت کارت‌ها',35,100,1,L.card,FMT.card,'کارت‌های صفحه‌ها روی پس‌زمینه؛ ۱۰۰ یعنی کاملاً مات.')}${slider('radius','گردی گوشهٔ کارت‌ها',0,36,1,L.radius,FMT.radius,'صفر یعنی گردی پیش‌فرض همین تم.')}</div>`;
    if(id==='color') return `<div class="r17-acc" role="radiogroup" aria-label="رنگ‌بندی">${A.ACCENTS.map(k=>`<button type="button" role="radio" data-s="accent" data-v="${k}" aria-checked="${p.accent===k}"><i style="background:${(ACC[k]||['',''])[1]}" aria-hidden="true"></i><span>${(ACC[k]||[k])[0]}</span></button>`).join('')}</div><p class="helper">رنگ دکمه‌ها، نمودارها و حال‌وهوای کل برنامه. تم «ایران» قاب طلایی کارت‌ها را هم روشن می‌کند.</p>`;
    if(id==='sound'){const sets=window.PeyvasteSounds?.SETS||[['chime','زنگ بلورین','🔔']],M=window.PeyvasteMind,amb=M&&M.AMBIENTS?M.AMBIENTS:null,cur=A.deckSoundSet(),fin=A.finishSoundSet(),on=!!p.deckSound;
      const grid=(name,c)=>`<div class="sound-picker r17-sp" role="radiogroup">${sets.map(([sid,lb,ic])=>`<button type="button" class="sp-opt" role="radio" data-s="${name}" data-v="${sid}" aria-checked="${c===sid}"><span class="sp-ic" aria-hidden="true">${ic}</span><span class="sp-lb">${lb}</span><span class="sp-play" aria-hidden="true">▶</span></button>`).join('')}</div>`;
      return `<button type="button" class="r17-switch" data-s="deckSound" aria-pressed="${on}"><span class="hm-switch" data-on="${on}" aria-hidden="true"><i></i></span>صدای دکمه‌ها و ورق زدن ${on?'روشن':'خاموش'}</button><h4 class="r17-h">صدای دکمه‌ها و ورق زدن <small>(لمس = پخش نمونه)</small></h4>${grid('soundSet',cur)}<h4 class="r17-h">صدای پایان (همهٔ کارها انجام شد)</h4>${grid('finishSet',fin)}${amb?`<h4 class="r17-h">صدای پس‌زمینهٔ تنفس و آرامش</h4><div class="r17-seg r17-amb" role="radiogroup" aria-label="صدای پس‌زمینهٔ تنفس">${amb.map(([k,lb])=>`<button type="button" role="radio" data-s="ambient" data-v="${k}" aria-checked="${M.ambient()===k}">${esc(lb)}</button>`).join('')}</div>`:''}`;}
    if(id==='mode'){const m=themeMode(),tt=p.themeTime||{light:'06:00',dark:'18:00'};
      return `${seg('theme',{auto:['هماهنگ با گوشی','📱'],light:['روشن','☀️'],dark:['تاریک','🌙'],time:['بر اساس زمان','🕰️']},m,'حالت نمایش')}${m==='time'?`<div class="theme-time-row r17-time"><label class="theme-time-field"><span>☀️ روشن از</span><input type="time" data-tt="light" value="${esc(tt.light)}"></label><label class="theme-time-field"><span>🌙 تاریک از</span><input type="time" data-tt="dark" value="${esc(tt.dark)}"></label></div>`:''}<p class="helper">هر پیش‌زمینه یک جفت عکس دارد: یکی برای حالت روشن و یکی برای تاریک؛ با عوض شدن حالت، عکس هم عوض می‌شود.</p>`;}
    if(id==='mine'){const list=Array.isArray(p.lookSaved)?p.lookSaved:[];
      return `<p class="helper">ترکیب فعلی (پس‌زمینه، دکمه‌ها، کارت، رنگ، صدا و حالت) را با یک نام نگه دار و هر وقت خواستی برگرد. تا ۶ تم.</p><div class="r17-save-row"><input class="field" id="r17Name" maxlength="24" placeholder="نام تم، مثلاً «شب‌های آرام»" aria-label="نام تم"><button type="button" class="btn btn-soft btn-mini" data-s="mine-save" ${list.length>=6?'disabled':''}>نگه‌داشتن</button></div>${list.length?`<ul class="r17-mine">${list.map(t=>`<li><b>${esc(t.name)}</b><span><button type="button" class="btn btn-soft btn-mini" data-s="mine-apply" data-v="${esc(t.id)}">اعمال</button><button type="button" class="btn btn-soft btn-mini" data-s="mine-del" data-v="${esc(t.id)}" aria-label="حذف ${esc(t.name)}">حذف</button></span></li>`).join('')}</ul>`:'<p class="r17-empty">هنوز تمی نگه نداشته‌ای.</p>'}`;}
    return '';}
  function previewHtml(){return `<div class="r17-prev" aria-label="پیش‌نمایش زنده"><div class="r17-prev-bg" aria-hidden="true"></div><div class="r17-prev-in" aria-hidden="true"><div class="card r17-pv-card"><small>چهارشنبه · امروز</small><strong>امروز، یک قدم به جلو</strong><p>متن نمونه: یک قدم کوچک هم پیوستگی است.</p><div class="r17-pv-btns"><span class="btn btn-primary" role="presentation">انجام شد ✓</span><span class="btn btn-soft" role="presentation">بعداً</span></div></div><div class="deck-materials r17-pv-deck"><button type="button" tabindex="-1" data-material="${A.deckMaterial()}"><i class="deck-mat-swatch"></i><span>🃏 ${esc(A.deckMaterialName(A.deckMaterial()))}</span></button></div></div></div>`;}
  function html(){return `<div class="r17-studio-bg" aria-hidden="true"></div><div class="r17-shell"><div class="r17-sticky"><header class="r17-top"><button type="button" class="btn btn-soft btn-mini" data-s="cancel">انصراف</button><h2 id="r17T">🎨 شخصی‌سازی تم</h2><button type="button" class="btn btn-primary btn-mini" data-s="save">ذخیره</button></header>${previewHtml()}<nav class="r17-nav" aria-label="بخش‌ها">${SECTIONS.map(([id,ic,lb])=>`<button type="button" data-s="goto" data-v="${id}"><span aria-hidden="true">${ic}</span> ${lb}</button>`).join('')}</nav></div>
      <div class="r17-body">${SECTIONS.map(([id,ic,lb])=>`<section class="card card-pad r17-sec" id="r17-${id}" data-sec="${id}" aria-labelledby="r17h-${id}"><h3 id="r17h-${id}"><span aria-hidden="true">${ic}</span> ${lb}</h3><div class="r17-sec-body">${sectionHtml(id)}</div></section>`).join('')}
      <div class="r17-foot"><button type="button" class="btn btn-soft" data-s="reset">↺ بازنشانی همه به پیش‌فرض</button><p class="helper">«ذخیره» تغییرها را نگه می‌دارد و با همگام‌سازی به دستگاه‌های دیگرت هم می‌رود (جز عکس خودت). «انصراف» همه چیز را به حالت قبل برمی‌گرداند.</p></div></div></div><div class="r17-live" role="status" aria-live="polite"></div>`;}
  function rerender(id){const s=root&&root.querySelector(`[data-sec="${id}"] .r17-sec-body`);if(s)s.innerHTML=sectionHtml(id);}
  function paintState(){if(!root)return;const pv=root.querySelector('.r17-pv-deck button');if(pv){pv.dataset.material=A.deckMaterial();pv.querySelector('span').textContent='🃏 '+A.deckMaterialName(A.deckMaterial());}
    root.dataset.dark=String(A.themeIsDark());}
  function say(t){const l=root&&root.querySelector('.r17-live');if(l){l.textContent='';setTimeout(()=>{l.textContent=t;},30);}}
  function markRadio(btn){const g=btn.closest('[role=radiogroup]');if(g)g.querySelectorAll('[role=radio]').forEach(x=>x.setAttribute('aria-checked',String(x===btn)));}
  // ---------- image processing (client side: ≈1280px webp) ----------
  async function processImage(file){
    if(!file||!/^image\//.test(file.type||'image/'))throw new Error('type');if(file.size>40*1048576)throw new Error('big');
    let src;try{src=await createImageBitmap(file,{imageOrientation:'from-image'});}catch(e){src=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=fr.result;};fr.onerror=rej;fr.readAsDataURL(file);});}
    const w0=src.width||src.naturalWidth,h0=src.height||src.naturalHeight,k=Math.min(1,1280/Math.max(w0,h0)),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k));
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);try{src.close&&src.close();}catch(e){}
    const s=document.createElement('canvas');s.width=24;s.height=24;const sx=s.getContext('2d');sx.drawImage(c,0,0,24,24);const d=sx.getImageData(0,0,24,24).data;let L=0;for(let i=0;i<d.length;i+=4)L+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];const lum=+(L/(d.length/4)/255).toFixed(3);
    let blob=await new Promise(r=>c.toBlob(r,'image/webp',.82));if(!blob||blob.type!=='image/webp')blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
    if(!blob)throw new Error('enc');return {blob,w,h,lum,size:blob.size,at:Date.now()};}
  async function snapImgs(){if(imgSnap)return;await A.lookLoadImgs();imgSnap={day:A.lookImg.day?{...A.lookImg.day,url:undefined}:null,night:A.lookImg.night?{...A.lookImg.night,url:undefined}:null};}
  async function putImg(slot,rec){await snapImgs();imgChanged=true;try{if(rec)await A.lookIdbDo('put',slot,rec);else await A.lookIdbDo('del',slot);}catch(e){A.toast('ذخیرهٔ عکس روی این دستگاه ممکن نشد (حافظهٔ مرورگر).');return false;}await A.lookSetImg(slot,rec);return true;}
  async function onFile(input){const f=input.files&&input.files[0],slot=input.dataset.file;input.value='';if(!f||busy)return;busy=true;say('در حال آماده‌سازی عکس…');
    try{const rec=await processImage(f);if(await putImg(slot,rec)){const L=look();setLook({bg:'custom',...(slot==='night'?{split:true}:{})});if(L.bg!=='custom'&&P().look.card===undefined)setLook({card:88});rerender('bg');say('عکس گذاشته شد · '+kb(rec.size));}}
    catch(e){A.toast(e.message==='big'?'این عکس خیلی بزرگ است (بیش از ۴۰ مگابایت).':e.message==='type'?'فقط فایل تصویر.':'خواندن این عکس ممکن نشد؛ یک عکس JPG یا PNG دیگر امتحان کن.');}
    busy=false;}
  // ---------- actions ----------
  async function act(b){const s=b.dataset.s,v=b.dataset.v,p=P();A.haptic('light');
    if(s==='cancel')return close(false);if(s==='save')return close(true);
    if(s==='goto'){const t=root.querySelector('#r17-'+v);if(t){const sc=root.querySelector('.r17-shell');const off=root.querySelector('.r17-sticky').offsetHeight+8;sc.scrollTo({top:Math.max(0,(innerWidth>=980?t.offsetTop-12:t.offsetTop-off)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}return;}
    if(s==='bg'){if(v==='custom'){await A.lookLoadImgs();const L=look();setLook({bg:'custom'});rerender('bg');if(!A.lookImg.day)root.querySelector('[data-file="day"]')?.click();return;}const was=look().bg,pr=A.bgPresets().find(x=>x.id===v);setLook({bg:v,blur:pr&&Number.isFinite(pr.blur)?pr.blur:0,dim:pr&&Number.isFinite(pr.dim)?pr.dim:40});if(v!=='default'&&was==='default'&&(P().look.card===undefined))setLook({card:88});rerender('bg');say('پس‌زمینه: '+(b.getAttribute('aria-label')||v));return;}
    if(s==='split'){setLook({split:!look().split});rerender('bg');return;}
    if(s==='img-del'){if(await putImg(v,null)){if(v==='day'&&look().bg==='custom'&&!A.lookImg.night)setLook({bg:'default'});else live();rerender('bg');say('عکس حذف شد');}return;}
    if(s==='bg-adj-reset'){setLook({blur:0,dim:40});rerender('bg');return;}
    if(s==='btnShape'||s==='btnStyle'||s==='btnSize'){setLook({[s]:v});markRadio(b);return;}
    if(s==='material'&&A.DECK_MATERIALS.includes(v)){p.deckMaterial=v;markRadio(b);live();return;}
    if(s==='tone'&&A.DECK_TONES.includes(v)){p.deckTone=v;markRadio(b);live();return;}
    if(s==='accent'&&A.ACCENTS.includes(v)){if(v==='iran'&&p.accent!=='iran')p.accentBeforeIran=p.accent;p.accent=v;markRadio(b);live();return;}
    if(s==='theme'){if(v==='time')p.themeTime={...(p.themeTime||{light:'06:00',dark:'18:00'}),on:true},p.theme='auto';else{if(p.themeTime&&p.themeTime.on)p.themeTime={...p.themeTime,on:false};p.theme=v;}live();rerender('mode');root.querySelector(`[data-s="theme"][data-v="${v}"]`)?.focus();return;}
    if(s==='deckSound'){p.deckSound=!p.deckSound;rerender('sound');root.querySelector('[data-s="deckSound"]')?.focus();if(p.deckSound)A.play('next');return;}
    if(s==='soundSet'){p.soundSet=v;markRadio(b);A.play('next');return;}
    if(s==='finishSet'){p.finishSet=v;markRadio(b);A.play('finish');return;}
    if(s==='ambient'){const M=window.PeyvasteMind;if(!M)return;if(!ambChanged){ambSnap=M.ambient();ambChanged=true;}M.setAmbient(v);markRadio(b);M.ambPreview(v);return;}
    if(s==='mine-save'){const inp=root.querySelector('#r17Name'),name=(inp&&inp.value||'').trim().slice(0,24)||('تم '+fa((Array.isArray(p.lookSaved)?p.lookSaved.length:0)+1));const list=Array.isArray(p.lookSaved)?p.lookSaved.slice():[];if(list.length>=6)return;
      const snapP={};THEME_KEYS.forEach(k=>{if(p[k]!==undefined)snapP[k]=clone(p[k]);});list.push({id:'t'+Date.now().toString(36),name,at:Date.now(),p:snapP});p.lookSaved=list;rerender('mine');say('«'+name+'» نگه داشته شد');return;}
    if(s==='mine-apply'){const t=(p.lookSaved||[]).find(x=>x.id===v);if(!t)return;THEME_KEYS.forEach(k=>{if(t.p&&t.p[k]!==undefined)p[k]=clone(t.p[k]);});live();refreshAll();say('تم «'+t.name+'» اعمال شد');return;}
    if(s==='mine-del'){p.lookSaved=(p.lookSaved||[]).filter(x=>x.id!==v);rerender('mine');return;}
    if(s==='reset'){p.look={};p.theme='auto';if(p.themeTime)p.themeTime={...p.themeTime,on:false};p.accent='aurora';p.deckMaterial='water';p.deckTone='auto';p.soundSet='chime';p.finishSet='chime';live();refreshAll();say('همه چیز به پیش‌فرض برگشت');return;}
  }
  function refreshAll(){SECTIONS.forEach(([id])=>rerender(id));paintState();}
  let slT=0,slPend={};
  function onInput(e){const t=e.target;
    if(t.dataset.sl){const n=t.dataset.sl,v=Number(t.value);const o=root.querySelector(`[data-out="${n}"]`);if(o)o.textContent=FMT[n](v);if(n==='blur'&&e.type==='input'){const pv=root.querySelector('.r17-prev');if(pv)pv.style.setProperty('--pv-blur',v+'px');return;}if(n==='blur'){root.querySelector('.r17-prev')?.style.removeProperty('--pv-blur');}slPend[n]=v;if(!slT)slT=requestAnimationFrame(()=>{slT=0;const pt=slPend;slPend={};setLook(pt,true);});return;}
    if(t.dataset.tt&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t.value)){const p=P(),tt={...(p.themeTime||{on:true,light:'06:00',dark:'18:00'})};tt[t.dataset.tt==='dark'?'dark':'light']=t.value;p.themeTime=tt;live();}}
  function open(api,section){if(root)return;A=api;lastFocus=document.activeElement;const p=P();snap={};KEYS.forEach(k=>{snap[k]=clone(p[k]);});imgSnap=null;ambChanged=false;imgChanged=false;
    if(!document.querySelector('link[data-r17]')){/* css is in index.html; nothing to load */}
    root=document.createElement('div');root.className='r17-studio';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','r17T');
    A.lookLoadImgs().then(()=>{if(root)rerender('bg');});
    root.innerHTML=html();document.body.appendChild(root);document.documentElement.classList.add('r17-open');paintState();
    root.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b&&root.contains(b)&&!b.disabled){e.preventDefault();act(b);}});
    root.addEventListener('input',onInput);root.addEventListener('change',e=>{if(e.target.dataset.file)onFile(e.target);else onInput(e);});
    keyH=e=>{if(e.key==='Escape'){e.preventDefault();close(false);}else if(e.key==='Tab'){const f=[...root.querySelectorAll('button:not([disabled]):not([tabindex="-1"]),input:not([hidden]),label.r17-file')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}};
    document.addEventListener('keydown',keyH,true);
    setTimeout(()=>{(section&&root.querySelector(`[data-s="goto"][data-v="${section}"]`))?act(root.querySelector(`[data-s="goto"][data-v="${section}"]`)):root.querySelector('[data-s="cancel"]')?.focus();},60);}
  async function close(keep){if(!root)return;const p=P();
    if(!keep){KEYS.forEach(k=>{if(snap[k]===undefined)delete p[k];else p[k]=snap[k];});
      if(ambChanged&&window.PeyvasteMind){window.PeyvasteMind.setAmbient(ambSnap);}
      if(imgChanged&&imgSnap){for(const k of ['day','night']){const r=imgSnap[k];try{if(r)await A.lookIdbDo('put',k,{blob:r.blob,w:r.w,h:r.h,lum:r.lum,size:r.size,at:r.at});else await A.lookIdbDo('del',k);}catch(e){}await A.lookSetImg(k,r);}}}
    try{window.PeyvasteMind&&window.PeyvasteMind.ambStop();}catch(e){}
    document.removeEventListener('keydown',keyH,true);root.remove();root=null;document.documentElement.classList.remove('r17-open');
    A.applyLook(true);if(keep){A.persist();A.toast('تم ذخیره شد ✨');}A.render();
    try{(lastFocus&&lastFocus.isConnected?lastFocus:document.querySelector('[data-action="look-studio"]'))?.focus();}catch(e){}}
  window.PeyvasteStudio={open,close:()=>close(false),isOpen:()=>!!root};
})();
