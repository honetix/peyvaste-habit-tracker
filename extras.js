/* Peyvaste 8.6.0 (r11) — گزارش هفتگی، الگوها، یادآورها، خروجی دفتر خودشناسی.
   Lazy module: loaded only when the report/settings/reminders need it. No always-running loops:
   reminders use one setTimeout to the next due time, re-armed on visibility/settings change. */
(()=>{'use strict';
if(window.PeyvasteExtras) return;
const W=window, doc=document;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\./g,'٫');
const pad2=n=>String(n).padStart(2,'0');
const MS=()=>W.PeyvasteMindStore, APP=()=>W.PeyvasteApp;
const today=()=>MS()?MS().today():new Date().toISOString().slice(0,10);
const label=k=>{ try{ return MS().label(k); }catch(e){ return k; } };
const D=()=>W.PeyvasteMindData||{BODY:[],BODY_BACK:[],BODY_LEGACY:{},SLOTS:{}};
function addDays(k,n){ const d=new Date(k+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
const wd=k=>new Date(k+'T12:00:00Z').getUTCDay(); // 0=Sun … 6=Sat
const satIdx=k=>(wd(k)+1)%7;                       // 0=شنبه … 6=جمعه
const weekStart=k=>addDays(k,-satIdx(k));
const WD_FA=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const WD_S=['ش','ی','د','س','چ','پ','ج'];
const PF=(()=>{ try{ return {dm:new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long',timeZone:'UTC'}),y:new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric',timeZone:'UTC'}),d:new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',timeZone:'UTC'})}; }catch(e){ return null; } })();
const pDM=k=>PF?PF.dm.format(new Date(k+'T12:00:00Z')):k;
const pY=k=>PF?PF.y.format(new Date(k+'T12:00:00Z')).replace(/[^۰-۹0-9]/g,''):k.slice(0,4);
const pD=k=>PF?PF.d.format(new Date(k+'T12:00:00Z')):k.slice(8);
function weekTitle(s){ const e=addDays(s,6); const a=pDM(s), b=pDM(e); const sameM=a.split(' ').slice(1).join(' ')===b.split(' ').slice(1).join(' ');
  return `${sameM?pD(s):a} تا ${b} ${pY(e)}`; }
const MOOD_L=['خیلی بد','بد','معمولی','خوب','خیلی خوب'];
const MED_IDS=[5,39,40];

// ---------------- data helpers (read-only views over the synced store) ----------------
function mind(){ const m=MS()?MS().get():{}; return m&&typeof m==='object'?m:{}; }
const vals=o=>Object.values(o&&typeof o==='object'?o:{});
function checks(m){ return vals(m.checks).filter(x=>x&&!x.del&&x.date); }
function sessions(m){ return vals(m.sessions).filter(x=>x&&!x.del&&x.date); }
function entries(m){ return vals(m.entries).filter(x=>x&&!x.del&&x.date); }
function meds(m){ return entries(m).filter(e=>e.cat==='method'&&MED_IDS.includes(Number(e.mid))&&e.data&&e.data.timer&&Number(e.data.timer.sec)>0); }
function normBody(b){ const o={}; if(!b||typeof b!=='object') return o; const L=D().BODY_LEGACY||{};
  for(const [k,v] of Object.entries(b)) if(!L[k]&&Number(v)>0) o[k]=Math.min(3,Number(v));
  for(const [k,pair] of Object.entries(L)){ const v=Number(b[k])||0; if(v>0) pair.forEach(n=>{ if(!(n in o)) o[n]=Math.min(3,v); }); }
  return o; }
const bodyName=a=>((D().BODY||[]).find(x=>x[0]===a)||(D().BODY_BACK||[]).find(x=>x[0]===a)||[0,a])[1];
function breathMin(m,from,to){ const ss=sessions(m).filter(x=>x.date>=from&&x.date<=to); let min=ss.reduce((t,x)=>t+(Number(x.sec)||0),0)/60;
  const has=new Set(ss.map(x=>x.date)); for(const [d,v] of Object.entries(m.breath||{})) if(d>=from&&d<=to&&!has.has(d)) min+=Number(v)||0; return min; }
function medMin(m,from,to){ return meds(m).filter(e=>e.date>=from&&e.date<=to).reduce((t,e)=>t+(Number(e.data.timer.sec)||0),0)/60; }
function practiceDays(m){ const s=new Set(sessions(m).map(x=>x.date)); for(const [d,v] of Object.entries(m.breath||{})) if(Number(v)>0) s.add(d); meds(m).forEach(e=>s.add(e.date)); return s; }
function moodByDay(m){ const by={}; for(const c of checks(m)) if(c.mood>=1&&c.mood<=5)(by[c.date]=by[c.date]||[]).push(c.mood); const o={}; for(const [d,a] of Object.entries(by)) o[d]=a.reduce((x,y)=>x+y,0)/a.length; return o; }
function completion(k){ try{ return MS().completion(k); }catch(e){ return {planned:0,done:0,pct:0}; } }
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const f1=v=>fa((Math.round(v*10)/10).toFixed(1).replace(/\.0$/,''));

// ---------------- weekly report ----------------
function weekData(s){ const m=mind(), e=addDays(s,6), t=today(), last=e<t?e:t, days=[...Array(7)].map((_,i)=>addDays(s,i));
  const comp=days.map(d=>d<=t?completion(d):{planned:0,done:0,pct:0}); const planned=comp.reduce((a,c)=>a+c.planned,0), done=comp.reduce((a,c)=>a+c.done,0);
  const mbd=moodByDay(m), moods=days.map(d=>mbd[d]??null), mAvg=avg(moods.filter(v=>v!=null));
  const ps=addDays(s,-7), prevM=avg([...Array(7)].map((_,i)=>mbd[addDays(ps,i)]).filter(v=>v!=null));
  const cs=checks(m).filter(c=>c.date>=s&&c.date<=e), en=avg(cs.map(c=>c.energy).filter(v=>v>=1&&v<=5));
  const body={}; cs.forEach(c=>{ for(const [k,v] of Object.entries(normBody(c.body))){ body[k]=(body[k]||0)+v; } });
  const topBody=Object.entries(body).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const bm=breathMin(m,s,e), mm=medMin(m,s,e);
  const ms=entries(m).filter(x=>x.cat==='method'&&x.date>=s&&x.date<=e), titles={}; ms.forEach(x=>{ const k=x.title||('روش '+x.mid); titles[k]=(titles[k]||0)+1; });
  const journal=entries(m).filter(x=>x.cat!=='method'&&x.date>=s&&x.date<=e&&x.text&&String(x.text).trim()).length;
  return {s,e,last,days,comp,planned,done,moods,mAvg,prevM,en,checks:cs.length,topBody,bm,mm,methods:ms.length,titles:Object.entries(titles).sort((a,b)=>b[1]-a[1]),journal,current:s===weekStart(t)}; }
function spark(vals){ const W2=210,H=56,p=6, X=i=>W2-p-i*(W2-2*p)/6 /* RTL: شنبه در سمت راست */, Y=v=>H-p-(v-1)/4*(H-2*p); const pts=vals.map((v,i)=>v==null?null:[X(i),Y(v)]);
  const seq=pts.filter(Boolean); const path=seq.length>1?'M'+seq.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L'):'';
  return `<svg class="xr-spark" viewBox="0 0 ${W2} ${H}" aria-hidden="true"><path class="g" d="M${p} ${Y(3)}H${W2-p}"/>${path?`<path class="l" d="${path}"/>`:''}${seq.map(q=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.2"/>`).join('')}</svg>`; }
function reportWeekHtml(off){ const t=today(), s=addDays(weekStart(t),off*7), w=weekData(s);
  const pct=w.planned?Math.round(100*w.done/w.planned):0;
  const trend=w.mAvg!=null&&w.prevM!=null?(w.mAvg-w.prevM>=.25?['up','بهتر از هفتهٔ قبل']:w.prevM-w.mAvg>=.25?['down','کمی پایین‌تر از هفتهٔ قبل']:['flat','نزدیک به هفتهٔ قبل']):null;
  const maxB=w.topBody.length?w.topBody[0][1]:1;
  const empty=!w.planned&&!w.checks&&!w.bm&&!w.mm&&!w.methods&&!w.journal;
  return `<div class="xr-weeknav"><button type="button" class="xr-ibtn" data-x="week" data-v="${off-1}" aria-label="هفتهٔ قبل" ${off<=-104?'disabled':''}>›</button>
      <div><h2 id="xrWeekTitle">${esc(weekTitle(s))}</h2><p class="xr-sub">${w.current?'هفتهٔ جاری · تا امروز':'شنبه تا جمعه'}</p></div>
      <button type="button" class="xr-ibtn" data-x="week" data-v="${off+1}" aria-label="هفتهٔ بعد" ${off>=0?'disabled':''}>‹</button></div>
    ${empty?`<p class="xr-empty">برای این هفته هنوز چیزی ثبت نشده است.</p>`:`<div class="xr-grid">
      <section class="xr-card"><h3>روتین‌ها</h3><p class="xr-big">${fa(w.done)}<small> از ${fa(w.planned)}</small></p><p class="xr-sub">${w.planned?`${fa(pct)}٪ کارهای برنامه‌ریزی‌شده انجام شد`:'کاری برای این هفته برنامه‌ریزی نشده بود'}</p>
        <div class="xr-days" role="list">${w.days.map((d,i)=>{ const c=w.comp[i], fut=d>t; return `<span role="listitem" class="xr-day ${fut?'fut':''}" title="${esc(label(d))}: ${c.planned?fa(c.done)+' از '+fa(c.planned):'بدون برنامه'}"><i style="--p:${c.planned?c.done/c.planned:0}"></i><small>${WD_S[i]}</small></span>`; }).join('')}</div></section>
      <section class="xr-card"><h3>حال و انرژی</h3>${w.mAvg!=null?`<p class="xr-big">${esc(MOOD_L[Math.round(w.mAvg)-1]||'')}<small> · میانگین ${f1(w.mAvg)} از ۵</small></p>${spark(w.moods)}
        <p class="xr-sub">${trend?`<span class="xr-trend ${trend[0]}">${trend[0]==='up'?'↗':trend[0]==='down'?'↘':'→'}</span> ${trend[1]}`:''}${w.en!=null?`&rlm; · انرژی ${f1(w.en)} از ۵`:''}&rlm; · ${fa(w.checks)} بازدید درون</p>`:`<p class="xr-sub">این هفته بازدید درونی ثبت نشده.</p>`}</section>
      <section class="xr-card"><h3>بیشترین تنش بدن</h3>${w.topBody.length?`<ul class="xr-bars">${w.topBody.map(([k,v])=>`<li><span>${esc(bodyName(k))}</span><i style="--w:${(v/maxB).toFixed(3)}"></i><small>${fa(v)}</small></li>`).join('')}</ul><p class="xr-sub">مجموع شدت‌های ثبت‌شده (۱ تا ۳) در بازدیدهای این هفته؛ جلو و پشت بدن.</p>`:`<p class="xr-sub">تنشی ثبت نشده.</p>`}</section>
      <section class="xr-card"><h3>دقیقه‌های آگاهی</h3><p class="xr-big">${fa(Math.round(w.bm+w.mm))}<small> دقیقه</small></p><p class="xr-sub">تنفس آگاهانه ${fa(Math.round(w.bm))} · مراقبه (روش‌ها) ${fa(Math.round(w.mm))}</p></section>
      <section class="xr-card"><h3>روش‌های خودشناسی</h3>${w.methods?`<p class="xr-big">${fa(w.methods)}<small> تمرین</small></p><ul class="xr-tags">${w.titles.slice(0,6).map(([n,c])=>`<li>${esc(n)}${c>1?` <small>×${fa(c)}</small>`:''}</li>`).join('')}</ul>`:`<p class="xr-sub">این هفته تمرینی ثبت نشده.</p>`}${w.journal?`<p class="xr-sub">${fa(w.journal)} نوشتهٔ دفتر خودشناسی</p>`:''}</section>
    </div>`}${compoundHtml(w)}${off===0?yearHtml():''}`; }
function yearHtml(){ try{ const h=APP()&&APP().yearHeat?APP().yearHeat():''; if(h) setTimeout(()=>{ try{ APP().yearPlace&&APP().yearPlace(); }catch(e){} },60); return h?`<div class="xr-year">${h}</div>`:''; }catch(e){ return ''; } }
// 8.6.5 (r15): one quiet «compounding» card, based on the real rate of the last 28 full days. Hidden by «امکانات بیشتر».
const FAG=(()=>{ try{ return new Intl.NumberFormat('fa-IR'); }catch(e){ return null; } })();
const faG=n=>FAG?FAG.format(n):fa(n);
function compoundHtml(w){ let c=null; try{ c=APP()&&APP().compound?APP().compound(w.last):null; }catch(e){ c=null; }
  if(!c||(!c.rows.length&&!c.steps)) return '';
  const li=x=>`<li><span class="xr-comp-ic" aria-hidden="true">${esc(x.emoji||'🌱')}</span><p>با این روند، یک سال بعد: ${x.money?`حدود <b>${faG(Math.round(x.money/1000)*1000)} تومان</b> پس‌انداز در «${esc(x.name)}»`:`<b>${faG(x.sessions)} جلسه</b> «${esc(x.name)}»`}${x.goal?(x.goalDays?` · هدف ${faG(x.goal)} تومان حدود ${faG(x.goalDays)} روز دیگر پر می‌شود`:' · هدف پس‌انداز پر شده 🎉'):''}</p></li>`;
  return `<section class="xr-card xr-compound" aria-labelledby="xrCompT"><h3 id="xrCompT">اگر همین‌طور ادامه بدی</h3><ul class="xr-comp">${c.rows.map(li).join('')}${c.steps?`<li class="xr-comp-all"><span class="xr-comp-ic" aria-hidden="true">✨</span><p>همهٔ روتین‌ها با هم: حدود <b>${faG(c.steps)} قدم</b> در یک سال</p></li>`:''}</ul><p class="xr-sub">بر پایهٔ ریتم واقعی ۲۸ روز اخیر (تا ${esc(label(c.end))})؛ یک تخمین آرام است، نه قول و نه معیار قضاوت.</p></section>`; }

// ---------------- insights (simple, on-device, cautious) ----------------
const MIN={days:14,group:5,checks:21,perWd:2};
function insights(){ const m=mind(), t=today(), from=addDays(t,-89), mbd=moodByDay(m), out=[];
  const mdays=Object.keys(mbd).filter(d=>d>=from&&d<=t);
  // 1) mood on practice vs non-practice days
  { const P=practiceDays(m), a=mdays.filter(d=>P.has(d)).map(d=>mbd[d]), b=mdays.filter(d=>!P.has(d)).map(d=>mbd[d]);
    if(mdays.length>=MIN.days&&a.length>=MIN.group&&b.length>=MIN.group){ const A=avg(a), B=avg(b), df=A-B;
      out.push({id:'breath',title:'حال در روزهای تمرین تنفس یا مراقبه',n:mdays.length,
        body:`در ${fa(a.length)} روزی که تنفس آگاهانه یا مراقبه داشتی، میانگین حالت ${f1(A)} از ۵ بود و در ${fa(b.length)} روز بدون تمرین ${f1(B)}. ${Math.abs(df)<.3?'تفاوت کوچک است و نمی‌شود چیزی از آن نتیجه گرفت.':df>0?'در داده‌های تو، روزهای تمرین با حال بهتری همراه بوده‌اند.':'در داده‌های تو، روزهای تمرین لزوماً با حال بهتری همراه نبوده‌اند؛ شاید بیشتر در روزهای سخت سراغش می‌روی.'}`,
        bars:[['با تمرین',A],['بدون تمرین',B]]}); }
    else out.push({id:'breath',locked:true,title:'حال در روزهای تمرین تنفس یا مراقبه',need:`دست‌کم ${fa(MIN.days)} روز با ثبت حال لازم است که ${fa(MIN.group)} روزش با تمرین و ${fa(MIN.group)} روزش بدون تمرین باشد (اکنون: ${fa(a.length)} و ${fa(b.length)}).`}); }
  // 2) tension by weekday
  { const cs=checks(m).filter(c=>c.date>=from&&c.date<=t), by=[...Array(7)].map(()=>({n:0,sum:0,parts:{}}));
    cs.forEach(c=>{ const nb=normBody(c.body), w=by[satIdx(c.date)]; w.n++; for(const [k,v] of Object.entries(nb)){ w.sum+=v; w.parts[k]=(w.parts[k]||0)+v; } });
    const ok=by.filter(x=>x.n>=MIN.perWd).length>=5&&cs.length>=MIN.checks;
    if(ok){ const avgs=by.map(x=>x.n>=MIN.perWd?x.sum/x.n:null), valid=avgs.map((v,i)=>[v,i]).filter(x=>x[0]!=null).sort((a,b)=>b[0]-a[0]);
      const hi=valid[0], lo=valid[valid.length-1], part=Object.entries(by[hi[1]].parts).sort((a,b)=>b[1]-a[1])[0];
      out.push({id:'tension',title:'تنش بدن در روزهای هفته',n:cs.length,
        body:`بر پایهٔ ${fa(cs.length)} بازدید درون در ۹۰ روز اخیر، ${WD_FA[hi[1]]}‌ها بیشترین تنش ثبت‌شده را داشته‌اند${part?` (بیشتر در «${esc(bodyName(part[0]))}»)`:''} و ${WD_FA[lo[1]]}‌ها کمترین را. ${hi[0]-lo[0]<.5?'فاصلهٔ روزها کم است.':'شاید ارزش داشته باشد ببینی آن روز چه چیزی متفاوت است.'}`,
        week:avgs}); }
    else out.push({id:'tension',locked:true,title:'تنش بدن در روزهای هفته',need:`دست‌کم ${fa(MIN.checks)} بازدید درون در ۹۰ روز اخیر و برای هر روز هفته دست‌کم ${fa(MIN.perWd)} بازدید لازم است (اکنون: ${fa(cs.length)} بازدید).`}); }
  // 3) routine completion vs mood
  { const hi=[], lo=[]; mdays.forEach(d=>{ const c=completion(d); if(!c.planned) return; const p=c.done/c.planned; if(p>=.7) hi.push(mbd[d]); else if(p<.4) lo.push(mbd[d]); });
    if(hi.length>=MIN.group&&lo.length>=MIN.group){ const A=avg(hi), B=avg(lo);
      out.push({id:'routine',title:'انجام روتین‌ها و حال',n:hi.length+lo.length,
        body:`در ${fa(hi.length)} روزی که ۷۰٪ کارها یا بیشتر انجام شد، میانگین حال ${f1(A)} بود و در ${fa(lo.length)} روزِ کمتر از ۴۰٪، ${f1(B)}. ${Math.abs(A-B)<.3?'تفاوت معناداری دیده نمی‌شود.':'این هم‌زمانی است؛ ممکن است حال خوب کمک کند کارها انجام شوند، یا برعکس.'}`,
        bars:[['روزهای پرکار',A],['روزهای کم‌کار',B]]}); }
    else out.push({id:'routine',locked:true,title:'انجام روتین‌ها و حال',need:`دست‌کم ${fa(MIN.group)} روز پرکار (۷۰٪+) و ${fa(MIN.group)} روز کم‌کار (زیر ۴۰٪) با ثبت حال لازم است (اکنون: ${fa(hi.length)} و ${fa(lo.length)}).`}); }
  // 4) mood by time of day
  { const SL=D().SLOTS||{}, by={}; checks(m).filter(c=>c.date>=from&&c.mood>=1).forEach(c=>(by[c.slot]=by[c.slot]||[]).push(c.mood));
    const rows=Object.keys(SL).filter(k=>(by[k]||[]).length>=MIN.group).map(k=>[SL[k].label,avg(by[k]),by[k].length]);
    if(rows.length>=2){ const s=rows.slice().sort((a,b)=>b[1]-a[1]);
      out.push({id:'slot',title:'حال در ساعت‌های مختلف روز',n:rows.reduce((t,r)=>t+r[2],0),
        body:`${esc(s[0][0])} معمولاً بهترین حال را ثبت کرده‌ای (${f1(s[0][1])}) و ${esc(s[s.length-1][0])} کمترین را (${f1(s[s.length-1][1])}).${s[0][1]-s[s.length-1][1]<.3?' تفاوت کوچک است.':''}`,
        bars:rows.map(r=>[r[0],r[1]])}); }
    else out.push({id:'slot',locked:true,title:'حال در ساعت‌های مختلف روز',need:`برای دست‌کم دو زمان از روز، ${fa(MIN.group)} ثبت حال لازم است.`}); }
  return out; }
function insightsHtml(){ const xs=insights();
  return `<p class="xr-note" role="note">این‌ها مشاهده‌هایی ساده از داده‌های خودت در ۹۰ روز اخیرند، فقط روی همین دستگاه حساب می‌شوند و تشخیص یا توصیهٔ پزشکی نیستند. هم‌زمانی دو چیز به معنای علت بودن یکی برای دیگری نیست.</p>
    <div class="xr-grid">${xs.map(x=>x.locked?`<section class="xr-card is-locked"><h3>${esc(x.title)}</h3><p class="xr-sub">هنوز داده کافی نیست. ${x.need}</p></section>`
      :`<section class="xr-card"><h3>${esc(x.title)}</h3><p>${x.body}</p>${x.bars?`<ul class="xr-bars mood">${x.bars.map(([l,v])=>`<li><span>${esc(l)}</span><i style="--w:${(v/5).toFixed(3)}"></i><small>${f1(v)}</small></li>`).join('')}</ul>`:''}${x.week?`<div class="xr-wk">${x.week.map((v,i)=>`<span title="${WD_FA[i]}"><i style="--h:${v==null?0:Math.min(1,v/6).toFixed(3)}" class="${v==null?'na':''}"></i><small>${WD_S[i]}</small></span>`).join('')}</div>`:''}<p class="xr-n">نمونه: ${fa(x.n)}</p></section>`).join('')}</div>`; }

// ---------------- overlay ----------------
const R={open:false,el:null,off:0,tab:'week',last:null};
function shell(){ return `<div class="xr" role="dialog" aria-modal="true" aria-labelledby="xrTitle" dir="rtl" lang="fa"><div class="xr-in">
  <header class="xr-head"><button type="button" class="xr-ibtn" data-x="close" aria-label="بستن">✕</button><h1 id="xrTitle">گزارش و الگوها</h1><span></span></header>
  <div class="xr-tabs" role="tablist"><button role="tab" type="button" data-x="tab" data-v="week" aria-selected="${R.tab==='week'}">گزارش هفتگی</button><button role="tab" type="button" data-x="tab" data-v="ins" aria-selected="${R.tab==='ins'}">الگوها</button></div>
  <main class="xr-body" id="xrBody">${R.tab==='week'?reportWeekHtml(R.off):insightsHtml()}</main></div></div>`; }
function paint(focusSel){ if(!R.el) return; const n=doc.createElement('div'); n.innerHTML=shell(); const fresh=n.firstElementChild; R.el.replaceWith(fresh); R.el=fresh; R.el.classList.add('is-in');
  const f=focusSel&&R.el.querySelector(focusSel); (f||R.el.querySelector('#xrTitle')).focus?.({preventScroll:true}); }
function openReport(o={}){ if(R.open){ return; } R.open=true; R.off=0; R.tab=o.tab||'week'; R.last=doc.activeElement;
  const n=doc.createElement('div'); n.innerHTML=shell(); R.el=n.firstElementChild; doc.body.appendChild(R.el); doc.documentElement.classList.add('xr-open');
  requestAnimationFrame(()=>R.el&&R.el.classList.add('is-in')); R.el.querySelector('#xrTitle').setAttribute('tabindex','-1'); R.el.querySelector('#xrTitle').focus({preventScroll:true});
  try{ history.pushState({...(history.state||{}),pvReport:1},''); }catch(e){} }
function closeReport(viaUi){ if(!R.open) return; R.open=false; const L=R.el; R.el=null; doc.documentElement.classList.remove('xr-open'); L&&L.remove();
  if(viaUi&&history.state&&history.state.pvReport){ try{ history.back(); }catch(e){} } R.last?.focus?.({preventScroll:true}); }
addEventListener('popstate',()=>{ if(R.open&&!(history.state&&history.state.pvReport)) closeReport(false); });
doc.addEventListener('keydown',e=>{ if(!R.open) return; if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); closeReport(true); return; }
  if(e.key==='Tab'){ const f=[...R.el.querySelectorAll('button:not([disabled]),[tabindex="0"],a[href]')]; if(!f.length) return; const a=f[0], z=f[f.length-1];
    if(e.shiftKey&&doc.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&doc.activeElement===z){ e.preventDefault(); a.focus(); } } },true);

// ---------------- reminders ----------------
const RK='peyvaste_rem_v1', DT='peyvaste_done_times_v1';
const KINDS=[['routine','کارهای روتین','کارهای امروزت منتظرند؛ حتی نسخهٔ کوچکش کافی است.','09:00'],['check','بازدید درون','چند لحظه به خودت سر بزن: حال، انرژی و بدنت چطور است؟','21:00'],['method','روش پیشنهادی امروز','یک تمرین کوتاه خودشناسی منتظر توست.','18:00']];
function remLoad(){ try{ const o=JSON.parse(localStorage.getItem(RK)||'{}'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } }
function remSave(o){ try{ localStorage.setItem(RK,JSON.stringify(o)); }catch(e){} }
const toMin=s=>{ const m=/^(\d{1,2}):(\d{2})$/.exec(s||''); return m?Number(m[1])*60+Number(m[2]):null; };
const toHM=n=>pad2(Math.floor(n/60)%24)+':'+pad2(n%60);
const minOf=ts=>{ const d=new Date(ts); return d.getHours()*60+d.getMinutes(); };
function median(a){ const s=a.slice().sort((x,y)=>x-y); return s.length?s[Math.floor(s.length/2)]:null; }
function learned(kind){ const m=mind(), since=addDays(today(),-60); let xs=[];
  if(kind==='check') xs=checks(m).filter(c=>c.date>=since&&c.at>1e11&&!c.legacy).map(c=>minOf(c.at));
  else if(kind==='method') xs=entries(m).filter(e=>e.cat==='method'&&e.date>=since&&e.at>1e11).map(e=>minOf(e.at));
  else { try{ xs=(JSON.parse(localStorage.getItem(DT)||'[]')||[]).filter(x=>x&&x.d>=since).map(x=>x.m); }catch(e){} }
  if(xs.length<4) return null;
  // the evening-heavy check-in: use the most common slot’s median; otherwise the overall median
  const med=median(xs); return Math.round(med/5)*5; }
function kindCfg(o,k){ const def=KINDS.find(x=>x[0]===k); const c=(o.kinds||{})[k]||{}; const lt=learned(k); return {on:!!c.on,time:c.time||(lt!=null?toHM(lt):def[3]),custom:!!c.custom,learned:lt!=null?toHM(lt):null}; }
// 8.6.8 (r16): per-routine smart reminders (opt-in on each routine; time = median of its last 14 first steps). Local only.
function rrList(){ try{ return (APP()&&APP().routineReminders?APP().routineReminders():[])||[]; }catch(e){ return []; } }
// 8.6.11 (r19): custom reminder times per routine / per step (db.rset). Server push sends them when subscribed; otherwise local.
function crList(day){ try{ return (APP()&&APP().customReminders?APP().customReminders(day):[])||[]; }catch(e){ return []; } }
function crInfo(k,day){ const c=crList(day).find(x=>x.k===k); return c?{title:c.title,body:c.body,time:c.time,id:c.rid,hid:c.hid,name:c.title,mini:c.mini,done:c.done}:null; }
function pushOnNow(){ const o=remLoad(); return !!(o.push&&o.push.id); }
function rrInfo(k){ const id=k.slice(2), r=rrList().find(x=>x.id===id); return r?{title:`${r.emoji||'⏰'} ${r.name}`,body:r.mini?`وقت معمول این روتین است. حتی نسخهٔ کوچکش کافی است: ${r.mini}`:'وقت معمول این روتین است؛ یک قدم کوچک کافی است.',time:r.time,id:r.id,name:r.name,mini:r.mini}:null; }
// 8.6.10 (r18): routine reminders carry «انجام شد» (+ «نسخهٔ کوچک») buttons; sw.js queues the tick for the app.
function rrActs(info,day){ let next=null; try{ next=APP()&&APP().nextAfter?APP().nextAfter(info.id):null; }catch(e){} return {data:{url:'./?quick='+encodeURIComponent(info.id)+(info.hid?'&h='+encodeURIComponent(info.hid):''),rid:info.id,hid:info.hid||'',day,name:`${info.name}`,next},actions:[{action:'done',title:'✓ انجام شد'}].concat(info.mini?[{action:'mini',title:'🌱 نسخهٔ کوچک'}]:[])}; }
const keyOf=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
async function routineRemindersOn(){ if(!('Notification' in W)) return false; let p=Notification.permission; if(p==='default'){ try{ p=await Notification.requestPermission(); }catch(e){} }
  if(p!=='granted') return false; const o=remLoad(); if(!o.enabled){ o.enabled=true; o.kinds=o.kinds||{}; remSave(o); } armLocal(); scheduleTriggers(); return true; }
function doneToday(k){ const m=mind(), t=today();
  if(String(k).startsWith('r:')){ try{ return APP()&&APP().routineDoneToday?APP().routineDoneToday(k.slice(2)):true; }catch(e){ return true; } }
  if(String(k).startsWith('c:')){ const c=crInfo(k); return !c||c.done; }
  if(k==='routine'){ const c=completion(t); return !c.planned||c.done>=c.planned; }
  if(k==='check'){ const o=remLoad(), cfg=kindCfg(o,'check'), tm=toMin(cfg.time)||0; return checks(m).some(c=>c.date===t&&c.at>1e11&&minOf(c.at)>=tm-180); }
  if(k==='method') return entries(m).some(e=>e.cat==='method'&&e.date===t);
  return false; }
let remTimer=0;
async function swReg(){ if(!('serviceWorker' in navigator)) return null; try{ return await navigator.serviceWorker.ready; }catch(e){ return null; } }
async function notify(k,test){ const rr=String(k).startsWith('r:')?rrInfo(k):String(k).startsWith('c:')?crInfo(k):null; if(/^[rc]:/.test(String(k))&&!rr) return false; const def=KINDS.find(x=>x[0]===k)||['', '', '']; const reg=await swReg(); const title=test?'پیوسته · آزمایش اعلان':rr?rr.title:def[1], body=test?'اعلان‌ها روی این دستگاه کار می‌کنند. 🌿':rr?rr.body:def[2];
  const opt={body,tag:'pv-'+k,lang:'fa',dir:'rtl',icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',data:{url:rr?'./?action=done':'./?open='+k}};
  if(rr&&!test) Object.assign(opt,rrActs(rr,today()));
  try{ if(reg&&reg.showNotification){ await reg.showNotification(title,opt); return true; } if('Notification' in W&&Notification.permission==='granted'){ new Notification(title,opt); return true; } }catch(e){} return false; }
function armLocal(){ clearTimeout(remTimer); const o=remLoad(); if(!o.enabled||!('Notification' in W)||Notification.permission!=='granted') return;
  const now=new Date(), nm=now.getHours()*60+now.getMinutes(), t=today(); o.sent=o.sent||{}; let next=null;
  for(const [k] of KINDS){ const c=kindCfg(o,k); if(!c.on) continue; const tm=toMin(c.time); if(tm==null) continue;
    if(tm>nm&&(next==null||tm<next[0])) next=[tm,k]; }
  for(const r of rrList()){ if(r.done) continue; const tm=toMin(r.time); if(tm!=null&&tm>nm&&(next==null||tm<next[0])) next=[tm,'r:'+r.id]; }
  if(!(o.push&&o.push.id)) for(const c of crList()){ if(c.done) continue; const tm=toMin(c.time); if(tm!=null&&tm>nm&&(next==null||tm<next[0])) next=[tm,c.k]; }
  if(!next) return; const ms=(next[0]-nm)*60000-now.getSeconds()*1000+500;
  remTimer=setTimeout(async()=>{ const o2=remLoad(); o2.sent=o2.sent||{}; const k=next[1];
    if((!(o2.push&&o2.push.id)||k.startsWith('r:')||k.startsWith('c:'))&&o2.sent[k]!==t&&!doneToday(k)){ if(await notify(k)){ o2.sent[k]=t; remSave(o2); } }
    armLocal(); },Math.min(ms,2147483000)); }
async function scheduleTriggers(){ // Notification Triggers (Chromium experiment) — used only where the API exists.
  const o=remLoad(); if(!('showTrigger' in (W.Notification&&Notification.prototype||{}))||typeof W.TimestampTrigger!=='function') return false;
  const reg=await swReg(); if(!reg) return false;
  try{ const old=await reg.getNotifications({includeTriggered:false}); old.filter(n=>/^pv-t-/.test(n.tag)).forEach(n=>n.close()); }catch(e){}
  if(!o.enabled) return true;
  const now=Date.now();
  for(const r of rrList()){ const tm=toMin(r.time), info=rrInfo('r:'+r.id); if(tm==null||!info) continue; for(let i=0;i<7;i++){ if(i===0&&r.done) continue; const d=new Date(); d.setDate(d.getDate()+i); d.setHours(Math.floor(tm/60),tm%60,0,0); if(d.getTime()<=now+60000) continue;
      try{ await reg.showNotification(info.title,{body:info.body,tag:`pv-t-r${r.id}-${i}`,showTrigger:new TimestampTrigger(d.getTime()),icon:'./icons/icon-192.png',lang:'fa',dir:'rtl',...rrActs(info,keyOf(d))}); }catch(e){ return false; } } }
  if(o.push&&o.push.id) return true;
  for(let i=0;i<7;i++){ const d=new Date(); d.setDate(d.getDate()+i); const day=keyOf(d); for(const c of crList(day)){ if(i===0&&c.done) continue; const tm=toMin(c.time); if(tm==null) continue; const at=new Date(d); at.setHours(Math.floor(tm/60),tm%60,0,0); if(at.getTime()<=now+60000) continue;
      try{ await reg.showNotification(c.title,{body:c.body,tag:`pv-t-${c.k}-${i}`,showTrigger:new TimestampTrigger(at.getTime()),icon:'./icons/icon-192.png',lang:'fa',dir:'rtl',...rrActs({id:c.rid,hid:c.hid,name:c.title,mini:c.mini},day)}); }catch(e){ return false; } } }
  for(const [k,title,body] of KINDS){ const c=kindCfg(o,k); if(!c.on) continue; const tm=toMin(c.time); for(let i=0;i<7;i++){ const d=new Date(); d.setDate(d.getDate()+i); d.setHours(Math.floor(tm/60),tm%60,0,0); if(d.getTime()<=now+60000) continue;
      try{ await reg.showNotification(title,{body,tag:`pv-t-${k}-${i}`,showTrigger:new TimestampTrigger(d.getTime()),data:{url:'./?open='+k},icon:'./icons/icon-192.png',lang:'fa',dir:'rtl'}); }catch(e){ return false; } } }
  return true; }
function missedNudge(){ const o=remLoad(); if(!o.enabled) return; const t=today(), now=new Date(), nm=now.getHours()*60+now.getMinutes(); o.nudged=o.nudged||{};
  for(const [k,title] of KINDS){ const c=kindCfg(o,k); if(!c.on||o.nudged[k]===t||(o.sent||{})[k]===t) continue; const tm=toMin(c.time); if(tm==null||nm<tm||nm>tm+240) continue; if(doneToday(k)) continue;
    o.nudged[k]=t; remSave(o); APP()?.toast?.(`یادآوری: ${title} — هر وقت آماده بودی.`); return; }
  for(const r of rrList()){ const k='r:'+r.id; if(r.done||o.nudged[k]===t||(o.sent||{})[k]===t) continue; const tm=toMin(r.time); if(tm==null||nm<tm||nm>tm+240) continue;
    o.nudged[k]=t; remSave(o); APP()?.toast?.(`یادآوری: ${r.emoji||''} ${r.name} — معمولاً همین حدود انجامش می‌دهی.`); return; }
  for(const c of crList()){ const k=c.k; if(c.done||o.nudged[k]===t||(o.sent||{})[k]===t) continue; const tm=toMin(c.time); if(tm==null||nm<tm||nm>tm+240) continue;
    o.nudged[k]=t; remSave(o); APP()?.toast?.(`یادآوری: ${c.title} — ساعتی که خودت گذاشتی.`); return; } }
// ---- Web Push (server-side schedule; works with the app closed) ----
const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64=s=>{ s=s.replace(/-/g,'+').replace(/_/g,'/'); const r=atob(s+'==='.slice((s.length+3)%4)); return Uint8Array.from(r,c=>c.charCodeAt(0)); };
async function api(path,body){ const r=await fetch('/api'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined}); const j=await r.json().catch(()=>({})); if(!r.ok){ const e=new Error(j.error||'http'); e.status=r.status; throw e; } return j; }
function serverKinds(o){ const out={}; for(const [k] of KINDS){ const c=kindCfg(o,k); out[k]={on:c.on,time:c.time}; }
  // r19: custom reminders for the next 21 days (server only sends on listed days, so rest/travel days and ended routines are respected)
  const by=new Map(); for(let i=0;i<21;i++){ const d=new Date(); d.setDate(d.getDate()+i); const day=keyOf(d); for(const c of crList(day)){ let e=by.get(c.k); if(!e){ let nx=null; try{ nx=APP()&&APP().nextAfter?APP().nextAfter(c.rid):null; }catch(x){} e={k:c.k,t:c.time,title:c.title.slice(0,80),body:c.body.slice(0,200),rid:c.rid,h:c.hid||'',mini:!!c.mini,days:[]}; by.set(c.k,e); } e.days.push(day); } }
  out.rr=[...by.values()].slice(0,40); return out; }
function serverState(){ const t=today(), st={date:t,done:{}}; for(const [k] of KINDS) st.done[k]=doneToday(k); const rr={}; for(const c of crList(t)) rr[c.k]=!!c.done; st.done.rr=rr; return st; }
async function pushEnable(){ if(!('PushManager' in W)) throw Object.assign(new Error('nopush'),{code:'nopush'}); const reg=await swReg(); if(!reg) throw new Error('nosw');
  const {publicKey}=await api('/push/key'); let sub=await reg.pushManager.getSubscription();
  if(sub&&sub.options&&sub.options.applicationServerKey&&b64u(sub.options.applicationServerKey)!==publicKey){ try{ await sub.unsubscribe(); }catch(e){} sub=null; }
  if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ub64(publicKey)});
  const o=remLoad(); const j=await api('/push/subscribe',{subscription:sub.toJSON(),kinds:serverKinds(o),state:serverState(),tz:'Asia/Tehran'});
  o.push={id:j.id,secret:j.secret,endpoint:sub.endpoint}; remSave(o); return true; }
async function pushSync(){ const o=remLoad(); if(!o.push||!o.push.id||!navigator.onLine) return; try{ await api('/push/update',{id:o.push.id,secret:o.push.secret,kinds:serverKinds(o),state:serverState()}); }catch(e){ if(e.status===404||e.status===403){ delete o.push; remSave(o); } } }
async function pushDisable(){ const o=remLoad(); const p=o.push; delete o.push; remSave(o); try{ if(p) await api('/push/unsubscribe',{id:p.id,secret:p.secret}); }catch(e){}
  try{ const reg=await swReg(); const s=await reg?.pushManager?.getSubscription(); await s?.unsubscribe(); }catch(e){} }
let stT=0; function stateChanged(){ clearTimeout(stT); stT=setTimeout(()=>{ pushSync(); },4000); }
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;

// ---------------- export (journal & histories) ----------------
const XK='peyvaste_export_v1';
function exLoad(){ try{ return JSON.parse(localStorage.getItem(XK)||'{}')||{}; }catch(e){ return {}; } }
function exRange(o){ const t=today(), p=o.preset||'month'; if(p==='custom') return [o.from||addDays(t,-29),o.to||t]; const n={week:6,month:29,quarter:89,year:364}[p]; return p==='all'?['0000-01-01',t]:[addDays(t,-(n??29)),t]; }
function exCollect(o){ const m=mind(), [from,to]=exRange(o), inR=d=>d>=from&&d<=to, inc=o.inc||{journal:1,check:1,breath:1,method:1};
  const SL=D().SLOTS||{}, out={journal:[],checks:[],breath:[],methods:[]};
  if(inc.journal) out.journal=entries(m).filter(e=>e.cat!=='method'&&inR(e.date)&&e.text&&String(e.text).trim()).sort((a,b)=>(a.date+a.at).localeCompare(b.date+b.at)).map(e=>({date:e.date,q:e.q||'',text:e.text,tags:e.tags||[]}));
  if(inc.check) out.checks=checks(m).filter(c=>inR(c.date)).sort((a,b)=>(a.date+(a.at||0)).localeCompare(b.date+(b.at||0))).map(c=>({date:c.date,slot:c.slot,slotLabel:(SL[c.slot]||{}).label||c.slot,mood:c.mood||null,energy:c.energy||null,feel:c.feel||'',body:Object.fromEntries(Object.entries(normBody(c.body)).map(([k,v])=>[bodyName(k),v])),gratitude:(c.grat||[]).filter(Boolean),notes:Object.values(c.notes||{}).filter(Boolean)}));
  if(inc.breath){ out.breath=sessions(m).filter(x=>inR(x.date)).map(x=>({date:x.date,source:'تنفس آگاهانه',pattern:x.pattern,minutes:Math.round((x.sec||0)/6)/10,full:!!x.full,at:x.at}));
    meds(m).filter(e=>inR(e.date)).forEach(e=>out.breath.push({date:e.date,source:'مراقبه (روش‌ها)',pattern:e.title||'',minutes:Math.round(e.data.timer.sec/6)/10,full:!!e.data.timer.full,at:e.at}));
    out.breath.sort((a,b)=>(a.date+(a.at||0)).localeCompare(b.date+(b.at||0))); }
  if(inc.method) out.methods=entries(m).filter(e=>e.cat==='method'&&inR(e.date)).sort((a,b)=>(a.date+a.at).localeCompare(b.date+b.at)).map(e=>({date:e.date,title:e.title||'',text:e.text||'',data:e.data||{}}));
  return {from,to,out}; }
function exText(c){ const L=[], {from,to,out}=c, rng=from==='0000-01-01'?'همهٔ ثبت‌ها':`${label(from)} تا ${label(to)}`;
  L.push('پیوسته — دفتر خودشناسی و آرامش',`بازه: ${rng}`,`تاریخ خروجی: ${label(today())}`,'');
  if(out.journal.length){ L.push('■ دفتر خودشناسی',''); out.journal.forEach(e=>{ L.push(`— ${label(e.date)}`); if(e.q) L.push(`پرسش: ${e.q}`); L.push(e.text); if(e.tags.length) L.push('برچسب‌ها: '+e.tags.map(t=>'#'+t).join(' ')); L.push(''); }); }
  if(out.checks.length){ L.push('■ بازدید درون',''); out.checks.forEach(c=>{ L.push(`— ${label(c.date)} · ${c.slotLabel}`); if(c.mood) L.push(`حال: ${MOOD_L[c.mood-1]} · انرژی: ${c.energy?fa(c.energy)+' از ۵':'—'}`); if(c.feel) L.push(`احساس: ${c.feel}`);
    const b=Object.entries(c.body); if(b.length) L.push('تنش بدن: '+b.map(([k,v])=>`${k} (${fa(v)})`).join('، ')); if(c.gratitude.length) L.push('سپاسگزاری: '+c.gratitude.join('، ')); c.notes.forEach(n=>L.push('یادداشت: '+n)); L.push(''); }); }
  if(out.breath.length){ L.push('■ تنفس و مراقبه',''); out.breath.forEach(x=>L.push(`— ${label(x.date)} · ${x.source}${x.pattern?' · '+x.pattern:''} · ${fa(x.minutes)} دقیقه${x.full?' · کامل':''}`)); L.push(''); }
  if(out.methods.length){ L.push('■ تمرین روش‌ها',''); out.methods.forEach(e=>{ L.push(`— ${label(e.date)} · ${e.title}`); if(e.text) L.push(e.text); L.push(''); }); }
  if(L.length<=4) L.push('در این بازه چیزی ثبت نشده است.');
  return L.join('\n'); }
function download(name,type,text){ const blob=new Blob([text],{type}); const url=URL.createObjectURL(blob); const a=doc.createElement('a'); a.href=url; a.download=name; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),4000); }
function exPrintHtml(c){ const {from,to,out}=c, rng=from==='0000-01-01'?'همهٔ ثبت‌ها':`${label(from)} تا ${label(to)}`, base=location.href.replace(/[^/]*$/,'');
  const sec=(t,body)=>body?`<section><h2>${t}</h2>${body}</section>`:'';
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>پیوسته — دفتر خودشناسی</title><base href="${esc(base)}"><link rel="stylesheet" href="./fonts.css">
<style>@page{size:A4;margin:16mm 14mm}body{font-family:Vazirmatn,Vazir,Tahoma,sans-serif;color:#1d2238;font-size:11.5pt;line-height:1.9;margin:0}h1{font-size:19pt;margin:0 0 2pt}h2{font-size:14pt;border-bottom:1.5pt solid #7b6cf0;padding-bottom:3pt;margin:18pt 0 8pt;break-after:avoid}
.meta{color:#5a6075;font-size:10pt;margin:0 0 10pt}.it{break-inside:avoid;margin:0 0 10pt;padding:6pt 10pt;border-right:3pt solid #d9d4f7;background:#faf9ff}.it b{display:block;font-size:10.5pt;color:#4b4f6a}.it p{margin:2pt 0;white-space:pre-wrap}
.tag{color:#5c55c4}.small{font-size:9.5pt;color:#5a6075}table{width:100%;border-collapse:collapse;font-size:10.5pt}td,th{border-bottom:.6pt solid #ddd;padding:3pt 4pt;text-align:right}footer{margin-top:18pt;color:#8a8fa3;font-size:9pt}</style></head><body>
<h1>پیوسته — دفتر خودشناسی و آرامش</h1><p class="meta">بازه: ${esc(rng)} · تاریخ خروجی: ${esc(label(today()))}</p>
${sec('دفتر خودشناسی',out.journal.map(e=>`<div class="it"><b>${esc(label(e.date))}${e.q?' — '+esc(e.q):''}</b><p>${esc(e.text)}</p>${e.tags.length?`<p class="tag">${e.tags.map(t=>'#'+esc(t)).join(' ')}</p>`:''}</div>`).join(''))}
${sec('بازدید درون',out.checks.map(c=>`<div class="it"><b>${esc(label(c.date))} · ${esc(c.slotLabel)}</b>${c.mood?`<p>حال: ${esc(MOOD_L[c.mood-1])}${c.energy?` · انرژی ${fa(c.energy)} از ۵`:''}${c.feel?` · احساس: ${esc(c.feel)}`:''}</p>`:''}${Object.keys(c.body).length?`<p class="small">تنش بدن: ${Object.entries(c.body).map(([k,v])=>`${esc(k)} (${fa(v)})`).join('، ')}</p>`:''}${c.gratitude.length?`<p class="small">سپاسگزاری: ${c.gratitude.map(esc).join('، ')}</p>`:''}${c.notes.map(n=>`<p>${esc(n)}</p>`).join('')}</div>`).join(''))}
${sec('تنفس و مراقبه',out.breath.length?`<table><tr><th>تاریخ</th><th>نوع</th><th>الگو / روش</th><th>دقیقه</th></tr>${out.breath.map(x=>`<tr><td>${esc(label(x.date))}</td><td>${esc(x.source)}</td><td>${esc(x.pattern||'')}</td><td>${fa(x.minutes)}</td></tr>`).join('')}</table>`:'')}
${sec('تمرین روش‌ها',out.methods.map(e=>`<div class="it"><b>${esc(label(e.date))} · ${esc(e.title)}</b><p>${esc(e.text)}</p></div>`).join(''))}
${!out.journal.length&&!out.checks.length&&!out.breath.length&&!out.methods.length?'<p>در این بازه چیزی ثبت نشده است.</p>':''}
<footer>ساخته‌شده با پیوسته · Peyvaste — این سند فقط روی دستگاه خودت ساخته شده است.</footer></body></html>`; }
function exPrint(c){ const html=exPrintHtml(c); let f=doc.getElementById('pvPrintFrame'); f&&f.remove(); f=doc.createElement('iframe'); f.id='pvPrintFrame'; f.setAttribute('aria-hidden','true'); f.style.cssText='position:fixed;width:0;height:0;border:0;left:-10px;bottom:0;opacity:0';
  doc.body.appendChild(f); const d=f.contentDocument; d.open(); d.write(html); d.close();
  const go=()=>{ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){ const w=W.open('','_blank'); if(w){ w.document.write(html); w.document.close(); setTimeout(()=>w.print(),600); } } };
  const ready=f.contentDocument.fonts?f.contentDocument.fonts.ready:Promise.resolve(); Promise.race([ready,new Promise(r=>setTimeout(r,1500))]).then(()=>setTimeout(go,150)); W.__pvLastPrint=html; }

// ---------------- settings card ----------------
function settingsHtml(){ const o=remLoad(), perm='Notification' in W?Notification.permission:'unsupported', ex=exLoad(), [from,to]=exRange(ex), inc=ex.inc||{journal:1,check:1,breath:1,method:1};
  const pushOn=!!(o.push&&o.push.id), on=!!o.enabled&&perm==='granted';
  const permRow=perm==='unsupported'?`<p class="helper">این مرورگر از اعلان پشتیبانی نمی‌کند.${isIOS?' در آیفون و آیپد، اعلان فقط وقتی کار می‌کند که پیوسته را با «Add to Home Screen» نصب کرده باشی (iOS ۱۶٫۴ به بعد).':''}</p>`
    :perm==='denied'?`<p class="helper xs-warn">اجازهٔ اعلان در تنظیمات مرورگر بسته شده است؛ برای استفاده، از تنظیمات سایت/برنامه اجازه را باز کن.</p>`
    :!on?`<button type="button" class="btn btn-primary" data-x="rem-enable">🔔 روشن کردن یادآورها</button><p class="helper">با زدن این دکمه، مرورگر اجازهٔ اعلان را می‌پرسد. ${isIOS&&!standalone()?'در آیفون ابتدا پیوسته را به صفحهٔ اصلی اضافه کن؛ بدون نصب، iOS اعلان نمی‌فرستد.':''}</p>`
    :`<p class="helper">${pushOn?'✅ یادآورها حتی وقتی برنامه بسته است از سرور پیوسته فرستاده می‌شوند.':'✅ یادآورها روشن‌اند. '+(o.pushErr?`ارسال از سرور فعال نشد (${esc(o.pushErr)})؛ تا وقتی برنامه باز یا در پس‌زمینه است اعلان می‌دهد و با باز کردن برنامه یادآوری می‌کند.`:'')}</p>
       <div class="x-row"><button type="button" class="btn btn-soft" data-x="rem-test">ارسال اعلان آزمایشی</button>${!pushOn?`<button type="button" class="btn btn-outline" data-x="rem-push">فعال کردن ارسال از سرور</button>`:''}<button type="button" class="btn btn-outline" data-x="rem-off">خاموش کردن یادآورها</button></div>`;
  return `<section class="card card-pad x-settings" id="pvExtras" aria-labelledby="xRemTitle"><div class="section-head"><h3 id="xRemTitle">🔔 یادآورهای هوشمند</h3><span class="plan-badge">اختیاری</span></div>
    <p class="helper">ساعت پیش‌فرض هر یادآور از عادت خودت یاد گرفته می‌شود (ساعتی که معمولاً آن کار را انجام می‌دهی) و هر وقت خواستی عوضش کن. اگر کار امروز را انجام داده باشی، یادآوری نمی‌آید.</p>
    ${permRow}
    <div class="x-rems ${on?'':'is-off'}">${KINDS.map(([k,l])=>{ const c=kindCfg(o,k); return `<div class="x-rem"><label class="x-switch"><input type="checkbox" data-x="rem-on" data-k="${k}" ${c.on?'checked':''} ${on?'':'disabled'}><span>${l}</span></label>
      <label class="x-time"><span class="sr">ساعت ${l}</span><input type="time" data-x="rem-time" data-k="${k}" value="${esc(c.time)}" ${on?'':'disabled'}></label>
      <small class="helper">${c.learned?`ساعت معمول تو: <b dir="ltr">${fa(c.learned)}</b>${c.custom&&c.learned!==c.time?` · <button type="button" class="linkish" data-x="rem-learn" data-k="${k}">استفاده از آن</button>`:''}`:'هنوز دادهٔ کافی برای یادگیری ساعت نیست؛ پیش‌فرض گذاشته شد.'}</small></div>`; }).join('')}</div>
    ${(()=>{ const rr=rrList(); return rr.length?`<p class="helper x-rr">⏰ یادآور هوشمند روتین‌ها: ${rr.map(r=>`${esc(r.emoji||'')} ${esc(r.name)} حدود <b dir="ltr">${fa(r.time)}</b>`).join('، ')}${on?'':' · برای اعلان، یادآورها را روشن کن.'}</p>`:''; })()}
    ${isIOS?'<p class="helper">آیفون: اعلان وب فقط در حالت نصب‌شده روی صفحهٔ اصلی کار می‌کند و زمان‌بندی محلی وقتی برنامه بسته است در دسترس نیست؛ ارسال از سرور این را جبران می‌کند.</p>':''}
  </section>
  <section class="card card-pad x-settings" aria-labelledby="xExTitle"><div class="section-head"><h3 id="xExTitle">📄 خروجی دفتر خودشناسی</h3></div>
    <p class="helper">از نوشته‌ها، بازدیدهای درون، تنفس و مراقبه و تمرین روش‌ها، برای بازهٔ دلخواه خروجی بگیر. همه‌چیز روی همین دستگاه ساخته می‌شود.</p>
    <div class="appearance-options" role="group" aria-label="بازهٔ زمانی">${[['week','هفتهٔ اخیر'],['month','ماه اخیر'],['quarter','۳ ماه'],['year','یک سال'],['all','همه'],['custom','دلخواه']].map(([v,l])=>`<button type="button" class="size-option ${(ex.preset||'month')===v?'selected':''}" data-x="ex-preset" data-v="${v}" aria-pressed="${(ex.preset||'month')===v}">${l}</button>`).join('')}</div>
    ${(ex.preset||'month')==='custom'?`<div class="x-row x-range"><label>از <input type="date" data-x="ex-from" value="${esc(from)}" max="${esc(today())}"></label><label>تا <input type="date" data-x="ex-to" value="${esc(to)}" max="${esc(today())}"></label></div>`:''}
    <p class="helper">بازه: ${from==='0000-01-01'?'همهٔ ثبت‌ها':`${esc(label(from))} تا ${esc(label(to))}`}</p>
    <div class="x-row x-inc">${[['journal','دفتر خودشناسی'],['check','بازدید درون'],['breath','تنفس و مراقبه'],['method','تمرین روش‌ها']].map(([k,l])=>`<label class="x-switch"><input type="checkbox" data-x="ex-inc" data-k="${k}" ${inc[k]?'checked':''}><span>${l}</span></label>`).join('')}</div>
    <div class="x-row"><button type="button" class="btn btn-primary" data-x="ex-pdf">🖨️ PDF / چاپ</button><button type="button" class="btn btn-soft" data-x="ex-txt">متن ساده (.txt)</button><button type="button" class="btn btn-outline" data-x="ex-json">JSON</button></div>
    <p class="helper">برای PDF، در پنجرهٔ چاپ گزینهٔ «Save as PDF / ذخیره به‌صورت PDF» را انتخاب کن.</p>
  </section>`; }
function refreshSettings(focusSel){ const old=doc.getElementById('pvExtras'); if(!old) return; const tmp=doc.createElement('div'); tmp.innerHTML=settingsHtml(); const next=old.nextElementSibling;
  old.replaceWith(tmp.children[0]); if(next&&next.classList.contains('x-settings')) next.replaceWith(tmp.children[0]); if(focusSel) doc.querySelector(focusSel)?.focus({preventScroll:true}); }
doc.addEventListener('click',async e=>{ const b=e.target.closest('[data-x]'); if(!b) return;
  if(R.el&&R.el.contains(b)){ const a=b.dataset.x, v=b.dataset.v;
    if(a==='close') return closeReport(true);
    if(a==='week'){ R.off=Math.min(0,Number(v)||0); return paint(`[data-x=week][data-v="${R.off-1}"]`); }
    if(a==='tab'){ R.tab=v; return paint(`[data-x=tab][data-v=${v}]`); }
    return; }
  const a=b.dataset.x, k=b.dataset.k;
  if(a==='rem-enable'){ if(!('Notification' in W)) return; let p=Notification.permission; if(p!=='granted'){ try{ p=await Notification.requestPermission(); }catch(err){} }
    const o=remLoad(); if(p==='granted'){ o.enabled=true; o.kinds=o.kinds||{}; for(const [kk] of KINDS){ if(!o.kinds[kk]) o.kinds[kk]={on:kk!=='method'}; } remSave(o);
      try{ await pushEnable(); delete o.pushErr; }catch(err){ const o2=remLoad(); o2.pushErr=err.code==='nopush'?'این مرورگر Web Push ندارد':err.status===404?'سرور آماده نیست':'اتصال برقرار نشد'; remSave(o2); }
      armLocal(); scheduleTriggers(); APP()?.toast?.('یادآورها روشن شدند 🔔'); }
    else APP()?.toast?.('اجازهٔ اعلان داده نشد.'); refreshSettings('[data-x=rem-test],[data-x=rem-enable]'); return; }
  if(a==='rem-push'){ const o=remLoad(); try{ await pushEnable(); const o2=remLoad(); delete o2.pushErr; remSave(o2); APP()?.toast?.('ارسال از سرور فعال شد.'); }catch(err){ o.pushErr=err.code==='nopush'?'این مرورگر Web Push ندارد':'اتصال برقرار نشد'; remSave(o); APP()?.toast?.('فعال نشد: '+o.pushErr); } refreshSettings(); return; }
  if(a==='rem-off'){ const o=remLoad(); o.enabled=false; remSave(o); clearTimeout(remTimer); await pushDisable(); scheduleTriggers(); refreshSettings('[data-x=rem-enable]'); APP()?.toast?.('یادآورها خاموش شدند.'); return; }
  if(a==='rem-test'){ const o=remLoad(); if(o.push&&o.push.id){ try{ await api('/push/test',{id:o.push.id,secret:o.push.secret}); APP()?.toast?.('اعلان آزمایشی از سرور فرستاده شد.'); return; }catch(err){} } const ok=await notify('routine',true); APP()?.toast?.(ok?'اعلان آزمایشی نمایش داده شد.':'نمایش اعلان ممکن نشد.'); return; }
  if(a==='rem-learn'){ const o=remLoad(); o.kinds=o.kinds||{}; const c=kindCfg(o,k); o.kinds[k]={...(o.kinds[k]||{}),on:c.on,time:c.learned,custom:false}; remSave(o); armLocal(); scheduleTriggers(); pushSync(); refreshSettings(`[data-x=rem-time][data-k=${k}]`); return; }
  if(a==='ex-preset'){ const o=exLoad(); o.preset=b.dataset.v; try{ localStorage.setItem(XK,JSON.stringify(o)); }catch(err){} refreshSettings(`[data-x=ex-preset][data-v=${b.dataset.v}]`); return; }
  if(a==='ex-pdf'||a==='ex-txt'||a==='ex-json'){ const c=exCollect(exLoad()), name=`peyvaste-journal-${c.from==='0000-01-01'?'all':c.from}_${c.to}`;
    if(a==='ex-pdf') exPrint(c); else if(a==='ex-txt') download(name+'.txt','text/plain;charset=utf-8','\ufeff'+exText(c));
    else download(name+'.json','application/json',JSON.stringify({app:'peyvaste',kind:'mind-journal-export',format:1,range:{from:c.from,to:c.to},exportedAt:new Date().toISOString(),...c.out},null,2));
    return; }
});
doc.addEventListener('change',e=>{ const t=e.target; if(!t.matches||!t.matches('[data-x]')) return; const a=t.dataset.x, k=t.dataset.k;
  if(a==='rem-on'||a==='rem-time'){ const o=remLoad(); o.kinds=o.kinds||{}; const c=kindCfg(o,k); const n={...(o.kinds[k]||{}),on:c.on,time:c.time};
    if(a==='rem-on') n.on=t.checked; else if(/^\d{2}:\d{2}$/.test(t.value)){ n.time=t.value; n.custom=true; }
    o.kinds[k]=n; remSave(o); armLocal(); scheduleTriggers(); pushSync(); refreshSettings(`[data-x=${a}][data-k=${k}]`); return; }
  if(a==='ex-inc'){ const o=exLoad(); o.inc=o.inc||{journal:1,check:1,breath:1,method:1}; o.inc[k]=t.checked?1:0; try{ localStorage.setItem(XK,JSON.stringify(o)); }catch(err){} return; }
  if(a==='ex-from'||a==='ex-to'){ const o=exLoad(); o[a==='ex-from'?'from':'to']=t.value; try{ localStorage.setItem(XK,JSON.stringify(o)); }catch(err){} refreshSettings(`[data-x=${a}]`); return; }
});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ armLocal(); missedNudge(); pushSync(); } });
function handleOpen(target){ if(!target) return;
  if(target==='check'||target==='method'){ const M=W.PeyvasteMind; if(!M) return; if(!M.isOpen()) M.open(); setTimeout(()=>{ const L=doc.querySelector('.mx'); if(!L) return;
      if(target==='check') L.querySelector('[data-mind=tab][data-value=check]')?.click(); else { L.querySelector('[data-mind=tab][data-value=self]')?.click(); setTimeout(()=>doc.querySelector('.mx [data-mind=sub-self][data-value=today]')?.click(),60); } },120); return; }
  if(target==='routine'){ doc.querySelector('[data-action=open-task-deck]')?.click(); return; }
  if(target==='report') openReport(); }
function init(){ const o=remLoad(); if(o.enabled){ armLocal(); setTimeout(missedNudge,2500); pushSync(); } }
W.PeyvasteExtras={rearm:()=>{ armLocal(); scheduleTriggers(); },_cr:crList,_serverKinds:()=>serverKinds(remLoad()),_serverState:()=>serverState(),openReport,closeReport,settingsHtml,refreshSettings,handleOpen,stateChanged,init,routineRemindersOn,_rr:rrList,_insights:insights,_week:weekData,_exCollect:exCollect,_exText:exText,_exPrintHtml:exPrintHtml,_learned:learned,_doneToday:doneToday};
init();
})();
