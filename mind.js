/* Peyvaste 8.5.0 — «خودشناسی و آرامش»: تنفس آگاهانه، بازدید درون، خودشناسی.
   Full-screen page with its own light/dark look (independent of app themes). Data lives in db.mind via
   window.PeyvasteMindStore, merges by id/date in sync.js, works fully offline (no network, Web Audio only). */
(function(){
  'use strict';
  const D=window.PeyvasteMindData||{CATS:[],JOURNEYS:[],EMOTIONS:[],BODY:[],SLOTS:{},COMMON_TAGS:[]};
  const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\./g,'٫');
  const pad2=n=>String(n).padStart(2,'0');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const S=()=>window.PeyvasteMindStore;
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

  // ---------------- breathing patterns ----------------
  const PATTERNS={
    long:{label:'بازدم بلند',rhythm:'۴-۸',hint:'آرام‌کردن استرس',phases:[['inhale',4],['exhale',8]]},
    relax:{label:'خواب آرام',rhythm:'۴-۷-۸',hint:'پیش از خواب',phases:[['inhale',4],['hold',7],['exhale',8]]},
    box:{label:'جعبه‌ای',rhythm:'۴-۴-۴-۴',hint:'تمرکز و تعادل',phases:[['inhale',4],['hold',4],['exhale',4],['rest',4]]},
    wake:{label:'بیدارباش',rhythm:'۲-۲',hint:'انرژی صبحگاهی',phases:[['inhale',2],['exhale',2]]},
    coherent:{label:'هم‌نوا',rhythm:'۵٫۵-۵٫۵',hint:'هماهنگی قلب و نفس',phases:[['inhale',5.5],['exhale',5.5]]},
    calm:{label:'ساده',rhythm:'۵-۵',hint:'ریتم یکنواخت و آرام',phases:[['inhale',5],['exhale',5]]}
  };
  const INTENTS=[['stress','استرس','long'],['sleep','خواب','relax'],['focus','تمرکز','box'],['energy','انرژی','wake']];
  const PHASE={inhale:'دم',hold:'نگه دار',exhale:'بازدم',rest:'مکث'};
  const PHASE_HINT={inhale:'آرام از بینی هوا را به درون بکش',hold:'نفس را نرم نگه دار',exhale:'آهسته و کامل رها کن',rest:'بی‌حرکت، کمی بمان'};
  const AMBIENTS=[['none','بدون صدا'],['rain','باران'],['forest','جنگل'],['sea','دریا'],['stream','جویبار'],['fire','آتش هیزم'],['night','شب و جیرجیرک'],['wind','باد و زنگوله']];
  const MINUTES=[1,3,5,10];
  const MOOD_L=['خیلی گرفته','گرفته','معمولی','خوب','عالی'];
  const ENERGY_L=['ته‌کشیده','کم','متوسط','خوب','سرشار'];
  const BODY_LV=['بدون تنش','تنش کم','تنش متوسط','تنش زیاد'];
  const LEGACY_NOTE={body:'بدنم چه حسی دارد؟',mind:'چه چیزی ذهنم را مشغول کرده است؟'};

  const st={bodyView:'front',open:false,tab:'breath',sub:{breath:'practice',check:'now',self:'today'},bOff:0,bDay:null,cOff:0,cQ:'',cLimit:20,slot:null,range:'week',journey:null,archQ:'',archTag:'',delArm:null,layer:null,lastFocus:null,pending:{},pendT:0,
    br:{running:false,paused:false,raf:0,total:0,endAt:0,remain:0,idx:0,kind:'',pStart:0,pDur:0,pElapsed:0,min:3,open:.32}};
  // 8.5.3: «روش‌ها» (methods.js) — created lazily with the helpers it needs
  // r10: the 40-method library (~100 KB) is no longer parsed at app start; it loads in the
  // background once the app is idle, or right away when the mind page opens.
  let muLoading=null;
  function loadMethods(){
    if(window.PeyvasteMethodsUI) return Promise.resolve(true);
    if(muLoading) return muLoading;
    const add=src=>new Promise(res=>{ const sc=document.createElement('script'); sc.src=src; sc.async=false; sc.onload=()=>res(true); sc.onerror=()=>res(false); document.head.appendChild(sc); });
    muLoading=(window.PeyvasteMethodsData?Promise.resolve(true):add('./methods-data.js?v=8.6.0-r11-1')).then(()=>add('./methods.js?v=8.6.0-r11-1')).then(ok=>{
      if(window.PeyvasteMethodsUI){ if(!st.mu) st.mu=undefined; const ae=document.activeElement; if(st.open&&st.layer&&st.tab==='self'&&!(ae&&st.layer.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName))) paint(); }
      else muLoading=null;
      return ok;
    });
    return muLoading;
  }
  (window.requestIdleCallback||(f=>setTimeout(f,2500)))(()=>loadMethods(),{timeout:6000});
  function MU(){ if(st.mu===undefined||(st.mu===null&&window.PeyvasteMethodsUI)) st.mu=window.PeyvasteMethodsUI?window.PeyvasteMethodsUI({esc,fa,seg,store,save,today,label,uid,st,paint:f=>paint(f),flush:()=>flush(),addDays,dayNum,shortDay,
      AMBIENTS,ambStart:k=>ambStart(k),ambStop:f=>ambStop(f),softTone:k=>softTone(k),vibrate:p=>vibrate(p)}):null; return st.mu; }
  const store=()=>{ const s=S(); const m=s?s.get():{}; return m&&typeof m==='object'?m:{}; };
  const save=fn=>S()?.save(fn);
  const prefs=()=>store().prefs||{};
  const today=()=>S().today();
  const label=k=>S().label(k);
  function addDays(k,n){ const d=new Date(k+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
  function dayNum(k){ return Math.floor(new Date(k+'T12:00:00Z').getTime()/864e5); }
  function reduced(){ return document.documentElement.dataset.reduceMotion==='true'||matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function slotNow(){ const h=new Date().getHours(); return h>=4&&h<12?'morning':h>=12&&h<18?'noon':'night'; }
  function slotOf(ts){ if(!ts) return 'night'; const h=new Date(ts).getHours(); return h>=4&&h<12?'morning':h>=12&&h<18?'noon':'night'; }
  const persianFmt=(()=>{ try{ const m=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{month:'long',timeZone:'UTC'}), y=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric',timeZone:'UTC'}); return {format:d=>m.format(d)+' '+y.format(d).replace(/[^۰-۹0-9]/g,'')}; }catch(e){ return null; } })();
  const monthKey=k=>persianFmt?persianFmt.format(new Date(k+'T12:00:00Z')):k.slice(0,7);
  const SD_FMT={};
  const shortDay=(k,mode)=>{ try{ const w=mode==='week'?'week':'day'; const f=SD_FMT[w]||(SD_FMT[w]=new Intl.DateTimeFormat('fa-IR-u-ca-persian',w==='week'?{weekday:'narrow',timeZone:'UTC'}:{day:'numeric',timeZone:'UTC'})); return f.format(new Date(k+'T12:00:00Z')); }catch(e){ return fa(k.slice(8)); } };
  const themePref=()=>{ const t=prefs().theme; return t==='light'||t==='dark'?t:'auto'; };
  const theme=()=>{ const t=themePref(); return t!=='auto'?t:(S()?.appDark?.()?'dark':'light'); };
  const THEME_L={auto:'خودکار',light:'روشن',dark:'تیره'};
  const canVib=()=>typeof navigator.vibrate==='function';
  const NOVIB_NOTE='این دستگاه از لرزش پشتیبانی نمی‌کند (مثل آیفون)؛ در حالت «فقط لرزش» به‌جای آن نوای بسیار آرام و نبض ملایم نور صفحه راهنمای نفس است.';
  const EYES_NOTE='حالت چشم‌بسته: بی‌صدا، فقط با لرزش گوشی. دم: لرزش‌های کوتاه پشت‌سرهم · بازدم: یک لرزش بلند.';

  // ---------------- migration of round-5 test data (kept in place; copied into the new records) ----------------
  function migrate(){
    const m=store(); const need=[];
    for(const [d,c] of Object.entries(m.checkins||{})){ if(c&&typeof c==='object'){ const id=d+'|'+slotOf(c.at); if(!(m.checks||{})[id]) need.push(['c',d,c,id]); } }
    for(const [d,a] of Object.entries(m.answers||{})){ if(a&&a.text&&!(m.entries||{})['a-'+d]) need.push(['a',d,a]); }
    const L=D.BODY_LEGACY||{}, oldBody=Object.values(m.checks||{}).filter(c=>c&&c.body&&Object.keys(c.body).some(k=>L[k]));
    if(!need.length&&m.v>=3&&!oldBody.length) return;
    save(x=>{ x.v=3; x.checks=x.checks||{}; x.entries=x.entries||{};
      for(const c of Object.values(x.checks)) if(c&&c.body&&Object.keys(c.body).some(k=>L[k])) c.body=normBody(c.body);
      for(const [t,d,o,id] of need){
        if(t==='c'){ const n={...(o.notes||{})}; const thanks=n.thanks||''; delete n.thanks;
          x.checks[id]={id,date:d,slot:id.split('|')[1],mood:o.mood,energy:o.energy,notes:n,grat:[thanks,'',''],body:{},at:o.at||1,legacy:1}; }
        else x.entries['a-'+d]={id:'a-'+d,date:d,cat:'daily',q:o.q||'',text:o.text,tags:[],at:o.at||1,legacy:1};
      } });
  }

  // ---------------- derived data ----------------
  function sessions(){ return Object.values(store().sessions||{}).filter(x=>x&&!x.del&&x.date); }
  // 8.6.0: timed meditations from «روش‌ها» (5 ذهن‌آگاهی، 39 مراقبهٔ متمرکز، 40 مهرورزی) count as mindfulness minutes.
  // They live only in entries (never as breathing sessions), so nothing is counted twice; lists mark the source.
  const MED_IDS=[5,39,40];
  function meds(){ return Object.values(store().entries||{}).filter(e=>e&&!e.del&&e.cat==='method'&&MED_IDS.includes(Number(e.mid))&&e.date&&e.data&&e.data.timer&&Number(e.data.timer.sec)>0); }
  function medMinutes(from,to){ let s=0; for(const e of meds()) if(e.date>=from&&e.date<=to) s+=Number(e.data.timer.sec)||0; return Math.round(s/60); }
  function breathDays(){ const set=new Set(sessions().map(x=>x.date)); for(const e of meds()) set.add(e.date); for(const [d,v] of Object.entries(store().breath||{})) if(Number(v)>0) set.add(d); return set; }
  function breathMinutes(from,to){ let s=0; for(const x of sessions()) if(x.date>=from&&x.date<=to) s+=x.sec||0; let min=s/60; for(const [d,v] of Object.entries(store().breath||{})) if(d>=from&&d<=to&&!sessions().some(x=>x.date===d)) min+=Number(v)||0; return Math.round(min); }
  function streak(){ const set=breathDays(); let k=today(), n=0; if(!set.has(k)) k=addDays(k,-1); while(set.has(k)){ n++; k=addDays(k,-1); } return n; }
  function checks(){ return Object.values(store().checks||{}).filter(x=>x&&!x.del&&x.date); }
  function dayAvg(d){ const xs=checks().filter(x=>x.date===d); const avg=f=>{ const v=xs.map(x=>x[f]).filter(n=>n>=1&&n<=5); return v.length?v.reduce((a,b)=>a+b,0)/v.length:null; }; return {mood:avg('mood'),energy:avg('energy')}; }
  function entries(){ return Object.values(store().entries||{}).filter(x=>x&&!x.del&&x.text&&x.text.trim()); }
  function bankAll(){ const out=[]; const max=Math.max(0,...D.CATS.map(c=>c.q.length)); for(let i=0;i<max;i++) for(const c of D.CATS) if(c.q[i]) out.push({cat:c.id,i}); return out; }
  function todayQ(){ const cat=prefs().cat&&D.CATS.some(c=>c.id===prefs().cat)?prefs().cat:'all'; const bank=cat==='all'?bankAll():D.CATS.find(c=>c.id===cat).q.map((_,i)=>({cat,i}));
    const k=today(), shift=Number((store().qShift||{})[k])||0; const pick=bank[((dayNum(k)+shift)%bank.length+bank.length)%bank.length];
    const c=D.CATS.find(x=>x.id===pick.cat); return {cat:pick.cat,i:pick.i,qid:pick.cat+'-'+pick.i,q:c.q[pick.i],catLabel:c.label,sel:cat}; }

  // ---------------- small render helpers ----------------
  const ICON={
    back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    auto:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    breath:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    check:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="3.2" fill="currentColor" opacity=".55"/></svg>',
    self:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19c-4-1.5-6.5-4.5-6.5-8 2.4.2 4.6 1.3 6.5 3.4 1.9-2.1 4.1-3.2 6.5-3.4 0 3.5-2.5 6.5-6.5 8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 14.4c-1.2-1.6-1.8-3.4-1.8-5.3 0-1.4.6-2.8 1.8-4.1 1.2 1.3 1.8 2.7 1.8 4.1 0 1.9-.6 3.7-1.8 5.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  };
  const seg=(name,items,cur,aria,cls='')=>`<div class="mx-seg ${cls}" role="radiogroup" aria-label="${esc(aria)}">${items.map(([v,l,extra])=>`<button type="button" role="radio" aria-checked="${String(cur)===String(v)}" data-mind="${name}" data-value="${esc(v)}">${extra||''}<span>${esc(l)}</span></button>`).join('')}</div>`;
  const saved=(on)=>`<p class="mx-saved" id="mindSaved" aria-live="polite">${on?'<span class="mx-dot" aria-hidden="true"></span>ذخیره شد':''}</p>`;

  // ---------------- lotus ----------------
  const PETALS=[ // layer, angle at full bloom, length, width
    ...[-84,-58,-30,30,58,84].map(a=>['b',a,74,26]),
    ...[-44,-16,16,44].map(a=>['m',a,82,26]),
    ...[-12,0,12].map(a=>['f',a,64,22])
  ];
  function petalPath(L,W){ return `M0 0C${-W} ${-L*.32} ${-W*.78} ${-L*.78} 0 ${-L}C${W*.78} ${-L*.78} ${W} ${-L*.32} 0 0Z`; }
  function lotusSvg(){
    return `<svg class="lotus" viewBox="0 36 240 160" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="lgGlow" cx="50%" cy="55%" r="50%"><stop offset="0" class="lg-glow-a"/><stop offset="1" class="lg-glow-b"/></radialGradient>
        <linearGradient id="lgB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" class="lg-b1"/><stop offset="1" class="lg-b2"/></linearGradient>
        <linearGradient id="lgM" x1="0" y1="1" x2="0" y2="0"><stop offset="0" class="lg-m1"/><stop offset="1" class="lg-m2"/></linearGradient>
        <linearGradient id="lgF" x1="0" y1="1" x2="0" y2="0"><stop offset="0" class="lg-f1"/><stop offset="1" class="lg-f2"/></linearGradient>
      </defs>
      <circle class="l-glow" cx="120" cy="112" r="96" fill="url(#lgGlow)"/>
      <ellipse class="l-ripple" cx="120" cy="170" rx="96" ry="11"/><ellipse class="l-ripple r2" cx="120" cy="170" rx="64" ry="7"/>
      <path class="l-leaf" d="M120 168c-30-2-62-6-84 2 18 10 56 10 84-2z"/><path class="l-leaf" d="M120 168c30-2 62-6 84 2-18 10-56 10-84-2z"/>
      <g class="l-petals">${PETALS.map(([ly,a,L,W],i)=>`<path class="l-p l-${ly}" data-a="${a}" data-i="${i}" d="${petalPath(L,W)}" fill="url(#lg${ly.toUpperCase()})" transform="translate(120 162)"/>`).join('')}</g>
      <circle class="l-core" cx="120" cy="150" r="7"/>
    </svg>`;
  }
  function setLotus(open){
    const L=st.layer; if(!L) return; st.br.open=open;
    L.style.setProperty('--br',open.toFixed(3));
    const ps=L.querySelectorAll('.l-p'); if(!ps.length) return;
    ps.forEach(p=>{ const a=+p.dataset.a, ly=p.classList.contains('l-b')?1:p.classList.contains('l-m')?.82:.6;
      const ang=a*(.1+.9*open)*ly+(a?0:0), sc=(.84+.2*open);
      p.setAttribute('transform',`translate(120 ${162-6*open}) rotate(${ang.toFixed(2)}) scale(${sc.toFixed(3)} ${(.92+.12*open).toFixed(3)})`); });
    const core=L.querySelector('.l-core'); if(core) core.setAttribute('r',(5+5*open).toFixed(2));
  }

  // ---------------- BREATH ----------------
  function breathHtml(){
    if(st.sub.breath==='history') return `<section class="mx-pane" id="mindPaneBreath" role="tabpanel" aria-labelledby="mindTab-breath"><div class="mx-subnav">${seg('sub-breath',[['practice','تمرین'],['history','تاریخچه']],'history','نمای تنفس')}</div>${breathHistHtml()}</section>`;
    const p=prefs(), pat=PATTERNS[p.pattern]?p.pattern:'long', min=MINUTES.includes(p.minutes)?p.minutes:3, amb=AMBIENTS.some(a=>a[0]===p.ambient)?p.ambient:'none';
    const vol=typeof p.volume==='number'?p.volume:.45, intent=p.intent||'';
    const set=breathDays(), k=today(), wkB=breathMinutes(addDays(k,-6),k), wkM=medMinutes(addDays(k,-6),k), wk=wkB+wkM, sk=streak();
    const dots=[...Array(7)].map((_,i)=>{ const d=addDays(k,i-6); return `<span class="mx-wdot ${set.has(d)?'on':''} ${d===k?'today':''}" title="${esc(label(d))}"><i></i><small>${esc(shortDay(d,'week'))}</small></span>`; }).join('');
    const suggest=INTENTS.find(x=>x[0]===intent);
    const bnav=`<div class="mx-subnav">${seg('sub-breath',[['practice','تمرین'],['history','تاریخچه']],'practice','نمای تنفس')}</div>`;
    return `<section class="mx-pane" id="mindPaneBreath" role="tabpanel" aria-labelledby="mindTab-breath">${bnav}
     <div class="mx-breath-grid">
      <div class="mx-card mx-stage-card">
        <div class="mx-intents"><span class="mx-label" id="lbIntent">امروز برای چه نفس می‌کشی؟</span>${seg('intent',INTENTS.map(([v,l])=>[v,l]),intent,'نیت این تمرین','mx-chips')}
          <p class="mx-suggest">${suggest?`پیشنهاد: <b>${esc(PATTERNS[suggest[2]].label)}</b> <span dir="ltr" class="mx-ltr">${PATTERNS[suggest[2]].rhythm}</span>`:'&nbsp;'}</p></div>
        <div class="br-stage" data-phase="">${lotusSvg()}</div>
        <div class="br-read"><strong id="brPhase">آماده‌ای؟</strong><span class="br-sec" id="brSec" aria-hidden="true"></span></div>
        <p class="br-meta"><span>${esc(PATTERNS[pat].label)} · <span class="mx-ltr" dir="ltr">${PATTERNS[pat].rhythm}</span></span><span class="br-time" id="brTime" dir="ltr" aria-label="زمان باقی‌مانده">${fa(pad2(min))}:${fa('00')}</span></p>
        <p class="br-hint" id="brHint" aria-live="polite">${esc(PATTERNS[pat].hint)}</p>
        <div class="br-actions"><button type="button" class="mx-primary" data-mind="br-start" id="brStart">شروع</button><button type="button" class="mx-ghost" data-mind="br-stop" id="brStop" disabled>پایان</button></div>
      </div>
      <div class="mx-side">
        <div class="mx-card mx-stats" aria-label="آمار تنفس">
          <div class="mx-stat"><strong>${fa(sk)}</strong><span>روز پیاپی</span></div>
          <div class="mx-stat" title="${wkM?`تنفس ${fa(wkB)} · مراقبه ${fa(wkM)} دقیقه`:''}"><strong>${fa(wk)}</strong><span>دقیقه در ۷ روز${wkM?' (با مراقبه)':''}</span></div>
          <div class="mx-stat"><strong>${fa(sessions().length)}</strong><span>جلسه</span></div>
          <div class="mx-week" aria-hidden="true">${dots}</div>
        </div>
        <div class="mx-card">
          <span class="mx-label">الگوی تنفس</span>
          <div class="mx-patterns" role="radiogroup" aria-label="الگوی تنفس">${Object.entries(PATTERNS).map(([v,o])=>`<button type="button" role="radio" aria-checked="${pat===v}" data-mind="pattern" data-value="${v}"><b>${esc(o.label)}</b><span class="mx-ltr" dir="ltr">${o.rhythm}</span><small>${esc(o.hint)}</small></button>`).join('')}</div>
          <span class="mx-label">مدت</span>${seg('minutes',MINUTES.map(m=>[m,fa(m)+' دقیقه']),min,'مدت تمرین')}
          <span class="mx-label">صدای پس‌زمینه</span>${seg('ambient',AMBIENTS,amb,'صدای پس‌زمینه')}
          <label class="mx-range"><span>بلندی صدا</span><input type="range" min="0" max="1" step="0.05" value="${vol}" data-mind-vol aria-label="بلندی صدای پس‌زمینه"></label>
          <div class="mx-toggles">
            <button type="button" class="mx-toggle" data-mind="cue" aria-pressed="${p.cue!==false}"><i></i>نشانهٔ صوتی</button>
            <button type="button" class="mx-toggle" data-mind="vibrate" aria-pressed="${canVib()&&p.vibrate===true}" ${canVib()?'':'disabled aria-describedby="mxNoVib" title="این دستگاه از لرزش پشتیبانی نمی‌کند"'}><i></i>لرزش</button>
            <button type="button" class="mx-toggle" data-mind="haptic" aria-pressed="${p.hapticOnly===true}"><i></i>فقط لرزش</button>
          </div>
          ${canVib()?'':`<p class="mx-note mx-novib" id="mxNoVib" role="note"><span aria-hidden="true">◌</span> ${NOVIB_NOTE}</p>`}<p class="mx-note">${p.hapticOnly&&canVib()?EYES_NOTE:p.hapticOnly?'حالت چشم‌بسته روشن است: چشم‌ها را ببند و با نوای نرم و نبض نور نفس بکش.':(window.PeyvasteSound&&!window.PeyvasteSound.enabled()&&p.cue!==false?'صدای برنامه خاموش است، نشانه‌های صوتی پخش نمی‌شوند؛ صدای پس‌زمینه جداست.':'صدای پس‌زمینه بدون اینترنت ساخته می‌شود.')}</p>
        </div>
      </div>
     </div>
    </section>`;
  }
  function brEls(){ const L=st.layer; if(!L||!L.querySelector('.br-stage')) return null; return {stage:L.querySelector('.br-stage'),phase:L.querySelector('#brPhase'),sec:L.querySelector('#brSec'),time:L.querySelector('#brTime'),hint:L.querySelector('#brHint'),start:L.querySelector('#brStart'),stop:L.querySelector('#brStop')}; }
  function pattern(){ return PATTERNS[prefs().pattern]||PATTERNS.long; }
  function fmtTime(ms){ const t=Math.max(0,Math.ceil(ms/1000)); return `${fa(pad2(Math.floor(t/60)))}:${fa(pad2(t%60))}`; }
  function vibrate(p){ if(typeof navigator.vibrate==='function'){ try{ navigator.vibrate(p); }catch(e){} } }
  function cue(kind){
    const p=prefs();
    if(p.hapticOnly){ if(canVib()) vibrate(kind==='inhale'?[40,70,40,70,40]:kind==='exhale'?[260]:[25]); else softTone(kind); return; }
    if(p.cue!==false) window.PeyvasteSound?.play(kind);
    if(p.vibrate===true) vibrate(kind==='inhale'?[18]:kind==='exhale'?[10,60,10]:[8]);
  }
  // 8.5.1: eyes-closed cue for devices without vibration (iOS): a very soft, low sine — rising on inhale, steady on hold, falling on exhale.
  function softTone(kind){
    const ctx=actx(); if(!ctx) return; const t=ctx.currentTime+.02;
    const spec={inhale:[196,294,1.1],hold:[247,247,.5],exhale:[294,175,1.3],rest:[175,175,.35]}[kind]||[220,220,.4];
    const o=ctx.createOscillator(), g=gainN(ctx,0), f=filt(ctx,'lowpass',900); o.type='sine';
    o.frequency.setValueAtTime(spec[0],t); o.frequency.exponentialRampToValueAtTime(spec[1],t+spec[2]);
    const peak=kind==='rest'?.025:.05; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(peak,t+Math.min(.25,spec[2]/3)); g.gain.setValueAtTime(peak,t+spec[2]*.6); g.gain.exponentialRampToValueAtTime(.0005,t+spec[2]+.25);
    o.connect(f).connect(g).connect(ctx.destination); o.start(t); o.stop(t+spec[2]+.3);
  }
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  function enterPhase(at){
    const b=st.br, ph=pattern().phases; let guard=0;
    while(guard++<8){ const [kind,sec]=ph[b.idx%ph.length]; if(sec>0){ b.kind=kind; b.pDur=sec*1000; b.pStart=at; break; } b.idx++; }
    const E=brEls(); if(!E) return;
    E.phase.textContent=PHASE[b.kind]; E.hint.textContent=PHASE_HINT[b.kind]; E.stage.dataset.phase=b.kind;
    if(reduced()) setLotus(b.kind==='inhale'||b.kind==='hold'?1:.3);
    cue(b.kind);
  }
  function loop(){
    const b=st.br; if(!b.running) return; const E=brEls(); if(!E){ return; }
    const now=performance.now(); let t=now-b.pStart;
    if(t>=b.pDur){ const nextStart=b.pStart+b.pDur; b.idx++; const len=pattern().phases.length;
      if(b.idx%len===0&&now>=b.endAt){ brFinish(true); return; } enterPhase(nextStart); t=now-b.pStart; }
    const x=Math.min(1,Math.max(0,t/b.pDur));
    if(!reduced()){ const o=b.kind==='inhale'?ease(x):b.kind==='exhale'?1-ease(x):b.kind==='hold'?1:0; setLotus(.08+.92*o); }
    E.sec.textContent=fa(Math.max(1,Math.ceil((b.pDur-t)/1000)));
    E.time.textContent=fmtTime(b.endAt-now);
    b.raf=requestAnimationFrame(loop);
  }
  function brStart(){
    const b=st.br, E=brEls(); if(!E) return;
    if(b.running){ brPause(); return; }
    const now=performance.now();
    if(b.paused){ b.running=true; b.paused=false; b.endAt=now+b.remain; b.pStart=now-b.pElapsed; E.start.textContent='مکث'; st.layer.classList.add('is-breathing'); eyes(); ambStart(); b.raf=requestAnimationFrame(loop); return; }
    const min=MINUTES.includes(prefs().minutes)?prefs().minutes:3;
    Object.assign(b,{running:true,paused:false,idx:0,min,total:min*60000,endAt:now+min*60000});
    E.start.textContent='مکث'; E.stop.disabled=false; st.layer.classList.add('is-breathing'); eyes();
    enterPhase(now); ambStart(); b.raf=requestAnimationFrame(loop);
  }
  function brPause(){
    const b=st.br; if(!b.running) return; const now=performance.now();
    b.running=false; b.paused=true; b.remain=Math.max(0,b.endAt-now); b.pElapsed=now-b.pStart; cancelAnimationFrame(b.raf); ambStop(.8);
    st.layer?.classList.remove('is-breathing','is-eyes');
    const E=brEls(); if(!E) return; E.start.textContent='ادامه'; E.phase.textContent='مکث'; E.hint.textContent='هر وقت آماده بودی ادامه بده';
  }
  function brFinish(completed){
    const b=st.br; const was=b.running||b.paused; cancelAnimationFrame(b.raf); ambStop(completed?2.5:.6);
    const elapsed=was?(completed?b.total:Math.max(0,b.total-(b.running?Math.max(0,b.endAt-performance.now()):b.remain))):0;
    b.running=false; b.paused=false;
    if(was&&elapsed>=20000){ const id=uid(), k=today(), pat=prefs().pattern&&PATTERNS[prefs().pattern]?prefs().pattern:'long';
      save(m=>{ m.sessions=m.sessions||{}; m.sessions[id]={id,date:k,pattern:pat,intent:prefs().intent||'',sec:Math.round(elapsed/1000),full:!!completed,at:Date.now()}; }); }
    if(completed){ if(!prefs().hapticOnly&&prefs().cue!==false) window.PeyvasteSound?.play('finish'); vibrate(prefs().hapticOnly||prefs().vibrate?[30,90,30]:0); }
    const L=st.layer; L?.classList.remove('is-breathing','is-eyes');
    const E=brEls(); if(!E) return;
    if(completed||(was&&elapsed>=20000)){ paint(); const E2=brEls(); if(E2){ E2.phase.textContent=completed?'آفرین':'ثبت شد'; E2.hint.textContent=completed?'چند نفس آزاد بکش و آرام به روزت برگرد.':'تمرین کوتاهت ثبت شد.'; E2.start.focus({preventScroll:true}); } return; }
    E.stage.dataset.phase=''; setLotus(.42); E.start.textContent='شروع'; E.stop.disabled=true; E.sec.textContent='';
    E.phase.textContent='آماده‌ای؟'; E.time.textContent=fmtTime((MINUTES.includes(prefs().minutes)?prefs().minutes:3)*60000); E.hint.textContent=was?'تمرین متوقف شد.':pattern().hint;
  }
  function eyes(){ st.layer?.classList.toggle('is-eyes',!!prefs().hapticOnly&&st.br.running); }

  // ---------------- ambient (Web Audio, synthesized; no files, works offline) ----------------
  const amb={ctx:null,master:null,nodes:[],timers:[],kind:'none',stopT:0};
  function actx(){ try{ if(!amb.ctx){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null; amb.ctx=new AC(); } if(amb.ctx.state==='suspended') amb.ctx.resume(); return amb.ctx; }catch(e){ return null; } }
  function noise(ctx,type,sec=4){ const n=Math.floor(ctx.sampleRate*sec), buf=ctx.createBuffer(1,n,ctx.sampleRate), d=buf.getChannelData(0); let b0=0,b1=0,b2=0,last=0;
    for(let i=0;i<n;i++){ const w=Math.random()*2-1;
      if(type==='pink'){ b0=.99765*b0+w*.099046; b1=.963*b1+w*.2965164; b2=.57*b2+w*1.0526913; d[i]=(b0+b1+b2+w*.1848)*.16; }
      else if(type==='brown'){ last=(last+.02*w)/1.02; d[i]=last*3.2; } else d[i]=w*.5; }
    return buf; }
  function src(ctx,buf){ const s=ctx.createBufferSource(); s.buffer=buf; s.loop=true; s.start(); amb.nodes.push(s); return s; }
  function filt(ctx,type,f,q){ const x=ctx.createBiquadFilter(); x.type=type; x.frequency.value=f; if(q) x.Q.value=q; return x; }
  function gainN(ctx,v){ const g=ctx.createGain(); g.gain.value=v; return g; }
  function lfo(ctx,target,rate,depth){ const o=ctx.createOscillator(), g=gainN(ctx,depth); o.frequency.value=rate; o.connect(g).connect(target); o.start(); amb.nodes.push(o); }
  function chain(...n){ for(let i=0;i<n.length-1;i++) n[i].connect(n[i+1]); return n[n.length-1]; }
  function ambBuild(kind){
    const ctx=amb.ctx, out=amb.master;
    if(kind==='rain'){
      chain(src(ctx,noise(ctx,'white')),filt(ctx,'highpass',500),filt(ctx,'lowpass',6500),gainN(ctx,.32),out);
      chain(src(ctx,noise(ctx,'pink')),filt(ctx,'lowpass',1400),gainN(ctx,.38),out);
      const drop=()=>{ if(amb.kind!=='rain') return; const t=ctx.currentTime, s=ctx.createBufferSource(); s.buffer=amb.dropBuf||(amb.dropBuf=noise(ctx,'white',.08));
        const f=filt(ctx,'bandpass',2200+Math.random()*3800,6), g=gainN(ctx,0); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.05+Math.random()*.09,t+.004); g.gain.exponentialRampToValueAtTime(.0005,t+.06);
        chain(s,f,g,out); s.start(t); s.stop(t+.08); amb.timers.push(setTimeout(drop,35+Math.random()*140)); };
      drop();
    } else if(kind==='sea'){
      const g1=gainN(ctx,.55); chain(src(ctx,noise(ctx,'brown',6)),filt(ctx,'lowpass',650),g1,out); lfo(ctx,g1.gain,.085,.42);
      const g2=gainN(ctx,.12); chain(src(ctx,noise(ctx,'white')),filt(ctx,'highpass',1600),filt(ctx,'lowpass',5200),g2,out); lfo(ctx,g2.gain,.085,.1);
    } else if(kind==='forest'){
      const g1=gainN(ctx,.26); chain(src(ctx,noise(ctx,'pink',6)),filt(ctx,'lowpass',900),g1,out); lfo(ctx,g1.gain,.05,.12);
      const bird=()=>{ if(amb.kind!=='forest') return; const n=2+Math.floor(Math.random()*3), base=2600+Math.random()*1700, t0=ctx.currentTime+.05;
        for(let i=0;i<n;i++){ const t=t0+i*(.11+Math.random()*.06), o=ctx.createOscillator(), g=gainN(ctx,0); o.type='sine';
          o.frequency.setValueAtTime(base*(1+Math.random()*.08),t); o.frequency.exponentialRampToValueAtTime(base*(Math.random()<.5?1.35:.72),t+.09);
          g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.045,t+.015); g.gain.exponentialRampToValueAtTime(.0004,t+.1); o.connect(g).connect(out); o.start(t); o.stop(t+.12); }
        amb.timers.push(setTimeout(bird,2200+Math.random()*5200)); };
      amb.timers.push(setTimeout(bird,900));
    } else if(kind==='stream'){
      const g1=gainN(ctx,.22); chain(src(ctx,noise(ctx,'pink',6)),filt(ctx,'bandpass',1100,.7),g1,out); lfo(ctx,g1.gain,.33,.05);
      const g2=gainN(ctx,.1); chain(src(ctx,noise(ctx,'white')),filt(ctx,'highpass',2500),filt(ctx,'lowpass',7000),g2,out); lfo(ctx,g2.gain,.21,.04);
      const bub=()=>{ if(amb.kind!=='stream') return; const t=ctx.currentTime+.02, o=ctx.createOscillator(), g=gainN(ctx,0), f=500+Math.random()*900; o.type='sine';
        o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*1.8,t+.05); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.02+Math.random()*.02,t+.008); g.gain.exponentialRampToValueAtTime(.0004,t+.06);
        o.connect(g).connect(out); o.start(t); o.stop(t+.08); amb.timers.push(setTimeout(bub,90+Math.random()*420)); };
      bub();
    } else if(kind==='fire'){
      const g1=gainN(ctx,.34); chain(src(ctx,noise(ctx,'brown',6)),filt(ctx,'lowpass',420),g1,out); lfo(ctx,g1.gain,.12,.1);
      const crack=()=>{ if(amb.kind!=='fire') return; const t=ctx.currentTime, s=ctx.createBufferSource(); s.buffer=amb.dropBuf||(amb.dropBuf=noise(ctx,'white',.08));
        const f=filt(ctx,'bandpass',1200+Math.random()*3000,3), g=gainN(ctx,0); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.04+Math.random()*.12,t+.002); g.gain.exponentialRampToValueAtTime(.0005,t+.02+Math.random()*.03);
        chain(s,f,g,out); s.start(t); s.stop(t+.08); amb.timers.push(setTimeout(crack,Math.random()<.2?30+Math.random()*60:180+Math.random()*900)); };
      crack();
    } else if(kind==='night'){
      const g1=gainN(ctx,.16); chain(src(ctx,noise(ctx,'brown',6)),filt(ctx,'lowpass',300),g1,out);
      const chirp=()=>{ if(amb.kind!=='night') return; const t0=ctx.currentTime+.03, base=4200+Math.random()*600, n=3+Math.floor(Math.random()*4);
        for(let i=0;i<n;i++){ const t=t0+i*.07, o=ctx.createOscillator(), g=gainN(ctx,0); o.type='sine'; o.frequency.setValueAtTime(base,t);
          g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.012,t+.01); g.gain.linearRampToValueAtTime(0,t+.045); o.connect(g).connect(out); o.start(t); o.stop(t+.06); }
        amb.timers.push(setTimeout(chirp,700+Math.random()*1600)); };
      amb.timers.push(setTimeout(chirp,500));
    } else if(kind==='wind'){
      const g1=gainN(ctx,.3), f1=filt(ctx,'bandpass',500,.8); chain(src(ctx,noise(ctx,'pink',6)),f1,g1,out); lfo(ctx,g1.gain,.07,.18); lfo(ctx,f1.frequency,.05,260);
      const ding=()=>{ if(amb.kind!=='wind') return; const notes=[1046.5,1174.66,1318.5,1567.98,1760], t=ctx.currentTime+.03, f=notes[Math.floor(Math.random()*notes.length)];
        [1,2.76].forEach((m,i)=>{ const o=ctx.createOscillator(), g=gainN(ctx,0); o.type='sine'; o.frequency.setValueAtTime(f*m,t); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(i?.004:.016,t+.004); g.gain.exponentialRampToValueAtTime(.0002,t+(i?.4:1.6)); o.connect(g).connect(out); o.start(t); o.stop(t+1.7); });
        amb.timers.push(setTimeout(ding,Math.random()<.3?160+Math.random()*250:1800+Math.random()*4200)); };
      amb.timers.push(setTimeout(ding,1200));
    }
  }
  function ambVol(){ const v=prefs().volume; return (typeof v==='number'?v:.45)*.7; }
  function ambStart(kindArg){
    const kind=kindArg||prefs().ambient||'none'; if(kind==='none'||prefs().hapticOnly) { ambStop(.6); return; }
    if(amb.kind===kind&&amb.master){ clearTimeout(amb.stopT); amb.master.gain.cancelScheduledValues(amb.ctx.currentTime); amb.master.gain.setTargetAtTime(ambVol(),amb.ctx.currentTime,.4); return; }
    ambStop(0); const ctx=actx(); if(!ctx) return;
    amb.master=gainN(ctx,0); amb.master.connect(ctx.destination); amb.kind=kind; ambBuild(kind);
    amb.master.gain.setTargetAtTime(ambVol(),ctx.currentTime,.5);
  }
  function ambStop(fade){
    clearTimeout(amb.stopT); amb.timers.forEach(clearTimeout); amb.timers=[];
    const m=amb.master, nodes=amb.nodes; amb.master=null; amb.nodes=[]; amb.kind='none';
    if(!m) return; const ctx=amb.ctx;
    try{ m.gain.cancelScheduledValues(ctx.currentTime); m.gain.setTargetAtTime(0,ctx.currentTime,Math.max(.01,fade/3)); }catch(e){}
    setTimeout(()=>{ nodes.forEach(n=>{ try{ n.stop(); }catch(e){} }); try{ m.disconnect(); }catch(e){} },Math.max(50,fade*1000+120));
  }
  function ambPreview(kind){ if(st.br.running) { ambStart(kind); return; } ambStart(kind); clearTimeout(amb.stopT); amb.stopT=setTimeout(()=>{ if(!st.br.running) ambStop(1.2); },3800); }

  // ---------------- CHECK-IN ----------------
  function curSlot(){ return st.slot||(st.slot=slotNow()); }
  function rec(){ const k=today(), s=curSlot(); return (store().checks||{})[k+'|'+s]||{}; }
  function updCheck(fn){ const k=today(), s=curSlot(), id=k+'|'+s; save(m=>{ m.checks=m.checks||{}; const c=m.checks[id]=(m.checks[id]&&!m.checks[id].del)?m.checks[id]:{id,date:k,slot:s,body:{},grat:['','',''],notes:{}}; fn(c); c.at=Date.now(); }); }
  function wheelSvg(core,feel){
    const n=D.EMOTIONS.length, R=118, r=50, seg=(i)=>{ const a0=(i/n)*2*Math.PI-Math.PI/2+.012, a1=((i+1)/n)*2*Math.PI-Math.PI/2-.012;
      const p=(rr,a)=>`${(rr*Math.cos(a)).toFixed(2)} ${(rr*Math.sin(a)).toFixed(2)}`; return `M${p(R,a0)}A${R} ${R} 0 0 1 ${p(R,a1)}L${p(r,a1)}A${r} ${r} 0 0 0 ${p(r,a0)}Z`; };
    const cur=D.EMOTIONS.find(e=>e.id===core);
    return `<svg class="mx-wheel" viewBox="-130 -130 260 260" role="radiogroup" aria-label="چرخ احساسات: احساس اصلی">
      ${D.EMOTIONS.map((e,i)=>{ const am=((i+.5)/n)*2*Math.PI-Math.PI/2, tx=(84*Math.cos(am)).toFixed(1), ty=(84*Math.sin(am)).toFixed(1);
        return `<g class="mw-seg ${core===e.id?'on':''} ${core&&core!==e.id?'dim':''}" style="--c:${e.c}"><path d="${seg(i)}" role="radio" tabindex="0" aria-checked="${core===e.id}" aria-label="${esc(e.label)}" data-mind="core" data-value="${e.id}"/><text x="${tx}" y="${ty}" dy=".35em">${esc(e.label)}</text></g>`; }).join('')}
      <circle class="mw-hub" r="${r-6}"/><text class="mw-hub-t" y="${feel?-6:0}" dy=".35em">${esc(cur?cur.label:'حالت؟')}</text>${feel?`<text class="mw-hub-s" y="16" dy=".35em">${esc(feel)}</text>`:''}
    </svg>`;
  }
  // 8.5.1: refined front-view silhouette; tension shows as a soft glow clipped to the body outline.
  const BODY_PATH='M107 64C108 78 110 88 113 93C122 97 140 97 151 103C161 109 165 121 165 136C166 162 169 190 171 214C173 236 175 256 175 274L162 276C161 258 157 236 154 214C151 192 148 168 145 150C143 144 140 141 137 142C137 166 133 190 131 210C130 228 138 246 139 266C140 300 136 340 131 380C130 388 129 394 129 398L109 398C109 370 107 330 105 300C104 290 102 284 100 282C98 284 96 290 95 300C93 330 91 370 91 398L71 398C71 394 70 388 69 380C64 340 60 300 61 266C62 246 70 228 69 210C67 190 63 166 63 142C60 141 57 144 55 150C52 168 49 192 46 214C43 236 39 258 38 276L25 274C25 256 27 236 29 214C31 190 34 162 35 136C35 121 39 109 49 103C60 97 78 97 87 93C90 88 92 78 93 64Z';
  const BODY_SIL='<ellipse cx="100" cy="38" rx="23" ry="29"/><path d="'+BODY_PATH+'"/>'
    +'<path d="M162 274C159 290 162 305 169 307C177 308 180 292 176 272Z"/><path d="M38 274C41 290 38 305 31 307C23 308 20 292 24 272Z"/>'
    +'<path d="M108 394C107 404 110 411 119 412C130 413 138 409 136 402C135 398 131 396 129 394Z"/><path d="M92 394C93 404 90 411 81 412C70 413 62 409 64 402C65 398 69 396 71 394Z"/>';
  // 8.5.2: left/right are separate keys. Figure faces the viewer → person's RIGHT is at x<100 (viewer's left).
  const BODY_ZONES=[ // area, svg shape (order = paint order; later shapes win taps)
    ['head','<ellipse cx="100" cy="32" rx="28" ry="24"/>'],['jaw','<ellipse cx="100" cy="58" rx="22" ry="12"/>'],['neck','<rect x="84" y="70" width="32" height="24"/>'],
    ['chest','<rect x="64" y="110" width="72" height="46"/>'],['shoulderR','<ellipse cx="58" cy="108" rx="23" ry="15"/>'],['shoulderL','<ellipse cx="142" cy="108" rx="23" ry="15"/>'],
    ['belly','<rect x="64" y="156" width="72" height="56"/>'],['hips','<rect x="58" y="212" width="84" height="70"/>'],
    ['armR','<rect x="16" y="123" width="42" height="150"/>'],['armL','<rect x="142" y="123" width="42" height="150"/>'],
    ['handR','<ellipse cx="31" cy="291" rx="13" ry="19"/>'],['handL','<ellipse cx="169" cy="291" rx="13" ry="19"/>'],
    ['legR','<rect x="54" y="282" width="46" height="113"/>'],['legL','<rect x="100" y="282" width="46" height="113"/>'],
    ['kneeR','<ellipse cx="79" cy="336" rx="17" ry="13"/>'],['kneeL','<ellipse cx="121" cy="336" rx="17" ry="13"/>'],
    ['footR','<ellipse cx="78" cy="404" rx="17" ry="11"/>'],['footL','<ellipse cx="122" cy="404" rx="17" ry="11"/>']
  ];
  const BODY_GLOW={head:[[100,32,22,20]],jaw:[[100,58,16,10]],neck:[[100,82,12,12]],chest:[[100,132,34,24]],belly:[[100,184,30,26]],hips:[[100,244,38,30]],
    shoulderR:[[60,106,20,12]],shoulderL:[[140,106,20,12]],armR:[[40,200,13,70]],armL:[[160,200,13,70]],handR:[[31,291,10,15]],handL:[[169,291,10,15]],
    legR:[[80,302,16,20],[79,372,13,22]],legL:[[120,302,16,20],[121,372,13,22]],kneeR:[[79,336,12,10]],kneeL:[[121,336,12,10]],footR:[[78,404,14,8]],footL:[[122,404,14,8]]};
  // old paired keys (r6/r7: 'arms', 'legs'…) → both sides; nothing is lost.
  function normBody(b){ const o={}; if(!b||typeof b!=='object') return o; const L=D.BODY_LEGACY||{};
    for(const [k,v] of Object.entries(b)) if(!L[k]&&Number(v)>0) o[k]=Math.min(3,Number(v));
    for(const [k,pair] of Object.entries(L)){ const v=Number(b[k])||0; if(v>0) pair.forEach(n=>{ if(!(n in o)) o[n]=Math.min(3,v); }); }
    return o; }
  const BODY_BACK_ZONES=[
    ['neckB','<rect x="84" y="62" width="32" height="34"/>'],
    ['ubackL','<rect x="64" y="108" width="36" height="56"/>'],['ubackR','<rect x="100" y="108" width="36" height="56"/>'],
    ['shoulderBL','<ellipse cx="58" cy="108" rx="23" ry="15"/>'],['shoulderBR','<ellipse cx="142" cy="108" rx="23" ry="15"/>'],
    ['lbackL','<rect x="62" y="164" width="38" height="50"/>'],['lbackR','<rect x="100" y="164" width="38" height="50"/>'],
    ['glutL','<rect x="58" y="214" width="42" height="68"/>'],['glutR','<rect x="100" y="214" width="42" height="68"/>'],
    ['armL','<rect x="16" y="123" width="42" height="150"/>'],['armR','<rect x="142" y="123" width="42" height="150"/>'],
    ['handL','<ellipse cx="31" cy="291" rx="13" ry="19"/>'],['handR','<ellipse cx="169" cy="291" rx="13" ry="19"/>'],
    ['hamL','<rect x="54" y="282" width="46" height="60"/>'],['hamR','<rect x="100" y="282" width="46" height="60"/>'],
    ['calfL','<rect x="56" y="342" width="44" height="56"/>'],['calfR','<rect x="100" y="342" width="44" height="56"/>']
  ];
  const BODY_BACK_GLOW={neckB:[[100,80,12,14]],ubackL:[[82,136,17,24]],ubackR:[[118,136,17,24]],shoulderBL:[[60,106,20,12]],shoulderBR:[[140,106,20,12]],
    lbackL:[[82,190,16,20]],lbackR:[[118,190,16,20]],glutL:[[80,246,19,28]],glutR:[[120,246,19,28]],armL:[[40,200,13,70]],armR:[[160,200,13,70]],
    handL:[[31,291,10,15]],handR:[[169,291,10,15]],hamL:[[80,310,16,24]],hamR:[[120,310,16,24]],calfL:[[79,368,13,24]],calfR:[[121,368,13,24]]};
  const BACK_KEYS=new Set((D.BODY_BACK||[]).map(x=>x[0]));
  const isBackKey=k=>BACK_KEYS.has(k);
  const bodyName=a=>((D.BODY.find(x=>x[0]===a)||(D.BODY_BACK||[]).find(x=>x[0]===a))||[0,a])[1];
  function bodySvg(raw,interactive=true,view='front'){
    const body=normBody(raw), lv=a=>Math.max(0,Math.min(3,Number(body[a])||0)), back=view==='back', ZONES=back?BODY_BACK_ZONES:BODY_ZONES, GLOW=back?BODY_BACK_GLOW:BODY_GLOW;
    const glow=ZONES.filter(([a])=>lv(a)).map(([a])=>GLOW[a].map(([cx,cy,rx,ry])=>`<ellipse class="bs-g" data-lv="${lv(a)}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')).join('');
    const hits=interactive?ZONES.map(([a,x])=>x.replace('/>',` class="bs-a" data-lv="${lv(a)}" data-mind="body" data-value="${a}" role="button" tabindex="0" aria-label="${esc(bodyName(a))}: ${BODY_LV[lv(a)]}"><title>${esc(bodyName(a))}</title></${x.match(/^<(\w+)/)[1]}>`)).join(''):'';
    return `<svg class="mx-body-svg ${interactive?'':'is-mini'} ${back?'is-back':''}" viewBox="0 0 200 420" ${interactive?(back?'role="group" aria-label="نقشهٔ بدن از پشت (چپِ تو سمت چپ تصویر است)؛ هر لمس شدت تنش را بیشتر می‌کند"':'role="group" aria-label="نقشهٔ بدن (روبه‌روی تو: راستِ تو سمت چپ تصویر است)؛ هر لمس شدت تنش را بیشتر می‌کند"'):'aria-hidden="true"'}>
      <defs><linearGradient id="bsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="bs-f1"/><stop offset="1" class="bs-f2"/></linearGradient>
        <clipPath id="bsClip">${BODY_SIL}</clipPath><filter id="bsBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <g class="bs-outline" aria-hidden="true">${BODY_SIL}</g><g class="bs-sil" aria-hidden="true">${BODY_SIL}</g>
      ${back?'<path class="bs-line" aria-hidden="true" d="M100 96V214M74 118Q86 132 84 150M126 118Q114 132 116 150"/>':'<path class="bs-line" aria-hidden="true" d="M78 104Q100 112 122 104M100 120V200"/>'}
      ${interactive?(back?'<text class="bs-side" x="22" y="16" aria-hidden="true">چپ</text><text class="bs-side" x="178" y="16" aria-hidden="true">راست</text>':'<text class="bs-side" x="22" y="16" aria-hidden="true">راست</text><text class="bs-side" x="178" y="16" aria-hidden="true">چپ</text>'):''}
      <g clip-path="url(#bsClip)"><g class="bs-glow" filter="url(#bsBlur)" aria-hidden="true">${glow}</g>${hits}</g>
    </svg>`;
  }
  function scale(name,labels,cur){ return `<div class="mx-scale" role="radiogroup" aria-labelledby="lb-${name}">${labels.map((l,i)=>`<button type="button" role="radio" aria-checked="${cur===i+1}" data-mind="${name}" data-value="${i+1}" style="--i:${i}"><i aria-hidden="true"></i><small>${esc(l)}</small></button>`).join('')}</div>`; }
  function checkHtml(){
    const sub=st.sub.check;
    const nav=`<div class="mx-subnav">${seg('sub-check',[['now','بازدید امروز'],['charts','نمودار و الگو'],['history','تاریخچه']],sub,'نمای بازدید درون')}</div>`;
    return `<section class="mx-pane" id="mindPaneCheck" role="tabpanel" aria-labelledby="mindTab-check">${nav}${sub==='charts'?chartsHtml():sub==='history'?checkHistHtml():checkNowHtml()}</section>`;
  }
  function checkNowHtml(){
    const c=rec(), s=curSlot(), SL=D.SLOTS[s]||D.SLOTS.night, k=today();
    const core=c.core||st.coreDraft||'', e=D.EMOTIONS.find(x=>x.id===core);
    const done=Object.keys(D.SLOTS).filter(x=>{ const r=(store().checks||{})[k+'|'+x]; return r&&!r.del&&(r.mood||r.energy||r.feel); });
    const extra=Object.entries(c.notes||{}).filter(([key,v])=>v&&!SL.prompts.some(p=>p[0]===key));
    const grat=Array.isArray(c.grat)?c.grat:['','',''];
    return `<div class="mx-check-grid">
      <div class="mx-card mx-hero"><p class="mx-kicker">${esc(label(k))}</p><h2>حالت همین حالا چطور است؟</h2>
        ${seg('slot',Object.entries(D.SLOTS).map(([v,o])=>[v,o.label,`<em aria-hidden="true">${o.icon}</em>`]),s,'زمان بازدید')}
        <p class="mx-sub">${done.length?`امروز ${fa(done.length)} بار به خودت سر زده‌ای.`:'سه بار در روز، فقط چند لحظه.'}</p></div>
      <div class="mx-card"><span class="mx-label" id="lb-mood">حال کلی</span>${scale('mood',MOOD_L,c.mood)}<span class="mx-label" id="lb-energy">انرژی</span>${scale('energy',ENERGY_L,c.energy)}</div>
      <div class="mx-card mx-wheel-card"><span class="mx-label">چه احساسی داری؟</span><div class="mx-wheel-wrap">${wheelSvg(core,c.feel)}</div>
        ${e?`<div class="mx-seg mx-chips mx-nuance" role="radiogroup" aria-label="دقیق‌تر: ${esc(e.label)}" style="--c:${e.c}">${e.n.map(w=>`<button type="button" role="radio" aria-checked="${c.feel===w}" data-mind="feel" data-value="${esc(w)}"><span>${esc(w)}</span></button>`).join('')}</div>`:'<p class="mx-sub mx-center">یکی از احساس‌های اصلی را انتخاب کن تا دقیق‌ترش را پیدا کنیم.</p>'}</div>
      <div class="mx-card mx-scan"><div class="mx-row mx-scan-head"><span class="mx-label">کجای بدنت تنش دارد؟</span>${seg('body-view',[['front','جلو'],['back','پشت']],st.bodyView,'نمای بدن','mx-chips mx-bview')}</div><div class="mx-scan-wrap">${bodySvg(c.body,true,st.bodyView)}
        <div class="mx-scan-list" role="group" aria-label="${st.bodyView==='back'?'نواحی پشت بدن':'نواحی بدن'}">${(()=>{ const nb=normBody(c.body); return (st.bodyView==='back'?D.BODY_BACK||[]:D.BODY).map(([a,l])=>{ const v=Number(nb[a])||0; return `<button type="button" class="mx-area" data-mind="body" data-value="${a}" data-lv="${v}" aria-label="${esc(l)}: ${BODY_LV[v]}"><span>${esc(l)}</span><i aria-hidden="true">${[1,2,3].map(n=>`<b class="${v>=n?'on':''}"></b>`).join('')}</i></button>`; }).join(''); })()}</div></div>
        <p class="mx-sub">${st.bodyView==='back'?'نمای پشت: انگار از پشت سرت نگاه می‌کنی؛ چپِ تو سمت چپ تصویر است. بازو و دست همان نواحی نمای جلو هستند.':'تصویر روبه‌روی توست: راستِ تو سمت چپ تصویر است.'} هر لمس، شدت را یک درجه بیشتر می‌کند.</p></div>
      <div class="mx-card"><span class="mx-label">سه چیزی که بابتش سپاسگزارم</span>${[0,1,2].map(i=>`<input class="mx-input" type="text" maxlength="200" data-mind-grat="${i}" value="${esc(grat[i]||'')}" placeholder="${fa(i+1)}. …" aria-label="سپاسگزاری ${fa(i+1)}">`).join('')}</div>
      <div class="mx-card">${SL.prompts.map(([key,q])=>`<label class="mx-q"><span>${esc(q)}</span><textarea rows="2" maxlength="800" data-mind-note="${key}" placeholder="چند کلمه کافی است…">${esc((c.notes||{})[key]||'')}</textarea></label>`).join('')}
        ${extra.map(([key,v])=>`<label class="mx-q"><span>${esc(LEGACY_NOTE[key]||'یادداشت')}</span><textarea rows="2" maxlength="800" data-mind-note="${esc(key)}">${esc(v)}</textarea></label>`).join('')}
        ${saved(!!c.at)}</div>
    </div>`;
  }
  // ---------------- 8.5.2: history (breathing + inner check-in) ----------------
  const pParts=(()=>{ try{ return new Intl.DateTimeFormat('en-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'}); }catch(e){ return null; } })();
  function pYMD(k){ if(!pParts){ const d=k.split('-').map(Number); return d; } const o={}; for(const x of pParts.formatToParts(new Date(k+'T12:00:00Z'))) o[x.type]=parseInt(x.value,10); return [o.year,o.month,o.day]; }
  function monthOf(off){ const [y,m]=pYMD(today()); const idx=y*12+(m-1)+off; return [Math.floor(idx/12),idx%12+1]; }
  function monthDays(y,m){ const [ty,tm]=pYMD(today()); const diff=(ty*12+tm)-(y*12+m); let k=addDays(today(),-diff*31-40); const out=[];
    for(let i=0;i<140;i++,k=addDays(k,1)){ const [a,b]=pYMD(k); if(a===y&&b===m) out.push(k); else if(out.length) break; } return out; }
  function monthNav(name,off,title,maxBack=60){ return `<div class="mx-monthnav"><button type="button" class="mx-icon sm" data-mind="${name}" data-value="${off-1}" ${off<=-maxBack?'disabled':''} aria-label="ماه قبل">›</button><b aria-live="polite">${esc(title)}</b><button type="button" class="mx-icon sm" data-mind="${name}" data-value="${off+1}" ${off>=0?'disabled':''} aria-label="ماه بعد">‹</button></div>`; }
  const hhmm=ts=>{ if(!ts||ts<1e11) return ''; const d=new Date(ts); return fa(pad2(d.getHours()))+':'+fa(pad2(d.getMinutes())); };
  const durTxt=sec=>{ sec=Math.round(sec||0); return sec>=60?`${fa(Math.floor(sec/60))} دقیقه${sec%60?` و ${fa(sec%60)} ثانیه`:''}`:`${fa(sec)} ثانیه`; };
  function breathHistHtml(){
    const off=st.bOff, [y,m]=monthOf(off), days=monthDays(y,m), k=today(), legacy=store().breath||{}, byDay={};
    sessions().forEach(x=>(byDay[x.date]=byDay[x.date]||[]).push(x));
    const medDay={}; meds().forEach(e=>(medDay[e.date]=medDay[e.date]||[]).push(e));
    const bmins=d=>byDay[d]?byDay[d].reduce((t,x)=>t+(x.sec||0),0)/60:(Number(legacy[d])||0);
    const mmins=d=>(medDay[d]||[]).reduce((t,e)=>t+(Number(e.data.timer.sec)||0),0)/60;
    const mins=d=>bmins(d)+mmins(d);
    const title=days.length?monthKey(days[0]):'';
    const lead=days.length?(new Date(days[0]+'T12:00:00Z').getUTCDay()+1)%7:0;
    const lvl=v=>v<=0?0:v<3?1:v<6?2:v<11?3:4;
    const cells=[...Array(lead)].map(()=>'<span class="mx-cal-pad" aria-hidden="true"></span>').join('')+days.map(d=>{ const v=mins(d), fut=d>k;
      return `<button type="button" class="mx-cal-cell ${d===k?'today':''}" data-level="${fut?'':lvl(v)}" data-mind="bday" data-value="${d}" aria-pressed="${st.bDay===d}" ${fut?'disabled':''} aria-label="${esc(label(d))}: ${v>0?fa(Math.round(v))+' دقیقه':'بدون تمرین'}"><span>${fa(pYMD(d)[2])}</span></button>`; }).join('');
    const active=days.filter(d=>mins(d)>0), total=Math.round(active.reduce((t,d)=>t+mins(d),0)), count=days.reduce((t,d)=>t+(byDay[d]||[]).length+(medDay[d]||[]).length,0), medTot=Math.round(days.reduce((t,d)=>t+mmins(d),0));
    const shown=(st.bDay&&days.includes(st.bDay)?[st.bDay]:active.slice().reverse()).filter(d=>mins(d)>0);
    const pat=id=>PATTERNS[id]||{label:id||'—',rhythm:''}, intent=v=>(INTENTS.find(x=>x[0]===v)||[0,''])[1];
    const MT={5:'مشاهدهٔ ذهن‌آگاهانه',39:'مراقبهٔ متمرکز',40:'مراقبهٔ مهرورزی'};
    const medRows=d=>(medDay[d]||[]).slice().sort((a,b)=>(b.at||0)-(a.at||0)).map(e=>`<li class="mx-sess is-med"><span class="mx-sess-time" dir="ltr">${hhmm(e.at)||'—'}</span><div class="mx-sess-main"><b>${esc(MT[e.mid]||e.title||'مراقبه')}</b>
          <small>${durTxt(e.data.timer.sec)}${e.data.timer.full?' · کامل':''}<span class="mx-src">از «روش‌ها»</span></small></div>
          <button type="button" class="mx-link" data-mind="m-view" data-value="${esc(e.id)}">مشاهده</button></li>`).join('');
    const list=shown.map(d=>{ const ss=(byDay[d]||[]).slice().sort((a,b)=>(b.at||0)-(a.at||0));
      const rows=(ss.length?ss.map(x=>{ const P=pat(x.pattern), armed=st.delArm==='s:'+x.id;
        return `<li class="mx-sess"><span class="mx-sess-time" dir="ltr">${hhmm(x.at)||'—'}</span><div class="mx-sess-main"><b>${esc(P.label)} ${P.rhythm?`<span class="mx-ltr" dir="ltr">${P.rhythm}</span>`:''}</b>
          <small>${durTxt(x.sec)}${intent(x.intent)?` · نیت: ${esc(intent(x.intent))}`:''} · ${x.full?'کامل':'نیمه‌کاره'}</small></div>
          <button type="button" class="mx-link ${armed?'warn':''}" data-mind="sess-del" data-value="${esc(x.id)}" aria-label="${armed?'تأیید حذف این تمرین':'حذف این تمرین'}">${armed?'مطمئنی؟ حذف':'حذف'}</button></li>`; }).join('')
        :(bmins(d)>0?`<li class="mx-sess legacy"><span class="mx-sess-time">—</span><div class="mx-sess-main"><b>ثبت قدیمی</b><small>${fa(Math.round(bmins(d)))} دقیقه · پیش از ثبت جزئیات</small></div></li>`:''))+medRows(d);
      return `<div class="mx-card mx-hday"><div class="mx-row"><h3>${esc(label(d))}</h3><span class="mx-sub">${fa(Math.round(mins(d)))} دقیقه</span></div><ul class="mx-sess-list">${rows}</ul></div>`; }).join('');
    return `<div class="mx-hist-grid"><div class="mx-card mx-cal-card">${monthNav('bmonth',off,title)}
        <div class="mx-cal" role="group" aria-label="تقویم تمرین ${esc(title)}">${['ش','ی','د','س','چ','پ','ج'].map(w=>`<span class="mx-cal-w" aria-hidden="true">${w}</span>`).join('')}${cells}</div>
        <div class="mx-stats in-month"><div class="mx-stat"><strong>${fa(count)}</strong><span>جلسه</span></div><div class="mx-stat"><strong>${fa(total)}</strong><span>دقیقه${medTot?` (${fa(medTot)} مراقبه)`:''}</span></div><div class="mx-stat"><strong>${fa(active.length)}</strong><span>روز فعال</span></div><div class="mx-stat"><strong>${fa(streak())}</strong><span>روز پیاپی</span></div></div>
        ${st.bDay&&days.includes(st.bDay)?`<p class="mx-center"><button type="button" class="mx-ghost sm" data-mind="bday" data-value="">نمایش همهٔ روزهای این ماه</button></p>`:''}</div>
      <div class="mx-hist-list">${list||`<p class="mx-empty">${st.bDay?'در این روز تمرینی ثبت نشده.':'در این ماه تمرینی ثبت نشده.'}</p>`}</div></div>`;
  }
  function checkMatches(c,q){ const core=(D.EMOTIONS.find(e=>e.id===c.core)||{}).label||''; const nb=normBody(c.body);
    const hay=[core,c.feel,...(c.grat||[]),...Object.values(c.notes||{}),...Object.keys(nb).map(bodyName),c.mood?MOOD_L[c.mood-1]:'',c.energy?ENERGY_L[c.energy-1]:''].join(' ');
    return hay.includes(q); }
  function slotBlock(c){
    const SL=D.SLOTS[c.slot]||{label:'',icon:'',prompts:[]}, e=D.EMOTIONS.find(x=>x.id===c.core), nb=normBody(c.body), tense=Object.entries(nb).filter(([,v])=>v>0);
    const prompt=key=>((SL.prompts||[]).find(p=>p[0]===key)||[0,LEGACY_NOTE[key]||'یادداشت'])[1];
    const notes=Object.entries(c.notes||{}).filter(([,v])=>v&&String(v).trim()), grat=(c.grat||[]).filter(x=>x&&x.trim());
    return `<section class="mx-slotblock"><p class="mx-slot-h"><em aria-hidden="true">${SL.icon}</em> <b>${esc(SL.label)}</b>${hhmm(c.at)?` <span class="mx-sub" dir="ltr">${hhmm(c.at)}</span>`:''}</p>
      <div class="mx-kv">${c.mood?`<span><small>حال</small>${esc(MOOD_L[c.mood-1])}</span>`:''}${c.energy?`<span><small>انرژی</small>${esc(ENERGY_L[c.energy-1])}</span>`:''}${e||c.feel?`<span style="--c:${e?e.c:'transparent'}" class="mx-kv-feel"><small>احساس</small>${esc([e&&e.label,c.feel].filter(Boolean).join(' · '))}</span>`:''}</div>
      ${tense.length?`<div class="mx-slot-body"><span class="mx-minis">${tense.some(([a])=>!isBackKey(a))||!tense.some(([a])=>isBackKey(a))?bodySvg(nb,false):''}${tense.some(([a])=>isBackKey(a))?bodySvg(nb,false,'back'):''}</span><ul>${tense.map(([a,v])=>`<li><span>${esc(bodyName(a))}</span><i aria-label="${BODY_LV[v]}">${[1,2,3].map(n=>`<b class="${v>=n?'on':''}"></b>`).join('')}</i></li>`).join('')}</ul></div>`:''}
      ${grat.length?`<div class="mx-slot-sec"><small>سپاسگزاری‌ها</small><ol>${grat.map(g=>`<li>${esc(g)}</li>`).join('')}</ol></div>`:''}
      ${notes.map(([key,v])=>`<div class="mx-slot-sec"><small>${esc(prompt(key))}</small><p>${esc(v)}</p></div>`).join('')}
    </section>`;
  }
  function checkHistList(){
    const q=st.cQ.trim(), byDay={}; checks().forEach(c=>(byDay[c.date]=byDay[c.date]||[]).push(c));
    let days;
    if(q) days=Object.keys(byDay).filter(d=>byDay[d].some(c=>checkMatches(c,q)));
    else { const [y,m]=monthOf(st.cOff), md=new Set(monthDays(y,m)); days=Object.keys(byDay).filter(d=>md.has(d)); }
    days.sort((a,b)=>b.localeCompare(a));
    const order={morning:0,noon:1,night:2}, more=days.length>st.cLimit; days=days.slice(0,st.cLimit);
    const items=days.map((d,i)=>{ const cs=byDay[d].slice().sort((a,b)=>(order[a.slot]??3)-(order[b.slot]??3)), moods=cs.map(c=>c.mood).filter(Boolean), avg=moods.length?moods.reduce((a,b)=>a+b,0)/moods.length:null;
      return `<details class="mx-card mx-dayh" ${i===0?'open':''}><summary><span class="mx-dayh-t"><b>${esc(label(d))}</b><small>${fa(cs.length)} بازدید${avg?` · میانگین حال ${fa(avg.toFixed(1))}`:''}</small></span>
        <span class="mx-dayh-dots" aria-hidden="true">${cs.map(c=>`<i class="m${c.mood||0}" title="${esc((D.SLOTS[c.slot]||{}).label||'')}">${(D.SLOTS[c.slot]||{}).icon||'·'}</i>`).join('')}</span></summary>
        <div class="mx-dayh-body">${cs.map(slotBlock).join('')}</div></details>`; }).join('');
    return `<div class="mx-chist"><p class="mx-sub mx-count" aria-live="polite">${q?`${fa(days.length)}${more?'+':''} روز با «${esc(q)}»`:`${fa(days.length)}${more?'+':''} روز`}</p>
      ${items||`<p class="mx-empty">${q?'چیزی با این جست‌وجو پیدا نشد.':'در این ماه بازدیدی ثبت نشده.'}</p>`}
      ${more?`<p class="mx-center"><button type="button" class="mx-ghost sm" data-mind="chist-more">روزهای بیشتر</button></p>`:''}</div>`;
  }
  function checkHistHtml(){
    const [y,m]=monthOf(st.cOff), md=monthDays(y,m);
    return `<div class="mx-card mx-chist-head">${st.cQ.trim()?'<p class="mx-sub mx-center">جست‌وجو در همهٔ ماه‌ها</p>':monthNav('cmonth',st.cOff,md.length?monthKey(md[0]):'')}
      <label class="mx-search"><span class="sr">جست‌وجو در بازدیدها</span><input type="search" data-mind-csearch value="${esc(st.cQ)}" placeholder="جست‌وجو: احساس، یادداشت، سپاس، بدن…"></label></div>${checkHistList()}`;
  }
  function chartSvg(range){
    const n=range==='quarter'?90:range==='month'?30:7, k=today(), days=[...Array(n)].map((_,i)=>addDays(k,i-n+1)), pts=days.map(d=>({d,...dayAvg(d)}));
    const W=340,H=170,pl=14,pr=14,pt=14,pb=28, X=i=>W-pr-i*(W-pl-pr)/(n-1), Y=v=>pt+(5-v)*(H-pt-pb)/4;
    const line=f=>{ let s='',on=false; pts.forEach((p,i)=>{ if(p[f]==null){ on=false; return; } s+=(on?'L':'M')+X(i).toFixed(1)+' '+Y(p[f]).toFixed(1); on=true; }); return s; };
    const dots=f=>pts.map((p,i)=>p[f]==null?'':`<circle class="c-dot c-${f}" cx="${X(i).toFixed(1)}" cy="${Y(p[f]).toFixed(1)}" r="${n>30?1.7:n>7?2.6:3.6}"/>`).join('');
    const xl=days.map((d,i)=>(n===7||(n===30&&i%5===4)||(n===90&&i%15===14)||i===n-1)?`<text x="${X(i).toFixed(1)}" y="${H-8}">${esc(shortDay(d,n===7?'week':'month'))}</text>`:'').join('');
    const area=f=>{ const seq=pts.map((p,i)=>p[f]==null?null:[X(i),Y(p[f])]).filter(Boolean); if(seq.length<2) return ''; return `<path class="c-area c-${f}" d="M${seq[0][0]} ${H-pb}${seq.map(q=>`L${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('')}L${seq[seq.length-1][0]} ${H-pb}Z"/>`; };
    const has=pts.some(p=>p.mood!=null||p.energy!=null);
    const mAvg=avgOf(pts.map(p=>p.mood)), eAvg=avgOf(pts.map(p=>p.energy));
    const desc=has?`میانگین حال ${mAvg?fa(mAvg.toFixed(1)):'—'} و انرژی ${eAvg?fa(eAvg.toFixed(1)):'—'} از ۵ در ${fa(n)} روز گذشته`:'هنوز داده‌ای ثبت نشده';
    return {svg:`<svg class="mx-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(desc)}">${[1,2,3,4,5].map(v=>`<line class="c-grid" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/>`).join('')}
      ${area('mood')}${area('energy')}<path class="c-line c-energy" d="${line('energy')}"/><path class="c-line c-mood" d="${line('mood')}"/>${dots('energy')}${dots('mood')}<g class="c-x">${xl}</g></svg>`,mAvg,eAvg,has};
  }
  function avgOf(a){ const v=a.filter(x=>x!=null); return v.length?v.reduce((s,x)=>s+x,0)/v.length:null; }
  function insight(){
    const k=today(), hi=[], lo=[];
    for(let i=0;i<90;i++){ const d=addDays(k,-i), a=dayAvg(d); if(a.mood==null) continue; const c=S().completion?S().completion(d):{planned:0,pct:0}; if(!c.planned) continue; if(c.pct>=70) hi.push(a.mood); else if(c.pct<40) lo.push(a.mood); }
    if(hi.length<2||lo.length<2) return `<p>برای دیدن رابطهٔ حالت با کارهای روزانه، چند روز دیگر بازدید ثبت کن. <span class="mx-sub">(تا حالا ${fa(hi.length)} روز پرکار و ${fa(lo.length)} روز کم‌کار)</span></p>`;
    const h=avgOf(hi), l=avgOf(lo), diff=h-l;
    return `<div class="mx-compare"><div><strong>${fa(h.toFixed(1))}</strong><span>حال در روزهای پرکار<br><small>${fa(hi.length)} روز با ۷۰ درصد کارها یا بیشتر</small></span></div><div><strong>${fa(l.toFixed(1))}</strong><span>حال در روزهای کم‌کار<br><small>${fa(lo.length)} روز با کمتر از ۴۰ درصد</small></span></div></div>
      <p>${Math.abs(diff)<.3?'حالت با میزان انجام کارها تغییر چندانی نمی‌کند؛ شاید چیزهای دیگری بیشتر رویش اثر دارند.':diff>0?`در روزهایی که کارهایت را انجام می‌دهی، حالت به‌طور میانگین ${fa(diff.toFixed(1))} درجه بهتر است. قدم‌های کوچک، حال خوب می‌سازند.`:`جالب است: در روزهای کم‌کار حالت ${fa((-diff).toFixed(1))} درجه بهتر بوده؛ شاید برنامه‌ات کمی سنگین است.`}</p>`;
  }
  function topFeelings(from){ const cnt={}; for(const c of checks()) if(c.date>=from&&c.feel) cnt[c.feel]=(cnt[c.feel]||0)+1; return Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,5); }
  function chartsHtml(){
    const ch=chartSvg(st.range), k=today(), feels=topFeelings(addDays(k,-29));
    return `<div class="mx-charts-grid">
      <div class="mx-card mx-report-link"><div><h3>گزارش هفتگی و الگوها</h3><p class="mx-sub">جمع‌بندی هر هفته (شنبه تا جمعه) و الگوهایی که در داده‌های خودت دیده می‌شود.</p></div><button type="button" class="mx-primary sm" data-mind="open-report">باز کن</button></div>
      <div class="mx-card mx-chart-card"><div class="mx-row"><h2>حال و انرژی</h2>${seg('range',[['week','هفته'],['month','ماه'],['quarter','۳ ماه']],st.range,'بازهٔ نمودار')}</div>
        ${ch.svg}<div class="mx-legend"><span class="lg-mood"><i></i>حال${ch.mAvg?` · ${fa(ch.mAvg.toFixed(1))}`:''}</span><span class="lg-energy"><i></i>انرژی${ch.eAvg?` · ${fa(ch.eAvg.toFixed(1))}`:''}</span></div>
        ${ch.has?'':'<p class="mx-sub mx-center">با هر بازدید، این نمودار جان می‌گیرد.</p>'}</div>
      <div class="mx-card mx-insight"><span class="mx-label">الگوی تو</span>${insight()}</div>
      <div class="mx-card"><span class="mx-label">احساس‌های پرتکرار ۳۰ روز اخیر</span>${feels.length?`<div class="mx-tags">${feels.map(([f,n])=>`<span class="mx-tag">${esc(f)} <small>${fa(n)}</small></span>`).join('')}</div>`:'<p class="mx-sub">هنوز احساسی ثبت نشده.</p>'}</div>
    </div>`;
  }

  // ---------------- SELF-KNOWLEDGE ----------------
  function selfHtml(){
    const sub=st.sub.self;
    const nav=`<div class="mx-subnav">${seg('sub-self',[['today','پرسش امروز'],['methods','روش‌ها'],['journeys','سفرها'],['archive','بایگانی']],sub,'نمای خودشناسی','mm-subself')}</div>`;
    return `<section class="mx-pane" id="mindPaneSelf" role="tabpanel" aria-labelledby="mindTab-self">${nav}${sub==='journeys'?journeysHtml():sub==='archive'?archiveHtml():sub==='methods'&&MU()?MU().html():selfTodayHtml()}</section>`;
  }
  function tagEditor(id,tags,cat){
    const sugg=[...new Set([...(D.CATS.find(c=>c.id===cat)?.tags||[]),...D.COMMON_TAGS])].filter(t=>!tags.includes(t)).slice(0,6);
    return `<div class="mx-tagbox" data-entry="${esc(id)}"><div class="mx-tags">${tags.map(t=>`<button type="button" class="mx-tag on" data-mind="tag-del" data-value="${esc(t)}" aria-label="حذف برچسب ${esc(t)}">#${esc(t)} <span aria-hidden="true">×</span></button>`).join('')}
      <input class="mx-tag-input" type="text" maxlength="24" data-mind-tag placeholder="+ برچسب" aria-label="افزودن برچسب (Enter)"></div>
      ${sugg.length?`<div class="mx-tags mx-sugg">${sugg.map(t=>`<button type="button" class="mx-tag" data-mind="tag-add" data-value="${esc(t)}">#${esc(t)}</button>`).join('')}</div>`:''}</div>`;
  }
  function onThisDay(q){
    const k=today(), all=entries().filter(e=>e.date<k);
    const near=(d,target,tol)=>Math.abs(dayNum(d)-dayNum(target))<=tol;
    const same=all.filter(e=>e.qid&&e.qid===q.qid).sort((a,b)=>b.date.localeCompare(a.date))[0];
    const yr=all.filter(e=>near(e.date,addDays(k,-365),3)).sort((a,b)=>Math.abs(dayNum(a.date)-dayNum(addDays(k,-365)))-Math.abs(dayNum(b.date)-dayNum(addDays(k,-365))))[0];
    const mo=all.filter(e=>near(e.date,addDays(k,-30),2)).sort((a,b)=>Math.abs(dayNum(a.date)-dayNum(addDays(k,-30)))-Math.abs(dayNum(b.date)-dayNum(addDays(k,-30))))[0];
    const [e,t]=same?[same,'پیش‌تر به همین پرسش پاسخ داده بودی']:yr?[yr,'یک سال پیش، در همین روزها']:mo?[mo,'یک ماه پیش، در همین روزها']:[null,''];
    if(!e) return '';
    return `<div class="mx-card mx-memory"><p class="mx-kicker">${esc(t)} · ${esc(label(e.date))}</p><p class="mx-memory-q">${esc(e.q)}</p><blockquote>${esc(e.text.length>260?e.text.slice(0,260)+'…':e.text)}</blockquote></div>`;
  }
  function monthSummary(){
    const k=today(), mk=monthKey(k), from=addDays(k,-40);
    const es=entries().filter(e=>e.date>=from&&monthKey(e.date)===mk), cs=checks().filter(c=>c.date>=from&&monthKey(c.date)===mk);
    const tags={}; es.forEach(e=>(e.tags||[]).forEach(t=>tags[t]=(tags[t]||0)+1));
    const feels={}; cs.forEach(c=>{ if(c.feel) feels[c.feel]=(feels[c.feel]||0)+1; });
    const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3);
    const mood=avgOf(cs.map(c=>c.mood||null)), mins=sessions().filter(s=>s.date>=from&&monthKey(s.date)===mk).reduce((a,s)=>a+(s.sec||0),0)/60;
    return `<div class="mx-card mx-month"><p class="mx-kicker">خلاصهٔ ${esc(mk)}</p>
      <div class="mx-stats in-month"><div class="mx-stat"><strong>${fa(es.length)}</strong><span>نوشته</span></div><div class="mx-stat"><strong>${fa(cs.length)}</strong><span>بازدید درون</span></div><div class="mx-stat"><strong>${fa(Math.round(mins))}</strong><span>دقیقه تنفس</span></div><div class="mx-stat"><strong>${mood?fa(mood.toFixed(1)):'—'}</strong><span>میانگین حال</span></div></div>
      <div class="mx-month-rows"><div><span class="mx-label">برچسب‌های پرتکرار</span>${top(tags).length?`<div class="mx-tags">${top(tags).map(([t,n])=>`<span class="mx-tag">#${esc(t)} <small>${fa(n)}</small></span>`).join('')}</div>`:'<p class="mx-sub">هنوز برچسبی نزده‌ای.</p>'}</div>
      <div><span class="mx-label">احساس‌های پرتکرار</span>${top(feels).length?`<div class="mx-tags">${top(feels).map(([t,n])=>`<span class="mx-tag soft">${esc(t)} <small>${fa(n)}</small></span>`).join('')}</div>`:'<p class="mx-sub">در بازدید درون، احساست را انتخاب کن.</p>'}</div></div></div>`;
  }
  function selfTodayHtml(){
    const q=todayQ(), k=today(), id=`q-${k}-${q.qid}`, e=(store().entries||{})[id]||{}, ans=e.del?'':(e.text||'');
    const total=entries().length;
    return `<div class="mx-self-grid">
      <div class="mx-self-main">
        ${seg('cat',[['all','همه'],...D.CATS.map(c=>[c.id,c.label])],q.sel,'دستهٔ پرسش','mx-chips mx-cats')}
        <div class="mx-card mx-qcard"><p class="mx-kicker">پرسش امروز · ${esc(q.catLabel)}</p><h2 class="self-q">${esc(q.q)}</h2>
          <label class="mx-q"><span class="sr">پاسخ من</span><textarea rows="6" maxlength="3000" data-mind-answer="${esc(id)}" data-qid="${q.qid}" data-cat="${q.cat}" placeholder="بی‌قضاوت بنویس؛ فقط برای خودت…">${esc(ans)}</textarea></label>
          ${tagEditor(id,e.del?[]:(e.tags||[]),q.cat)}
          <div class="mx-row"><button type="button" class="mx-ghost" data-mind="next-q">پرسش دیگر</button>${saved(!!ans)}</div></div>
        <p class="mx-foot">${total?`تا امروز ${fa(total)} نوشته در بایگانی‌ات داری.`:'هر روز یک پرسش تازه. پاسخ‌ها فقط روی دستگاه و حساب همگام خودت می‌مانند.'}</p>
      </div>
      <div class="mx-self-side">${MU()?MU().todayCard():''}${onThisDay(q)}${monthSummary()}</div>
    </div>`;
  }
  function jState(j){
    const js=(store().journeys||{})[j.id]; if(!js||js.del) return {started:false,done:0};
    const run=js.run||1, es=store().entries||{}; const days=j.days.map((_,n)=>es[`j-${j.id}-${run}-${n}`]).map(x=>x&&!x.del&&x.text&&x.text.trim()?x:null);
    const done=days.filter(Boolean).length, next=days.findIndex(x=>!x); const k=today();
    const unlocked=next<0?false:next===0||(days[next-1]&&days[next-1].date<k);
    return {started:true,run,days,done,next,unlocked,complete:next<0,start:js.start};
  }
  function journeysHtml(){
    if(st.journey){ const j=D.JOURNEYS.find(x=>x.id===st.journey); if(j) return journeyHtml(j); }
    return `<div class="mx-journeys">${D.JOURNEYS.map(j=>{ const s=jState(j), pct=Math.round(100*s.done/j.days.length);
      return `<div class="mx-card mx-jcard" data-cat="${j.cat}"><p class="mx-kicker">${fa(j.days.length)} روز</p><h2>${esc(j.title)}</h2><p class="mx-sub">${esc(j.sub)}</p>
        <div class="mx-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${j.days.length}" aria-valuenow="${s.done}" aria-label="پیشرفت ${esc(j.title)}"><i style="width:${pct}%"></i></div>
        <div class="mx-row"><span class="mx-sub">${s.started?(s.complete?'کامل شد ✓':`روز ${fa(s.done+1)} از ${fa(j.days.length)}`):'شروع نشده'}</span>
        <button type="button" class="${s.started?'mx-ghost':'mx-primary sm'}" data-mind="journey-open" data-value="${j.id}">${s.started?(s.complete?'مرور':'ادامه'):'شروع سفر'}</button></div></div>`; }).join('')}</div>`;
  }
  function journeyHtml(j){
    const s=jState(j);
    return `<div class="mx-card mx-journey" data-cat="${j.cat}"><div class="mx-row"><button type="button" class="mx-ghost sm" data-mind="journey-back">→ همهٔ سفرها</button><span class="mx-sub">${fa(s.done)} از ${fa(j.days.length)}</span></div>
      <h2>${esc(j.title)}</h2><div class="mx-progress" aria-hidden="true"><i style="width:${Math.round(100*s.done/j.days.length)}%"></i></div>
      <ol class="mx-days">${j.days.map((p,n)=>{ const d=s.days&&s.days[n], cur=n===s.next, open=cur&&s.unlocked;
        const id=`j-${j.id}-${s.run||1}-${n}`;
        return `<li class="mx-day ${d?'done':''} ${cur?'cur':''} ${!d&&!open?'locked':''}"><span class="mx-daynum" aria-hidden="true">${d?'✓':fa(n+1)}</span><div>
          <p class="mx-day-t"><b>روز ${fa(n+1)}</b>${d?` · ${esc(label(d.date))}`:''}${!d&&!open?' · <small>'+(cur?'فردا باز می‌شود':'به‌زودی')+'</small>':''}</p>
          ${d||open?`<p class="mx-day-q">${esc(p)}</p>`:''}
          ${open?`<textarea rows="4" maxlength="3000" data-mind-journey="${esc(id)}" data-j="${j.id}" data-n="${n}" placeholder="برای خودت بنویس…" aria-label="پاسخ روز ${fa(n+1)}">${esc(((store().entries||{})[id]||{}).text||'')}</textarea>${saved(false)}`:d?`<blockquote>${esc(d.text)}</blockquote>`:''}
        </div></li>`; }).join('')}</ol>
      ${s.complete?`<p class="mx-center">این سفر کامل شد. <button type="button" class="mx-ghost sm" data-mind="journey-restart" data-value="${j.id}">شروع دوباره</button></p>`:''}</div>`;
  }
  function archiveHtml(){
    const q=st.archQ.trim(), tg=st.archTag, kind=st.archKind||'all', mc=st.archMcat||0, all=entries().sort((a,b)=>(b.date+b.at).localeCompare(a.date+a.at));
    const tags={}; all.forEach(e=>(e.tags||[]).forEach(t=>tags[t]=(tags[t]||0)+1));
    const isM=e=>e.cat==='method'&&e.mid, nM=all.filter(isM).length;
    const list=all.filter(e=>(kind==='all'||(kind==='method')===!!isM(e))&&(!mc||!isM(e)||e.mcat===mc)&&(!tg||(e.tags||[]).includes(tg))&&(!q||(e.text+' '+e.q+' '+(e.title||'')+' '+(e.tags||[]).join(' ')).includes(q)));
    const catL=e=>{ if(isM(e)){ const mm=MU()?.archiveMeta(e); return mm?mm.cat:'روش'; } return e.jid?(D.JOURNEYS.find(j=>j.id===e.jid)?.title||'سفر'):(D.CATS.find(c=>c.id===e.cat)?.label||'پرسش روزانه'); };
    const kindRow=nM?`<div class="mx-tags mm-akind" role="group" aria-label="نوع نوشته">${[['all','همه'],['write','نوشته‌ها'],['method','تمرین روش‌ها']].map(([v,l])=>`<button type="button" class="mx-tag ${kind===v?'on':''}" data-mind="arch-kind" data-value="${v}" aria-pressed="${kind===v}">${l}${v==='method'?` <small>${fa(nM)}</small>`:''}</button>`).join('')}</div>
      ${kind==='method'&&MU()?`<div class="mx-tags mm-amcat" role="group" aria-label="دستهٔ روش"><button type="button" class="mx-tag ${!mc?'on':''}" data-mind="arch-mcat" data-value="0" aria-pressed="${!mc}">همهٔ دسته‌ها</button>${MU().cats.filter(c=>all.some(e=>isM(e)&&e.mcat===c.id)).map(c=>`<button type="button" class="mx-tag ${mc===c.id?'on':''}" data-mind="arch-mcat" data-value="${c.id}" aria-pressed="${mc===c.id}">${esc(c.title)}</button>`).join('')}</div>`:''}`:'';
    return `<div class="mx-card mx-archive-head"><label class="mx-search"><span class="sr">جست‌وجو در نوشته‌ها</span><input type="search" data-mind-search value="${esc(st.archQ)}" placeholder="جست‌وجو در نوشته‌ها و تمرین‌ها…"></label>${kindRow}
      ${Object.keys(tags).length?`<div class="mx-tags" role="group" aria-label="فیلتر برچسب"><button type="button" class="mx-tag ${!tg?'on':''}" data-mind="arch-tag" data-value="" aria-pressed="${!tg}">همه</button>${Object.entries(tags).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([t,n])=>`<button type="button" class="mx-tag ${tg===t?'on':''}" data-mind="arch-tag" data-value="${esc(t)}" aria-pressed="${tg===t}">#${esc(t)} <small>${fa(n)}</small></button>`).join('')}</div>`:''}</div>
      <p class="mx-sub mx-count" aria-live="polite">${fa(list.length)} نوشته</p>
      <div class="mx-archive">${list.length?list.map(e=>`<article class="mx-card mx-entry ${isM(e)?'is-method':''}"><p class="mx-kicker">${esc(label(e.date))} · ${esc(catL(e))}</p>${e.q?`<h3>${esc(e.q)}</h3>`:''}<p class="mx-entry-t">${esc(e.text)}</p>
        <div class="mx-row">${(e.tags||[]).length?`<div class="mx-tags">${e.tags.map(t=>`<span class="mx-tag soft">#${esc(t)}</span>`).join('')}</div>`:'<span></span>'}<span class="mm-abtns">${isM(e)?`<button type="button" class="mx-ghost sm" data-mind="m-view" data-value="${esc(e.id)}">مشاهده</button>`:''}<button type="button" class="mx-link ${st.delArm===e.id?'warn':''}" data-mind="entry-del" data-value="${esc(e.id)}">${st.delArm===e.id?'مطمئنی؟ حذف':'حذف'}</button></span></div></article>`).join(''):`<p class="mx-empty">${q||tg?'نوشته‌ای با این جست‌وجو پیدا نشد.':'هنوز نوشته‌ای نداری. از «پرسش امروز» شروع کن.'}</p>`}</div>`;
  }

  // ---------------- shell / paint ----------------
  function particles(){ let h=''; for(let i=0;i<14;i++){ const x=(i*37+11)%100, y=(i*53+7)%100, s=3+(i*7%6), d=18+(i*11%16), dl=-(i*3.1%17); h+=`<i style="--x:${x}%;--y:${y}%;--s:${s}px;--d:${d}s;--dl:${dl}s"></i>`; } return h; }
  function bodyHtml(){ return st.tab==='breath'?breathHtml():st.tab==='check'?checkHtml():selfHtml(); }
  function shell(){
    const tabs=[['breath',ICON.breath,'تنفس آگاهانه'],['check',ICON.check,'بازدید درون'],['self',ICON.self,'خودشناسی']], th=theme();
    return `<div class="mind-layer mx" role="dialog" aria-modal="true" aria-labelledby="mindTitle" dir="rtl" lang="fa" data-mtheme="${th}" data-sec="${st.tab}">
      <div class="mx-bg" aria-hidden="true"><div class="mx-glow"></div><div class="mx-breathlight"></div><div class="mx-particles">${particles()}</div><div class="mx-grain"></div><div class="mx-veil"></div></div>
      <header class="mx-head"><button type="button" class="mx-icon" data-mind="close" aria-label="بستن و بازگشت">${ICON.back}</button>
        <h1 id="mindTitle">خودشناسی و آرامش</h1>
        <button type="button" class="mx-theme-btn" data-mind="theme" data-pref="${themePref()}" aria-label="تم صفحه: ${THEME_L[themePref()]}${themePref()==='auto'?' (پیروی از حالت تیرهٔ برنامه)':''} — برای تغییر بزن" title="تم صفحه: ${THEME_L[themePref()]} — خودکار / روشن / تیره">${themePref()==='auto'?ICON.auto:th==='dark'?ICON.moon:ICON.sun}<span>${THEME_L[themePref()]}</span></button></header>
      <nav class="mx-tabs" role="tablist" aria-label="بخش‌ها">${tabs.map(([k,ic,l])=>`<button type="button" role="tab" id="mindTab-${k}" aria-controls="mindBody" aria-selected="${st.tab===k}" tabindex="${st.tab===k?0:-1}" data-mind="tab" data-value="${k}">${ic}<span>${l}</span></button>`).join('')}</nav>
      <main class="mx-body" id="mindBody">${bodyHtml()}</main></div>`;
  }
  function paint(focusSel){
    const L=st.layer; if(!L) return;
    const body=L.querySelector('#mindBody'), top=body.scrollTop;
    const tmp=document.createElement('div'); tmp.innerHTML=shell(); const fresh=tmp.firstElementChild;
    L.dataset.mtheme=fresh.dataset.mtheme; L.dataset.sec=st.tab;
    L.querySelector('.mx-head').replaceWith(fresh.querySelector('.mx-head'));
    L.querySelector('.mx-tabs').replaceWith(fresh.querySelector('.mx-tabs'));
    const nb=fresh.querySelector('#mindBody'); body.replaceWith(nb); nb.scrollTop=top;
    if(st.tab==='breath') setLotus(.42);
    if(focusSel){ const f=L.querySelector(focusSel); f?.focus({preventScroll:true}); }
  }
  // ---------------- pending text saves ----------------
  function queue(key,fn){ st.pending[key]=fn; clearTimeout(st.pendT); const s=st.layer?.querySelector('#mindSaved'); if(s) s.textContent='…'; st.pendT=setTimeout(()=>{ flush(); const s2=st.layer?.querySelector('#mindSaved'); if(s2) s2.innerHTML='<span class="mx-dot" aria-hidden="true"></span>ذخیره شد'; },450); }
  function flush(){ clearTimeout(st.pendT); const p=st.pending; st.pending={}; const fns=Object.values(p); if(fns.length) save(m=>fns.forEach(f=>f(m))); }
  function entryFor(m,id,base){ m.entries=m.entries||{}; const e=m.entries[id]&&!m.entries[id].del?m.entries[id]:{id,tags:[],...base}; m.entries[id]=e; e.at=Date.now(); return e; }
  function curQBase(){ const q=todayQ(); return {date:today(),cat:q.cat,qid:q.qid,q:q.q}; }
  function addTag(raw){ const t=String(raw||'').replace(/^#+/,'').trim().replace(/\s+/g,'‌').slice(0,24); if(!t) return; const id=st.layer.querySelector('[data-entry]')?.dataset.entry; if(!id) return; flush();
    save(m=>{ const e=entryFor(m,id,curQBase()); e.tags=[...new Set([...(e.tags||[]),t])].slice(0,12); }); paint('[data-mind-tag]'); }

  // ---------------- events ----------------
  function onClick(e){
    const b=e.target.closest('[data-mind]'); if(!b||!st.layer||!st.layer.contains(b)) return;
    const a=b.dataset.mind, v=b.dataset.value;
    if(a==='close'){ close(true); return; }
    if(a.startsWith('m-')){ MU()?.onClick(a,v,b); return; }
    if(a==='theme'){ const order=['auto','light','dark'], nt=order[(order.indexOf(themePref())+1)%3]; save(m=>{ m.prefs=m.prefs||{}; m.prefs.theme=nt; }); st.layer.dataset.mtheme=theme(); paint('[data-mind=theme]'); return; }
    if(a==='tab'){ if(st.tab!==v){ flush(); brFinish(false); MU()?.stop(); st.tab=v; st.delArm=null; paint(`#mindTab-${v}`); st.layer.querySelector('#mindBody').scrollTop=0; } return; }
    // breath
    if(a==='intent'){ const it=INTENTS.find(x=>x[0]===v); if(!it) return; if(st.br.running||st.br.paused) brFinish(false); save(m=>{ m.prefs=m.prefs||{}; m.prefs.intent=v; m.prefs.pattern=it[2]; }); paint(`[data-mind=intent][data-value="${v}"]`); return; }
    if(a==='pattern'||a==='minutes'){ if(st.br.running||st.br.paused) brFinish(false); save(m=>{ m.prefs=m.prefs||{}; m.prefs[a]=a==='minutes'?Number(v):v; if(a==='pattern'){ const it=INTENTS.find(x=>x[2]===v); m.prefs.intent=it?it[0]:''; } }); paint(`[data-mind=${a}][data-value="${v}"]`); return; }
    if(a==='ambient'){ save(m=>{ m.prefs=m.prefs||{}; m.prefs.ambient=v; }); b.parentElement.querySelectorAll('[role=radio]').forEach(x=>x.setAttribute('aria-checked',String(x===b))); if(v==='none') ambStop(.6); else ambPreview(v); return; }
    if(a==='cue'||a==='vibrate'||a==='haptic'){ const key=a==='haptic'?'hapticOnly':a; save(m=>{ m.prefs=m.prefs||{}; const cur=key==='cue'?m.prefs.cue!==false:m.prefs[key]===true; m.prefs[key]=!cur; });
      const on=key==='cue'?prefs().cue!==false:prefs()[key]===true; b.setAttribute('aria-pressed',String(on));
      if(key==='hapticOnly'){ if(on) ambStop(.5); else if(st.br.running) ambStart(); eyes(); const ns=st.layer.querySelectorAll('.mx-note:not(.mx-novib)'); const n2=ns[ns.length-1]; if(n2) n2.textContent=on?(canVib()?EYES_NOTE:'حالت چشم‌بسته روشن است: چشم‌ها را ببند و با نوای نرم و نبض نور نفس بکش.'):'صدای پس‌زمینه بدون اینترنت ساخته می‌شود.'; if(on&&!canVib()) softTone('inhale'); }
      if(on&&(key==='vibrate'||key==='hapticOnly')) vibrate(20); return; }
    if(a==='br-start'){ brStart(); return; }
    if(a==='br-stop'){ brFinish(false); return; }
    // check-in
    if(a==='sub-check'){ flush(); st.sub.check=v; st.cLimit=20; paint(`[data-mind=sub-check][data-value=${v}]`); return; }
    if(a==='sub-breath'){ if(v!=='practice') brFinish(false); st.sub.breath=v; st.bDay=null; st.delArm=null; paint(`[data-mind=sub-breath][data-value=${v}]`); return; }
    if(a==='bmonth'||a==='cmonth'){ const key=a==='bmonth'?'bOff':'cOff', back=Number(v)<st[key]; st[key]=Math.min(0,Number(v)||0); st.bDay=null; st.cLimit=20;
      paint(`[data-mind=${a}][data-value="${back?st[key]-1:st[key]+1}"]`); if(!back&&st[key]===0) st.layer.querySelector(`[data-mind=${a}]`)?.focus(); return; }
    if(a==='bday'){ st.bDay=st.bDay===v||!v?null:v; paint(v?`[data-mind=bday][data-value="${v}"]`:'[data-mind=sub-breath][data-value=history]'); return; }
    if(a==='sess-del'){ if(st.delArm!=='s:'+v){ st.delArm='s:'+v; paint(`[data-mind=sess-del][data-value="${v}"]`); return; } st.delArm=null; save(m=>{ if(m.sessions&&m.sessions[v]) m.sessions[v]={id:v,del:true,at:Date.now()}; }); paint('[data-mind=sub-breath][data-value=history]'); return; }
    if(a==='chist-more'){ st.cLimit+=20; paint(); return; }
    if(a==='range'){ st.range=v; paint(`[data-mind=range][data-value=${v}]`); return; }
    if(a==='open-report'){ if(window.PeyvasteExtrasLoad) window.PeyvasteExtrasLoad().then(X=>X&&X.openReport({from:'mind'})); return; }
    if(a==='body-view'){ st.bodyView=v==='back'?'back':'front'; paint(`[data-mind=body-view][data-value=${st.bodyView}]`); return; }
    if(a==='slot'){ flush(); st.slot=v; st.coreDraft=null; paint(`[data-mind=slot][data-value=${v}]`); return; }
    if(a==='mood'||a==='energy'){ flush(); updCheck(c=>{ c[a]=Number(v); }); paint(`[data-mind=${a}][data-value="${v}"]`); return; }
    if(a==='core'){ flush(); const was=rec().core; updCheck(c=>{ if(c.core!==v){ c.core=v; c.feel=''; } }); paint(`[data-mind=core][data-value="${v}"]`); if(was!==v){ const n=st.layer.querySelector('.mx-nuance button'); n?.scrollIntoView?.({block:'nearest',behavior:reduced()?'auto':'smooth'}); } return; }
    if(a==='feel'){ flush(); updCheck(c=>{ c.feel=c.feel===v?'':v; }); paint(`[data-mind=feel][data-value="${v}"]`); return; }
    if(a==='body'){ flush(); updCheck(c=>{ c.body=normBody(c.body); c.body[v]=((Number(c.body[v])||0)+1)%4; if(!c.body[v]) delete c.body[v]; }); const isList=b.classList.contains('mx-area'); paint(isList?`.mx-area[data-value="${v}"]`:`.bs-a[data-value="${v}"]`); return; }
    // self
    if(a==='sub-self'){ flush(); MU()?.stop(); if(v==='methods') MU()?.reset(); st.sub.self=v; st.journey=null; st.delArm=null; paint(`[data-mind=sub-self][data-value=${v}]`); return; }
    if(a==='cat'){ flush(); save(m=>{ m.prefs=m.prefs||{}; m.prefs.cat=v; }); paint(`[data-mind=cat][data-value="${v}"]`); return; }
    if(a==='next-q'){ flush(); const k=today(); save(m=>{ m.qShift=m.qShift||{}; m.qShift[k]=(Number(m.qShift[k])||0)+1; }); paint('[data-mind=next-q]'); return; }
    if(a==='tag-add'){ addTag(v); return; }
    if(a==='tag-del'){ const id=st.layer.querySelector('[data-entry]')?.dataset.entry; flush(); save(m=>{ const e=entryFor(m,id,curQBase()); e.tags=(e.tags||[]).filter(t=>t!==v); }); paint('[data-mind-tag]'); return; }
    if(a==='journey-open'){ flush(); const j=D.JOURNEYS.find(x=>x.id===v); if(!j) return; if(!jState(j).started) save(m=>{ m.journeys=m.journeys||{}; m.journeys[v]={id:v,start:today(),run:1,at:Date.now()}; }); st.journey=v; paint('[data-mind=journey-back]'); st.layer.querySelector('#mindBody').scrollTop=0; return; }
    if(a==='journey-back'){ flush(); st.journey=null; paint('[data-mind=journey-open]'); return; }
    if(a==='journey-restart'){ save(m=>{ const js=m.journeys[v]; m.journeys[v]={id:v,start:today(),run:(js&&js.run||1)+1,at:Date.now()}; }); paint('[data-mind=journey-back]'); return; }
    if(a==='arch-kind'){ st.archKind=v; st.archMcat=0; paint(`[data-mind=arch-kind][data-value="${v}"]`); return; }
    if(a==='arch-mcat'){ st.archMcat=Number(v)||0; paint(`[data-mind=arch-mcat][data-value="${v}"]`); return; }
    if(a==='arch-tag'){ st.archTag=v; paint(`[data-mind=arch-tag][data-value="${v}"]`); return; }
    if(a==='entry-del'){ if(st.delArm!==v){ st.delArm=v; paint(`[data-mind=entry-del][data-value="${v}"]`); return; } st.delArm=null; save(m=>{ if(m.entries&&m.entries[v]) m.entries[v]={id:v,del:true,at:Date.now()}; if(v.startsWith('a-')&&m.answers){ const d=v.slice(2); if(m.answers[d]) m.answers[d]={...m.answers[d],text:'',at:Date.now()}; } }); paint('[data-mind-search]'); return; }
  }
  function onInput(e){
    const t=e.target; if(!st.layer) return;
    if(t.dataset.mindNote!==undefined){ const key=t.dataset.mindNote, val=t.value, k=today(), s=curSlot(); queue('n'+key,m=>{ const id=k+'|'+s; m.checks=m.checks||{}; const c=m.checks[id]=(m.checks[id]&&!m.checks[id].del)?m.checks[id]:{id,date:k,slot:s,body:{},grat:['','',''],notes:{}}; c.notes=c.notes||{}; c.notes[key]=val; c.at=Date.now(); }); return; }
    if(t.dataset.mindGrat!==undefined){ const i=+t.dataset.mindGrat, val=t.value, k=today(), s=curSlot(); queue('g'+i,m=>{ const id=k+'|'+s; m.checks=m.checks||{}; const c=m.checks[id]=(m.checks[id]&&!m.checks[id].del)?m.checks[id]:{id,date:k,slot:s,body:{},grat:['','',''],notes:{}}; c.grat=Array.isArray(c.grat)?c.grat:['','','']; c.grat[i]=val; c.at=Date.now(); }); return; }
    if(t.dataset.mindAnswer){ const id=t.dataset.mindAnswer, val=t.value, base={date:today(),cat:t.dataset.cat,qid:t.dataset.qid,q:todayQ().q}; queue('a',m=>{ const e=entryFor(m,id,base); e.text=val; }); return; }
    if(t.dataset.mindJourney){ const id=t.dataset.mindJourney, val=t.value, j=D.JOURNEYS.find(x=>x.id===t.dataset.j), n=+t.dataset.n;
      queue('j'+id,m=>{ const e=entryFor(m,id,{date:today(),cat:j.cat,jid:j.id,jday:n,q:`${j.title} · روز ${fa(n+1)}: ${j.days[n]}`}); e.text=val; if(!e.date) e.date=today(); }); return; }
    if(t.dataset.mf!==undefined||t.dataset.mmSearch!==undefined){ MU()?.onInput(t); return; }
    if(t.dataset.mindCsearch!==undefined){ st.cQ=t.value; st.cLimit=20; const tmp=document.createElement('div'); tmp.innerHTML=checkHistList(); st.layer.querySelector('.mx-chist')?.replaceWith(tmp.firstElementChild); return; }
    if(t.dataset.mindSearch!==undefined){ st.archQ=t.value; const tmp=document.createElement('div'); tmp.innerHTML=archiveHtml(); const L=st.layer;
      L.querySelector('.mx-archive')?.replaceWith(tmp.querySelector('.mx-archive')); L.querySelector('.mx-count')?.replaceWith(tmp.querySelector('.mx-count')); return; }
    if(t.dataset.mindVol!==undefined){ const v=Number(t.value); save(m=>{ m.prefs=m.prefs||{}; m.prefs.volume=v; }); if(amb.master) amb.master.gain.setTargetAtTime(ambVol(),amb.ctx.currentTime,.15); else if(prefs().ambient&&prefs().ambient!=='none') ambPreview(prefs().ambient); return; }
  }
  function onChange(e){ const t=e.target; if(t.dataset.mindJourney!==undefined){ /* re-render when a journey day is written so progress updates */ flush(); } }
  function onKey(e){
    if(!st.open) return;
    if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); close(true); return; }
    const t=e.target;
    if(t.dataset&&t.dataset.mindTag!==undefined&&(e.key==='Enter'||e.key===','||e.key==='،')){ e.preventDefault(); e.stopImmediatePropagation(); addTag(t.value); return; }
    if((e.key==='Enter'||e.key===' ')&&t instanceof SVGElement&&t.dataset.mind){ e.preventDefault(); e.stopImmediatePropagation(); t.dispatchEvent(new MouseEvent('click',{bubbles:true})); return; }
    const tab=t.closest?.('[role=tab]');
    if(tab&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){ e.preventDefault(); e.stopImmediatePropagation(); const all=[...st.layer.querySelectorAll('[role=tab]')]; const i=all.indexOf(tab); all[(i+(e.key==='ArrowLeft'?1:-1)+all.length)%all.length].click(); return; }
    if(e.key==='Tab'){ const f=[...st.layer.querySelectorAll('button:not([disabled]),a[href],textarea,input,select,summary,[tabindex="0"]')].filter(x=>x.getClientRects().length); if(!f.length) return; const first=f[0], last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); } else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); } }
    if(['ArrowUp','ArrowDown','Home','End',' ','PageUp','PageDown'].includes(e.key)&&!/TEXTAREA|INPUT/.test(t.tagName)) e.stopImmediatePropagation();
  }
  function onPop(){ if(st.open&&!(history.state&&history.state.peyvasteMind)) close(false); }
  function onVis(){ if(document.hidden&&st.br.running&&!prefs().hapticOnly){ /* keep running; ambient continues */ } }
  function open(){
    if(st.open||!S()) return;
    loadMethods();
    migrate();
    try{ st.mu&&st.mu.pullDrafts&&st.mu.pullDrafts(); }catch(e){}
    st.open=true; st.lastFocus=document.activeElement; st.slot=slotNow(); st.journey=null; st.delArm=null;
    const w=document.createElement('div'); w.innerHTML=shell(); st.layer=w.firstElementChild; document.body.appendChild(st.layer);
    document.documentElement.classList.add('mind-open');
    st.mo=new MutationObserver(()=>{ if(st.layer&&themePref()==='auto'&&st.layer.dataset.mtheme!==theme()) paint(); }); st.mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-appearance']});
    st.layer.addEventListener('click',onClick); st.layer.addEventListener('input',onInput); st.layer.addEventListener('change',onChange);
    if(st.tab==='breath') setLotus(.42);
    try{ history.pushState({...(history.state||{}),peyvasteMind:true},''); }catch(e){}
    requestAnimationFrame(()=>{ st.layer?.classList.add('is-in'); st.layer?.querySelector(`#mindTab-${st.tab}`)?.focus({preventScroll:true}); });
  }
  function close(viaUi){
    if(!st.open) return;
    flush(); brFinish(false); MU()?.stop(); try{ st.mu&&st.mu.flushDrafts&&st.mu.flushDrafts(); }catch(e){} ambStop(.3); st.mo?.disconnect(); st.mo=null;
    st.open=false; const L=st.layer; st.layer=null;
    document.documentElement.classList.remove('mind-open');
    L.classList.remove('is-in'); L.classList.add('is-out');
    setTimeout(()=>L.remove(),reduced()?0:240);
    if(viaUi&&history.state&&history.state.peyvasteMind){ try{ history.back(); }catch(e){} }
    const back=document.querySelector('.deck-mind-btn')||st.lastFocus; back?.focus?.({preventScroll:true});
  }
  document.addEventListener('keydown',onKey,true);
  window.addEventListener('popstate',onPop);
  document.addEventListener('visibilitychange',onVis);
  window.PeyvasteMind={open,close,isOpen:()=>st.open,PATTERNS,_migrate:migrate,_streak:streak,AMBIENTS,ambient:()=>{const a=prefs().ambient;return AMBIENTS.some(x=>x[0]===a)?a:'none';},setAmbient:v=>{if(AMBIENTS.some(x=>x[0]===v))save(m=>{m.prefs=m.prefs||{};m.prefs.ambient=v;});},ambPreview:k=>{if(k==='none')ambStop(.6);else ambPreview(k);},ambStop:()=>{if(!st.br.running)ambStop(.6);}};
})();
