/* Peyvaste 8.5.3 — «روش‌های خودشناسی» sub-view of the mind page.
   Content: window.PeyvasteMethodsData (methods-data.js, from the author's guide). This file is UI only.
   Practices are saved as entries {cat:'method', mid, mcat, data, text} in PeyvasteMindStore → synced by id like every entry.
   Favourites: mind.mfav[n] = {id,on,at}. Drafts are device-local (localStorage). Fully offline. */
(function(){
  'use strict';
  window.PeyvasteMethodsUI=function(ctx){
    const {esc,fa,seg,store,save,today,label,uid,paint,st}=ctx;
    const MD=window.PeyvasteMethodsData||{methods:[],cats:[],goals:[],legend:[]};
    const M=MD.methods, byN=n=>M.find(x=>x.n===Number(n)), catOf=id=>MD.cats.find(c=>c.id===Number(id))||{title:''};
    const EVS={strong:'قوی',mid:'متوسط',trad:'سنت / بالینی',weak:'ضعیف'};
    const evL=id=>(MD.legend.find(x=>x.id===id)||{}).label||'';
    const evD=id=>(MD.legend.find(x=>x.id===id)||{}).desc||'';
    const CARE=[2,33,34]; // the guide's closing note names trauma, painful memories, schemas and attachment
    const DKEY='peyvaste_mdraft_v1';
    // 8.6.0: drafts also travel between devices through the synced store (mind.mdraft[n]={d,at} — merged by newer `at`).
    // The local copy (peyvaste_mdraft_v1) keeps its old shape; per-draft timestamps live in a side key.
    const DAT='peyvaste_mdraft_at_v1';
    const s=()=>{ if(!st.m){ st.m={cat:0,q:'',ev:'',goal:-1,open:0,view:'',from:'',flash:'',shift:0,drafts:loadDrafts(),edit:null,editData:null}; pullDrafts(); } return st.m; };
    function loadDrafts(){ try{ return JSON.parse(localStorage.getItem(DKEY)||'{}')||{}; }catch(e){ return {}; } }
    let dAt=(()=>{ try{ return JSON.parse(localStorage.getItem(DAT)||'{}')||{}; }catch(e){ return {}; } })(), synced={};
    const jd=o=>JSON.stringify(o||{});
    function pullDrafts(){ const x=st.m; if(!x) return; const R=store().mdraft; if(!R||typeof R!=='object') return; let ch=false;
      for(const [n,r] of Object.entries(R)){ if(!r||typeof r!=='object') continue; const at=Number(r.at)||0;
        if(at>(Number(dAt[n])||0)){ x.drafts[n]=r.del?{}:JSON.parse(jd(r.d)); dAt[n]=at; ch=true; }
        synced[n]=r.del?'{}':jd(r.d); }
      if(ch){ try{ localStorage.setItem(DKEY,JSON.stringify(x.drafts)); localStorage.setItem(DAT,JSON.stringify(dAt)); }catch(e){} } }
    let dT=0, sT=0;
    function keepDrafts(){ clearTimeout(dT); dT=setTimeout(()=>{ const x=s(), now=Date.now();
        for(const [n,d] of Object.entries(x.drafts)){ const j=jd(d); if(j!==(synced[n]??'{}')) dAt[n]=now; }
        try{ localStorage.setItem(DKEY,JSON.stringify(x.drafts)); localStorage.setItem(DAT,JSON.stringify(dAt)); }catch(e){} },300);
      clearTimeout(sT); sT=setTimeout(pushDrafts,1500); }
    function pushDrafts(){ const x=s(), out=[]; for(const [n,d] of Object.entries(x.drafts)){ const j=jd(d); if(j!==(synced[n]??'{}')) out.push([n,j]); }
      if(!out.length) return; const now=Date.now();
      save(m=>{ m.mdraft=m.mdraft&&typeof m.mdraft==='object'?m.mdraft:{}; for(const [n,j] of out){ const at=Number(dAt[n])||now; m.mdraft[n]=j==='{}'?{del:true,at}:{d:JSON.parse(j),at}; synced[n]=j; } }); }
    const draft=n=>{ const x=s(); if(x.edit&&x.edit.n===Number(n)) return x.editData||(x.editData={}); return x.drafts[n]||(x.drafts[n]={}); };
    const hhmm=ts=>{ const d=new Date(ts); return fa(String(d.getHours()).padStart(2,'0'))+':'+fa(String(d.getMinutes()).padStart(2,'0')); };

    // ---------- interactive practice specs (UI only; wording follows each method's «تمرین کوچک») ----------
    const T=(k,l,ph)=>({k,l,t:'t',ph}), A=(k,l,ph,r)=>({k,l,t:'a',ph,r:r||3}), SL=(k,l,lo,hi)=>({k,l,t:'s',lo,hi});
    const RIASEC=[['R','واقع‌گرا','کار با دست، ابزار، طبیعت و چیزهای ملموس'],['I','پژوهشی','تحلیل، پرسیدن، حل مسئله و یادگیری'],['A','هنری','خلق کردن، بیان آزاد، طراحی، نوشتن یا موسیقی'],
      ['S','اجتماعی','کمک، آموزش، مراقبت و کار با مردم'],['E','متهور','رهبری، متقاعد کردن و شروع کارهای تازه'],['C','قراردادی','نظم، داده‌ها، جزئیات و روال مشخص']];
    const VALUES=['آزادی','استقلال','خلاقیت','کنجکاوی','ماجراجویی','لذت','شادی','موفقیت','شایستگی','نفوذ','ثروت','امنیت','سلامت','نظم','خانواده','سنت','ایمان','احترام','فروتنی','مهربانی','وفاداری','صداقت','عدالت','برابری','صلح','طبیعت','دانش','زیبایی','دوستی','مسئولیت'];
    const VLQ_BASE=['خانواده','کار','سلامت'], VLQ_MORE=['روابط نزدیک','دوستی','رشد و یادگیری','تفریح','معنویت','جامعه'];
    const METTA=['باشد که آرام باشم.','باشد که در امان باشم.','باشد که با خودم مهربان باشم.','باشد که او آرام باشد.','باشد که او در امان باشد.','باشد که همه آسوده باشند.'];
    const TEST_NOTE='این برنامه پرسشنامه را اجرا یا نمره‌گذاری نمی‌کند. نسخهٔ معتبر را از منبع رسمی تکمیل کن و این‌جا فقط تأملت را بنویس.';
    const P={
      1:[{rows:3,k:'r',lab:'اتفاق',cols:[['ev','اتفاق مهم'],['feel','احساس همراه'],['react','واکنش من']]}],
      2:[{timer:[10,5,15]},T('topic','دربارهٔ کدام اتفاق؟','اتفاقی دشوار اما قابل‌تحمل'),A('text','احساس‌هایت را بنویس','بی‌قضاوت؛ فقط برای خودت…',8)],
      3:[T('sit','کدام واکنش؟','موقعیت و واکنشی که می‌خواهی بفهمی'),A('why','چرا چنین واکنشی نشان دادم؟'),A('evid','چه شواهدی برای توضیحم دارم؟')],
      4:[{special:'esm'}],
      5:[{timer:[3,5,10]},A('noticed','چه افکار و احساس‌هایی را دیدی؟','اختیاری')],
      6:[A('mistake','چه اشتباهی پیش آمد؟'),A('friend','اگر برای دوستم پیش می‌آمد، به او چه می‌گفتم؟'),A('self','همان جملهٔ حمایتگرانه، این بار برای خودم')],
      7:[T('conflict','تعارض اخیر','در چند کلمه'),A('third','توصیف از دید شخص سوم، با زبان بی‌طرف','مثلاً: «او وقتی شنید… احساس کرد…»',5)],
      8:[{special:'johari'}],
      9:[{rows:4,k:'r',lab:'همکار',cols:[['who','نام یا نقش'],['str','یک نقطهٔ قوت'],['imp','یک رفتار قابل‌بهبود']]}],
      10:[{rows:3,k:'r',lab:'ویژگی',cols:[['trait','ویژگی شخصیتی'],['me','برداشت من'],['f1','ارزیابی دوست اول'],['f2','ارزیابی دوست دوم']]},A('gap','کجا برداشت‌ها با هم فرق داشت؟')],
      11:[{rows:3,k:'r',lab:'روایت',cols:[['who','چه کسی'],['story','موقعیتی که بهترین عملکردم را داشتم']]},A('pattern','چه الگوی مشترکی در این روایت‌ها می‌بینم؟')],
      12:[{test:1},T('t1','ویژگی برجستهٔ اول'),T('t2','ویژگی برجستهٔ دوم'),A('ref','این دو ویژگی در زندگی روزمره‌ام چطور دیده می‌شوند؟')],
      13:[{test:1},T('hh','نمرهٔ صداقت‌ـ‌فروتنی من (از نتیجهٔ رسمی)'),A('interp','تفسیر من از این نمره')],
      14:[{rows:3,k:'r',lab:'توانمندی',cols:[['s','توانمندی برجسته'],['ex','یک مثال واقعی']]}],
      15:[{rows:3,k:'r',lab:'موقعیت',cols:[['sit','موقعیت'],['emo','هیجان مشاهده‌شده'],['cue','نشانه‌های آن']]}],
      16:[{rows:3,k:'r',lab:'موقعیت',cols:[['sit','موقعیت'],['how','چطور هیجانم را مدیریت کردم']]}],
      17:[T('sit','موقعیت ناراحت‌کننده'),SL('clarity','وضوح احساس','مبهم','کاملاً روشن'),SL('control','کنترل رفتار','از دستم رفت','کاملاً در کنترل'),A('note','یادداشت','اختیاری')],
      18:[{rows:5,k:'r',lab:'توصیف',cols:[['d','یک توصیف اصلی از خودم']]},A('cons','این توصیف‌ها چقدر با هم سازگارند؟ کجا تناقض می‌بینم؟')],
      19:[{special:'holland'},A('why','چرا این سه حوزه برایم جذاب‌ترند؟')],
      20:[{test:1},T('type','نتیجهٔ MBTI من'),A('cmp','مقایسه با توصیف‌های پیوستهٔ پنج عامل بزرگ')],
      21:[{test:1},T('type','توصیف انیاگرامی که خواندم'),A('pro','مثال‌های موافق'),A('con','مثال‌های مخالف')],
      22:[{cols:[['a','A · رویداد فعال‌کننده','چه اتفاقی افتاد؟'],['b','B · باور','چه چیزی به خودم گفتم؟'],['c','C · پیامد','چه احساس و رفتاری؟']]}],
      23:[{cols:[['sit','موقعیت','کجا، کی، با چه کسی؟'],['feel','احساس','چه احساسی و چقدر؟'],['thought','اولین فکر خودکار','چه چیزی از ذهنم گذشت؟']]}],
      24:[T('thought','فکر منفی'),{cols:[['for1','شاهد موافق ۱'],['for2','شاهد موافق ۲']]},{cols:[['ag1','شاهد مخالف ۱'],['ag2','شاهد مخالف ۲']]},A('bal','برداشت واقع‌بینانه‌تر')],
      25:[{special:'tally'}],
      26:[{special:'exp'}],
      27:[{special:'values'}],
      28:[{rows:3,k:'r',lab:'حوزه',cols:[['area','حوزهٔ زندگی'],['q','دوست دارم نمایندهٔ چه ویژگی‌هایی باشم؟']],ph:['خانواده','کار','دوستی']}],
      29:[{special:'vlq'}],
      30:[{rows:3,k:'r',lab:'هدف',cols:[['goal','هدف فعلی'],['why','چرا واقعاً این هدف را می‌خواهم؟']]}],
      31:[SL('aut','خودمختاری — حس انتخاب و اختیار','کم','زیاد'),SL('comp','شایستگی — حس توانستن','کم','زیاد'),SL('rel','ارتباط — حس پیوند با دیگران','کم','زیاد'),A('note','در هفتهٔ گذشته چه چیزی بر این نمره‌ها اثر داشت؟')],
      32:[{timer:[5]},T('val','مهم‌ترین ارزش من'),A('text','موقعیتی که این ارزش در آن نمود پیدا کرد','',6)],
      33:[A('react','یک واکنش تکراری شدید'),A('past','موقعیت‌های مشابه در گذشته'),A('pattern','چه الگویی می‌بینم؟')],
      34:[T('sit','موقعیتی که احساس فاصلهٔ عاطفی کردم'),A('th','افکار معمول من'),A('beh','رفتارهای معمول من')],
      35:[{rows:5,k:'r',lab:'نقطهٔ عطف',cols:[['ev','نقطهٔ عطف'],['mean','معنای کنونی آن برای من']]}],
      36:[{cols:[['am','هستم','هر ویژگی در یک خط'],['want','می‌خواهم باشم','هر ویژگی در یک خط'],['should','باید باشم','هر ویژگی در یک خط']],r:5},A('gap','بیشترین فاصله کجاست و چه احساسی همراهش است؟')],
      37:[T('trait','ویژگی آزاردهنده در دیگران'),A('self','آیا نشانه‌ای از آن را در خودم می‌بینم؟ کجا؟'),A('counter','شواهدی که خلاف آن است')],
      38:[T('beh','یک رفتار امروز'),A('int','نیت پشت آن'),A('fix','امکان اصلاح')],
      39:[{timer:[5,3,10],counter:1},A('noticed','یادداشت پس از مراقبه','اختیاری')],
      40:[{timer:[3,5,10],phrases:METTA},T('other','فرد دیگری که برایش آرزوی خیر کردم','اختیاری'),A('noticed','چه حسی داشتم؟','اختیاری')]
    };
    // ---------- data helpers ----------
    function mEntries(){ return Object.values(store().entries||{}).filter(e=>e&&!e.del&&e.cat==='method'&&e.mid); }
    function stats(){ const o={}; for(const e of mEntries()){ const x=o[e.mid]||(o[e.mid]={n:0,last:''}); x.n++; if(e.date>x.last) x.last=e.date; } return o; }
    function favs(){ return new Set(Object.values(store().mfav||{}).filter(x=>x&&x.on).map(x=>Number(x.id))); }
    const getP=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
    function setP(o,p,v){ const ks=p.split('.'); let a=o; ks.slice(0,-1).forEach((k,i)=>{ if(a[k]==null||typeof a[k]!=='object') a[k]=/^\d+$/.test(ks[i+1])?[]:{}; a=a[k]; }); a[ks[ks.length-1]]=v; }
    const filled=v=>v!=null&&(typeof v==='number'||(typeof v==='string'&&v.trim())||(Array.isArray(v)&&v.some(filled))||(typeof v==='object'&&!Array.isArray(v)&&Object.values(v).some(filled)));
    const splitList=t=>String(t||'').split(/[\n،,؛;]+/).map(x=>x.trim()).filter(Boolean);
    const norm=x=>x.replace(/\u200c/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
    function johari(d){ const self=(d.self||[]).map(x=>String(x||'').trim()).filter(Boolean), others=[...splitList(d.o1),...splitList(d.o2)];
      const sN=new Map(self.map(x=>[norm(x),x])), oN=new Map(); others.forEach(x=>{ if(!oN.has(norm(x))) oN.set(norm(x),x); });
      return {open:[...sN.keys()].filter(k=>oN.has(k)).map(k=>sN.get(k)),hidden:[...sN.keys()].filter(k=>!oN.has(k)).map(k=>sN.get(k)),blind:[...oN.keys()].filter(k=>!sN.has(k)).map(k=>oN.get(k))}; }
    function vlqAreas(d){ return [...VLQ_BASE,...VLQ_MORE.filter(a=>(d.more||[]).includes(a))]; }
    // plain-text summary → archive text + search
    function summary(n,d){
      const out=[]; const add=(l,v)=>{ if(filled(v)) out.push(`${l}: ${Array.isArray(v)?v.filter(filled).join('، '):v}`); };
      if(d.timer&&d.timer.sec) out.push(`مدت: ${fa(Math.floor(d.timer.sec/60))} دقیقه${d.timer.sec%60?` و ${fa(d.timer.sec%60)} ثانیه`:''}${d.timer.full?' (کامل)':''}${d.timer.dist!=null?` · پرت‌شدن توجه: ${fa(d.timer.dist)} بار`:''}`);
      for(const b of P[n]||[]){
        if(b.k&&b.t){ add(b.l,b.t==='s'&&filled(d[b.k])?`${fa(d[b.k])} از ۱۰`:d[b.k]); }
        else if(b.rows){ (d[b.k]||[]).forEach((r,i)=>{ if(r&&filled(r)) out.push(`${b.lab} ${fa(i+1)}: `+b.cols.map(([k,l])=>filled(r[k])?`${l}: ${r[k]}`:'').filter(Boolean).join(' · ')); }); }
        else if(b.cols){ b.cols.forEach(([k,l])=>add(l,d[k])); }
        else if(b.special==='johari'){ const j=johari(d); add('خودم',(d.self||[]).filter(filled)); add('دیگران',[...splitList(d.o1),...splitList(d.o2)]); add('آشکار',j.open); add('پنهان',j.hidden); add('نقطهٔ کور',j.blind); add('ناشناخته',d.unk); }
        else if(b.special==='values'){ const p=d.picked||[]; add('پنج ارزش اصلی',p.slice(0,5).map((v,i)=>`${fa(i+1)}. ${v}`)); add('بقیهٔ انتخاب‌ها',p.slice(5)); add('یادداشت',d.note); }
        else if(b.special==='holland'){ const h=d.h||[]; add('سه حوزهٔ جذاب‌تر',h.map((c,i)=>`${fa(i+1)}. ${(RIASEC.find(x=>x[0]===c)||[0,c])[1]}`)); if(h.length) out.push(`کد: ${h.join('')}`); }
        else if(b.special==='vlq'){ vlqAreas(d).forEach(a=>{ const im=(d.imp||{})[a], co=(d.con||{})[a]; if(im!=null||co!=null) out.push(`${a}: اهمیت ${im!=null?fa(im):'—'} · هماهنگی ${co!=null?fa(co):'—'}`); }); add('یادداشت',d.note); }
        else if(b.special==='esm'){ add('احساس',d.feel); add('فعالیت',d.act); add('موقعیت',d.where); }
        else if(b.special==='tally'){ add('رفتار',d.beh); add('موقعیت',d.sit); }
        else if(b.special==='exp'){ add('پیش‌بینی',d.pred); add('آزمایش',d.test); add('نتیجه',d.result); add('مقایسه',d.cmp); }
      }
      return out.join('\n');
    }
    function saveEntry(n,data,extra){ const m=byN(n), id='m-'+uid(), now=Date.now(); const text=summary(n,data)||m.title;
      save(x=>{ x.entries=x.entries||{}; x.entries[id]={id,date:today(),cat:'method',mid:m.n,mcat:m.cat,title:m.title,q:'روش: '+m.title,text,data,tags:[],at:now,...(extra||{})}; }); return id; }

    // ---------- small renderers ----------
    const badge=(ev,long)=>`<span class="mm-ev" data-ev="${ev}" title="${esc(evL(ev))}: ${esc(evD(ev))}"><i aria-hidden="true"></i><span class="sr">سطح شواهد: </span>${esc(long?evL(ev):EVS[ev])}</span>`;
    const star=(n,on)=>`<button type="button" class="mm-star" data-mind="m-star" data-value="${n}" aria-pressed="${on}" aria-label="${on?'برداشتن سنجاق':'سنجاق کردن'}: ${esc(byN(n).title)}" title="${on?'سنجاق‌شده':'سنجاق کن'}">${on?'★':'☆'}</button>`;
    const flash=()=>{ const f=s().flash; s().flash=''; return `<p class="mx-saved mm-flash" id="mmFlash" aria-live="polite" tabindex="-1">${f?`<span class="mx-dot" aria-hidden="true"></span>${esc(f)}`:''}</p>`; };
    function card(m,ss,fv,sugg){ const x=ss[m.n];
      return `<article class="mm-card ${sugg?'is-sugg':''}" data-ev="${m.ev}"><button type="button" class="mm-open" data-mind="m-open" data-value="${m.n}">
        <span class="mm-num" aria-hidden="true">${fa(m.n)}</span><span class="mm-cbody"><b>${esc(m.title)}${sugg?' <em class="mm-sugg">پیشنهاد</em>':''}</b><small>${esc(m.practice)}</small>
        <span class="mm-meta">${badge(m.ev)}${x?`<span class="mm-done">${fa(x.n)} بار · ${esc(label(x.last))}</span>`:''}</span></span></button>${star(m.n,fv.has(m.n))}</article>`; }
    function filtered(){ const q=s().q.trim(); return M.filter(m=>(!s().cat||m.cat===s().cat)&&(!s().ev||m.ev===s().ev)&&(!q||[m.title,m.intro,m.practice,m.cite,catOf(m.cat).title,EVS[m.ev],evL(m.ev)].join(' ').includes(q))); }
    function listHtml(){
      const ss=stats(), fv=favs(), list=filtered(), g=MD.goals[s().goal], sug=new Set(g?g.ids:[]);
      const pins=list.filter(m=>fv.has(m.n)), rest=list.filter(m=>!fv.has(m.n));
      const groups=MD.cats.map(c=>[c,rest.filter(m=>m.cat===c.id)]).filter(([,a])=>a.length);
      return `<div class="mm-list"><p class="mx-sub mx-count" aria-live="polite">${fa(list.length)} روش${s().q.trim()?` با «${esc(s().q.trim())}»`:''}</p>
        ${pins.length?`<section class="mm-group" aria-label="سنجاق‌شده‌ها"><h3 class="mm-gh">★ سنجاق‌شده‌ها</h3><div class="mm-grid">${pins.map(m=>card(m,ss,fv,sug.has(m.n))).join('')}</div></section>`:''}
        ${groups.map(([c,a])=>`<section class="mm-group" aria-label="${esc(c.title)}"><h3 class="mm-gh"><span class="mm-cn">${fa(c.id)}</span>${esc(c.title)}</h3>${c.note?`<p class="mm-catnote">${esc(c.note)}</p>`:''}<div class="mm-grid">${a.map(m=>card(m,ss,fv,sug.has(m.n))).join('')}</div></section>`).join('')}
        ${list.length?'':'<p class="mx-empty">روشی با این فیلترها پیدا نشد.</p>'}</div>`;
    }
    function browseHtml(){
      const g=MD.goals[s().goal];
      return `<div class="mm-wrap">
        <div class="mx-card mm-hero"><p class="mx-kicker">${fa(M.length)} روش در ${fa(MD.cats.length)} دسته · مبتنی بر منابع پژوهشی</p><h2>روش‌های خودشناسی</h2>
          <p class="mx-sub">هر روش یک تمرین کوچک دارد که همین‌جا انجامش می‌دهی و در بایگانی‌ات می‌ماند.</p>
          <div class="mm-legend" role="group" aria-label="فیلتر سطح شواهد"><button type="button" class="mx-tag ${!s().ev?'on':''}" data-mind="m-ev" data-value="" aria-pressed="${!s().ev}">همهٔ سطح‌ها</button>${MD.legend.map(l=>`<button type="button" class="mx-tag mm-evf ${s().ev===l.id?'on':''}" data-ev="${l.id}" data-mind="m-ev" data-value="${l.id}" aria-pressed="${s().ev===l.id}" title="${esc(l.desc)}"><i aria-hidden="true"></i>${esc(l.label)}</button>`).join('')}</div>
          <details class="mm-about"><summary>دربارهٔ این مجموعه و سطح شواهد</summary><div class="mm-about-b"><p>${esc(MD.intro)}</p><p class="mm-mnote">${esc(MD.methodNote)}</p>
            <dl class="mm-dl">${MD.legend.map(l=>`<div><dt>${badge(l.id,true)}</dt><dd>${esc(l.desc)}</dd></div>`).join('')}</dl><p>${esc(MD.closing||'')}</p></div></details></div>
        <div class="mx-card mm-goal"><h3 id="mmGoalH">می‌خواهی چه چیزی را دربارهٔ خودت بشناسی؟</h3>
          <div class="mm-goals" role="group" aria-labelledby="mmGoalH">${MD.goals.map((x,i)=>`<button type="button" class="mx-tag ${s().goal===i?'on':''}" data-mind="m-goal" data-value="${i}" aria-pressed="${s().goal===i}">${esc(x.goal)}</button>`).join('')}</div>
          ${g?`<div class="mm-goal-r" aria-live="polite"><p class="mx-sub">ابزارهای مناسب‌تر: <b>${esc(g.tools)}</b></p><div class="mm-goal-list">${g.ids.map(n=>`<button type="button" class="mx-ghost sm" data-mind="m-open" data-value="${n}">${fa(n)}. ${esc(byN(n).title)} ←</button>`).join('')}</div></div>`:`<p class="mx-sub">${esc(MD.summaryIntro||'')}</p>`}</div>
        <div class="mx-card mm-filters"><label class="mx-search"><span class="sr">جست‌وجو در روش‌ها</span><input type="search" data-mm-search value="${esc(s().q)}" placeholder="جست‌وجو: ژورنال، ارزش، مراقبه…"></label>
          ${seg('m-cat',[['0','همه'],...MD.cats.map(c=>[String(c.id),c.title])],String(s().cat),'دستهٔ روش','mx-chips mx-cats')}</div>
        ${listHtml()}
        <aside class="mx-card mm-final" aria-label="نکتهٔ پایانی"><b>نکتهٔ پایانی</b><p>${esc(MD.final||'')}</p></aside></div>`;
    }
    // ---------- form ----------
    const fid=(n,p)=>`mf-${n}-`+p.replace(/[^A-Za-z0-9]/g,c=>'_'+c.charCodeAt(0).toString(36));
    function input(n,p,lab,ph,type,rows){ const v=getP(draft(n),p)??'';
      return type==='a'?`<label class="mf-f"><span>${esc(lab)}</span><textarea rows="${rows||3}" maxlength="3000" data-mf="${p}" data-mn="${n}" placeholder="${esc(ph||'')}" id="${fid(n,p)}">${esc(v)}</textarea></label>`
        :`<label class="mf-f"><span>${esc(lab)}</span><input type="text" maxlength="200" data-mf="${p}" data-mn="${n}" placeholder="${esc(ph||'')}" value="${esc(v)}" id="${fid(n,p)}"></label>`; }
    function slider(n,p,lab,lo,hi){ const v=getP(draft(n),p); const has=v!=null;
      return `<div class="mf-f mf-s"><label for="${fid(n,p)}">${esc(lab)} <output data-for="${p}">${has?fa(v):'—'}</output></label>
        <input type="range" min="0" max="10" step="1" value="${has?v:5}" class="${has?'':'unset'}" data-mf="${p}" data-mn="${n}" data-num="1" id="${fid(n,p)}" aria-valuetext="${has?fa(v)+' از ۱۰':'هنوز انتخاب نشده'}">
        <span class="mf-ends" aria-hidden="true"><small>${esc(lo||'۰')}</small><small>${esc(hi||'۱۰')}</small></span></div>`; }
    function block(n,b,i){
      if(b.t==='t') return input(n,b.k,b.l,b.ph,'t');
      if(b.t==='a') return input(n,b.k,b.l,b.ph,'a',b.r);
      if(b.t==='s') return slider(n,b.k,b.l,b.lo,b.hi);
      if(b.rows) return `<div class="mf-rows">${[...Array(b.rows)].map((_,r)=>`<fieldset class="mf-row"><legend>${esc(b.lab)} ${fa(r+1)}</legend><div class="mf-rowg" style="--c:${b.cols.length}">${b.cols.map(([k,l])=>input(n,`${b.k}.${r}.${k}`,l,b.ph&&k===b.cols[0][0]?b.ph[r]:'', 't')).join('')}</div></fieldset>`).join('')}</div>`;
      if(b.cols) return `<div class="mf-cols" style="--c:${b.cols.length}">${b.cols.map(([k,l,ph])=>input(n,k,l,ph,'a',b.r||3)).join('')}</div>`;
      if(b.test){ const m=byN(n); return `<div class="mm-test"><p>${esc(TEST_NOTE)}</p><a class="mx-ghost sm mm-ext" href="${esc(m.src.url)}" target="_blank" rel="noopener noreferrer">منبع رسمی: ${esc(m.src.label)} <span aria-hidden="true">↗</span><span class="sr">(در پنجرهٔ تازه)</span></a></div>`; }
      if(b.timer) return timerHtml(n,b);
      if(b.special) return SPECIAL[b.special](n);
      return '';
    }
    function formHtml(n){
      const spec=P[n]||[A('text','تمرین من')]; const sp=spec.find(b=>b.special);
      const direct=sp&&['esm','tally','exp'].includes(sp.special);
      const ed=s().edit&&s().edit.n===Number(n)?((store().entries||{})[s().edit.id]||null):null;
      if(ed) return `<div class="mm-form is-edit" data-mn="${n}"><p class="mm-editing" role="status">✎ در حال ویرایش تمرین ثبت‌شدهٔ ${esc(label(ed.date))} · <span dir="ltr">${hhmm(ed.at)}</span></p>${spec.map((b,i)=>block(n,b,i)).join('')}
        <div class="mx-row mm-actions mm-eactions"><button type="button" class="mx-primary sm" data-mind="m-esave" data-value="${n}">ذخیرهٔ ویرایش</button><button type="button" class="mx-link" data-mind="m-ecancel" data-value="${n}">لغو ویرایش</button></div>${flash()}</div>`;
      return `<div class="mm-form" data-mn="${n}">${spec.map((b,i)=>block(n,b,i)).join('')}
        ${direct?'':`<div class="mx-row mm-actions"><button type="button" class="mx-primary sm" data-mind="m-save" data-value="${n}">ذخیرهٔ تمرین</button><button type="button" class="mx-link" data-mind="m-clear" data-value="${n}">پاک کردن فرم</button></div>`}${flash()}</div>`;
    }
    // ---------- special practices ----------
    const SPECIAL={
      johari(n){ const d=draft(n);
        return `<fieldset class="mf-row"><legend>پنج ویژگی من (از دید خودم)</legend><div class="mf-rowg tight" style="--c:5">${[0,1,2,3,4].map(i=>input(n,`self.${i}`,`ویژگی ${fa(i+1)}`,'','t')).join('')}</div></fieldset>
          <div class="mf-cols" style="--c:2">${input(n,'o1','فهرست مستقل نفر اول','ویژگی‌ها را با ویرگول یا خط جدا جدا کن','a',3)}${input(n,'o2','فهرست مستقل نفر دوم','ویژگی‌ها را با ویرگول یا خط جدا جدا کن','a',3)}</div>
          <div id="mmJohari">${johariGrid(d)}</div>${input(n,'unk','ناشناخته: چه چیزی شاید هنوز برای هیچ‌کس روشن نیست؟','اختیاری','a',2)}`; },
      values(n){ const d=draft(n), p=d.picked||[];
        return `<p class="mx-sub" id="mmValH">۱) تا ده ارزش مهم را انتخاب کن (${fa(p.length)} از ۱۰)</p><div class="mm-chips" role="group" aria-labelledby="mmValH">${VALUES.map(v=>`<button type="button" class="mx-tag ${p.includes(v)?'on':''}" data-mind="m-val" data-value="${esc(v)}" aria-pressed="${p.includes(v)}" ${!p.includes(v)&&p.length>=10?'disabled':''}>${esc(v)}</button>`).join('')}</div>
          ${p.length?`<p class="mx-sub">۲) با دکمه‌ها مرتب کن؛ پنج ارزش بالا، ارزش‌های اصلی تو هستند.</p><ol class="mm-rank">${p.map((v,i)=>`<li class="${i<5?'top':''}"><span class="mm-rk">${fa(i+1)}</span><b>${esc(v)}</b><span class="mm-rkb"><button type="button" class="mx-icon sm" data-mind="m-vup" data-value="${i}" ${i===0?'disabled':''} aria-label="بالا بردن ${esc(v)}">↑</button><button type="button" class="mx-icon sm" data-mind="m-vdown" data-value="${i}" ${i===p.length-1?'disabled':''} aria-label="پایین آوردن ${esc(v)}">↓</button></span></li>`).join('')}</ol>`:''}
          ${input(n,'note','چرا این پنج ارزش؟','اختیاری','a',2)}`; },
      holland(n){ const h=draft(n).h||[];
        return `<p class="mx-sub" id="mmHolH">به ترتیب جذابیت، سه حوزه را انتخاب کن (${fa(h.length)} از ۳)</p><div class="mm-riasec" role="group" aria-labelledby="mmHolH">${RIASEC.map(([c,t,dsc])=>{ const i=h.indexOf(c);
          return `<button type="button" class="mm-rcard ${i>=0?'on':''}" data-mind="m-hol" data-value="${c}" aria-pressed="${i>=0}" ${i<0&&h.length>=3?'disabled':''}><span class="mm-rk">${i>=0?fa(i+1):c}</span><b>${esc(t)}</b><small>${esc(dsc)}</small></button>`; }).join('')}</div>
          ${h.length?`<p class="mm-code">کد هالند تو: <b dir="ltr">${h.join('')}</b> — ${h.map(c=>RIASEC.find(x=>x[0]===c)[1]).join('، ')}</p>`:''}`; },
      vlq(n){ const d=draft(n);
        return `<p class="mx-sub">برای هر حوزه، اهمیتش برایت و میزان هماهنگی رفتار هفتهٔ گذشته‌ات با آن را از ۰ تا ۱۰ مشخص کن. (الهام‌گرفته از VLQ؛ نمره‌گذاری رسمی نیست.)</p>
          <div class="mm-chips" role="group" aria-label="حوزه‌های بیشتر">${VLQ_MORE.map(a=>`<button type="button" class="mx-tag ${(d.more||[]).includes(a)?'on':''}" data-mind="m-vlq" data-value="${esc(a)}" aria-pressed="${(d.more||[]).includes(a)}">+ ${esc(a)}</button>`).join('')}</div>
          <div class="mm-vlq">${vlqAreas(d).map(a=>`<fieldset class="mf-row"><legend>${esc(a)}</legend><div class="mf-rowg" style="--c:2">${slider(n,`imp.${a}`,'اهمیت')}${slider(n,`con.${a}`,'هماهنگی رفتار')}</div></fieldset>`).join('')}</div>
          <div id="mmVlq">${vlqGap(d)}</div>${input(n,'note','یادداشت','اختیاری','a',2)}`; },
      esm(n){ const k=today(), logs=mEntries().filter(e=>e.mid===n).sort((a,b)=>b.at-a.at), todays=logs.filter(e=>e.date===k);
        const days=[...Array(7)].map((_,i)=>ctx.addDays(k,-i)), cnt=d=>logs.filter(e=>e.date===d).length;
        return `<div class="mm-esm-top"><div class="mm-goalring" style="--p:${Math.min(1,todays.length/4)}"><b>${fa(todays.length)}</b><small>از ۴ امروز</small></div><p class="mx-sub">هر بار که یادت آمد، همین لحظه را ثبت کن: احساس، فعالیت و موقعیت.</p></div>
          <div class="mf-cols" style="--c:3">${input(n,'feel','احساس الان','','t')}${input(n,'act','فعالیت الان','','t')}${input(n,'where','موقعیت (کجا، با چه کسی)','','t')}</div>
          <div class="mx-row"><button type="button" class="mx-primary sm" data-mind="m-log" data-value="${n}">ثبت این لحظه</button>${flash()}</div>
          ${todays.length?`<ul class="mm-logs" aria-label="ثبت‌های امروز">${todays.map(e=>`<li><span class="mm-t" dir="ltr">${hhmm(e.at)}</span><span>${esc([e.data.feel,e.data.act,e.data.where].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>`:''}
          <div class="mm-week" aria-label="هفت روز اخیر">${days.slice().reverse().map(d=>`<span style="--h:${Math.min(1,cnt(d)/4)}"><i></i><small>${esc(ctx.shortDay(d,'week'))}</small><b>${fa(cnt(d))}</b></span>`).join('')}</div>`; },
      tally(n){ const k=today(), d=draft(n), logs=mEntries().filter(e=>e.mid===n), week=[...Array(7)].map((_,i)=>ctx.addDays(k,-6+i));
        const beh=d.beh||(logs.sort((a,b)=>b.at-a.at)[0]||{data:{}}).data.beh||''; const mine=logs.filter(e=>!beh||e.data.beh===beh);
        const cnt=day=>mine.filter(e=>e.date===day).length, max=Math.max(1,...week.map(cnt)), tot=week.reduce((a,x)=>a+cnt(x),0);
        return `<p class="mx-sub">یک رفتار مشخص را انتخاب کن (مثلاً تعلل) و یک هفته هر بار که پیش آمد، ثبتش کن.</p>
          <label class="mf-f"><span>رفتاری که پایش می‌کنم</span><input type="text" maxlength="60" data-mf="beh" data-mn="${n}" value="${esc(beh)}" placeholder="مثلاً: تعلل در شروع کار" id="${fid(n,'beh')}"></label>
          ${input(n,'sit','موقعیت و پیامد این بار','اختیاری','t')}
          <div class="mx-row"><button type="button" class="mx-primary sm" data-mind="m-tally" data-value="${n}">+ یک بار ثبت</button>${flash()}</div>
          <div class="mm-tally" aria-label="${esc(beh||'رفتار')}: ${fa(tot)} بار در هفت روز اخیر"><p class="mx-sub">هفت روز اخیر: <b>${fa(tot)}</b> بار</p><div class="mm-bars">${week.map(x=>`<span><i style="--h:${cnt(x)/max}"></i><b>${fa(cnt(x))}</b><small>${esc(ctx.shortDay(x,'week'))}</small></span>`).join('')}</div></div>
          ${mine.filter(e=>e.date===k).length?`<ul class="mm-logs">${mine.filter(e=>e.date===k).sort((a,b)=>b.at-a.at).map(e=>`<li><span class="mm-t" dir="ltr">${hhmm(e.at)}</span><span>${esc(e.data.sit||e.data.beh)}</span></li>`).join('')}</ul>`:''}`; },
      exp(n){ const pend=mEntries().filter(e=>e.mid===n&&e.data&&e.data.open).sort((a,b)=>b.at-a.at);
        return `${pend.map(e=>`<fieldset class="mf-row mm-pend"><legend>آزمایش باز · ${esc(label(e.date))}</legend><p class="mm-pred"><b>پیش‌بینی:</b> ${esc(e.data.pred||'')}</p>${e.data.test?`<p class="mm-pred"><b>آزمایش:</b> ${esc(e.data.test)}</p>`:''}
            ${input(n,`res.${e.id}.result`,'نتیجهٔ واقعی','','a',2)}${input(n,`res.${e.id}.cmp`,'مقایسه: پیش‌بینی با نتیجه','','a',2)}
            <div class="mx-row"><button type="button" class="mx-primary sm" data-mind="m-expdone" data-value="${esc(e.id)}">ثبت نتیجه</button></div></fieldset>`).join('')}
          <fieldset class="mf-row"><legend>آزمایش تازه</legend>${input(n,'pred','پیش‌بینی من','یک پیش‌بینی کم‌خطر: «اگر … ، فکر می‌کنم … »','a',2)}${input(n,'test','چه کاری را امتحان می‌کنم؟ کی؟','','a',2)}
            <div class="mx-row"><button type="button" class="mx-primary sm" data-mind="m-exp" data-value="${n}">ثبت پیش‌بینی</button><small class="mx-sub">نتیجه را بعد از امتحان همین‌جا ثبت کن.</small></div></fieldset>${flash()}`; }
    };
    function johariGrid(d){ const j=johari(d), q=(t,c,a,h)=>`<div class="mm-jq" data-q="${c}"><b>${t}</b><small>${h}</small><p>${a.length?a.map(esc).join('، '):'—'}</p></div>`;
      return `<div class="mm-johari" aria-live="polite" aria-label="چهار بخش پنجرهٔ جوهری">${q('آشکار','open',j.open,'من و دیگران می‌دانیم')}${q('نقطهٔ کور','blind',j.blind,'دیگران می‌بینند، من نه')}${q('پنهان','hidden',j.hidden,'من می‌دانم، دیگران نه')}${q('ناشناخته','unk',[],'نه من، نه دیگران')}</div>`; }
    function vlqGap(d){ const rows=vlqAreas(d).map(a=>[a,(d.imp||{})[a],(d.con||{})[a]]).filter(([,i,c])=>i!=null&&c!=null).map(([a,i,c])=>[a,i-c]).sort((x,y)=>y[1]-x[1]);
      return rows.length?`<p class="mx-sub mm-gap">بیشترین فاصلهٔ «اهمیت» و «هماهنگی»: ${rows.slice(0,3).map(([a,g])=>`<b>${esc(a)}</b> (${g>0?fa(g):fa(0)})`).join('، ')}</p>`:''; }
    // ---------- timer (meditations / timed writing) ----------
    const tm={n:0,total:0,start:0,acc:0,running:false,int:0,dist:0,ph:0};
    const fmt=ms=>{ const t=Math.max(0,Math.ceil(ms/1000)); return fa(String(Math.floor(t/60)).padStart(2,'0'))+':'+fa(String(t%60).padStart(2,'0')); };
    const elapsed=()=>tm.acc+(tm.running?Date.now()-tm.start:0);
    function timerHtml(n,b){ const d=draft(n), min=d.min||b.timer[0], live=tm.n===n&&(tm.running||tm.acc>0), left=live?tm.total-elapsed():min*60000, amb=d.amb||'none', C=2*Math.PI*52;
      return `<div class="mm-timer" data-mn="${n}"><div class="mm-tring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="t-bg" cx="60" cy="60" r="52"/><circle class="t-fg" id="mtRing" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${live?C*(1-Math.min(1,elapsed()/tm.total)):C}"/></svg>
          <div class="mm-tc"><b id="mtTime" dir="ltr" role="timer" aria-live="off">${fmt(left)}</b>${b.phrases?`<small id="mtPhrase">${esc(b.phrases[tm.ph%b.phrases.length])}</small>`:''}</div></div>
        ${b.timer.length>1?seg('m-min',b.timer.map(x=>[String(x),fa(x)+' دقیقه']),String(min),'مدت تمرین','mx-chips'):`<p class="mx-sub mx-center">${fa(min)} دقیقه</p>`}
        ${seg('m-amb',ctx.AMBIENTS,amb,'صدای پس‌زمینه','mx-chips mm-amb')}
        <div class="mx-row mm-tbtn"><button type="button" class="mx-primary sm" data-mind="m-tstart" data-value="${n}" id="mtStart">${tm.n===n&&tm.running?'مکث':tm.n===n&&tm.acc>0?'ادامه':'شروع'}</button>
          ${b.counter?`<button type="button" class="mx-ghost" data-mind="m-dist" data-value="${n}" aria-describedby="mtDistL">حواسم پرت شد <b class="mm-cnt" id="mtDist">${fa(tm.n===n?tm.dist:0)}</b></button><span class="sr" id="mtDistL">هر بار که متوجه شدی توجهت پرت شده، بزن و به تنفس برگرد</span>`:''}
          <button type="button" class="mx-link" data-mind="m-tstop" data-value="${n}" ${live?'':'hidden'} id="mtStop">پایان</button></div>
        ${d.timer&&d.timer.sec?`<p class="mx-sub mx-center mm-tdone">✓ ${fa(Math.round(d.timer.sec/60))} دقیقه تمرین شد${d.timer.dist!=null?` · ${fa(d.timer.dist)} بار پرت‌شدن توجه`:''} — اگر خواستی یادداشتی بنویس و ذخیره کن.</p>`:''}</div>`; }
    function tick(){ const L=st.layer; if(!L) return; const e=elapsed(), b=(P[tm.n]||[]).find(x=>x.timer);
      const t=L.querySelector('#mtTime'), r=L.querySelector('#mtRing'); if(t) t.textContent=fmt(tm.total-e); if(r){ const C=2*Math.PI*52; r.style.strokeDashoffset=C*(1-Math.min(1,e/tm.total)); }
      if(b&&b.phrases){ const ph=Math.floor(e/15000)%b.phrases.length; if(ph!==tm.ph){ tm.ph=ph; const p=L.querySelector('#mtPhrase'); if(p) p.textContent=b.phrases[ph]; } }
      if(e>=tm.total) tStop(true); }
    function tStart(n){ const b=(P[n]||[]).find(x=>x.timer); if(!b) return; if(tm.n!==n){ tStop(false,true); Object.assign(tm,{n,acc:0,dist:0,ph:0}); }
      if(tm.running){ tm.acc=elapsed(); tm.running=false; clearInterval(tm.int); ctx.ambStop(.6); paint('#mtStart'); return; }
      tm.total=(draft(n).min||b.timer[0])*60000; tm.start=Date.now(); tm.running=true; clearInterval(tm.int); tm.int=setInterval(tick,250); ctx.softTone('inhale');
      const amb=draft(n).amb; if(amb&&amb!=='none') ctx.ambStart(amb); paint('#mtStart'); }
    function tStop(full,silent){ if(!tm.n) return; const n=tm.n, sec=Math.round(Math.min(elapsed(),tm.total||0)/1000); clearInterval(tm.int); tm.running=false; ctx.ambStop(.8);
      const b=(P[n]||[]).find(x=>x.timer);
      if(sec>=5){ draft(n).timer={sec,full:!!full,min:Math.round((tm.total||0)/60000),...(b&&b.counter?{dist:tm.dist}:{})}; keepDrafts(); }
      if(full){ ctx.softTone('exhale'); ctx.vibrate([60,90,60]); s().flash='زمان تمام شد. اگر خواستی یادداشتی بنویس و ذخیره کن.'; }
      Object.assign(tm,{n:0,acc:0,running:false,dist:0,ph:0}); if(!silent&&st.layer) paint(full?'#mmFlash':'[data-mind=m-tstart]'); }
    // ---------- detail / read-only ----------
    function notesHtml(m){ const out=[];
      if(m.cat===3) out.push(`<p class="mm-note"><b>دربارهٔ آزمون‌ها:</b> ${esc(catOf(3).note)}</p>`);
      m.notes.forEach(t=>{ const x=t.match(/^([^:]{2,18}):\s*(.+)$/); out.push(`<p class="mm-note">${x?`<b>${esc(x[1])}:</b> ${esc(x[2])}`:esc(t)}</p>`); });
      (m.extra||[]).forEach(i=>{ const r=MD.extraRefs[i]; if(r) out.push(`<p class="mm-note mm-xref">${esc(r.ref)} <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">مشاهده <span aria-hidden="true">↗</span><span class="sr">(در پنجرهٔ تازه)</span></a></p>`); });
      if(CARE.includes(m.n)) out.push(`<p class="mm-note mm-care"><b>مراقب خودت باش:</b> ${esc(MD.final||'')}</p>`);
      return out.join(''); }
    function pastHtml(n){ const xs=mEntries().filter(e=>e.mid===n).sort((a,b)=>b.at-a.at).slice(0,8); if(!xs.length) return '';
      return `<div class="mx-card mm-past"><h3>تمرین‌های قبلی</h3><ul>${xs.map(e=>`<li><button type="button" class="mm-pbtn" data-mind="m-view" data-value="${esc(e.id)}"><span>${esc(label(e.date))} · <span dir="ltr">${hhmm(e.at)}</span>${e.data&&e.data.open?' · <em>نتیجه ثبت نشده</em>':''}</span><small>${esc(String(e.text||'').split('\n')[0].slice(0,90))}</small></button></li>`).join('')}</ul></div>`; }
    function headHtml(m,backLabel){ const x=stats()[m.n];
      return `<div class="mx-row mm-top"><button type="button" class="mx-ghost sm" data-mind="m-back">→ ${esc(backLabel)}</button>${star(m.n,favs().has(m.n))}</div>
        <div class="mx-card mm-head" data-ev="${m.ev}"><p class="mx-kicker">${esc(catOf(m.cat).title)} · روش ${fa(m.n)}</p><h2 id="mmTitle" tabindex="-1">${esc(m.title)}</h2>
          <div class="mm-hmeta">${badge(m.ev,true)}<span class="mx-sub">${x?`${fa(x.n)} بار تمرین · آخرین: ${esc(label(x.last))}`:'هنوز تمرین نشده'}</span></div><p class="mm-evd">${esc(evD(m.ev))}</p></div>`; }
    function detailHtml(n){ const m=byN(n); if(!m) return browseHtml();
      return `<div class="mm-wrap mm-detail">${headHtml(m,'همهٔ روش‌ها')}
        <div class="mm-dgrid"><div class="mm-dmain">
          <div class="mx-card"><h3 class="mm-h3">معرفی</h3><p class="mm-intro">${esc(m.intro)}</p>${notesHtml(m)}</div>
          <div class="mx-card mm-practice"><h3 class="mm-h3">تمرین</h3><p class="mm-pq">${esc(m.practice)}</p>${formHtml(n)}</div></div>
        <div class="mm-dside">${pastHtml(n)}
          <div class="mx-card mm-src"><h3 class="mm-h3">منبع</h3><p class="mm-cite" dir="ltr">${esc(m.ref)}</p>
            <a class="mx-ghost sm mm-ext" href="${esc(m.src.url)}" target="_blank" rel="noopener noreferrer">${esc(m.src.label)} <span aria-hidden="true">↗</span><span class="sr">(در پنجرهٔ تازه)</span></a></div></div></div></div>`; }
    function readVal(v){ return esc(Array.isArray(v)?v.filter(filled).join('، '):v); }
    function readHtml(n,d){ const out=[], f=(l,v)=>{ if(filled(v)) out.push(`<div class="mm-rv"><small>${esc(l)}</small><p>${readVal(v)}</p></div>`); };
      if(d.timer&&d.timer.sec) out.push(`<div class="mm-rv"><small>مدت</small><p>${fa(Math.floor(d.timer.sec/60))} دقیقه${d.timer.sec%60?` و ${fa(d.timer.sec%60)} ثانیه`:''}${d.timer.full?' · کامل':''}${d.timer.dist!=null?` · ${fa(d.timer.dist)} بار پرت‌شدن توجه`:''}</p></div>`);
      for(const b of P[n]||[]){
        if(b.k&&b.t) f(b.l,b.t==='s'&&filled(d[b.k])?`${fa(d[b.k])} از ۱۰`:d[b.k]);
        else if(b.rows) (d[b.k]||[]).forEach((r,i)=>{ if(r&&filled(r)) out.push(`<div class="mm-rv mm-rrow"><small>${esc(b.lab)} ${fa(i+1)}</small>${b.cols.map(([k,l])=>filled(r[k])?`<p><b>${esc(l)}:</b> ${esc(r[k])}</p>`:'').join('')}</div>`); });
        else if(b.cols){ const cs=b.cols.filter(([k])=>filled(d[k])); if(cs.length) out.push(`<div class="mf-cols mm-rcols" style="--c:${b.cols.length}">${b.cols.map(([k,l])=>`<div class="mm-rv"><small>${esc(l)}</small><p>${filled(d[k])?esc(d[k]):'—'}</p></div>`).join('')}</div>`); }
        else if(b.special==='johari'){ f('پنج ویژگی من',(d.self||[])); out.push(johariGrid(d)); f('ناشناخته',d.unk); }
        else if(b.special==='values'){ const p=d.picked||[]; if(p.length) out.push(`<div class="mm-rv"><small>اولویت ارزش‌ها</small><ol class="mm-rank ro">${p.map((v,i)=>`<li class="${i<5?'top':''}"><span class="mm-rk">${fa(i+1)}</span><b>${esc(v)}</b></li>`).join('')}</ol></div>`); f('چرا این پنج ارزش؟',d.note); }
        else if(b.special==='holland'){ const h=d.h||[]; if(h.length) out.push(`<div class="mm-rv"><small>سه حوزهٔ جذاب‌تر</small><p class="mm-code"><b dir="ltr">${h.join('')}</b> — ${h.map(c=>esc(RIASEC.find(x=>x[0]===c)[1])).join('، ')}</p></div>`); }
        else if(b.special==='vlq'){ const rows=vlqAreas(d).filter(a=>(d.imp||{})[a]!=null||(d.con||{})[a]!=null);
          if(rows.length) out.push(`<div class="mm-rv"><small>اهمیت و هماهنگی (۰ تا ۱۰)</small><div class="mm-vbars">${rows.map(a=>{ const i=(d.imp||{})[a], c=(d.con||{})[a]; return `<div><span>${esc(a)}</span><i class="imp" style="--w:${(i||0)/10}"></i><i class="con" style="--w:${(c||0)/10}"></i><small>${i!=null?fa(i):'—'} / ${c!=null?fa(c):'—'}</small></div>`; }).join('')}</div><p class="mx-sub"><span class="mm-k imp"></span> اهمیت <span class="mm-k con"></span> هماهنگی</p></div>`); f('یادداشت',d.note); }
        else if(b.special==='esm'){ f('احساس',d.feel); f('فعالیت',d.act); f('موقعیت',d.where); }
        else if(b.special==='tally'){ f('رفتار',d.beh); f('موقعیت و پیامد',d.sit); }
        else if(b.special==='exp'){ f('پیش‌بینی',d.pred); f('آزمایش',d.test); f('نتیجهٔ واقعی',d.result); f('مقایسه',d.cmp); }
      }
      return out.join('')||'<p class="mx-sub">—</p>'; }
    function viewHtml(id){ const e=(store().entries||{})[id]; if(!e||e.del){ s().view=''; return detailHtml(s().open); } const m=byN(e.mid);
      return `<div class="mm-wrap mm-detail">${headHtml(m,s().from==='archive'?'بایگانی':m.title)}
        <article class="mx-card mm-read" aria-label="تمرین ثبت‌شده"><p class="mx-kicker">تمرین ثبت‌شده · ${esc(label(e.date))} · <span dir="ltr">${hhmm(e.at)}</span></p><p class="mm-pq">${esc(m.practice)}</p>${readHtml(m.n,e.data||{})}
          <div class="mx-row"><span class="mm-tb"><button type="button" class="mx-ghost sm" data-mind="m-again" data-value="${m.n}">تمرین دوباره</button><button type="button" class="mx-ghost sm" data-mind="m-edit" data-value="${esc(e.id)}">ویرایش</button></span>${e.edited?`<small class="mx-sub">ویرایش‌شده</small>`:''}<button type="button" class="mx-link ${st.delArm===e.id?'warn':''}" data-mind="m-del" data-value="${esc(e.id)}">${st.delArm===e.id?'مطمئنی؟ حذف':'حذف'}</button></div>${flash()}</article></div>`; }
    // ---------- public ----------
    function html(){ const x=s(); if(x.view) return viewHtml(x.view); if(x.open) return detailHtml(x.open); return browseHtml(); }
    function pick(){ const k=today(), ss=stats(), fv=favs(), recent=n=>ss[n]&&ctx.dayNum(k)-ctx.dayNum(ss[n].last)<5;
      const pool=M.filter(m=>!recent(m.n)), list=(pool.length?pool:M); const pinned=list.filter(m=>fv.has(m.n));
      const base=pinned.length&&!s().shift?pinned:list; return base[(ctx.dayNum(k)*7+s().shift*11)%base.length]; }
    function todayCard(){ const m=pick(); if(!m) return '';
      return `<div class="mx-card mm-today" data-ev="${m.ev}"><p class="mx-kicker">روش پیشنهادی امروز</p><h3>${esc(m.title)}</h3><p class="mm-pq">${esc(m.practice)}</p>
        <div class="mx-row">${badge(m.ev)}<span class="mm-tb"><button type="button" class="mx-link" data-mind="m-shift">پیشنهاد دیگر</button><button type="button" class="mx-primary sm" data-mind="m-open" data-value="${m.n}" data-from="today">انجام تمرین</button></span></div></div>`; }
    function go(focus){ paint(focus); const b=st.layer&&st.layer.querySelector('#mindBody'); if(b) b.scrollTop=0; }
    function onClick(a,v,btn){ const x=s();
      if(x.edit&&['m-save','m-log','m-tally','m-exp'].includes(a)) a='m-esave';
      if(a==='m-edit'){ ctx.flush(); tStop(false,true); const e=(store().entries||{})[v]; if(!e||e.del) return; x.edit={id:e.id,n:Number(e.mid)}; x.editData=JSON.parse(JSON.stringify(e.data||{})); x.open=Number(e.mid); x.view=''; st.delArm=null; go('[data-mind=m-esave]'); return; }
      if(a==='m-ecancel'){ tStop(false,true); const id=x.edit&&x.edit.id; x.edit=null; x.editData=null; x.view=id||''; go('#mmTitle'); return; }
      if(a==='m-esave'){ const ed=x.edit; if(!ed) return; tStop(false,true); const d=JSON.parse(JSON.stringify(x.editData||{})); delete d.min; delete d.amb; delete d.res;
        if(!filled(d)){ x.flash='تمرین خالی ذخیره نمی‌شود.'; paint('#mmFlash'); return; }
        const now=Date.now(); save(m=>{ const t=m.entries&&m.entries[ed.id]; if(!t||t.del) return; t.data=d; t.text=summary(t.mid,d)||t.text; t.at=now; t.edited=now; });
        x.edit=null; x.editData=null; x.view=ed.id; x.flash='ویرایش ذخیره شد ✓'; go('#mmTitle'); return; }
      if(x.edit&&(a==='m-open'||a==='m-back'||a==='m-view')){ x.edit=null; x.editData=null; }
      if(a==='m-open'){ pullDrafts(); ctx.flush(); tStop(false,true); if(st.sub.self!=='methods') st.sub.self='methods'; x.open=Number(v); x.view=''; x.from=btn.dataset.from||''; st.delArm=null; go('#mmTitle'); return; }
      if(a==='m-back'){ tStop(false,true); st.delArm=null; if(x.view){ x.view=''; if(x.from==='archive'){ x.open=0; x.from=''; st.sub.self='archive'; go('[data-mind=sub-self][data-value=archive]'); return; } go('#mmTitle'); return; }
        const from=x.from, n=x.open; x.open=0; x.from=''; if(from==='today'){ st.sub.self='today'; go('[data-mind=sub-self][data-value=today]'); return; } paint(`[data-mind=m-open][data-value="${n}"]`); const el=st.layer.querySelector(`.mm-card [data-mind=m-open][data-value="${n}"]`); el&&el.scrollIntoView({block:'center'}); return; }
      if(a==='m-view'){ ctx.flush(); tStop(false,true); const e=(store().entries||{})[v]; if(!e) return; const fromArch=st.sub.self==='archive'&&st.tab==='self'; st.tab='self'; st.sub.self='methods'; x.open=e.mid; x.view=v; x.from=fromArch?'archive':x.from; st.delArm=null; go('#mmTitle'); return; }
      if(a==='m-again'){ x.view=''; go('#mmTitle'); return; }
      if(a==='m-del'){ if(st.delArm!==v){ st.delArm=v; paint(`[data-mind=m-del][data-value="${v}"]`); return; } st.delArm=null; save(m=>{ if(m.entries&&m.entries[v]) m.entries[v]={id:v,del:true,at:Date.now()}; }); x.view=''; s().flash='حذف شد.';
        if(x.from==='archive'){ x.open=0; x.from=''; st.sub.self='archive'; go('[data-mind=sub-self][data-value=archive]'); return; } go('#mmTitle'); return; }
      if(a==='m-star'){ const n=Number(v), on=!favs().has(n); save(m=>{ m.mfav=m.mfav||{}; m.mfav[n]={id:n,on,at:Date.now()}; }); paint(`[data-mind=m-star][data-value="${n}"]`); return; }
      if(a==='m-goal'){ x.goal=x.goal===Number(v)?-1:Number(v); paint(`[data-mind=m-goal][data-value="${v}"]`); return; }
      if(a==='m-ev'){ x.ev=v||''; paint(`[data-mind=m-ev][data-value="${v||''}"]`); return; }
      if(a==='m-cat'){ x.cat=Number(v)||0; paint(`[data-mind=m-cat][data-value="${v}"]`); return; }
      if(a==='m-shift'){ x.shift++; paint('[data-mind=m-shift]'); return; }
      if(a==='m-save'){ const n=Number(v), d=JSON.parse(JSON.stringify(draft(n))); delete d.min; delete d.amb; delete d.res;
        if(!filled(d)){ x.flash='اول کمی از تمرین را بنویس یا انجام بده.'; paint('#mmFlash'); return; }
        saveEntry(n,d); x.drafts[n]={}; keepDrafts(); x.flash='ذخیره شد ✓ در «بایگانی» هم پیدایش می‌کنی.'; paint('#mmFlash'); return; }
      if(a==='m-clear'){ tStop(false,true); x.drafts[Number(v)]={}; keepDrafts(); paint(`[data-mind=m-save][data-value="${v}"]`); return; }
      if(a==='m-log'){ const n=Number(v), d=draft(n), data={feel:d.feel||'',act:d.act||'',where:d.where||''}; if(!filled(data)){ x.flash='دست‌کم یکی از سه مورد را بنویس.'; paint('#mmFlash'); return; }
        saveEntry(n,data,{log:1}); x.drafts[n]={}; keepDrafts(); x.flash='این لحظه ثبت شد ✓'; paint('#mmFlash'); return; }
      if(a==='m-tally'){ const n=Number(v), d=draft(n), beh=(d.beh||st.layer.querySelector(`#${fid(n,'beh')}`)?.value||'').trim(); if(!beh){ x.flash='اول بنویس چه رفتاری را پایش می‌کنی.'; paint(`#${fid(n,'beh')}`); return; }
        saveEntry(n,{beh,sit:d.sit||''},{log:1}); x.drafts[n]={beh}; keepDrafts(); x.flash='یک بار ثبت شد ✓'; paint('[data-mind=m-tally]'); return; }
      if(a==='m-exp'){ const n=Number(v), d=draft(n); if(!filled(d.pred)){ x.flash='پیش‌بینی‌ات را بنویس.'; paint(`#${fid(n,'pred')}`); return; }
        saveEntry(n,{pred:d.pred,test:d.test||'',result:'',cmp:'',open:true}); x.drafts[n]={res:d.res}; keepDrafts(); x.flash='پیش‌بینی ثبت شد. بعد از امتحان، نتیجه را این‌جا بنویس.'; paint('#mmFlash'); return; }
      if(a==='m-expdone'){ const e=(store().entries||{})[v]; if(!e) return; const r=((draft(e.mid).res||{})[v])||{}; if(!filled(r.result)){ x.flash='نتیجهٔ واقعی را بنویس.'; paint(`#${fid(e.mid,`res.${v}.result`)}`); return; }
        save(m=>{ const t=m.entries[v]; t.data={...t.data,result:r.result,cmp:r.cmp||'',open:false}; t.text=summary(t.mid,t.data); t.at=Date.now(); }); if(draft(e.mid).res) delete draft(e.mid).res[v]; keepDrafts(); x.flash='نتیجه ثبت شد ✓'; paint('#mmFlash'); return; }
      if(a==='m-val'){ const n=Number(btn.closest('[data-mn]').dataset.mn), d=draft(n), p=d.picked=d.picked||[]; const i=p.indexOf(v); if(i>=0) p.splice(i,1); else if(p.length<10) p.push(v); keepDrafts(); paint(`[data-mind=m-val][data-value="${v}"]`); return; }
      if(a==='m-vup'||a==='m-vdown'){ const n=Number(btn.closest('[data-mn]').dataset.mn), p=draft(n).picked||[], i=Number(v), j=a==='m-vup'?i-1:i+1; if(j<0||j>=p.length) return; [p[i],p[j]]=[p[j],p[i]]; keepDrafts();
        paint(`[data-mind=${j===0&&a==='m-vup'?'m-vdown':j===p.length-1&&a==='m-vdown'?'m-vup':a}][data-value="${j}"]`); return; }
      if(a==='m-hol'){ const n=Number(btn.closest('[data-mn]').dataset.mn), d=draft(n), h=d.h=d.h||[]; const i=h.indexOf(v); if(i>=0) h.splice(i,1); else if(h.length<3) h.push(v); keepDrafts(); paint(`[data-mind=m-hol][data-value="${v}"]`); return; }
      if(a==='m-vlq'){ const n=Number(btn.closest('[data-mn]').dataset.mn), d=draft(n), mo=d.more=d.more||[]; const i=mo.indexOf(v); if(i>=0) mo.splice(i,1); else mo.push(v); keepDrafts(); paint(`[data-mind=m-vlq][data-value="${v}"]`); return; }
      if(a==='m-min'){ const n=Number(btn.closest('[data-mn]').dataset.mn); if(tm.n===n) tStop(false,true); draft(n).min=Number(v); keepDrafts(); paint(`[data-mind=m-min][data-value="${v}"]`); return; }
      if(a==='m-amb'){ const n=Number(btn.closest('[data-mn]').dataset.mn); draft(n).amb=v; keepDrafts(); if(tm.n===n&&tm.running){ if(v==='none') ctx.ambStop(.6); else ctx.ambStart(v); } paint(`[data-mind=m-amb][data-value="${v}"]`); return; }
      if(a==='m-tstart'){ tStart(Number(v)); return; }
      if(a==='m-tstop'){ tStop(false); return; }
      if(a==='m-dist'){ if(tm.n!==Number(v)||!tm.running){ x.flash='اول تمرین را شروع کن.'; const f=st.layer.querySelector('#mmFlash'); if(f) f.textContent=x.flash; x.flash=''; return; } tm.dist++; const el=st.layer.querySelector('#mtDist'); if(el) el.textContent=fa(tm.dist); ctx.vibrate(15); return; }
    }
    function onInput(t){ const x=s();
      if(t.dataset.mmSearch!==undefined){ x.q=t.value; const tmp=document.createElement('div'); tmp.innerHTML=listHtml(); st.layer.querySelector('.mm-list')?.replaceWith(tmp.firstElementChild); return; }
      const n=Number(t.dataset.mn), p=t.dataset.mf; if(!n||!p) return; const val=t.dataset.num?Number(t.value):t.value; setP(draft(n),p,val); keepDrafts();
      if(t.dataset.num){ t.classList.remove('unset'); const o=t.closest('.mf-s')?.querySelector('output'); if(o) o.textContent=fa(val); t.setAttribute('aria-valuetext',fa(val)+' از ۱۰'); const g=st.layer.querySelector('#mmVlq'); if(g) g.innerHTML=vlqGap(draft(n)); }
      if(n===8){ const g=st.layer.querySelector('#mmJohari'); if(g) g.innerHTML=johariGrid(draft(n)); }
    }
    function archiveMeta(e){ const m=byN(e.mid); return m?{title:m.title,cat:catOf(m.cat).title,ev:m.ev}:null; }
    return {html,todayCard,onClick,onInput,archiveMeta,stop:()=>tStop(false,true),reset:()=>{ const x=s(); x.open=0; x.view=''; x.from=''; x.edit=null; x.editData=null; },pullDrafts:()=>pullDrafts(),flushDrafts:()=>{ clearTimeout(sT); pushDrafts(); },cats:MD.cats,badge};
  };
})();
