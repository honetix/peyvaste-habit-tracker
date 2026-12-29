/* Peyvaste 8.6.11 (r19) — lazy sheets: planned rest days, travel mode, reminder times + tick-time chart, «سال من», iPhone quick tick.
   Loaded on first use only. Everything is local (synced through the user's own account like the rest of the data). */
(()=>{'use strict';
let A=null,root=null,cur='',opts={},lastFocus=null,keyH=null,st={};
const fa=n=>A.toFa(n),E=s=>A.esc(s),pad=n=>String(n).padStart(2,'0');
const LSG=k=>{try{return localStorage.getItem(k)||'';}catch(e){return '';}};
const TITLES={rest:'🛌 روزهای استراحت برنامه‌ریزی‌شده',travel:'✈️ حالت سفر',remind:'⏰ یادآور و ساعت انجام',year:'🌟 سال من',quickhelp:'⚡ تیک سریع در آیفون'};
function shell(body,foot){return `<div class="r18-back" data-x="close" aria-hidden="true"></div><div class="r18-panel r19-panel"><div class="r18-phead"><h2 id="r19T" tabindex="-1">${TITLES[cur]||''}</h2><button type="button" class="icon-btn" data-x="close" aria-label="بستن">${A.icon('close')}</button></div><div class="r18-pbody">${body}</div>${foot?`<div class="r18-pfoot">${foot}</div>`:''}</div>`;}
function paint(sel){if(!root)return;const sc=root.querySelector('.r18-pbody')?.scrollTop||0;root.innerHTML=shell(VIEWS[cur](),FOOTS[cur]?FOOTS[cur]():'');const b=root.querySelector('.r18-pbody');if(b&&sel!=='top')b.scrollTop=sc;
  requestAnimationFrame(()=>{const el=sel&&sel!=='top'?root?.querySelector(sel):null;(el||root?.querySelector('#r19T'))?.focus({preventScroll:!!el});});if(cur==='year')drawYear();}
function open(api,m,o){A=api;opts=o||{};if(!VIEWS[m])return;st={};if(m==='remind'&&opts.id)st.rid=opts.id;if(root){cur=m;paint('top');return;}
  lastFocus=document.activeElement;cur=m;root=document.createElement('div');root.className='r18-sheet r19-sheet';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','r19T');
  document.body.appendChild(root);document.documentElement.classList.add('r18-open');
  root.addEventListener('click',onClick);root.addEventListener('change',onChange);
  keyH=e=>{if(!root)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
    if(e.key==='Tab'){const f=[...root.querySelectorAll('button:not([disabled]),input,select,textarea,a[href],[tabindex="0"]')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||document.activeElement===root.querySelector('#r19T'))){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}};
  document.addEventListener('keydown',keyH,true);paint('top');}
function close(){if(!root)return;document.removeEventListener('keydown',keyH,true);root.remove();root=null;document.documentElement.classList.remove('r18-open');A.render();try{(lastFocus&&lastFocus.isConnected?lastFocus:null)?.focus({preventScroll:true});}catch(e){}}
// ---------- Jalali ----------
function j2g(jy,jm,jd){jy+=1595;let days=-355668+(365*jy)+(~~(jy/33)*8)+~~(((jy%33)+3)/4)+jd+((jm<7)?(jm-1)*31:((jm-7)*30)+186);let gy=400*~~(days/146097);days%=146097;if(days>36524){gy+=100*~~(--days/36524);days%=36524;if(days>=365)days++;}gy+=4*~~(days/1461);days%=1461;if(days>365){gy+=~~((days-1)/365);days=(days-1)%365;}let gd=days+1;const sal=[0,31,((gy%4===0&&gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];let gm;for(gm=0;gm<13&&gd>sal[gm];gm++)gd-=sal[gm];return `${gy}-${pad(gm)}-${pad(gd)}`;}
function jKey(y,m,d){const k=j2g(y,m,d),j=A.jal(k);return j.y===y&&j.m===m&&j.d===d?k:'';}
function datePick(id,k,label){const j=A.jal(k),ty=A.jal(A.todayKey()).y;
  return `<fieldset class="r19-date" id="${id}"><legend>${label}</legend><select class="field" data-d="d" aria-label="${label}: روز">${Array.from({length:31},(_,i)=>`<option value="${i+1}" ${j.d===i+1?'selected':''}>${fa(i+1)}</option>`).join('')}</select><select class="field" data-d="m" aria-label="${label}: ماه">${A.R16_MONTHS.map((n,i)=>`<option value="${i+1}" ${j.m===i+1?'selected':''}>${n}</option>`).join('')}</select><select class="field" data-d="y" aria-label="${label}: سال">${[ty-1,ty,ty+1].map(y=>`<option value="${y}" ${j.y===y?'selected':''}>${A.r16Fa(y)}</option>`).join('')}</select></fieldset>`;}
function readDate(id){const f=root.querySelector('#'+id);if(!f)return '';const v=x=>Number(f.querySelector(`[data-d=${x}]`).value);let y=v('y'),m=v('m'),d=v('d');let k=jKey(y,m,d);while(!k&&d>28){d--;k=jKey(y,m,d);}return k;}
function routinesPicker(name,checked){const rs=A.activeRoutines();if(!rs.length)return '<p class="helper">روتین فعالی نداری.</p>';return `<div class="r19-checks">${rs.map(r=>`<label class="r19-check"><input type="checkbox" data-${name}="${E(r.id)}" ${checked(r)?'checked':''}><span>${E(r.emoji)} ${E(r.name)}</span></label>`).join('')}</div>`;}
// ---------- D: planned rest days ----------
function restList(){const t=A.todayKey(),from=A.addDays(t,-7);return Object.entries(A.db.plannedRest||{}).filter(([k,v])=>k>=from&&v&&!v.del&&(v.all||(v.ids||[]).length)).sort((a,b)=>a[0]<b[0]?-1:1);}
function restNames(v){if(v.all)return 'همهٔ روتین‌ها';return (v.ids||[]).map(id=>A.db.routines.find(r=>r.id===id)).filter(Boolean).map(r=>`${r.emoji} ${r.name}`).join('، ')||'—';}
function restView(){const t=A.todayKey(),list=restList(),start=st.start||A.addDays(t,1);
  return `<p class="helper">روزهایی که از قبل می‌دانی نمی‌رسی (مهمانی، امتحان، بیماری برنامه‌ریزی‌شده…) را اینجا علامت بزن. آن روزها مثل «روز استراحت» حساب می‌شوند: درصد روز پایین نمی‌آید و زنجیره نمی‌شکند. در تقویم تاریخچه با 🛌 دیده می‌شوند.</p>
    <div class="r18-form r19-form"><h3>افزودن استراحت</h3>${datePick('r19RestFrom',start,'از تاریخ')}
      <label class="field-label" for="r19RestDays">چند روز؟</label><select class="field" id="r19RestDays">${[1,2,3,4,5,6,7,10,14].map(n=>`<option value="${n}" ${(st.days||1)===n?'selected':''}>${fa(n)} روز</option>`).join('')}</select>
      <div class="r19-scope" role="radiogroup" aria-label="برای کدام روتین‌ها"><label class="r19-check"><input type="radio" name="r19Scope" value="all" ${st.scope!=='some'?'checked':''}><span>همهٔ روتین‌ها</span></label><label class="r19-check"><input type="radio" name="r19Scope" value="some" ${st.scope==='some'?'checked':''}><span>فقط این روتین‌ها:</span></label></div>
      ${st.scope==='some'?routinesPicker('rest',()=>false):''}
      <button type="button" class="btn btn-primary" data-x="rest-add">ثبت روزهای استراحت</button></div>
    <h3 class="r19-h">برنامه‌ریزی‌شده</h3>${list.length?`<ul class="r19-list">${list.map(([k,v])=>`<li><span><b>${E(A.jdate(k))}</b>${k<t?' <small>(گذشته)</small>':k===t?' <small>(امروز)</small>':''}<small>${E(restNames(v))}</small></span><button type="button" class="btn btn-soft btn-mini" data-x="rest-del" data-v="${k}" aria-label="حذف استراحت ${E(A.jdate(k))}">حذف</button></li>`).join('')}</ul>`:'<p class="helper">هنوز روز استراحتی برنامه‌ریزی نشده.</p>'}`;}
function restAdd(){const k0=readDate('r19RestFrom'),n=Number(root.querySelector('#r19RestDays').value)||1,some=root.querySelector('input[name=r19Scope]:checked')?.value==='some';
  if(!k0){A.toast('تاریخ معتبر نیست.');return;}const ids=some?[...root.querySelectorAll('[data-rest]:checked')].map(x=>x.dataset.rest):[];if(some&&!ids.length){A.toast('دست‌کم یک روتین را انتخاب کن.');return;}
  if(!A.db.plannedRest||typeof A.db.plannedRest!=='object'||Array.isArray(A.db.plannedRest))A.db.plannedRest={};const at=Date.now();
  for(let i=0;i<n;i++){const k=A.addDays(k0,i),old=A.db.plannedRest[k];let v=some?{all:false,ids}:{all:true,ids:[]};if(old&&!old.del&&!old.all&&some)v.ids=[...new Set([...(old.ids||[]),...ids])];if(old&&!old.del&&old.all)v={all:true,ids:[]};A.db.plannedRest[k]={...v,at};}
  A.persist();A.toast(`${fa(n)} روز استراحت ثبت شد 🛌`);st={};paint('[data-x=rest-add]');}
// ---------- E: travel mode ----------
function trips(){return (Array.isArray(A.db.travel)?A.db.travel:[]).filter(t=>t&&!t.del&&t.to>=A.addDays(A.todayKey(),-30)).sort((a,b)=>a.from<b.from?-1:1);}
function travelView(){const t=A.todayKey(),f=st.trip||{id:'',title:'',from:t,to:A.addDays(t,3)},list=trips();
  return `<p class="helper">در بازهٔ سفر فقط روتین‌هایی که «ضروری» علامت زده‌ای نمایش داده و شمرده می‌شوند. بقیه متوقف می‌شوند و زنجیره‌شان نمی‌شکند. بعد از سفر همه‌چیز خودکار برمی‌گردد.</p>
    <div class="r18-form r19-form"><h3>${f.id?'ویرایش سفر':'سفر تازه'}</h3><label class="field-label" for="r19TripT">عنوان (اختیاری)</label><input class="field" id="r19TripT" maxlength="40" placeholder="مثلاً سفر شیراز" value="${E(f.title)}">
      ${datePick('r19TripFrom',f.from,'از')}${datePick('r19TripTo',f.to,'تا')}
      <h4 class="r19-h4">⭐ روتین‌های ضروری (در سفر هم ادامه دارند)</h4>${routinesPicker('ess',r=>A.r19Ess(r))}
      <div class="r19-row"><button type="button" class="btn btn-primary" data-x="trip-save">${f.id?'ذخیرهٔ تغییرات':'شروع حالت سفر در این بازه'}</button>${f.id?`<button type="button" class="btn btn-soft" data-x="trip-new">انصراف</button>`:''}</div></div>
    <h3 class="r19-h">سفرها</h3>${list.length?`<ul class="r19-list">${list.map(x=>`<li><span><b>${x.title?E(x.title)+' · ':''}${E(A.jdate(x.from))} تا ${E(A.jdate(x.to))}</b><small>${x.from<=t&&t<=x.to?'✈️ همین حالا فعال است':x.to<t?'تمام شده':'در پیش'}</small></span><span class="r19-row"><button type="button" class="btn btn-soft btn-mini" data-x="trip-edit" data-v="${E(x.id)}">ویرایش</button><button type="button" class="btn btn-soft btn-mini" data-x="trip-del" data-v="${E(x.id)}">${x.from<=t&&t<=x.to?'پایان سفر':'حذف'}</button></span></li>`).join('')}</ul>`:'<p class="helper">سفری ثبت نشده.</p>'}`;}
function tripSave(){const from=readDate('r19TripFrom'),to=readDate('r19TripTo');if(!from||!to){A.toast('تاریخ معتبر نیست.');return;}if(to<from){A.toast('تاریخ پایان باید بعد از شروع باشد.');return;}if(A.addDays(from,92)<to){A.toast('حداکثر بازهٔ سفر سه ماه است.');return;}
  const title=root.querySelector('#r19TripT').value.replace(/\s+/g,' ').trim().slice(0,40),ess=new Set([...root.querySelectorAll('[data-ess]:checked')].map(x=>x.dataset.ess));
  for(const r of A.activeRoutines()){const on=ess.has(r.id);if(on!==A.r19Ess(r))A.rsetPut(r.id,{ess:on?true:undefined});}
  if(!Array.isArray(A.db.travel))A.db.travel=[];const id=st.trip&&st.trip.id||A.uid(),o={id,title,from,to,at:Date.now()},i=A.db.travel.findIndex(x=>x&&x.id===id);if(i<0)A.db.travel.push(o);else A.db.travel[i]=o;
  A.persist();A.toast(ess.size?`حالت سفر ثبت شد ✈️ (${fa(ess.size)} روتین ضروری)`:'حالت سفر ثبت شد ✈️ (هیچ روتینی ضروری نیست؛ همه متوقف‌اند)');st={};paint('[data-x=trip-save]');}
// ---------- C + H: reminder times and tick-time chart ----------
function hist(xs){const b=new Array(24).fill(0);xs.forEach(m=>b[Math.floor(m/60)%24]++);return b;}
function chart(xs,sug){if(!xs.length)return `<p class="helper r19-empty">هنوز زمان انجامی ثبت نشده. هر بار که اولین قدم این روتین را تیک بزنی، ساعتش اینجا جمع می‌شود.</p>`;const b=hist(xs),mx=Math.max(...b),W=24*14,H=90;
  const bars=b.map((n,h)=>{const bh=n?Math.max(4,Math.round(n/mx*(H-18))):0,x=(23-h)*14+2;return `<rect x="${x}" y="${H-14-bh}" width="10" height="${bh}" rx="3" class="${sug&&Math.floor(sug.min/60)===h?'hot':''}"><title>${fa(h)} تا ${fa(h+1)}: ${fa(n)} بار</title></rect>`;}).join('');
  const ticks=[0,6,12,18,23].map(h=>`<text x="${(23-h)*14+7}" y="${H-1}" text-anchor="middle">${fa(h)}</text>`).join('');
  const peak=b.indexOf(mx);
  return `<figure class="r19-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="نمودار ساعت انجام: بیشترین در ساعت ${fa(peak)} تا ${fa(peak+1)} با ${fa(mx)} بار از ${fa(xs.length)} ثبت">${bars}${ticks}</svg><figcaption>ساعت انجام اولین قدم در ۱۲۰ روز اخیر (${fa(xs.length)} ثبت) · ساعت‌ها از راست به چپ: ۰ تا ۲۳</figcaption></figure>`;}
function timeRow(attr,val,label){return `<div class="r19-time"><label><span>${label}</span><input type="time" class="field" ${attr} value="${E(val||'')}" step="300" dir="ltr"></label>${val?`<button type="button" class="btn btn-soft btn-mini" data-x="t-clear" ${attr}>حذف</button>`:''}</div>`;}
function remindView(){const rs=A.activeRoutines();if(!rs.length)return '<p class="helper">روتین فعالی نداری.</p>';const rid=st.rid&&rs.some(r=>r.id===st.rid)?st.rid:rs[0].id;st.rid=rid;const r=rs.find(x=>x.id===rid),s=A.rset(rid),rem=(s.rem||[]).slice(),xs=A.r19Times(rid),sug=A.r19Suggest(xs),hrem=s.hrem||{};
  const push=(()=>{try{return !!(JSON.parse(LSG('peyvaste_rem_v1')||'{}').push||{}).id;}catch(e){return false;}})(),perm='Notification' in window?Notification.permission:'unsupported';
  return `<label class="field-label" for="r19RSel">روتین</label><select class="field" id="r19RSel">${rs.map(x=>`<option value="${E(x.id)}" ${x.id===rid?'selected':''}>${E(x.emoji)} ${E(x.name)}</option>`).join('')}</select>
    <section class="r19-sec" aria-labelledby="r19ChT"><h3 id="r19ChT">📊 معمولاً کی انجامش می‌دهی؟</h3>${chart(xs,sug)}
      ${sug?`<div class="r19-sug"><p>پیشنهاد: یادآور در <b dir="ltr">${A.r16HM(sug.min)}</b> — ${fa(sug.share)}٪ از ثبت‌هایت در یک و نیم ساعت بعد از این زمان بوده.</p>${rem.includes(sug.hm)?'<span class="r19-chip">✓ تنظیم شده</span>':`<button type="button" class="btn btn-primary btn-mini" data-x="sug-set" data-v="${sug.hm}">⏰ تنظیم یادآور</button>`}</div>`:xs.length?`<p class="helper">برای پیشنهاد ساعت، دست‌کم ${fa(5)} ثبت لازم است (اکنون ${fa(xs.length)}).</p>`:''}</section>
    <section class="r19-sec" aria-labelledby="r19RT"><h3 id="r19RT">⏰ یادآور کل روتین <small>(اختیاری، تا ۳ ساعت)</small></h3>
      ${rem.map((t,i)=>timeRow(`data-rem="${i}"`,t,`یادآور ${fa(i+1)}`)).join('')}${rem.length<3?timeRow('data-rem="new"','',rem.length?'ساعت دیگر':'ساعت یادآور'):''}
      <p class="helper">فقط روزهایی که این روتین برنامه دارد و هنوز کامل نشده یادآوری می‌شود.</p></section>
    <section class="r19-sec" aria-labelledby="r19HT"><h3 id="r19HT">🧩 یادآور برای هر قدم <small>(اختیاری)</small></h3>
      ${r.habits.map(h=>timeRow(`data-hrem="${E(h.id)}"`,hrem[h.id]||'',`${E(h.emoji||'⭐')} ${E(h.name)}`)).join('')}</section>
    <p class="r19-note" role="note">${perm==='granted'?(push?'✅ اعلان‌ها روشن‌اند و از سرور پیوسته فرستاده می‌شوند (حتی وقتی برنامه بسته است).':'✅ اعلان‌ها روشن‌اند. برای رسیدن یادآور وقتی برنامه بسته است، در تنظیمات «ارسال از سرور» را فعال کن.'):perm==='denied'?'⚠️ اجازهٔ اعلان در مرورگر رد شده؛ از تنظیمات مرورگر/گوشی اجازه بده.':'با ثبت اولین ساعت، اجازهٔ اعلان پرسیده می‌شود.'} در آیفون، یادآور فقط وقتی پیوسته به صفحهٔ اصلی اضافه شده باشد (iOS ۱۶٫۴ به بعد) می‌رسد.</p>`;}
async function remindApply(){const X=await A.loadExtras();if(!X)return;try{const ok=X.routineRemindersOn?await X.routineRemindersOn():false;X.stateChanged&&X.stateChanged();X.rearm&&X.rearm();if(!ok)A.toast('ساعت ذخیره شد؛ برای اعلان، اجازهٔ اعلان لازم است.');}catch(e){}}
function remSet(list){const r=[...new Set(list.filter(x=>A.R19_HM.test(x)))].sort().slice(0,3);A.rsetPut(st.rid,{rem:r.length?r:undefined});}
function hremSet(hid,v){const s=A.rset(st.rid),h={...(s.hrem||{})};if(v&&A.R19_HM.test(v))h[hid]=v;else delete h[hid];A.rsetPut(st.rid,{hrem:Object.keys(h).length?h:undefined});}
// ---------- G: year in review ----------
function yearOf(){const j=A.jal(A.todayKey());if(st.y)return st.y;return j.m===1&&j.d<=13?j.y-1:j.y;}
function yearData(y){const t=A.todayKey(),start=jKey(y,1,1),endY=A.addDays(jKey(y+1,1,1),-1),end=endY<t?endY:t;if(!start||start>t)return null;
  const days=[];for(let k=start;k<=end;k=A.addDays(k,1))days.push(k);
  let steps=0,act=0,plannedDays=0,run=0,best=0,bestEnd='';const wd=Array.from({length:7},()=>({n:0,p:0})),mon=new Array(12).fill(0),top=[];
  for(const k of days){const s=A.summaryForDate(k);steps+=s.done;if(s.planned){plannedDays++;const j=A.jal(k);mon[j.m-1]+=s.done;const w=A.dayIndex(k);wd[w].n++;wd[w].p+=s.pct;}
    if(s.done>0||s.mini>0){act++;run++;if(run>best){best=run;bestEnd=k;}}else if(s.planned)run=0;
    if(s.planned&&s.done)top.push({k,done:s.done,pct:s.pct});}
  const rs=A.db.routines.map(r=>{let a=0,n=0,b=0,c=0;for(const k of days){if(k<r.createdAt)continue;const hs=A.scheduledHabits(r,k);const on=A.dayActive(r,k);if(on){a++;n+=A.countDone(r,k);c++;if(c>b)b=c;}else if(hs.length)c=0;}return {r,a,n,b};}).filter(x=>x.a>0).sort((p,q)=>q.a-p.a||q.n-p.n);
  const W=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'],bw=wd.map((x,i)=>({i,avg:x.n?x.p/x.n:-1})).filter(x=>x.avg>=0).sort((a,b)=>b.avg-a.avg)[0],bm=mon.indexOf(Math.max(...mon));
  const moods=Object.entries(A.db.journal||{}).filter(([k,v])=>k>=start&&k<=end&&v&&!v.del&&v.m>0).map(([,v])=>v.m),focus=Math.round((A.db.focusSessions||[]).filter(x=>x.day>=start&&x.day<=end).reduce((n,x)=>n+(Number(x.durationSeconds)||0)/60,0));
  return {y,start,end,days:days.length,steps,act,plannedDays,best,bestEnd,routines:rs.slice(0,5),bestW:bw?{name:W[bw.i],avg:Math.round(bw.avg)}:null,bestM:Math.max(...mon)>0?{name:A.R16_MONTHS[bm],n:mon[bm]}:null,bestDays:top.sort((a,b)=>b.pct-a.pct||b.done-a.done).slice(0,3),mood:moods.length?moods.reduce((a,b)=>a+b,0)/moods.length:0,moodN:moods.length,focus};}
function yearView(){const y=yearOf(),d=yearData(y),ty=A.jal(A.todayKey()).y;const nav=`<div class="r19-ynav"><button type="button" class="btn btn-soft btn-mini" data-x="y-prev" ${d||y>ty-3?'':'disabled'}>سال قبل</button><b>سال ${A.r16Fa(y)}</b><button type="button" class="btn btn-soft btn-mini" data-x="y-next" ${y>=ty?'disabled':''}>سال بعد</button></div>`;
  if(!d||!d.steps)return nav+`<p class="helper">برای سال ${A.r16Fa(y)} هنوز ثبتی نداری. هر قدمی که تیک بزنی، اینجا جمع می‌شود.</p>`;st.data=d;
  return nav+`<p class="helper">${E(A.jdate(d.start))} تا ${E(A.jdate(d.end))}${d.end<A.addDays(jKey(y+1,1,1),-1)?' (تا امروز)':''}</p>
    <div class="r19-ystats"><div><b>${fa(d.steps)}</b><small>قدم انجام‌شده</small></div><div><b>${fa(d.act)}</b><small>روز فعال</small></div><div><b>${fa(d.best)}</b><small>بلندترین زنجیره (روز)</small></div><div><b>${fa(d.plannedDays?Math.round(100*d.act/Math.max(1,d.plannedDays)):0)}٪</b><small>روزهای برنامه که فعال بودی</small></div></div>
    ${d.routines.length?`<h3 class="r19-h">🏅 روتین‌های برتر</h3><ol class="r19-top">${d.routines.map(x=>`<li><span>${E(x.r.emoji)} ${E(x.r.name)}</span><small>${fa(x.a)} روز · ${fa(x.n)} قدم · بهترین زنجیره ${fa(x.b)} روز</small></li>`).join('')}</ol>`:''}
    <h3 class="r19-h">✨ بهترین‌ها</h3><ul class="r19-list r19-best">${d.bestW?`<li><span>بهترین روز هفته</span><b>${d.bestW.name} (${fa(d.bestW.avg)}٪)</b></li>`:''}${d.bestM?`<li><span>پرکارترین ماه</span><b>${d.bestM.name} (${fa(d.bestM.n)} قدم)</b></li>`:''}${d.bestDays.map(x=>`<li><span>${E(A.jdate(x.k))}</span><b>${fa(x.pct)}٪ · ${fa(x.done)} قدم</b></li>`).join('')}${d.focus?`<li><span>زمان تمرکز</span><b>${fa(d.focus)} دقیقه</b></li>`:''}${d.moodN?`<li><span>حال میانگین (${fa(d.moodN)} روز)</span><b>${['😞','🙁','😐','🙂','😄'][Math.round(d.mood)-1]||''}</b></li>`:''}</ul>
    <h3 class="r19-h">🖼️ کارت سال من</h3><img id="r19YImg" class="r19-yimg" alt="کارت خلاصهٔ سال ${A.r16Fa(y)}: ${fa(d.steps)} قدم، ${fa(d.act)} روز فعال، بلندترین زنجیره ${fa(d.best)} روز">`;}
function yearFoot(){return st.data&&st.data.steps?`<button type="button" class="btn btn-primary" data-x="y-share">↗ اشتراک کارت</button><a class="btn btn-soft" id="r19YDl" download="peyvaste-year.png" href="#">⬇ ذخیرهٔ تصویر</a>`:'';}
let ySeq=0;
async function yearCanvas(d){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),cs=getComputedStyle(document.documentElement),primary=(cs.getPropertyValue('--primary')||'').trim()||'#2BB894';
  try{await document.fonts?.load('800 120px Vazirmatn');await document.fonts?.load('500 40px Vazirmatn');}catch(e){}
  const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#081a2b');bg.addColorStop(1,'#0e4f4c');g.fillStyle=bg;g.fillRect(0,0,W,H);const gl=g.createRadialGradient(W*.8,H*.15,10,W*.8,H*.15,650);gl.addColorStop(0,primary);gl.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.5;g.fillStyle=gl;g.fillRect(0,0,W,H);g.globalAlpha=1;
  const F=(w,s)=>`${w} ${s}px Vazirmatn, Vazir, Tahoma, sans-serif`;g.direction='rtl';g.textAlign='center';g.fillStyle='#fff';
  const box=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  g.font=F(800,58);g.fillText('پیوسته',W/2,120);g.font=F(800,96);g.fillText(`سال من · ${A.r16Fa(d.y)}`,W/2,250);
  const cells=[[fa(d.steps),'قدم انجام‌شده'],[fa(d.act),'روز فعال'],[fa(d.best),'بلندترین زنجیره'],[`${fa(d.plannedDays?Math.round(100*d.act/Math.max(1,d.plannedDays)):0)}٪`,'روزهای فعال']];
  cells.forEach(([n,l],i)=>{const x=i%2?90:W/2+15,y=320+Math.floor(i/2)*250,w=W/2-105;g.fillStyle='rgba(255,255,255,.12)';box(x,y,w,220,40);g.fill();g.fillStyle='#fff';g.font=F(800,100);g.fillText(n,x+w/2,y+125);g.font=F(500,40);g.fillStyle='rgba(255,255,255,.85)';g.fillText(l,x+w/2,y+185);});
  g.textAlign='right';let y=880;g.font=F(700,46);g.fillStyle='#fff';if(d.routines.length){g.fillText('🏅 روتین‌های برتر',W-100,y);y+=70;g.font=F(500,40);d.routines.slice(0,3).forEach((x,i)=>{g.fillText(`${fa(i+1)}. ${x.r.emoji} ${x.r.name} — ${fa(x.a)} روز`,W-120,y);y+=60;});}
  if(d.bestW){y+=20;g.font=F(500,40);g.fillStyle='rgba(255,255,255,.9)';g.fillText(`بهترین روز هفته: ${d.bestW.name}${d.bestM?` · پرکارترین ماه: ${d.bestM.name}`:''}`,W-100,y);}
  g.textAlign='center';g.font=F(500,34);g.fillStyle='rgba(255,255,255,.7)';g.fillText('Peyvaste · هر روز، یک قدم',W/2,H-60);return c;}
async function drawYear(){const d=st.data;if(!d||!d.steps)return;const my=++ySeq;const c=await yearCanvas(d);if(my!==ySeq||!root)return;st.canvas=c;const url=c.toDataURL('image/png');const im=root.querySelector('#r19YImg');if(im)im.src=url;const a=root.querySelector('#r19YDl');if(a){a.href=url;a.download=`peyvaste-year-${d.y}.png`;}}
async function yearShare(){const c=st.canvas;if(!c)return;const b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b){A.toast('ساخت تصویر ممکن نشد.');return;}const f=new File([b],`peyvaste-year-${st.data.y}.png`,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'سال من در پیوسته'});return;}catch(e){if(e&&e.name==='AbortError')return;}}root.querySelector('#r19YDl')?.click();}
// ---------- A: quick tick help ----------
function quickView(){const base=location.origin+location.pathname.replace(/[^/]*$/,''),rs=A.activeRoutines();
  const row=(u,l)=>`<li><span><b>${E(l)}</b><code dir="ltr">${E(u)}</code></span><button type="button" class="btn btn-soft btn-mini" data-x="copy" data-v="${E(u)}">کپی</button></li>`;
  return `<p class="helper">با یک ضربه، قدم بعدی را ثبت کن؛ بدون گشتن در برنامه. وقتی روی اعلانِ یادآور یک روتین بزنی، همین صفحهٔ تیک سریعِ همان روتین باز می‌شود.</p>
    <h3 class="r19-h">پیوندهای آماده</h3><ul class="r19-list r19-links">${row(base+'?quick=next','فقط بعدی (صفحهٔ یک‌ضربه)')}${row(base+'?quick=next&tick=1','ثبت فوری قدم بعدی (با امکان برگرداندن)')}${rs.map(r=>row(base+'?quick='+encodeURIComponent(r.id),`${r.emoji} ${r.name}`)).join('')}</ul>
    <h3 class="r19-h">ساختن میان‌بر در Shortcuts آیفون</h3><ol class="r19-steps"><li>برنامهٔ <b>Shortcuts</b> (میان‌برها) را باز کن و <b>+</b> را بزن.</li><li>کنش <b>Open URLs</b> (باز کردن URL) را اضافه کن و یکی از پیوندهای بالا را در آن بچسبان.</li><li>نامش را مثلاً «تیک پیوسته» بگذار. حالا از ویجت Shortcuts، Siri («Hey Siri، تیک پیوسته») یا Back Tap (تنظیمات › دسترس‌پذیری › لمس › ضربه به پشت) اجرایش کن.</li><li>برای آیکون روی صفحهٔ اصلی: در منوی میان‌بر «Add to Home Screen» را بزن.</li></ol>
    <h3 class="r19-h">یا با نشانک در صفحهٔ اصلی</h3><ol class="r19-steps"><li>پیوند دلخواه را در Safari باز کن.</li><li>دکمهٔ اشتراک ⬆ › <b>Add to Home Screen</b>.</li></ol>
    <p class="r19-note" role="note">محدودیت iOS: میان‌بری که با Shortcuts باز می‌شود ممکن است به‌جای برنامهٔ نصب‌شده، Safari را باز کند؛ داده‌های Safari و برنامهٔ نصب‌شده در آیفون جدا هستند. اگر وارد حساب همگام‌سازی شده باشی، ثبت‌ها در هر دو یکی می‌شوند. پیوند «ثبت فوری» فقط وقتی کاری انجام می‌دهد که خودت بازش کنی.</p>`;}
// ---------- events ----------
const VIEWS={rest:restView,travel:travelView,remind:remindView,year:yearView,quickhelp:quickView};
const FOOTS={year:yearFoot};
async function onClick(e){const b=e.target.closest('[data-x]');if(!b||!root.contains(b)||b.disabled)return;const x=b.dataset.x,v=b.dataset.v;A.haptic('light');
  if(x==='close'){close();return;}
  if(x==='rest-add'){restAdd();return;}
  if(x==='rest-del'){const p=A.db.plannedRest&&A.db.plannedRest[v];if(p){A.db.plannedRest[v]={all:false,ids:[],at:Date.now(),del:true};A.persist();A.toast('استراحت آن روز حذف شد.');}paint('#r19T');return;}
  if(x==='trip-save'){tripSave();return;}
  if(x==='trip-new'){st={};paint('#r19TripT');return;}
  if(x==='trip-edit'){const t=trips().find(y=>y.id===v);if(t){st.trip={...t};paint('#r19TripT');}return;}
  if(x==='trip-del'){const a=A.db.travel||[],i=a.findIndex(y=>y&&y.id===v);if(i>=0){const t=A.todayKey(),cur=a[i];if(cur.from<t&&cur.to>=t)a[i]={...cur,to:A.addDays(t,-1),at:Date.now()};else a[i]={...cur,del:true,at:Date.now()};A.persist();A.toast('حالت سفر برداشته شد.');}paint('#r19T');return;}
  if(x==='sug-set'){const s=A.rset(st.rid),r=(s.rem||[]).slice();if(!r.includes(v)){if(r.length>=3)r.shift();r.push(v);}remSet(r);paint('#r19RT');remindApply();A.toast('یادآور تنظیم شد ⏰');return;}
  if(x==='t-clear'){if(b.dataset.rem!=null){const r=(A.rset(st.rid).rem||[]).slice();r.splice(Number(b.dataset.rem),1);remSet(r);}else if(b.dataset.hrem)hremSet(b.dataset.hrem,'');paint('#r19RT');remindApply();return;}
  if(x==='y-prev'){st.y=yearOf()-1;st.data=null;paint('[data-x=y-prev]');return;}
  if(x==='y-next'){st.y=yearOf()+1;st.data=null;paint('[data-x=y-next]');return;}
  if(x==='y-share'){yearShare();return;}
  if(x==='copy'){try{await navigator.clipboard.writeText(v);A.toast('پیوند کپی شد 📋');}catch(err){A.toast('کپی ممکن نشد؛ پیوند را دستی انتخاب کن.');}return;}}
function onChange(e){const t=e.target;
  if(t.id==='r19RSel'){st.rid=t.value;paint('#r19RSel');return;}
  if(t.name==='r19Scope'){st.scope=t.value;st.start=readDate('r19RestFrom')||st.start;st.days=Number(root.querySelector('#r19RestDays')?.value)||1;paint('input[name=r19Scope][value='+t.value+']');return;}
  if(t.dataset&&t.dataset.rem!=null&&t.type==='time'){const r=(A.rset(st.rid).rem||[]).slice();if(t.dataset.rem==='new'){if(t.value)r.push(t.value);}else{const i=Number(t.dataset.rem);if(t.value)r[i]=t.value;else r.splice(i,1);}remSet(r);paint('#r19RT');remindApply();return;}
  if(t.dataset&&t.dataset.hrem&&t.type==='time'){hremSet(t.dataset.hrem,t.value);paint(`[data-hrem="${CSS.escape(t.dataset.hrem)}"]`);remindApply();return;}}
window.PeyvasteR19={open,close,isOpen:m=>!!root&&(!m||cur===m),_yearData:y=>yearData(y||yearOf())};
})();
