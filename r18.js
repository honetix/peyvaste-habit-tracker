/* Peyvaste 8.6.10 (r18) — lazy sheets: goal countdowns, smart routine builder, group challenges, one-line journal, achievement story card.
   Loaded on first use only. No external services: the builder is a local keyword library; challenges use the peyvaste API with the sync account. */
(()=>{'use strict';
let A=null,root=null,cur='',opts={},lastFocus=null,keyH=null,st={};
const fa=n=>A.toFa(n),E=s=>A.esc(s);
const LSG=k=>{try{return localStorage.getItem(k)||'';}catch(e){return '';}},LSS=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
// ---------- shell ----------
const TITLES={goals:'🎯 شمارش معکوس هدف‌ها',builder:'✨ سازندهٔ هوشمند روتین',challenge:'🏆 چالش‌های گروهی',journal:'📓 دفتر یک‌خطی',card:'🖼️ کارت دستاورد'};
function shell(body,foot){return `<div class="r18-back" data-x="close" aria-hidden="true"></div><div class="r18-panel"><div class="r18-phead"><h2 id="r18T" tabindex="-1">${TITLES[cur]||''}</h2><button type="button" class="icon-btn" data-x="close" aria-label="بستن">${A.icon('close')}</button></div><div class="r18-pbody">${body}</div>${foot?`<div class="r18-pfoot">${foot}</div>`:''}</div>`;}
function paint(sel){if(!root)return;const sc=root.querySelector('.r18-pbody')?.scrollTop||0;root.innerHTML=shell(VIEWS[cur](),FOOTS[cur]?FOOTS[cur]():'');const b=root.querySelector('.r18-pbody');if(b&&sel!=='top')b.scrollTop=sc;
  requestAnimationFrame(()=>{const el=sel&&sel!=='top'?root?.querySelector(sel):null;(el||root?.querySelector('#r18T'))?.focus({preventScroll:!!el});});if(cur==='card')drawCard();}
function open(api,m,o){A=api;opts=o||{};if(!VIEWS[m])return;if(root){cur=m;st={};paint('top');return;}
  lastFocus=document.activeElement;cur=m;st={};root=document.createElement('div');root.className='r18-sheet';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','r18T');
  document.body.appendChild(root);document.documentElement.classList.add('r18-open');
  root.addEventListener('click',onClick);root.addEventListener('input',onInput);root.addEventListener('change',onChange);
  keyH=e=>{if(!root)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
    if(e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.enter){e.preventDefault();const b=root.querySelector(`[data-x="${e.target.dataset.enter}"]`);b&&b.click();return;}
    if(e.key==='Tab'){const f=[...root.querySelectorAll('button:not([disabled]),input,select,textarea,[tabindex="0"]')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||document.activeElement===root.querySelector('#r18T'))){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}};
  document.addEventListener('keydown',keyH,true);
  if(m==='challenge'&&opts.join){st.code=String(opts.join).toUpperCase();peek(st.code);}
  paint('top');if(m==='challenge')A.chLoad(true);}
function close(){if(!root)return;document.removeEventListener('keydown',keyH,true);root.remove();root=null;document.documentElement.classList.remove('r18-open');A.render();try{(lastFocus&&lastFocus.isConnected?lastFocus:null)?.focus({preventScroll:true});}catch(e){}}
function refresh(){if(root&&cur==='challenge')paint(document.activeElement&&root.contains(document.activeElement)&&document.activeElement.id?'#'+document.activeElement.id:null);}
// ---------- Jalali helpers ----------
function j2g(jy,jm,jd){jy+=1595;let days=-355668+(365*jy)+(~~(jy/33)*8)+~~(((jy%33)+3)/4)+jd+((jm<7)?(jm-1)*31:((jm-7)*30)+186);let gy=400*~~(days/146097);days%=146097;if(days>36524){gy+=100*~~(--days/36524);days%=36524;if(days>=365)days++;}gy+=4*~~(days/1461);days%=1461;if(days>365){gy+=~~((days-1)/365);days=(days-1)%365;}let gd=days+1;const sal=[0,31,((gy%4===0&&gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];let gm;for(gm=0;gm<13&&gd>sal[gm];gm++)gd-=sal[gm];return `${gy}-${String(gm).padStart(2,'0')}-${String(gd).padStart(2,'0')}`;}
function jKey(y,m,d){const k=j2g(y,m,d),j=A.jal(k);return j.y===y&&j.m===m&&j.d===d?k:'';}
function nowruz(){const j=A.jal(A.todayKey());return jKey(j.y+1,1,1);}
// ---------- goals ----------
const GEMO=['🎯','🏁','📚','🏃','✈️','🎓','💍','🌸','🏠','💰','🎂','🧘'];
function goalsList(){return (Array.isArray(A.db.goals)?A.db.goals:[]).filter(g=>g&&!g.del);}
function goalForm(){const t=A.todayKey(),j=A.jal(t),f=st.form||(st.form={title:'',emoji:'🎯',y:j.y,m:j.m,d:j.d,id:''});
  return `<div class="r18-form" data-form="goal"><h3>${f.id?'ویرایش هدف':'هدف تازه'}</h3>
    <label class="field-label" for="r18GTitle">چه چیزی؟</label><input class="field" id="r18GTitle" data-f="title" data-enter="goal-save" maxlength="60" placeholder="مثلاً آزمون زبان، سفر شمال، نوروز" value="${E(f.title)}">
    <div class="r18-emojis" role="radiogroup" aria-label="نماد">${GEMO.map(e=>`<button type="button" role="radio" aria-checked="${f.emoji===e}" class="${f.emoji===e?'on':''}" data-x="goal-emoji" data-v="${e}">${e}</button>`).join('')}</div>
    <span class="field-label" id="r18GDl">تا چه روزی؟ (تقویم خورشیدی)</span>
    <div class="r18-jdate" role="group" aria-labelledby="r18GDl"><select class="field" id="r18GD" data-f="d" aria-label="روز">${Array.from({length:31},(_,i)=>`<option value="${i+1}" ${f.d===i+1?'selected':''}>${fa(i+1)}</option>`).join('')}</select><select class="field" id="r18GM" data-f="m" aria-label="ماه">${A.R16_MONTHS.map((n,i)=>`<option value="${i+1}" ${f.m===i+1?'selected':''}>${n}</option>`).join('')}</select><select class="field" id="r18GY" data-f="y" aria-label="سال">${Array.from({length:6},(_,i)=>j.y+i).map(y=>`<option value="${y}" ${f.y===y?'selected':''}>${A.r16Fa(y)}</option>`).join('')}</select></div>
    <div class="r18-chips"><button type="button" class="r18-chip" data-x="goal-quick" data-v="nowruz">🌸 نوروز بعدی</button><button type="button" class="r18-chip" data-x="goal-quick" data-v="30">۳۰ روز دیگر</button><button type="button" class="r18-chip" data-x="goal-quick" data-v="100">۱۰۰ روز دیگر</button></div>
    ${st.err?`<p class="r18-err" role="alert">${E(st.err)}</p>`:''}
    <div class="r18-row"><button type="button" class="btn btn-primary" data-x="goal-save">${f.id?'ذخیرهٔ تغییر':'افزودن به صفحهٔ امروز'}</button>${f.id?`<button type="button" class="btn btn-soft" data-x="goal-new">انصراف</button>`:''}</div></div>`;}
function goalsView(){const t=A.todayKey(),gs=goalsList().sort((a,b)=>a.date<b.date?-1:1);
  return `<p class="helper">هدف‌هایی که تاریخ دارند؛ نزدیک‌ترین سه هدف با نوار پیشرفت زمانی در صفحهٔ «امروز» دیده می‌شوند.</p>
  ${gs.length?`<ul class="r18-glist">${gs.map(g=>{const left=A.r18Days(t,g.date),p=A.r18GoalPct(g,t);return `<li><span class="r18-goal-em" aria-hidden="true">${E(g.emoji)}</span><div><b>${E(g.title)}</b><small>${E(A.jdate(g.date))}، ${left>0?fa(left)+' روز مانده':left===0?'امروز':'گذشته'}</small><span class="r18-bar" role="progressbar" aria-label="پیشرفت زمانی" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></span></div><button type="button" class="icon-btn" data-x="goal-edit" data-id="${E(g.id)}" aria-label="ویرایش ${E(g.title)}">${A.icon('edit')}</button><button type="button" class="icon-btn" data-x="goal-del" data-id="${E(g.id)}" aria-label="حذف ${E(g.title)}">${A.icon('close')}</button></li>`;}).join('')}</ul>`:'<p class="r18-empty">هنوز هدفی با تاریخ نداری.</p>'}
  ${goalForm()}`;}
function goalSave(){const f=st.form;f.title=String(f.title||'').replace(/\s+/g,' ').trim();if(!f.title){st.err='یک نام کوتاه برای هدف بنویس.';paint('#r18GTitle');return;}
  const k=jKey(+f.y,+f.m,+f.d);if(!k){st.err='این روز در تقویم وجود ندارد؛ روز را دوباره انتخاب کن.';paint('#r18GD');return;}if(k<=A.todayKey()&&!f.id){st.err='تاریخ هدف باید بعد از امروز باشد.';paint('#r18GD');return;}
  if(!Array.isArray(A.db.goals))A.db.goals=[];const now=Date.now();if(f.id){const g=A.db.goals.find(x=>x.id===f.id);if(g){g.title=f.title;g.emoji=f.emoji;if(g.date!==k){g.date=k;g.start=A.todayKey();}g.at=now;}}
  else{if(goalsList().length>=20){st.err='حداکثر ۲۰ هدف؛ یکی را حذف کن.';paint();return;}A.db.goals.push({id:A.uid(),title:f.title,emoji:f.emoji,date:k,start:A.todayKey(),at:now});}
  A.persist();A.toast(f.id?'هدف به‌روز شد 🎯':'هدف به صفحهٔ امروز اضافه شد 🎯');st={};paint('#r18GTitle');}
// ---------- smart builder (local keyword library) ----------
const S=(e,n,g,no,h,d='')=>[e,n,g,no,h,d];
const LIB=[
 {id:'sleep',em:'🌙',name:'خواب زودتر و آرام‌تر',kw:['بخواب','خواب','زودتر بخواب','بی‌خوابی','بیخوابی','شب‌بیداری','دیر میخوابم','دیر می‌خوابم','استراحت شب'],tip:'خواب زودتر با «پایان دادن به روز» شروع می‌شود، نه با زور زدن برای خوابیدن.',hs:[S('📵','خاموشی صفحه‌ها قبل خواب','۶۰ دقیقه','۳۰ دقیقه','۱۰ دقیقه','گوشی بیرون از اتاق'),S('🛏️','رفتن به رخت‌خواب سر ساعت ثابت','دقیقاً سر ساعت','تا ۱۵ دقیقه دیرتر','فقط چراغ‌ها خاموش'),S('☕','نه به کافئین بعد از ظهر','بعد از ساعت ۱۴','بعد از ساعت ۱۶','یک فنجان کمتر'),S('📖','کتاب کاغذی یا تنفس آرام','۲۰ دقیقه','۱۰ دقیقه','۲ دقیقه'),S('🌅','بیدار شدن سر ساعت ثابت','بدون تعویق','یک بار تعویق','فقط نور صبح')]},
 {id:'wake',em:'🌅',name:'سحرخیزی آرام',kw:['سحرخیز','صبح زود','زود بیدار','بیدار شدن','بیدارشدن','صبح‌ها','صبحها'],tip:'بیدار شدن زود از شبِ قبل ساخته می‌شود؛ ساعت را هر هفته فقط ۱۵ دقیقه جلو بکش.',hs:[S('⏰','بیدار شدن ۱۵ دقیقه زودتر از هفتهٔ قبل','بدون تعویق','یک تعویق','فقط بلند شدن'),S('💧','یک لیوان آب و نور صبح','آب + ۱۰ دقیقه نور','آب + پنجره','یک لیوان آب'),S('🧘','حرکت کششی صبحگاهی','۱۰ دقیقه','۵ دقیقه','یک حرکت'),S('📝','نوشتن سه کار مهم روز','سه کار','دو کار','یک کار')]},
 {id:'read',em:'📚',name:'کتاب‌خوانی روزانه',kw:['کتاب','مطالعه','بخونم','بخوانم','کتابخوانی','کتاب‌خوانی','رمان','بخونم'],tip:'کتاب را جایی بگذار که بدون فکر دستت به آن برسد.',hs:[S('📖','خواندن چند صفحه','۲۰ صفحه','۱۰ صفحه','یک صفحه'),S('🔖','یادداشت یک جملهٔ خوب','یک پاراگراف','دو جمله','یک جمله'),S('📵','زمان خواندن بدون گوشی','۳۰ دقیقه','۱۵ دقیقه','۵ دقیقه'),S('🗣️','گفتن یک نکته به کسی','گفت‌وگوی کوتاه','یک پیام','یادآوری برای خودم')]},
 {id:'move',em:'🏃',name:'تحرک و ورزش سبک',kw:['ورزش','تحرک','پیاده','پیاده‌روی','باشگاه','دویدن','لاغر','وزن','تناسب','بدنسازی','یوگا','کم‌تحرک','کمتحرک'],tip:'هدف اول «حاضر شدن» است، نه شدت تمرین.',hs:[S('🚶','پیاده‌روی','۴۵ دقیقه','۲۰ دقیقه','۵ دقیقه'),S('🤸','کشش و نرمش','۱۵ دقیقه','۷ دقیقه','یک حرکت'),S('💪','تمرین قدرتی ساده','سه ست','یک ست','پنج تکرار'),S('🪜','پله به‌جای آسانسور','همهٔ روز','یک بار','یک طبقه')]},
 {id:'water',em:'💧',name:'تغذیهٔ سالم‌تر',kw:['آب','تغذیه','قند','شیرینی','سالم بخورم','غذا','رژیم','میوه','سبزی','فست‌فود','فست فود','نوشابه'],tip:'به‌جای حذف، چیزی خوب اضافه کن؛ حذف‌ها خودشان آسان‌تر می‌شوند.',hs:[S('💧','نوشیدن آب کافی','۸ لیوان','۵ لیوان','۲ لیوان'),S('🥗','یک وعده سبزی یا میوه','سه وعده','دو وعده','یک میوه'),S('🍬','بدون شیرینی بعد از شام','کل روز','بعد از شام','یکی کمتر'),S('🍽️','غذا خوردن بدون صفحه','همهٔ وعده‌ها','یک وعده','چند لقمهٔ اول')]},
 {id:'lang',em:'🗣️',name:'یادگیری زبان',kw:['زبان','انگلیسی','آلمانی','فرانسه','لغت','آیلتس','تافل','مکالمه','اسپیکینگ'],tip:'کم ولی هر روز؛ مغز تکرار را بیشتر از حجم دوست دارد.',hs:[S('🃏','مرور لغت','۲۰ لغت','۱۰ لغت','۳ لغت'),S('🎧','شنیدن پادکست یا فیلم','۳۰ دقیقه','۱۵ دقیقه','۵ دقیقه'),S('🗣️','بلند حرف زدن یا سایه‌خوانی','۱۰ دقیقه','۵ دقیقه','یک جمله'),S('✍️','نوشتن چند جمله','یک پاراگراف','سه جمله','یک جمله')]},
 {id:'study',em:'🎓',name:'درس و آمادگی آزمون',kw:['درس','کنکور','امتحان','آزمون','دانشگاه','پایان‌نامه','پایان نامه','تز','مدرسه'],tip:'یک بازهٔ ثابت در روز، از هر برنامهٔ ایده‌آلِ بلند بهتر است.',hs:[S('⏱️','یک جلسهٔ تمرکز','دو پومودورو','یک پومودورو','۱۰ دقیقه'),S('🔁','مرور درس دیروز','۳۰ دقیقه','۱۵ دقیقه','یک صفحه'),S('📝','حل تست یا تمرین','۴۰ تست','۲۰ تست','۵ تست'),S('🗂️','برنامهٔ فردا','کامل','سه مورد','یک مورد')]},
 {id:'calm',em:'🧘',name:'آرامش و کم کردن استرس',kw:['استرس','آرامش','اضطراب','نگرانی','مراقبه','مدیتیشن','ذهن‌آگاهی','عصبی','آروم'],tip:'آرامش مهارت است؛ هر روز چند دقیقه تمرینش کافی است.',hs:[S('🌬️','تنفس آرام','۱۰ دقیقه','۵ دقیقه','سه نفس عمیق'),S('🚶','قدم زدن بدون گوشی','۳۰ دقیقه','۱۵ دقیقه','۵ دقیقه'),S('📓','نوشتن آنچه در ذهن است','یک صفحه','پنج خط','یک خط'),S('🙏','قدردانی از سه چیز','سه چیز','دو چیز','یک چیز')]},
 {id:'phone',em:'📵',name:'کمتر با گوشی',kw:['گوشی','موبایل','اینستاگرام','اینستا','شبکه اجتماعی','شبکه‌های اجتماعی','اسکرول','تلگرام','یوتیوب','بازی','صفحه'],tip:'گوشی را دور از دسترس بگذار؛ اراده لازم نیست وقتی فاصله هست.',hs:[S('🌅','صبح بدون گوشی','۶۰ دقیقهٔ اول','۳۰ دقیقهٔ اول','۵ دقیقهٔ اول'),S('🔕','خاموش کردن اعلان یک برنامه','سه برنامه','یک برنامه','یک ساعت بی‌صدا'),S('⏳','سقف زمان شبکه‌های اجتماعی','۳۰ دقیقه','۶۰ دقیقه','یک بار کمتر'),S('📚','جایگزین: کتاب یا پیاده‌روی','۳۰ دقیقه','۱۵ دقیقه','۵ دقیقه')]},
 {id:'money',em:'💰',name:'پس‌انداز و خرج آگاهانه',kw:['پس‌انداز','پس انداز','پول','خرج','هزینه','بدهی','قسط','ولخرجی','بودجه','سرمایه'],tip:'اول خودت را پرداخت کن؛ یک مبلغ کوچک ولی ثابت.',hs:[S('🧾','ثبت خرج‌های امروز','همه','خرج‌های بزرگ','یکی'),S('🐷','کنار گذاشتن یک مبلغ کوچک','مبلغ هدف','نصف هدف','هر مبلغ'),S('🛒','۲۴ ساعت صبر قبل از خرید غیرضروری','همه','خریدهای بزرگ','یک بار'),S('📊','مرور هفتگی بودجه','۲۰ دقیقه','۱۰ دقیقه','یک نگاه')]},
 {id:'tidy',em:'🏡',name:'خانهٔ مرتب',kw:['مرتب','نظافت','خانه','تمیز','شلوغ','آشپزخانه','اتاق','ریخت‌وپاش'],tip:'هر چیز یک جای ثابت؛ هر روز فقط یک گوشه.',hs:[S('🧺','مرتب‌سازی یک گوشه','۲۰ دقیقه','۱۰ دقیقه','۲ دقیقه'),S('🍽️','ظرف‌ها همان شب','همه','بیشترشان','یکی'),S('🛏️','مرتب کردن رخت‌خواب','کامل','ساده','فقط پتو'),S('🗑️','بیرون گذاشتن یک چیز اضافه','پنج چیز','دو چیز','یک چیز')]},
 {id:'write',em:'✍️',name:'نوشتن و خلاقیت',kw:['نوشتن','بنویسم','نویسندگی','وبلاگ','ژورنال','داستان','شعر','نقاشی','خلاق','طراحی'],tip:'کیفیت بعداً می‌آید؛ فعلاً فقط بنویس.',hs:[S('✍️','نوشتن آزاد','۵۰۰ کلمه','۲۰۰ کلمه','یک پاراگراف'),S('💡','ثبت یک ایده','سه ایده','دو ایده','یک ایده'),S('🎨','تمرین خلاقانه','۳۰ دقیقه','۱۵ دقیقه','۵ دقیقه'),S('📤','نشان دادن کار به کسی','هفته‌ای یک بار','یک قطعه','یک جمله')]},
 {id:'work',em:'🚀',name:'تمرکز و کار عمیق',kw:['تمرکز','کار','پروژه','اهمال','تنبلی','عقب','بهره‌وری','بهره وری','کارهام','تعویق'],tip:'کار مهم را اول روز و در بازه‌های کوتاه انجام بده.',hs:[S('🎯','انتخاب یک کار مهم امروز','با جزئیات','یک کار','یک کلمه'),S('⏱️','بازهٔ تمرکز بی‌وقفه','۹۰ دقیقه','۲۵ دقیقه','۱۰ دقیقه'),S('📵','اعلان‌ها خاموش هنگام کار','کل بازه','یک بازه','۱۰ دقیقه'),S('✅','بستن روز: نوشتن قدم بعدی','کامل','سه خط','یک خط')]},
 {id:'social',em:'💞',name:'ارتباط با خانواده و دوستان',kw:['خانواده','دوست','مادر','پدر','همسر','بچه','تماس','تنهایی','رابطه','فامیل'],tip:'ارتباط با تکرارهای کوچک گرم می‌ماند.',hs:[S('📞','تماس یا پیام به یک عزیز','تماس تصویری','تماس کوتاه','یک پیام'),S('🍲','یک وعدهٔ مشترک بدون گوشی','کامل','نیم ساعت','چند دقیقه'),S('👂','گوش دادن کامل','بی‌وقفه','بدون نصیحت','یک سؤال خوب'),S('🎁','یک کار کوچک مهربانانه','برنامه‌ریزی‌شده','خودجوش','یک تشکر')]}
];
const norm=s=>String(s||'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064B-\u065F\u0670]/g,'').replace(/\u200c/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
function match(text){const t=norm(text);if(t.length<2)return [];return LIB.map(c=>{let sc=0;for(const k of c.kw){const nk=norm(k);if(nk&&t.includes(nk))sc+=nk.length;}return {c,sc};}).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,2).map(x=>x.c);}
const EXAMPLES=['می‌خوام زودتر بخوابم','می‌خوام بیشتر کتاب بخونم','کمتر با گوشی باشم','ورزش رو شروع کنم','استرسم کمتر بشه','پس‌انداز کنم'];
function builderView(){const b=st.b||(st.b={text:'',picked:{},cats:[],days:30,sched:'all',name:'',asked:false});
  const res=b.cats;return `<p class="helper">هدفت را ساده و خودمانی بنویس؛ چند روتین خیلی کوچک پیشنهاد می‌دهم. همه‌چیز روی همین دستگاه و بدون اینترنت انجام می‌شود.</p>
  <div class="r18-j-row"><input class="field" id="r18BText" data-b="text" data-enter="b-go" maxlength="120" placeholder="مثلاً: می‌خوام زودتر بخوابم" value="${E(b.text)}" aria-label="هدف تو"><button type="button" class="btn btn-primary btn-mini" data-x="b-go">پیشنهاد بده</button></div>
  <div class="r18-chips" aria-label="نمونه‌ها">${EXAMPLES.map(x=>`<button type="button" class="r18-chip" data-x="b-ex" data-v="${E(x)}">${E(x)}</button>`).join('')}</div>
  ${b.asked&&!res.length?`<div class="r18-note" role="status"><b>کلمهٔ آشنایی پیدا نکردم.</b> یکی از این مسیرها را انتخاب کن:<div class="r18-chips">${LIB.map(c=>`<button type="button" class="r18-chip" data-x="b-cat" data-v="${c.id}">${c.em} ${E(c.name)}</button>`).join('')}</div></div>`:''}
  ${res.map(c=>`<section class="r18-sug" aria-label="${E(c.name)}"><h3>${c.em} ${E(c.name)}</h3><p class="helper">💡 ${E(c.tip)}</p><div class="r18-picks">${c.hs.map((h,i)=>{const k=c.id+':'+i,on=!!b.picked[k];return `<button type="button" class="r18-pick ${on?'on':''}" role="checkbox" aria-checked="${on}" data-x="b-pick" data-v="${k}"><span aria-hidden="true">${h[0]}</span><b>${E(h[1])}</b><small>عالی: ${E(h[2])} · معمولی: ${E(h[3])} · روز سخت: ${E(h[4])}</small></button>`;}).join('')}</div></section>`).join('')}
  ${res.length?`<div class="r18-form"><label class="field-label" for="r18BName">نام روتین</label><input class="field" id="r18BName" data-b="name" maxlength="40" value="${E(b.name||res[0].name)}">
    <div class="r18-two"><label class="field-label">روزها<select class="field" data-b="sched"><option value="all" ${b.sched==='all'?'selected':''}>هر روز (جمعه سبک)</option><option value="work" ${b.sched==='work'?'selected':''}>شنبه تا چهارشنبه، پنجشنبه سبک</option><option value="three" ${b.sched==='three'?'selected':''}>سه روز در هفته</option></select></label><label class="field-label">مدت<select class="field" data-b="days">${[21,30,66].map(n=>`<option value="${n}" ${b.days===n?'selected':''}>${fa(n)} روز</option>`).join('')}</select></label></div>
    ${st.err?`<p class="r18-err" role="alert">${E(st.err)}</p>`:''}</div>`:''}`;}
function builderFoot(){const b=st.b;if(!b||!b.cats.length)return '';const n=Object.values(b.picked).filter(Boolean).length;return `<button type="button" class="btn btn-primary" data-x="b-make" ${n?'':'disabled'}>ساختن روتین با ${fa(n)} قدم</button><span class="helper">بعداً هر قدم را می‌توانی ویرایش کنی.</span>`;}
function bGo(){const b=st.b;b.cats=match(b.text);b.asked=true;b.picked={};b.cats.forEach((c,ci)=>c.hs.forEach((h,i)=>{if(i<(ci?1:3))b.picked[c.id+':'+i]=true;}));b.name='';paint(b.cats.length?'.r18-pick':'#r18BText');}
function bMake(){const b=st.b,hs=[];let emoji='🌱';for(const c of b.cats)c.hs.forEach((h,i)=>{if(b.picked[c.id+':'+i]){hs.push({id:A.uid(),emoji:h[0],name:h[1],targets:{great:h[2],normal:h[3],hard:h[4]},desc:h[5]||''});}});
  if(!hs.length)return;emoji=b.cats[0].em;const name=String(b.name||b.cats[0].name).trim().slice(0,40)||b.cats[0].name;
  const all={'6':'full','0':'full','1':'full','2':'full','3':'full','4':'full','5':'light'},work={'6':'full','0':'full','1':'full','2':'full','3':'full','4':'light','5':'rest'},three={'6':'full','0':'rest','1':'full','2':'rest','3':'full','4':'rest','5':'rest'};
  const t=A.todayKey(),r={id:A.uid(),emoji,name,description:'ساخته‌شده با سازندهٔ هوشمند · '+b.cats.map(c=>c.name).join(' + '),schedule:b.sched==='work'?work:b.sched==='three'?three:all,habits:hs,createdAt:t,startDate:t,durationDays:b.days||30};
  const g=String(b.text||'').replace(/\s+/g,' ').trim().slice(0,80);if(g)r.goal=g;
  A.db.routines.push(r);A.setActive(r.id,true);A.ui.routineId=r.id;A.persist();close();A.go('today');A.toast(`روتین «${name}» ساخته و فعال شد ✨`);}
// ---------- challenges ----------
const PRESETS=[['📚','۳۰ روز کتاب‌خوانی',30],['🚶','۲۱ روز پیاده‌روی',21],['🌅','۴۰ روز سحرخیزی',40],['💧','۲۱ روز آب کافی',21],['📵','۱۴ روز صبح بدون گوشی',14],['🍬','۳۰ روز بدون قند اضافه',30]];
async function peek(code){st.peek={busy:true};try{const j=await A.chApi('/info?code='+encodeURIComponent(code));st.peek={ch:j.challenge};}catch(e){st.peek={err:e.status===404?'این چالش پیدا نشد یا پایان یافته است.':e.status===401?'':'اتصال به سرور ممکن نشد.'};}if(root&&cur==='challenge')paint();}
function routineSel(id,label){const rs=A.db.routines.filter(r=>!r.challenge);return `<label class="field-label" for="${id}">${label}<select class="field" id="${id}" data-c="rid"><option value="">روتین تازه با نام همین چالش</option>${rs.map(r=>`<option value="${E(r.id)}" ${st.rid===r.id?'selected':''}>${E(r.emoji)} ${E(r.name)}</option>`).join('')}</select></label>`;}
function nameField(id){return `<label class="field-label" for="${id}">نام نمایشی تو در جدول<input class="field" id="${id}" data-c="name" maxlength="24" placeholder="مثلاً سارا" value="${E(st.name!==undefined?st.name:LSG('peyvaste_ch_name'))}"></label>`;}
function board(ch){const ms=ch.members||[];return `<ol class="r18-board" aria-label="جدول ${E(ch.title)}">${ms.map((m,i)=>`<li class="${m.me?'me':''}"><span class="r18-rank">${i<3&&m.count>0?['🥇','🥈','🥉'][i]:fa(i+1)}</span><b>${E(m.name)}${m.me?' (تو)':''}${m.owner?' <small>سازنده</small>':''}</b><span class="r18-cnt" title="روزهای انجام‌شده">${fa(m.count)} روز</span><span class="r18-stk" title="زنجیرهٔ فعلی">🔥${fa(m.streak)}</span></li>`).join('')}</ol>`;}
function chView(){const a=A.syncAuth(),S0=A.chState;
  if(!a)return `<div class="r18-note"><p>چالش گروهی از طریق حساب همگام‌سازی کار می‌کند تا دوستانت بتوانند با لینک بپیوندند. فقط نام نمایشی و تعداد روزهای انجام‌شده دیده می‌شود؛ نه یادداشت و نه جزئیات.</p>${st.code?`<p>کد دعوت <b dir="ltr">${E(st.code)}</b> نگه داشته شد؛ بعد از ورود دوباره این‌جا را باز کن.</p>`:''}<button type="button" class="btn btn-primary" data-x="go-settings">ورود در تنظیمات</button></div>`;
  const t=A.todayKey(),mine=S0.list;let h='';
  if(st.code){const p=st.peek||{};h+=`<section class="r18-sug r18-join" aria-label="دعوت به چالش">${p.busy?'<p class="helper">در حال دریافت…</p>':p.err?`<p class="r18-err" role="alert">${E(p.err)}</p>`:p.ch?`<h3>${E(p.ch.emoji||'🏆')} ${E(p.ch.title)}</h3><p class="helper">${fa(p.ch.days)} روز · از ${E(A.jdate(p.ch.start))} · ${fa(p.ch.size)} نفر</p>${p.ch.members.length?board(p.ch):''}${p.ch.joined?'<p class="helper">در این چالش هستی ✓</p>':`<div class="r18-form">${nameField('r18CJName')}${routineSel('r18CJR','کدام روتین برایش حساب شود؟')}<div class="r18-row"><button type="button" class="btn btn-primary" data-x="ch-join">پیوستن به چالش</button><button type="button" class="btn btn-soft" data-x="ch-nojoin">بعداً</button></div></div>`}`:''}</section>`;}
  h+=S0.err?`<p class="r18-err" role="alert">${E(S0.err)}</p>`:'';
  h+=mine.length?mine.map(ch=>{const r=A.db.routines.find(x=>x.challenge&&x.challenge.code===ch.code),day=Math.max(0,Math.min(ch.days,A.r18Days(ch.start,t)+1)),ended=A.r18Days(ch.start,t)>=ch.days;
    return `<section class="r18-sug r18-ch" aria-label="${E(ch.title)}"><div class="r18-ch-head"><h3>${E(ch.emoji||'🏆')} ${E(ch.title)}</h3><span class="plan-badge">${ended?'پایان یافته':day>0?`روز ${fa(day)} از ${fa(ch.days)}`:'هنوز شروع نشده'}</span></div>
      <p class="helper">${r?`حساب‌شده با روتین «${E(r.emoji)} ${E(r.name)}»؛ هر روزی که دست‌کم یک قدمش را برداری، یک روز است.`:'روی این دستگاه به روتینی وصل نیست.'}</p>
      ${r?'':`<div class="r18-row">${routineSel('r18CL'+ch.code,'وصل کردن به')}<button type="button" class="btn btn-soft btn-mini" data-x="ch-link" data-code="${ch.code}">وصل کن</button></div>`}
      ${board(ch)}${ch.size>ch.members.length?`<p class="helper">${fa(ch.size)} نفر در این چالش</p>`:''}
      <div class="r18-row"><button type="button" class="btn btn-soft btn-mini" data-x="ch-invite" data-code="${ch.code}">🔗 دعوت دوستان</button><button type="button" class="btn btn-outline btn-mini" data-x="ch-leave" data-code="${ch.code}">${ch.owner?'پایان چالش برای همه':'ترک چالش'}</button></div>
      ${st.confirm===ch.code?`<div class="r18-note" role="alert"><p>${ch.owner?'چالش برای همهٔ اعضا حذف می‌شود.':'از جدول این چالش خارج می‌شوی.'} مطمئنی؟ روتینت پاک نمی‌شود.</p><div class="r18-row"><button type="button" class="btn btn-primary btn-mini" data-x="ch-leave-yes" data-code="${ch.code}">بله</button><button type="button" class="btn btn-soft btn-mini" data-x="ch-leave-no">نه</button></div></div>`:''}</section>`;}).join(''):(S0.busy||!S0.loaded?'<p class="helper">در حال دریافت…</p>':'<p class="r18-empty">هنوز در چالشی نیستی. یکی بساز و لینکش را برای دوستانت بفرست.</p>');
  const c=st.c||(st.c={title:'',emoji:'📚',days:30});
  h+=`<details class="r18-details" ${st.openNew||!mine.length?'open':''}><summary>➕ ساختن چالش تازه</summary><div class="r18-form"><div class="r18-chips">${PRESETS.map(([e,n,d],i)=>`<button type="button" class="r18-chip" data-x="ch-preset" data-v="${i}">${e} ${E(n)}</button>`).join('')}</div>
    <label class="field-label" for="r18CTitle">نام چالش<input class="field" id="r18CTitle" data-cc="title" maxlength="60" placeholder="مثلاً ۳۰ روز کتاب‌خوانی" value="${E(c.title)}"></label>
    <div class="r18-two"><label class="field-label">نماد<select class="field" data-cc="emoji">${['📚','🚶','🌅','💧','📵','🍬','🧘','🏃','✍️','🗣️','💰','🏆'].map(e=>`<option ${c.emoji===e?'selected':''}>${e}</option>`).join('')}</select></label><label class="field-label">چند روز؟<select class="field" data-cc="days">${[7,14,21,30,40,66,100].map(n=>`<option value="${n}" ${c.days===n?'selected':''}>${fa(n)} روز</option>`).join('')}</select></label></div>
    ${nameField('r18CName')}${routineSel('r18CR','کدام روتین برایت حساب شود؟')}
    ${st.err?`<p class="r18-err" role="alert">${E(st.err)}</p>`:''}<button type="button" class="btn btn-primary" data-x="ch-create">ساختن و گرفتن لینک دعوت</button></div></details>
  <details class="r18-details"><summary>🔑 پیوستن با کد</summary><div class="r18-j-row"><input class="field" id="r18CCode" dir="ltr" maxlength="8" placeholder="ABCD2345" data-enter="ch-code" aria-label="کد چالش"><button type="button" class="btn btn-soft btn-mini" data-x="ch-code">دیدن چالش</button></div></details>
  <p class="footnote">حریم خصوصی: اعضا فقط نام نمایشی و شمار روزهای انجام‌شده و زنجیرهٔ هر نفر را می‌بینند. سازنده می‌تواند چالش را برای همه پایان دهد.</p>`;
  return h;}
function linkRoutine(code,ch,rid){let r=rid&&A.db.routines.find(x=>x.id===rid);if(!r){const t=A.todayKey();r={id:A.uid(),emoji:ch.emoji||'🏆',name:ch.title,description:'چالش گروهی',schedule:{'6':'full','0':'full','1':'full','2':'full','3':'full','4':'full','5':'full'},habits:[{id:A.uid(),emoji:ch.emoji||'🏆',name:ch.title,targets:{great:'کامل',normal:'معمولی',hard:'نسخهٔ کوچک'},desc:''}],createdAt:t,startDate:ch.start>t?ch.start:t,durationDays:Math.max(1,ch.days-Math.max(0,A.r18Days(ch.start,t)))};A.db.routines.push(r);A.setActive(r.id,true);}
  r.challenge={code,start:ch.start,days:ch.days,title:ch.title};A.persist();A.chPush();return r;}
function chErr(e){return e.code==='too_many'?'حداکثر ۱۰ چالش هم‌زمان.':e.code==='full'?'ظرفیت این چالش (۵۰ نفر) پر است.':e.status===429?'کمی صبر کن و دوباره امتحان کن.':e.status===401?'نشست حساب منقضی شده؛ دوباره وارد شو.':'اتصال به سرور ممکن نشد.';}
async function invite(code){const ch=A.chState.list.find(x=>x.code===code);const url=location.origin+location.pathname+'?ch='+code,text=`بیا با هم «${ch?ch.title:'چالش'}» را در پیوسته انجام بدهیم 🏆\nکد: ${code}\n${url}`;
  if(navigator.share){try{await navigator.share({title:'چالش پیوسته',text});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(text);A.toast('لینک دعوت کپی شد 🔗');}catch(e){st.inviteText=text;A.toast('لینک را از کادر زیر کپی کن.');paint();}}
// ---------- journal ----------
function journalView(){const t=A.todayKey(),rows=[];for(let i=0;i<90;i++){const k=A.addDays(t,-i),e=A.jEntry(k);if(e)rows.push([k,e]);}
  const last30=Array.from({length:30},(_,i)=>A.jEntry(A.addDays(t,-i))).filter(e=>e&&e.m),cnt=[0,0,0,0,0];last30.forEach(e=>cnt[e.m-1]++);const max=Math.max(1,...cnt);
  return `<p class="helper">هر شب یک حس و یک خط. بعد از ساعت ۱۸ کارت «پایان امروز» در صفحهٔ امروز ظاهر می‌شود؛ حال روزها در نقشهٔ سال (تاریخچه) هم دیده می‌شود.</p>
   <button type="button" class="btn btn-primary btn-mini" data-x="j-today">✍️ نوشتن برای امروز</button>
   ${last30.length?`<div class="r18-mbars" aria-label="حال ۳۰ روز اخیر">${A.R18_MOODS.map(([e,l],i)=>`<div><span class="r18-mb"><i style="height:${Math.round(100*cnt[i]/max)}%"></i></span><b aria-hidden="true">${e}</b><small>${fa(cnt[i])}</small><span class="sr-only">${l}: ${fa(cnt[i])} روز</span></div>`).join('')}</div>`:''}
   ${rows.length?`<ul class="r18-jlist">${rows.map(([k,e])=>`<li><span class="r18-jm" aria-hidden="true">${e.m?A.R18_MOODS[e.m-1][0]:'✍️'}</span><div><small>${E(A.jdate(k))}${e.m?' · '+A.R18_MOODS[e.m-1][1]:''}</small><p>${e.t?E(e.t):'<i>بدون یادداشت</i>'}</p></div></li>`).join('')}</ul>`:'<p class="r18-empty">هنوز یادداشتی ننوشته‌ای.</p>'}`;}
// ---------- achievement story card (9:16, current theme) ----------
function cardKinds(){const k=[['streak','🔥 زنجیرهٔ فعلی'],['week','📅 این هفته'],['month','🗓️ این ماه']];A.db.routines.filter(r=>A.db.activeRoutineIds.includes(r.id)).slice(0,6).forEach(r=>k.push(['r:'+r.id,`${r.emoji} ${r.name}`]));A.chState.list.forEach(c=>k.push(['c:'+c.code,`🏆 ${c.title}`]));return k;}
function cardView(){const ks=cardKinds();if(!st.kind)st.kind=opts.kind&&ks.some(x=>x[0]===opts.kind)?opts.kind:'streak';
  return `<p class="helper">یک تصویر عمودی (۹:۱۶) با تم فعلی‌ات برای استوری اینستاگرام یا تلگرام. هیچ‌چیز جایی فرستاده نمی‌شود مگر خودت بفرستی.</p>
   <div class="r18-chips" role="radiogroup" aria-label="نوع کارت">${ks.map(([k,l])=>`<button type="button" class="r18-chip ${st.kind===k?'on':''}" role="radio" aria-checked="${st.kind===k}" data-x="card-kind" data-v="${E(k)}">${E(l)}</button>`).join('')}</div>
   <div class="r18-cardwrap"><img id="r18CardImg" alt="پیش‌نمایش کارت دستاورد" width="270" height="480"></div>`;}
function cardFoot(){return `<button type="button" class="btn btn-primary" data-x="card-share">📤 اشتراک‌گذاری</button><button type="button" class="btn btn-soft" data-x="card-save">⬇️ ذخیرهٔ تصویر</button>`;}
function cardData(){const k=st.kind||'streak',t=A.todayKey(),fa2=A.toFa;
  if(k==='week'){const w=A.r18WeekData(opts.kind==='week'&&A.dayIndex(t)===0?A.addDays(t,-1):A.addDays(t,6-A.dayIndex(t)));return {big:fa2(w.act),unit:'روز فعال این هفته',sub:`از ${fa2(w.sched)} روز برنامه · ${fa2(w.overall)}٪`,line:w.best&&w.best.now.p?`بهترین: ${w.best.r.emoji} ${w.best.r.name}`:'هر قدم کوچک، یک پیروزی است',emoji:'📅'};}
  if(k==='month'){const m=A.monthReportData();return {big:fa2(m.act),unit:`روز فعال در ${A.R16_MONTHS[m.j.m-1]}`,sub:`میانگین انجام ${fa2(m.avg)}٪ · ${fa2(m.full)} روز کامل`,line:m.rs[0]?`بهترین: ${m.rs[0].r.emoji} ${m.rs[0].r.name}`:'هر قدم کوچک، یک پیروزی است',emoji:'🗓️'};}
  if(k.startsWith('r:')){const r=A.db.routines.find(x=>x.id===k.slice(2));if(r){let n=0,s=0;for(let i=0;i<365;i++){const d=A.addDays(t,-i);if(d<(r.createdAt||''))break;if(A.scheduledHabits(r,d).length){s++;if(A.dayActive(r,d))n++;}}let run=0;for(let i=0;i<400;i++){const d=A.addDays(t,-i);if(d<(r.createdAt||''))break;if(!A.scheduledHabits(r,d).length)continue;if(A.dayActive(r,d))run++;else if(i>0)break;}
      return {big:fa2(n),unit:'روز پیوسته با این روتین',sub:`${r.emoji} ${r.name}`,line:run>1?`زنجیرهٔ فعلی: ${fa2(run)} روز 🔥`:`${fa2(s?Math.round(100*n/s):0)}٪ روزهای برنامه`,emoji:r.emoji};}}
  if(k.startsWith('c:')){const c=A.chState.list.find(x=>x.code===k.slice(2));if(c){const me=c.members.find(m=>m.me),rank=me?c.members.indexOf(me)+1:0;return {big:fa2(me?me.count:0),unit:`روز از ${fa2(c.days)} روزِ چالش`,sub:`${c.emoji||'🏆'} ${c.title}`,line:rank?`رتبهٔ ${fa2(rank)} از ${fa2(c.size)} نفر`:'',emoji:c.emoji||'🏆'};}}
  const s=A.activeStats();return {big:fa2(s.streak),unit:'روز پیوسته',sub:`${fa2(s.active)} روز فعال در ۳۰ روز اخیر`,line:`استمرار ${fa2(s.consistency)}٪`,emoji:'🔥'};}
function loadImg(src){return new Promise(res=>{if(!src)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src;});}
let drawSeq=0;
async function cardCanvas(){const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),cs=getComputedStyle(document.documentElement),night=document.documentElement.dataset.appearance==='night';
  const col=(v,d)=>{const x=(cs.getPropertyValue(v)||'').trim();return x||d;};const primary=col('--primary','#2BB894');
  try{await document.fonts?.load('800 120px Vazirmatn');await document.fonts?.load('500 40px Vazirmatn');}catch(e){}
  const L=A.lookPrefs();let img=null;
  if(L.bg==='custom'){await A.lookLoadImgs();const x=(night&&L.split&&A.lookImg.night)||A.lookImg.day;img=await loadImg(x&&x.url);}
  else{const p=A.bgPresets().find(x=>x.id===L.bg);if(p){const v=night?p.night:p.day,sz=(v.sizes||[]).slice().sort((a,b)=>b-a)[0];img=await loadImg('./'+v.src+'-'+sz+'.jpg');}}
  if(img){const s=Math.max(W/img.width,H/img.height),w=img.width*s,h=img.height*s;if(L.blur>0)g.filter=`blur(${Math.min(24,L.blur)*2}px)`;g.drawImage(img,(W-w)/2,(H-h)/2,w,h);g.filter='none';
    const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,night?'rgba(4,12,22,.35)':'rgba(255,255,255,.08)');v.addColorStop(.45,night?'rgba(4,12,22,.55)':'rgba(10,20,30,.35)');v.addColorStop(1,'rgba(4,12,22,.85)');g.fillStyle=v;g.fillRect(0,0,W,H);}
  else{const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,night?'#06131f':'#0b3a48');bg.addColorStop(1,night?'#0d2c33':'#0e5a57');g.fillStyle=bg;g.fillRect(0,0,W,H);const gl=g.createRadialGradient(W*.75,H*.22,10,W*.75,H*.22,700);gl.addColorStop(0,primary);gl.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.45;g.fillStyle=gl;g.fillRect(0,0,W,H);g.globalAlpha=1;}
  const d=cardData(),F=(w,s)=>`${w} ${s}px Vazirmatn, Vazir, Tahoma, sans-serif`;g.direction='rtl';g.textAlign='center';
  const box=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  g.fillStyle='rgba(255,255,255,.12)';box(90,560,W-180,880,64);g.fill();g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=3;g.stroke();
  g.fillStyle=primary;g.globalAlpha=.9;box(W/2-150,500,300,120,60);g.fill();g.globalAlpha=1;g.font=F(400,78);g.fillStyle='#fff';g.fillText(d.emoji||'🌱',W/2,588);
  g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=24;g.fillStyle='#FFFFFF';g.font=F(800,260);g.fillText(d.big,W/2,930);g.shadowBlur=0;
  g.font=F(700,64);g.fillText(d.unit,W/2,1040);g.font=F(500,46);g.fillStyle='rgba(255,255,255,.88)';wrap(g,d.sub,W/2,1150,W-260,60);
  if(d.line){g.font=F(600,44);g.fillStyle=primary;const tw=Math.min(W-260,g.measureText(d.line).width+80);g.globalAlpha=.22;box(W/2-tw/2,1270,tw,92,46);g.fill();g.globalAlpha=1;g.fillStyle='#fff';g.fillText(d.line,W/2,1332);}
  g.font=F(800,64);g.fillStyle='#fff';g.fillText('پیوسته',W/2,260);g.font=F(500,38);g.fillStyle='rgba(255,255,255,.8)';g.fillText('هر روز، یک قدم',W/2,320);
  g.font=F(500,38);g.fillText(A.jdate(A.todayKey()),W/2,1580);g.fillStyle='rgba(255,255,255,.7)';g.font=F(500,34);g.fillText('Peyvaste',W/2,1760);
  return c;}
function wrap(g,text,x,y,maxW,lh){const words=String(text||'').split(' ');let line='',n=0;for(const w of words){const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){g.fillText(line,x,y+n*lh);line=w;n++;if(n>1)break;}else line=t;}if(line&&n<=1)g.fillText(line,x,y+n*lh);}
async function drawCard(){const my=++drawSeq;const c=await cardCanvas();if(my!==drawSeq||!root)return;st.canvas=c;const im=root.querySelector('#r18CardImg');if(im)im.src=c.toDataURL('image/jpeg',.82);}
function cardName(){const j=A.jal(A.todayKey());return `peyvaste-card-${j.y}-${String(j.m).padStart(2,'0')}-${String(j.d).padStart(2,'0')}.png`;}
async function cardBlob(){const c=st.canvas||await cardCanvas();return await new Promise(r=>c.toBlob(r,'image/png'));}
async function cardShare(save){try{const b=await cardBlob();if(!b){A.toast('ساخت تصویر ممکن نشد.');return;}const f=new File([b],cardName(),{type:'image/png'});
  if(!save&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'پیوسته'});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=cardName();document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);A.toast('تصویر کارت ذخیره شد 🖼️');}catch(e){A.toast('ساخت تصویر ممکن نشد.');}}
// ---------- events ----------
const VIEWS={goals:goalsView,builder:builderView,challenge:()=>chView()+(st.inviteText?`<label class="field-label" for="r18Inv">متن دعوت<textarea class="field" id="r18Inv" rows="4" readonly>${E(st.inviteText)}</textarea></label>`:''),journal:journalView,card:cardView};
const FOOTS={builder:builderFoot,card:cardFoot};
async function onClick(e){const b=e.target.closest('[data-x]');if(!b||!root.contains(b)||b.disabled)return;const x=b.dataset.x,v=b.dataset.v;A.haptic('light');
  if(x==='close'){close();return;}
  if(x==='go-settings'){close();A.go('settings');return;}
  // goals
  if(x==='goal-emoji'){st.form.emoji=v;paint(`[data-x=goal-emoji][data-v="${v}"]`);return;}
  if(x==='goal-quick'){const t=A.todayKey(),k=v==='nowruz'?nowruz():A.addDays(t,+v),j=A.jal(k);Object.assign(st.form,{y:j.y,m:j.m,d:j.d});if(v==='nowruz'&&!st.form.title)st.form.title='نوروز';if(v==='nowruz')st.form.emoji='🌸';st.err='';paint(`[data-x=goal-quick][data-v="${v}"]`);return;}
  if(x==='goal-save'){goalSave();return;}
  if(x==='goal-new'){st={};paint('#r18GTitle');return;}
  if(x==='goal-edit'){const g=goalsList().find(y=>y.id===b.dataset.id);if(!g)return;const j=A.jal(g.date);st.form={id:g.id,title:g.title,emoji:g.emoji,y:j.y,m:j.m,d:j.d};st.err='';paint('#r18GTitle');return;}
  if(x==='goal-del'){const g=(A.db.goals||[]).find(y=>y.id===b.dataset.id);if(!g)return;g.del=true;g.at=Date.now();A.persist();A.toast('هدف حذف شد.');paint('#r18GTitle');return;}
  // builder
  if(x==='b-ex'){st.b.text=v;bGo();return;}
  if(x==='b-go'){const i=root.querySelector('#r18BText');if(i)st.b.text=i.value;bGo();return;}
  if(x==='b-cat'){const c=LIB.find(y=>y.id===v);if(!c)return;st.b.cats=[c];st.b.picked={};c.hs.forEach((h,i)=>{if(i<3)st.b.picked[c.id+':'+i]=true;});paint('.r18-pick');return;}
  if(x==='b-pick'){st.b.picked[v]=!st.b.picked[v];paint(`[data-x=b-pick][data-v="${v}"]`);return;}
  if(x==='b-make'){bMake();return;}
  // challenges
  if(x==='ch-preset'){const p=PRESETS[+v];if(!p)return;st.c={emoji:p[0],title:p[1],days:p[2]};st.openNew=true;paint('#r18CTitle');return;}
  if(x==='ch-create'){const c=st.c;c.title=String(c.title||'').replace(/\s+/g,' ').trim();if(!c.title){st.err='یک نام برای چالش بنویس.';paint('#r18CTitle');return;}const name=String(st.name!==undefined?st.name:LSG('peyvaste_ch_name')).trim();LSS('peyvaste_ch_name',name);
    b.disabled=true;try{const j=await A.chApi('/create',{title:c.title,emoji:c.emoji,days:c.days,start:A.todayKey(),name});linkRoutine(j.code,j.challenge,st.rid||'');st.c=null;st.err='';st.openNew=false;await A.chLoad(true);A.toast('چالش ساخته شد؛ حالا دوستانت را دعوت کن 🏆');invite(j.code);}catch(err){st.err=chErr(err);}if(root)paint();return;}
  if(x==='ch-join'){const p=st.peek&&st.peek.ch;if(!p)return;const name=String(st.name!==undefined?st.name:LSG('peyvaste_ch_name')).trim();LSS('peyvaste_ch_name',name);b.disabled=true;
    try{const j=await A.chApi('/join',{code:p.code,name});linkRoutine(p.code,j.challenge,st.rid||'');st.code='';st.peek=null;A.chState.code='';await A.chLoad(true);A.toast('به چالش پیوستی 🏆');}catch(err){st.peek={...st.peek,err:chErr(err)};}if(root)paint();return;}
  if(x==='ch-nojoin'){st.code='';st.peek=null;A.chState.code='';paint();return;}
  if(x==='ch-code'){const i=root.querySelector('#r18CCode'),code=String(i?i.value:'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);if(code.length!==8){A.toast('کد ۸ حرفی است.');return;}st.code=code;peek(code);paint();return;}
  if(x==='ch-link'){const ch=A.chState.list.find(y=>y.code===b.dataset.code);if(!ch)return;const s=root.querySelector('#r18CL'+ch.code);linkRoutine(ch.code,ch,s?s.value:'');A.toast('وصل شد ✓');paint();return;}
  if(x==='ch-invite'){invite(b.dataset.code);return;}
  if(x==='ch-leave'){st.confirm=b.dataset.code;paint('[data-x=ch-leave-no]');return;}
  if(x==='ch-leave-no'){st.confirm='';paint();return;}
  if(x==='ch-leave-yes'){const code=b.dataset.code;b.disabled=true;try{await A.chApi('/leave',{code});for(const r of A.db.routines)if(r.challenge&&r.challenge.code===code)delete r.challenge;A.persist();st.confirm='';await A.chLoad(true);A.toast('انجام شد.');}catch(err){A.toast(chErr(err));}if(root)paint();return;}
  // journal
  if(x==='j-today'){close();A.ui.r18JOpen=true;A.go('today');requestAnimationFrame(()=>{document.getElementById('r18Journal')?.scrollIntoView({block:'center'});document.getElementById('r18JText')?.focus({preventScroll:true});});return;}
  // card
  if(x==='card-kind'){st.kind=v;st.canvas=null;paint(`[data-x=card-kind][data-v="${v}"]`);return;}
  if(x==='card-share'){cardShare(false);return;}
  if(x==='card-save'){cardShare(true);return;}}
function onInput(e){const t=e.target;if(t.dataset.f&&st.form){st.form[t.dataset.f]=t.dataset.f==='title'?t.value:+t.value;if(st.err&&t.dataset.f==='title'){st.err='';}return;}
  if(t.dataset.b&&st.b){st.b[t.dataset.b]=t.dataset.b==='days'?+t.value:t.value;return;}
  if(t.dataset.cc&&st.c){st.c[t.dataset.cc]=t.dataset.cc==='days'?+t.value:t.value;return;}
  if(t.dataset.c==='name'){st.name=t.value;return;}if(t.dataset.c==='rid'){st.rid=t.value;return;}}
function onChange(e){onInput(e);if(st.b&&e.target.dataset.b==='days'||e.target.dataset.b==='sched'){/* footer text unchanged */}}
window.PeyvasteR18={open,close,refresh,isOpen:m=>!!root&&(!m||cur===m),_match:t=>match(t).map(c=>c.id),_j2g:j2g};
})();
