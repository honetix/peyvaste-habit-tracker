(() => {
  'use strict';
  const KEY = 'peyvaste_v1'; // سازگار با اطلاعات نسخه نخست
  const TEMPLATES = Array.isArray(window.PEYVASTE_TEMPLATES) ? window.PEYVASTE_TEMPLATES : [];
  const CONFIG = window.PEYVASTE_CONFIG || {};
  const CATEGORIES = ['همه','کار و خلاقیت','یادگیری','سلامت','سبک زندگی','فصلی و نوروزی'];
  function supportUrl(){
    try { const u = new URL(String(CONFIG.donationUrl || '').trim()); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null; }
    catch { return null; }
  }
  // Only show a working, same-origin HTTPS APK download set by the publisher.
  function androidRelease(){
    const raw=String(CONFIG.androidApkUrl||'').trim();
    if(!raw)return null;
    try{
      const url=new URL(raw,location.href);
      const officialNative=window.PeyvasteNative?.enabled&&url.origin===location.origin;
      if(url.origin!==location.origin&&!officialNative || !/^https:$/.test(url.protocol) && !['localhost','127.0.0.1'].includes(url.hostname))return null;
      if(!/\.apk$/i.test(url.pathname) || url.username || url.password)return null;
      return {url:url.href,version:String(CONFIG.androidApkVersion||'').trim(),checksum:String(CONFIG.androidApkSha256||'').trim()};
    }catch{return null;}
  }
  const DAY_NAMES = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
  const LEVELS = {
    great:{title:'روز عالی',emoji:'✨',subtitle:'قدم‌های بزرگ، با انرژی'},
    normal:{title:'روز معمولی',emoji:'🌤️',subtitle:'متعادل و قابل انجام'},
    hard:{title:'روز سخت',emoji:'🌧️',subtitle:'فقط زنجیره را نگه دار'}
  };
  const QUOTES = [
    ['استمرار یعنی حتی در روزی که حوصله نداری، یک قدم کوچک برداری.','قانون روز سخت'],
    ['لازم نیست امروز فوق‌العاده باشی؛ کافی است دوباره شروع کنی.','یادآوری مهربانانه'],
    ['یک روز ضعیف، مسیر تو را تعریف نمی‌کند. بازگشت مهم‌تر است.','سیستم ضدتنبلی'],
    ['با کوچک کردن کار، مقاومت شروع را کم کن. فقط پنج دقیقه.','قانون پنج دقیقه'],
    ['هدف فقط تیک زدن نیست؛ هدف ساختن هویتی است که ادامه می‌دهد.','قدرت عادت'],
    ['استراحت برنامه‌ریزی‌شده بخش مهمی از استمرار است، نه شکست.','تعادل پایدار'],
    ['کار فردا را از امشب آن‌قدر واضح کن که شروعش آسان باشد.','آماده‌سازی محیط']
  ];
  const ICONS = {
    leaf:'<path d="M20 4c-10 0-16 5-16 12a5 5 0 0 0 5 5c7 0 12-6 11-17Z"/><path d="M4 21c2-6 6-10 12-13"/>',
    home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-8h6v8"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    layers:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    chart:'<path d="M3 3v18h18"/><path d="m6 16 5-6 4 3 5-8"/>',
    spark:'<path d="m12 3 1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9zM19 17l.7 1.3L21 19l-1.3.7L19 21l-.7-1.3L17 19l1.3-.7z"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.5 1.2-1.6 2.8-1.9-.6a8.2 8.2 0 0 1-2.1 1.2l-.4 2h-3.2l-.4-2a8.5 8.5 0 0 1-2.1-1.2l-1.9.6-1.6-2.8L7.3 15a8.2 8.2 0 0 1 0-2.4L5.8 11l1.6-2.8 1.9.6A8.5 8.5 0 0 1 11.4 7l.4-2h3.2l.4 2a8.2 8.2 0 0 1 2.1 1.2l1.9-.6 1.6 2.8-1.5 1.2a8.2 8.2 0 0 1-.1 3.4Z" transform="translate(-.4 -.8) scale(.93)"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 4 4L19 6"/>',
    arrow:'<path d="m15 18-6-6 6-6"/>',back:'<path d="m9 18 6-6-6-6"/>',
    edit:'<path d="M12 20h9M16 4a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flame:'<path d="M12 22c5 0 8-3.6 8-8 0-3-1.5-5.5-4-7-.3 2.4-1.2 3.2-2.5 3.7C13.5 7.5 11.6 4.7 9 3 9.2 7 7.5 9.2 5.5 11.4 4.5 12.5 4 14 4 15.5 4 19.2 7.3 22 12 22Z"/>',
    circle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    book:'<path d="M3 5.5c3-1.5 6-1.5 9 0 3-1.5 6-1.5 9 0v14c-3-1.5-6-1.5-9 0-3-1.5-6-1.5-9 0zM12 5.5v14"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    close:'<path d="M5 5 19 19M19 5 5 19"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="m8 5 11 7-11 7z"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    refresh:'<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>'
  };
  const icon = (name,extra='') => `<svg class="ico ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS.circle}</svg>`;
  const esc = s => String(s??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // r10: Intl formatters are expensive to construct; build them once.
  const FA_NUM = new Intl.NumberFormat('fa-IR'), FA_DATE_NUM = new Intl.NumberFormat('fa-IR', {useGrouping:false});
  const toFa = value => FA_NUM.format(value);
  const toFaDate = value => FA_DATE_NUM.format(value);
  const art = name => (window.PEYVASTE_ASSETS && window.PEYVASTE_ASSETS[name]) || './art/'+name+'.svg';
  const dayKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const TEHRAN_FMT=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
  let tehranMemo=null;
  function tehranClock(now){
    if(now===undefined){
      // r10: "now" is asked for many times per render/frame; reuse it for one second.
      const ms=Date.now();
      if(tehranMemo&&ms>=tehranMemo.t&&ms-tehranMemo.t<1000) return {key:tehranMemo.v.key,hour:tehranMemo.v.hour};
      const v=tehranClockAt(new Date(ms)); tehranMemo={t:ms,v}; return {key:v.key,hour:v.hour};
    }
    return tehranClockAt(now);
  }
  function tehranClockAt(now){
    const parts=TEHRAN_FMT.formatToParts(now);
    const pick=type=>parts.find(p=>p.type===type).value;
    let hour=Number(pick('hour'));
    if(!Number.isFinite(hour)||hour===24) hour=0;
    return {key:`${pick('year')}-${pick('month')}-${pick('day')}`,hour};
  }
  const todayKey = () => tehranClock().key;
  function dateFromKey(key){ const [y,m,d]=key.split('-').map(Number); return new Date(y,m-1,d,12,0,0); }
  const addDays = (key,days) => { const d=dateFromKey(key); d.setDate(d.getDate()+days); return dayKey(d); };
  const dayIndex = key => (dateFromKey(key).getDay()+1)%7;
  const CALENDARS=[
    {id:'persian',label:'خورشیدی',intl:'persian',note:'هجری خورشیدی، مبدأ پیش‌فرض پیوسته.'},
    {id:'islamic-umalqura',label:'قمری (ام‌القری)',intl:'islamic-umalqura',note:'هجری قمری به جدول ام‌القری. رؤیت محلی ماه ممکن است یک روز با این جدول فرق داشته باشد؛ این تقویم به میلادی برنمی‌گردد.'},
    {id:'gregory',label:'میلادی',intl:'gregory',note:'تقویم گریگوری.'},
    {id:'shahanshahi',label:'شاهنشاهی',intl:'persian',imperial:true,note:'گاه‌شماری شاهنشاهی ایران: ماه و روز همان خورشیدی است و سال برابر است با سال خورشیدی به‌علاوهٔ ۱۱۸۰، چنان‌که ۱۳۵۵ خورشیدی برابر ۲۵۳۵ شاهنشاهی بود. این تقویم مینگو یا ژاپنی نیست. در عنوان اصلی که سال ندارد، با خورشیدی یکسان دیده می‌شود.'},
    {id:'chinese',label:'چینی',intl:'chinese',note:'تقویم چینی آی‌سی‌یو. ماه کبیسه با پسوند bis مشخص می‌شود و اینجا «کبیسه» نوشته می‌شود. شمارهٔ سال، سال همراه همان جدول است.'},
    {id:'hebrew',label:'عبری',intl:'hebrew',note:'تقویم عبری. در سال کبیسه آذار و آذار دوم جدا هستند.'},
    {id:'indian',label:'هندی (ساکا)',intl:'indian',note:'تقویم ملی هند، ساکا.'},
    {id:'buddhist',label:'بودایی',intl:'buddhist',note:'تقویم بودایی رایج در تایلند.'},
    {id:'coptic',label:'قبطی',intl:'coptic',note:'تقویم قبطی.'},
    {id:'ethiopic',label:'اتیوپیایی',intl:'ethiopic',note:'تقویم اتیوپیایی.'}
  ];
  const CN_EN=['','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth'];
  const CN_FA=['','اول','دوم','سوم','چهارم','پنجم','ششم','هفتم','هشتم','نهم','دهم','یازدهم','دوازدهم'];
  const DIGIT_MAP={'۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9','٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9'};
  function westernDigits(value){return Number(String(value??'').replace(/[۰-۹٠-٩]/g,ch=>DIGIT_MAP[ch]??ch).replace(/[^\d]/g,''))||0;}
  function civilInstant(key){const [y,m,d]=String(key).split('-').map(Number);return new Date(Date.UTC(y,m-1,d,8,30,0));}
  function calendarById(id){return CALENDARS.find(item=>item.id===id)||CALENDARS[0];}
  function activeCalendar(){return calendarById(db?.preferences?.calendar);}
  const calendarCache=new Map(), calendarFmts=new Map();
  const WEEK_FMT=new Intl.DateTimeFormat('fa-IR-u-ca-gregory',{timeZone:'Asia/Tehran',weekday:'long'});
  function calendarParts(key,id){
    const cal=calendarById(id||activeCalendar().id);
    const cacheKey=cal.id+'|'+key;
    if(calendarCache.has(cacheKey)) return calendarCache.get(cacheKey);
    const instant=civilInstant(key);
    let f=calendarFmts.get(cal.intl);
    if(!f){ f={en:new Intl.DateTimeFormat('en-US-u-ca-'+cal.intl,{timeZone:'Asia/Tehran',year:'numeric',month:'long',day:'numeric'}),fa:new Intl.DateTimeFormat('fa-IR-u-ca-'+cal.intl,{timeZone:'Asia/Tehran',weekday:'long',year:'numeric',month:'long',day:'numeric'})}; calendarFmts.set(cal.intl,f); }
    const en=f.en.formatToParts(instant);
    const fa=f.fa.formatToParts(instant);
    const week=WEEK_FMT.formatToParts(instant);
    const pick=(parts,type)=>(parts.find(item=>item.type===type)||{}).value||'';
    const monthEn=pick(en,'month');
    const leap=/bis$/i.test(monthEn);
    let month=pick(fa,'month');
    if(cal.id==='chinese' || /^M\d+/i.test(month)){
      const base=monthEn.replace(/bis$/i,'').replace(/ Month$/,'').trim();
      const idx=CN_EN.indexOf(base);
      month=idx>0?('ماه '+CN_FA[idx]+(leap?' کبیسه':'')):monthEn;
    }
    const weekday=pick(week,'weekday')||pick(fa,'weekday');
    const yearBase=westernDigits(pick(en,'relatedYear')||pick(en,'year')||pick(fa,'year'));
    const yearNum=cal.imperial?yearBase+1180:yearBase;
    const dayNum=westernDigits(pick(en,'day')||pick(fa,'day'));
    const record={weekday,day:toFaDate(dayNum),dayNum,month,monthId:monthEn,yearNum,year:toFaDate(yearNum),calendar:cal.id};
    calendarCache.set(cacheKey,record);
    return record;
  }
  function calendarDayLabel(key,id){const part=calendarParts(key,id);return [part.weekday,part.day,part.month].filter(Boolean).join(' ');}
  function keyFromDayNumber(n){return new Date(n*86400000).toISOString().slice(0,10);}
  function dayNumber(key){const [y,m,d]=key.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/86400000);}
  function keyFromParts(id,year,monthId,dayNum){
    const cal=calendarById(id);
    let lo=dayNumber('1900-01-01'),hi=dayNumber('2100-12-31');
    while(lo<hi){
      const mid=(lo+hi)>>1;
      const got=calendarParts(keyFromDayNumber(mid),cal.id).yearNum;
      if(got<year) lo=mid+1; else hi=mid;
    }
    for(let i=lo-3;i<lo+430;i++){
      const key=keyFromDayNumber(i);
      const part=calendarParts(key,cal.id);
      if(part.yearNum===year && part.monthId===monthId && part.dayNum===dayNum) return key;
    }
    return '';
  }
  const monthCache=new Map();
  function monthsInYear(id,year){
    const cal=calendarById(id);
    const cacheKey=cal.id+'|'+year;
    if(monthCache.has(cacheKey)) return monthCache.get(cacheKey);
    let lo=dayNumber('1900-01-01'),hi=dayNumber('2100-12-31');
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(calendarParts(keyFromDayNumber(mid),cal.id).yearNum<year) lo=mid+1; else hi=mid;
    }
    const months=[];
    let current=null;
    for(let i=lo;i<lo+430;i++){
      const key=keyFromDayNumber(i);
      const part=calendarParts(key,cal.id);
      if(part.yearNum!==year){ if(current) break; continue; }
      if(!current || current.id!==part.monthId){
        current={id:part.monthId,label:part.month,days:[]};
        months.push(current);
      }
      current.days.push({num:part.dayNum,label:part.day,key});
    }
    monthCache.set(cacheKey, months);
    return months;
  }
  function dateChoiceError(id,year,monthId,dayNum){
    if(!Number.isFinite(year)||year<=0) return 'سال واردشده معتبر نیست. تاریخی ذخیره نشد.';
    const months=monthsInYear(id,year);
    if(!months.length) return 'این سال خارج از محدودهٔ ۱ ژانویه ۱۹۰۰ تا ۳۱ دسامبر ۲۱۰۰ میلادی است. تاریخی ذخیره نشد.';
    const month=months.find(item=>item.id===monthId);
    if(!month) return 'این ماه در سال انتخاب‌شده وجود ندارد و به ماه دیگری منتقل نشد.';
    if(!month.days.some(day=>day.num===dayNum)) return 'این روز در ماه انتخاب‌شده وجود ندارد و به روز دیگری منتقل نشد.';
    if(!keyFromParts(id,year,monthId,dayNum)) return 'این تاریخ در محدودهٔ پشتیبانی‌شده نیست. تاریخی ذخیره نشد.';
    return '';
  }
  const dateFmt = (key, options) => {
    const part=calendarParts(key);
    if(options && options.month && options.day && !options.weekday) return part.day+' '+part.month;
    if(options && options.day && !options.month && !options.weekday) return part.day;
    return calendarDayLabel(key);
  };
  const longDate = key => calendarDayLabel(key);
  const tehranWheelDate = () => calendarDayLabel(todayKey());
  const shortDate = key => { const part=calendarParts(key); return part.day+' '+part.month; };
  globalThis.PeyvasteCalendars={list:()=>CALENDARS.map(item=>({id:item.id,label:item.label,note:item.note})),parts:(key,id)=>calendarParts(key,id),label:(key,id)=>calendarDayLabel(key,id),toKey:keyFromParts,months:monthsInYear};
  const defaultSchedule = {'6':'full','0':'full','1':'full','2':'full','3':'full','4':'light','5':'rest'};
  const starterHabits = [
    {id:'work',emoji:'💻',name:'ساخت بازی و اپلیکیشن',targets:{great:'۳ ساعت و ۴۵ دقیقه',normal:'۹۰ دقیقه',hard:'۱۵ دقیقه'},desc:'فقط یک خروجی مشخص برای پروژه'},
    {id:'sport',emoji:'🏃',name:'ورزش و تحرک',targets:{great:'۳۰ دقیقه',normal:'۱۵ دقیقه',hard:'۵ دقیقه'},desc:'پیاده‌روی، کشش یا تمرین قدرتی'},
    {id:'study',emoji:'📚',name:'مطالعه و یادگیری',targets:{great:'۳۰ دقیقه',normal:'۱۰ دقیقه',hard:'۲ صفحه'},desc:'کتاب یا آموزش مرتبط با رشد'},
    {id:'meditate',emoji:'🧘',name:'مراقبه و تنفس',targets:{great:'۱۰ دقیقه',normal:'۵ دقیقه',hard:'۲ دقیقه'},desc:'با آرامش، بدون انتظار تمرکز کامل'},
    {id:'review',emoji:'📝',name:'مرور و برنامه فردا',targets:{great:'۵ دقیقه',normal:'۳ دقیقه',hard:'۱ دقیقه'},desc:'فقط مهم‌ترین کار فردا را بنویس'}
  ];
  function newSeed(){
    return {version:1,createdAt:todayKey(),routines:[{
      id:'personal',createdAt:todayKey(),emoji:'🌱',name:'رشد شخصی و درآمدزایی',description:'مطالعه، ورزش، مراقبه و ساخت محصول درآمدزا',isStarter:true,
      schedule:{...defaultSchedule},habits:starterHabits
    }],logs:{},activeRoutineIds:['personal'],preferences:{textSize:'large',uiSize:'normal',theme:'dark',accent:'aurora'}};
  }
  function load(){
    try{
      const raw=localStorage.getItem(KEY);
      if(!raw) return newSeed();
      const parsed=JSON.parse(raw);
      if(window.PeyvasteBackup.valid(parsed)) return parsed;
      throw new Error('Invalid stored backup');
    }catch(e){ document.getElementById('app').textContent='خواندن اطلاعات ذخیره‌شده ممکن نیست. برای حفظ اطلاعات، برنامه متوقف شد؛ داده‌ها را پاک نکن.'; throw e; }
    return newSeed();
  }
  const TEXT_SIZES={normal:1,large:1.2,xlarge:1.42,xxlarge:1.6};
  const UI_SIZES={compact:0.90,normal:1,roomy:1.15};
  const DISPLAY_SCALES={small:0.85,normal:1,large:1.15};
  const THEMES=['auto','light','dark'];
  const ACCENTS=['aurora','sage','lavender','ocean','iran'];
  function normalizeDb(data){
    const validIds=new Set(data.routines.map(r=>r.id));
    if(!Array.isArray(data.activeRoutineIds)){
      const previous=validIds.has(data.lastRoutineId)?data.lastRoutineId:data.routines[0].id;
      data.activeRoutineIds=[previous]; // مهاجرت بدون حذف ثبت‌های نسخه‌های پیشین
    } else data.activeRoutineIds=[...new Set(data.activeRoutineIds.filter(id=>validIds.has(id)))];
    if(!data.preferences || typeof data.preferences!=='object' || Array.isArray(data.preferences)) data.preferences={};
    if(!(data.preferences.textSize in TEXT_SIZES)) data.preferences.textSize='normal';
    if(!(data.preferences.uiSize in UI_SIZES)) data.preferences.uiSize='normal';
    if(!(data.preferences.displayScale in DISPLAY_SCALES)) data.preferences.displayScale='normal';
    if(!THEMES.includes(data.preferences.theme)) data.preferences.theme='auto';
    if(!ACCENTS.includes(data.preferences.accent)) data.preferences.accent='aurora';
    { const tt=data.preferences.themeTime, hm=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
      // 8.6.4: additive and only stored once the user touches it, so it can sync to devices that never set it
      if(tt!==undefined){ if(!tt||typeof tt!=='object'||Array.isArray(tt)) delete data.preferences.themeTime;
      else data.preferences.themeTime={on:tt.on===true,light:hm(tt.light)?tt.light:'06:00',dark:hm(tt.dark)?tt.dark:'18:00'}; } }
    // فیلدهای جدید افزایشی هستند؛ ساختار و کلید نسخه‌های قبلی تغییر نمی‌کند.
    if(!Array.isArray(data.focusSessions)) data.focusSessions=[];
    if(!data.focusTimer || typeof data.focusTimer!=='object' || !['idle','running','paused','done'].includes(data.focusTimer.status) || (data.focusTimer.status==='running' && !Number.isFinite(data.focusTimer.until))) data.focusTimer={status:'idle',durationMs:25*60000,remainingMs:25*60000};
    if(typeof data.preferences.returnDismissedDate!=='string') data.preferences.returnDismissedDate='';
    if(!['auto','dawn','day','dusk','night'].includes(data.preferences.sceneMode))data.preferences.sceneMode='auto';
    if(typeof data.preferences.coachEnabled!=='boolean')data.preferences.coachEnabled=true;
    if(typeof data.preferences.deckSound!=='boolean') data.preferences.deckSound=false;
    if(typeof data.preferences.deckVibrate!=='boolean') data.preferences.deckVibrate=false;
    if(typeof data.preferences.deckAutoOpen!=='boolean') data.preferences.deckAutoOpen=false;
    if(!['auto','day','night'].includes(data.preferences.deckTone)) data.preferences.deckTone='auto'; // 8.4.13: additive
    if(data.preferences.appIcon!==undefined && !(window.PeyvasteIcons?window.PeyvasteIcons.valid(data.preferences.appIcon):/^[a-z]+-[a-z]+$/.test(String(data.preferences.appIcon)))) delete data.preferences.appIcon; // 8.4.16
    if(!CALENDARS.some(item=>item.id===data.preferences.calendar)) data.preferences.calendar='persian';
    if(!Array.isArray(data.datedTasks)) data.datedTasks=[];
    const seenDates=new Set();
    data.datedTasks=data.datedTasks.filter(task=>{
      if(!task||typeof task!=='object'||typeof task.id!=='string'||!task.id||task.id.length>80||seenDates.has(task.id)) return false;
      if(typeof task.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(task.date)) return false;
      if(typeof task.title!=='string'||!task.title.trim()) return false;
      task.title=task.title.trim().slice(0,120);
      task.done=task.done===true;
      if(task.image!==undefined){ // 8.4.16: optional image {id, thumb}; full image lives in IndexedDB
        const im=task.image;
        if(!im||typeof im!=='object'||typeof im.id!=='string'||!/^[A-Za-z0-9_-]{8,64}$/.test(im.id)||typeof im.thumb!=='string'||!/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(im.thumb)||im.thumb.length>24000) delete task.image;
        else task.image={id:im.id,thumb:im.thumb,w:Math.max(0,Math.round(Number(im.w)||0)),h:Math.max(0,Math.round(Number(im.h)||0))};
      }
      seenDates.add(task.id);
      return true;
    }).slice(0,400);
    if(!data.dayNotes || typeof data.dayNotes!=='object' || Array.isArray(data.dayNotes)) data.dayNotes={};
    const keptNotes={};
    for(const [day,bag] of Object.entries(data.dayNotes)){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(day) || !bag || typeof bag!=='object' || Array.isArray(bag)) continue;
      const clean={};
      for(const [id,text] of Object.entries(bag)){
        if(typeof id!=='string' || !id || id.length>160 || typeof text!=='string') continue;
        const value=text.replace(/\u0000/g,'').trim().slice(0,2000);
        if(value) clean[id]=value;
      }
      if(Object.keys(clean).length) keptNotes[day]=clean;
    }
    data.dayNotes=keptNotes;
    if(!data.checkins || typeof data.checkins!=='object' || Array.isArray(data.checkins))data.checkins={};
    // روزهای هر عادت (اندیس getDay جاوااسکریپت). نبودن یا خالی بودن = هر روز.
    (data.routines||[]).forEach(r=>{(r.habits||[]).forEach(normHabitDays);normDuration(r,data.createdAt);normR15(r);if(r.color!==undefined&&!Object.keys({mint:1,sky:1,lavender:1,peach:1,rose:1,lemon:1,aqua:1,sage:1}).includes(r.color))delete r.color;});
    // 8.6.10 (r18): additive top-level keys, only kept when present (never materialised as defaults)
    if(data.journal!==undefined){if(!data.journal||typeof data.journal!=='object'||Array.isArray(data.journal))delete data.journal;else for(const [k,v] of Object.entries(data.journal)){if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!v||typeof v!=='object'){delete data.journal[k];continue;}const m=Math.round(Number(v.m));data.journal[k]={m:m>=1&&m<=5?m:0,t:String(v.t||'').slice(0,160),at:Number(v.at)||0,...(v.del?{del:true}:{})};}}
    if(data.goals!==undefined){if(!Array.isArray(data.goals))delete data.goals;else data.goals=data.goals.filter(g=>g&&typeof g==='object'&&typeof g.id==='string'&&g.id&&/^\d{4}-\d{2}-\d{2}$/.test(g.date||'')).slice(0,60).map(g=>({id:g.id.slice(0,80),title:String(g.title||'').slice(0,60),emoji:String(g.emoji||'🎯').slice(0,8),date:g.date,start:/^\d{4}-\d{2}-\d{2}$/.test(g.start||'')?g.start:g.date,at:Number(g.at)||0,...(g.del?{del:true}:{})}));}
    // 8.6.11 (r19): planned rest days, travel ranges, per-routine settings (only kept when present)
    const r19D=/^\d{4}-\d{2}-\d{2}$/,r19H=/^([01]\d|2[0-3]):[0-5]\d$/;
    if(data.plannedRest!==undefined){if(!data.plannedRest||typeof data.plannedRest!=='object'||Array.isArray(data.plannedRest))delete data.plannedRest;else for(const [k,v] of Object.entries(data.plannedRest)){if(!r19D.test(k)||!v||typeof v!=='object'){delete data.plannedRest[k];continue;}data.plannedRest[k]={all:!!v.all,ids:Array.isArray(v.ids)?v.ids.filter(x=>typeof x==='string'&&x&&x.length<=80).slice(0,50):[],at:Number(v.at)||0,...(v.del?{del:true}:{})};}}
    if(data.travel!==undefined){if(!Array.isArray(data.travel))delete data.travel;else data.travel=data.travel.filter(t=>t&&typeof t==='object'&&typeof t.id==='string'&&t.id&&r19D.test(t.from||'')&&r19D.test(t.to||'')&&t.from<=t.to).slice(0,60).map(t=>({id:t.id.slice(0,80),from:t.from,to:t.to,title:String(t.title||'').slice(0,40),at:Number(t.at)||0,...(t.del?{del:true}:{})}));}
    if(data.rset!==undefined){if(!data.rset||typeof data.rset!=='object'||Array.isArray(data.rset))delete data.rset;else for(const [k,v] of Object.entries(data.rset)){if(!k||k.length>80||!v||typeof v!=='object'||Array.isArray(v)){delete data.rset[k];continue;}const o={at:Number(v.at)||0};if(v.ess)o.ess=true;if(Array.isArray(v.rem)){const r=[...new Set(v.rem.filter(x=>r19H.test(x)))].sort().slice(0,3);if(r.length)o.rem=r;}if(v.hrem&&typeof v.hrem==='object'&&!Array.isArray(v.hrem)){const h={};for(const [hid,t] of Object.entries(v.hrem))if(hid&&hid.length<=80&&r19H.test(t))h[hid]=t;if(Object.keys(h).length)o.hrem=h;}data.rset[k]=o;}}
    (data.routines||[]).forEach(r=>{if(r.challenge!==undefined){const c=r.challenge;if(!c||typeof c!=='object'||!/^[A-Z2-9]{8}$/.test(c.code||'')||!/^\d{4}-\d{2}-\d{2}$/.test(c.start||'')||!(Number(c.days)>=3&&Number(c.days)<=366))delete r.challenge;else r.challenge={code:c.code,start:c.start,days:Math.round(Number(c.days)),title:String(c.title||'').slice(0,60)};}});
    return data;
  }
  // 8.6.5 (r15): optional, additive routine fields. Absent = old behaviour; older clients keep them untouched.
  const R15_KINDS=['rules','savings','hard','nospend'];
  function normR15(r){
    if(r.goal!==undefined){const g=typeof r.goal==='string'?r.goal.replace(/\s+/g,' ').trim().slice(0,80):'';if(g)r.goal=g;else delete r.goal;}
    if(r.tplKind!==undefined&&!R15_KINDS.includes(r.tplKind))delete r.tplKind;
    for(const f of ['saveDaily','saveGoal'])if(r[f]!==undefined){const n=Number(r[f]);if(Number.isInteger(n)&&n>0&&n<=1e13)r[f]=n;else delete r[f];}
  }
  let db=normalizeDb(load());
  const activeRoutines=()=>db.routines.filter(r=>db.activeRoutineIds.includes(r.id));
  const isActive=id=>db.activeRoutineIds.includes(id);
  function setActive(id,on){
    if(!db.routines.some(r=>r.id===id))return;
    db.activeRoutineIds=db.activeRoutineIds.filter(x=>x!==id);
    if(on)db.activeRoutineIds.push(id);
  }
  const SCENES={dawn:{label:'سپیده‌دم',emoji:'🌅'},day:{label:'روز روشن',emoji:'☀️'},dusk:{label:'غروب',emoji:'🌆'},night:{label:'شب شفقی',emoji:'🌙'}};
  function sceneForTime(date=new Date()){
    const h=tehranClock(date).hour;return h>=5&&h<9?'dawn':h>=9&&h<17?'day':h>=17&&h<20?'dusk':'night';
  }
  function currentScene(){return db.preferences.sceneMode==='auto'?sceneForTime():db.preferences.sceneMode;}
  function syncWorld(){
    const scene=currentScene();document.documentElement.dataset.scene=scene;
    const label=document.querySelector('[data-scene-label]');if(label)label.textContent=SCENES[scene].emoji+' '+SCENES[scene].label;
  }
  function mascotMood(){return shouldWelcomeBack()?'sleepy':summaryForDate(todayKey()).done?'cheer':'happy';}
  function mascotCard(){
    const mood=mascotMood(),texts={happy:'سلام دوست خوبم! امروز می‌تونیم با یه قدم کوچیک شروع کنیم.',cheer:'دیدی؟ همین قدم کوچیک باغت رو زنده‌تر کرد!',sleepy:'خوش برگشتی! عجله نداریم؛ یه قدم کوچیک کافیه.'};
    return `<div class="companion-v72" aria-label="جوانه، همراه پیوسته"><button class="companion-button" data-action="mascot-hello" aria-label="پیام جوانه را بشنو" title="روی جوانه بزن"><span class="javaneh-growth" data-lottie="javaneh-growth-v81" aria-hidden="true"></span><img src="${art('mascot-'+mood+'-v72')}" alt="جوانه، همراه کوچک تو" width="112" height="120"></button><div class="companion-talk"><strong>جوانه کنارته <span aria-hidden="true">✦</span></strong><span id="mascotSpeech" aria-live="polite">${esc(ui.mascotMessage||texts[mood])}</span></div></div>`;
  }
  function gardenMilestone(days){const marks=[2,4,8,15,30,60,100,180,365];return marks.find(x=>x>days)||Math.ceil((days+1)/100)*100;}
  function plantSpecies(r){const value=[...r.id].reduce((n,c)=>n+c.charCodeAt(0),0);return value%5;}
  function appLogo(){ try{ return window.PeyvasteIcons?window.PeyvasteIcons.logo(db.preferences.appIcon):art('sigil'); }catch(e){ return art('sigil'); } }
  // 8.6.4: «بر اساس زمان» — light between the two chosen times, dark otherwise (device local time)
  function themeTimeOn(){ return !!(db.preferences.themeTime&&db.preferences.themeTime.on); }
  function hmToMin(v,def){ const m=/^(\d\d):(\d\d)$/.exec(v||''); return m?(+m[1])*60+(+m[2]):def; }
  function timeIsDark(d){ const tt=db.preferences.themeTime||{}, now=(d||new Date()), n=now.getHours()*60+now.getMinutes(), L=hmToMin(tt.light,360), D=hmToMin(tt.dark,1080);
    if(L===D) return false; return L<D ? !(n>=L&&n<D) : (n>=D&&n<L); }
  function themeIsDark(){ if(themeTimeOn()) return timeIsDark(); const t=db.preferences.theme; return t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches); }
  let themeTimeTimer=0;
  function themeTimeCheck(){ if(!themeTimeOn()) return; const want=timeIsDark()?'night':'day'; if(document.documentElement.dataset.appearance!==want){ const r=document.documentElement; r.classList.add('r14-theme-fade'); applyAppearance(); setTimeout(()=>r.classList.remove('r14-theme-fade'),700); } }
  function scheduleThemeTime(){
    if(themeTimeOn()&&!themeTimeTimer) themeTimeTimer=setInterval(()=>{ if(!document.hidden) themeTimeCheck(); },60000);
    else if(!themeTimeOn()&&themeTimeTimer){ clearInterval(themeTimeTimer); themeTimeTimer=0; }
  }
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) themeTimeCheck(); });
  window.addEventListener('focus',()=>themeTimeCheck());
  // ---- 8.6.9 (r17): «استودیوی تم» core — background (presets / own photo in IndexedDB), buttons, card. Studio UI is lazy (r17.js). ----
  const LOOK_DEF={bg:'default',blur:0,dim:40,card:92,radius:0,btnShape:'rounded',btnStyle:'filled',btnSize:'m',split:false};
  const LOOK_SHAPES=['rounded','soft','pill','square'],LOOK_STYLES=['filled','frosted','outline','flat'],LOOK_SIZES=['s','m','l'];
  function lookPrefs(src){const l=src!==undefined?src:db.preferences.look;const o={...LOOK_DEF,...(l&&typeof l==='object'&&!Array.isArray(l)?l:{})};const n=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):d;};
    const src0=l&&typeof l==='object'?l:{},pr0=bgPresets().find(x=>x.id===o.bg);if(pr0){if(src0.blur===undefined&&Number.isFinite(pr0.blur))o.blur=pr0.blur;if(src0.dim===undefined&&Number.isFinite(pr0.dim))o.dim=pr0.dim;}
    o.blur=n(o.blur,0,24,0);o.dim=n(o.dim,0,100,40);o.card=n(o.card,35,100,92);o.radius=n(o.radius,0,36,0);o.split=!!o.split;o.bg=typeof o.bg==='string'?o.bg.slice(0,40):'default';
    if(!LOOK_SHAPES.includes(o.btnShape))o.btnShape='rounded';if(!LOOK_STYLES.includes(o.btnStyle))o.btnStyle='filled';if(!LOOK_SIZES.includes(o.btnSize))o.btnSize='m';return o;}
  function bgPresets(){return Array.isArray(window.PEYVASTE_BG_PRESETS)?window.PEYVASTE_BG_PRESETS.filter(p=>p&&p.id&&p.day&&p.night):[];}
  const lookImg={day:null,night:null,loaded:false,loading:null};
  function lookIdb(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('noidb'));const q=indexedDB.open('peyvaste_look',1);q.onupgradeneeded=()=>q.result.createObjectStore('img');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});}
  async function lookIdbDo(mode,key,val){const d=await lookIdb();return new Promise((res,rej)=>{const tx=d.transaction('img',mode==='get'?'readonly':'readwrite'),s=tx.objectStore('img');const q=mode==='get'?s.get(key):mode==='put'?s.put(val,key):s.delete(key);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);tx.oncomplete=()=>d.close();});}
  // data: URL (the site CSP allows img-src 'self' data: only — blob: would be blocked)
  function lookSetImg(slot,rec){if(!rec||!rec.blob){lookImg[slot]=null;return Promise.resolve();}return new Promise(res=>{const fr=new FileReader();fr.onload=()=>{lookImg[slot]={...rec,url:String(fr.result)};res();};fr.onerror=()=>{lookImg[slot]=null;res();};fr.readAsDataURL(rec.blob);});}
  function lookLoadImgs(){if(lookImg.loaded)return Promise.resolve();if(lookImg.loading)return lookImg.loading;
    lookImg.loading=Promise.all(['day','night'].map(k=>lookIdbDo('get',k).then(r=>lookSetImg(k,r)).catch(()=>{}))).then(()=>{lookImg.loaded=true;lookSig='';applyLook();});return lookImg.loading;}
  let lookFmtSet=null;
  function lookUrl(img,need){const sizes=(img.sizes||[]).slice().sort((a,b)=>a-b);const s=sizes.find(x=>x>=need*.9)||sizes[sizes.length-1];const b='./'+img.src+'-'+s;
    if(lookFmtSet===null){try{lookFmtSet=CSS.supports('background-image','image-set(url("a.avif") type("image/avif") 1x)');}catch(e){lookFmtSet=false;}}
    return lookFmtSet?`image-set(url("${b}.avif") type("image/avif") 1x,url("${b}.webp") type("image/webp") 1x,url("${b}.jpg") type("image/jpeg") 1x)`:`url("${b}.jpg")`;}
  function lookNeed(img,blur){const w=img.w||1000,h=img.h||1000,vw=Math.max(320,innerWidth),vh=Math.max(320,innerHeight),dpr=Math.min(2,window.devicePixelRatio||1);let need=Math.min(w,h)*Math.max(vw/w,vh/h)*dpr;if(blur>4)need/=2;return need;}
  // → null (app default look) or {day:{css,lum,pos},night:{…}}
  function lookBg(L){L=L||lookPrefs();
    if(L.bg==='custom'){if(!lookImg.loaded){lookLoadImgs();return null;}const d=lookImg.day;if(!d)return null;const n=(L.split&&lookImg.night)||d;const one=x=>({css:`url("${x.url}")`,lum:Number.isFinite(x.lum)?x.lum:.5,pos:'50% 50%'});const ratio=(d.w||1)/(d.h||1);return {day:one(d),night:one(n),portrait:ratio<.8,ratio};}
    const p=bgPresets().find(x=>x.id===L.bg);if(!p)return null;
    const one=x=>({css:lookUrl(x,lookNeed(x,L.blur)),lum:Number.isFinite(x.lum)?x.lum:.5,pos:x.pos||'50% 50%'});const ratio=(p.day.w||1)/(p.day.h||1);return {day:one(p.day),night:one(p.night),portrait:ratio<.8,ratio};}
  function lookVeil(lum,night,dim){const base=night?Math.max(.2,Math.min(.72,.34+(lum-.18)*.9)):Math.max(.12,Math.min(.62,.26+(.86-lum)*.55));return Math.max(0,Math.min(.92,base+(dim-40)/100*.9)).toFixed(3);}
  let lookSig='',lookResizeT=0;
  function applyLook(force){const L=lookPrefs(),r=document.documentElement,st=r.style;const bg=lookBg(L);
    const sig=JSON.stringify([L,bg&&(L.bg==='custom'?[lookImg.day&&lookImg.day.at,lookImg.night&&lookImg.night.at]:[bg.day.css,bg.night.css])]);if(!force&&sig===lookSig)return;lookSig=sig;
    r.dataset.btnShape=L.btnShape;r.dataset.btnStyle=L.btnStyle;r.dataset.btnSize=L.btnSize;
    if(L.radius){st.setProperty('--pv-card-r',L.radius+'px');r.dataset.cardR='1';}else{st.removeProperty('--pv-card-r');delete r.dataset.cardR;}
    let layer=document.getElementById('pvBg');
    if(!bg){delete r.dataset.bg;delete r.dataset.bgId;delete r.dataset.bgPortrait;if(layer)layer.hidden=true;if(L.card<100&&db.preferences.look&&db.preferences.look.card!==undefined){r.dataset.cardA='1';st.setProperty('--pv-card-a',String(L.card/100));}else{delete r.dataset.cardA;st.removeProperty('--pv-card-a');}return;}
    if(!layer){layer=document.createElement('div');layer.id='pvBg';layer.setAttribute('aria-hidden','true');layer.appendChild(document.createElement('i'));document.body.prepend(layer);}
    layer.hidden=false;
    st.setProperty('--pv-bg-day',bg.day.css);st.setProperty('--pv-bg-night',bg.night.css);st.setProperty('--pv-pos-day',bg.day.pos);st.setProperty('--pv-pos-night',bg.night.pos);
    st.setProperty('--pv-blur',L.blur+'px');st.setProperty('--pv-veil-day',lookVeil(bg.day.lum,false,L.dim));st.setProperty('--pv-veil-night',lookVeil(bg.night.lum,true,L.dim));
    st.setProperty('--pv-card-a',String(L.card/100));r.dataset.cardA='1';r.dataset.bg=L.bg==='custom'?'custom':'preset';r.dataset.bgId=L.bg;if(bg.portrait){r.dataset.bgPortrait='1';st.setProperty('--pv-half',(50*bg.ratio).toFixed(1)+'vh');}else{delete r.dataset.bgPortrait;st.removeProperty('--pv-half');}}
  addEventListener('resize',()=>{clearTimeout(lookResizeT);lookResizeT=setTimeout(()=>{if(document.documentElement.dataset.bg==='preset')applyLook();},400);},{passive:true});
  // studio loader (lazy, like extras)
  let studioP=null;
  function loadStudio(){if(window.PeyvasteStudio)return Promise.resolve(window.PeyvasteStudio);if(studioP)return studioP;
    studioP=new Promise(res=>{const sc=document.createElement('script');sc.src='./r17.js?v=8.6.11-r20-1';sc.onload=()=>res(window.PeyvasteStudio||null);sc.onerror=()=>{studioP=null;res(null);};document.head.appendChild(sc);});return studioP;}
  function studioApi(){return {get db(){return db;},persist,render,applyAppearance,applyLook,lookPrefs,LOOK_DEF,LOOK_SHAPES,LOOK_STYLES,LOOK_SIZES,bgPresets,lookImg,lookLoadImgs,lookSetImg,lookIdbDo,lookUrl,lookVeil,
    ACCENTS,DECK_MATERIALS,deckMaterialName,deckMaterial,DECK_TONES,deckTonePref,deckSoundSet,finishSoundSet,play:(k)=>deckPlayKind(k,true),themeTimeOn,themeIsDark,esc,toast:showToast,haptic:(k)=>{try{haptic(k||'light');}catch(e){}}};}
  async function openStudio(section){deckMenuOpen=false;const S=await loadStudio();if(!S){showToast('بارگذاری استودیوی تم ممکن نشد؛ اتصال را بررسی کن.');return;}S.open(studioApi(),section);}
  // ===================== 8.6.10 (r18): journal & mood, goal countdowns, calm mode, Friday report, seasonal packs, challenges, notification ticks =====================
  const R18_MOODS=[['😞','سخت'],['😕','گرفته'],['😐','معمولی'],['🙂','خوب'],['😄','عالی']];
  const r18Ok=k=>/^\d{4}-\d{2}-\d{2}$/.test(k||'');
  function r18Days(a,b){return Math.round((dateFromKey(b)-dateFromKey(a))/86400000);}
  function jdate(k){const j=jal(k);return `${toFa(j.d)} ${R16_MONTHS[j.m-1]||''} ${r16Fa(j.y)}`;}
  function r18Focus(sel){requestAnimationFrame(()=>document.querySelector(sel)?.focus({preventScroll:true}));}
  function r18LS(k,v){try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v);}catch(e){}return '';}
  // --- one-line journal + mood (db.journal[day]={m:1-5,t,at}; newer `at` wins in sync) ---
  function jEntry(k){const j=db.journal;const e=j&&typeof j==='object'?j[k]:null;return e&&!e.del&&(e.m||e.t)?e:null;}
  function jSet(k,m,t){if(!db.journal||typeof db.journal!=='object'||Array.isArray(db.journal))db.journal={};const o={m:m>=1&&m<=5?m:0,t:String(t||'').replace(/\s+/g,' ').trim().slice(0,160),at:Date.now()};if(!o.m&&!o.t)o.del=true;db.journal[k]=o;persist();}
  function r18JournalCard(force){if(!moreOn()||ui.date>todayKey())return '';const k=ui.date,isToday=k===todayKey(),e=jEntry(k);if(!force&&isToday&&!e&&tehranClock().hour<18&&!ui.r18JOpen)return '';const m=e?e.m:0;
    return `<section class="card card-pad r18-journal" id="r18Journal" aria-label="یادداشت یک‌خطی روز"><div class="section-head"><div><h3>📓 ${isToday?'پایان امروز':'یادداشت '+esc(jdate(k))}</h3><p class="helper">یک حس و یک خط؛ همین کافی است. در نقشهٔ سال هم دیده می‌شود.</p></div>${e?`<span class="r18-j-saved" title="ثبت شده">${m?R18_MOODS[m-1][0]:'✍️'}</span>`:''}</div>
    <div class="r18-moods" role="radiogroup" aria-label="حال ${isToday?'امروز':'این روز'}">${R18_MOODS.map(([em,l],i)=>`<button type="button" class="r18-mood ${m===i+1?'on':''}" role="radio" aria-checked="${m===i+1}" data-action="r18-mood" data-value="${i+1}" data-date="${k}"><span aria-hidden="true">${em}</span><small>${l}</small></button>`).join('')}</div>
    <div class="r18-j-row"><input class="field" id="r18JText" data-date="${k}" maxlength="160" autocomplete="off" placeholder="${isToday?'امروز در یک خط…':'آن روز در یک خط…'}" value="${esc(e?.t||'')}" aria-label="یادداشت یک‌خطی"><button type="button" class="btn btn-primary btn-mini" data-action="r18-j-save" data-date="${k}">ثبت</button></div></section>`;}
  function r18JSave(k,quiet){if(!r18Ok(k)||k>todayKey())return;const inp=document.getElementById('r18JText'),cur=jEntry(k);jSet(k,cur?.m||0,inp?inp.value:cur?.t||'');if(!quiet)showToast('یادداشت ثبت شد 📓');render();r18Focus('#r18JText');}
  // ---------- 8.6.11-r20-1: quick mood-of-the-day logger (home + focus view) — same db.journal as «حال روزها» in History ----------
  function r19MoodDeckFade(box,k){
    // 8.6.11-r20-1: show the choice briefly, then fade + collapse the Focus-view mood row so it takes no space
    const m=jEntry(k)?.m||0;
    box.querySelectorAll('[data-action=r19-moodq]').forEach(b=>{const on=Number(b.dataset.value)===m;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));});
    const cur=box.querySelector('.r19-moodq-cur');if(cur&&m)cur.textContent=`${R18_MOODS[m-1][0]} ${R18_MOODS[m-1][1]} · ثبت شد`;
    const reduced=deckMotionReduced()||document.documentElement.dataset.a11y==='on';
    const fin=()=>{ if(box.isConnected && jEntry(k)?.m) box.remove(); else if(box.isConnected) render(); };
    if(reduced){ setTimeout(fin,350); return; }
    setTimeout(()=>{ if(!box.isConnected) return; box.style.maxHeight=box.offsetHeight+'px'; box.classList.add('r19-moodq-leaving');
      requestAnimationFrame(()=>{ box.style.maxHeight='0px'; });
      let done=false; const end=()=>{ if(done) return; done=true; fin(); };
      box.addEventListener('transitionend',e=>{ if(e.target===box&&e.propertyName==='max-height') end(); });
      setTimeout(end,700); },550);
  }
  function r19MoodQuick(k, where){
    if(!r18Ok(k)||k>todayKey()) return '';
    const isToday=k===todayKey(), e=jEntry(k), m=e?e.m:0;
    if(where==='deck'&&m) return ''; // 8.6.11-r20-1: in Focus view a logged mood row takes no space
    return `<section class="card r19-moodq r19-moodq-${where}" data-moodq="${where}" data-date="${k}" aria-label="ثبت حال ${isToday?'امروز':'این روز'}">
      <div class="r19-moodq-head"><strong>🙂 ${isToday?'حال امروز':`حال ${esc(jdate(k))}`}</strong><small class="r19-moodq-cur">${m?`${R18_MOODS[m-1][0]} ${R18_MOODS[m-1][1]} · ثبت شد`:(isToday?'امروز چه حالی داری؟':'برای این روز حالی ثبت نشده')}</small></div>
      <div class="r19-moodq-row" role="radiogroup" aria-label="حال ${isToday?'امروز':'این روز'}">${R18_MOODS.map(([em,l],i)=>`<button type="button" class="r19-moodq-btn ${m===i+1?'on':''}" role="radio" aria-checked="${m===i+1}" data-action="r19-moodq" data-value="${i+1}" data-date="${k}" aria-label="${l}" title="${l}"><span aria-hidden="true">${em}</span><small>${l}</small></button>`).join('')}</div>
      <div class="r19-moodq-note"><input class="field" maxlength="160" autocomplete="off" data-moodq-note value="${esc(e?.t||'')}" placeholder="یک خط دربارهٔ امروز (اختیاری)…" aria-label="یادداشت کوتاه حال"><button type="button" class="btn btn-soft btn-mini" data-action="r19-moodq-note" data-date="${k}">ثبت خط</button></div></section>`;
  }
  // --- goal countdowns on home (db.goals=[{id,title,emoji,date,start,at,del}]) ---
  function r18Goals(){return (Array.isArray(db.goals)?db.goals:[]).filter(g=>g&&!g.del&&r18Ok(g.date));}
  function r18GoalPct(g,t){const tot=Math.max(1,r18Days(g.start||g.date,g.date)),left=r18Days(t,g.date);return Math.max(0,Math.min(100,Math.round(100*(tot-Math.max(0,left))/tot)));}
  function r18GoalsStrip(){const t=todayKey(),gs=r18Goals().filter(g=>g.date>=addDays(t,-3)).sort((a,b)=>a.date<b.date?-1:1).slice(0,3);if(!gs.length)return '';
    return `<section class="r18-goals" aria-label="شمارش معکوس هدف‌ها">${gs.map(g=>{const left=r18Days(t,g.date),pct=r18GoalPct(g,t);return `<button type="button" class="r18-goal" data-action="r18-open" data-m="goals"><span class="r18-goal-em" aria-hidden="true">${esc(g.emoji||'🎯')}</span><span class="r18-goal-txt"><b>${esc(g.title)}</b><small>${left>0?`${toFa(left)} روز مانده تا ${esc(jdate(g.date))}`:left===0?'امروز روزِ موعود است 🎉':'موعدش رسید؛ ویرایش یا حذفش کن'}</small><span class="r18-bar" role="progressbar" aria-label="پیشرفت زمانی ${esc(g.title)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></span></span><span class="r18-goal-n" aria-hidden="true">${left>0?toFa(left):'✓'}<small>${left>0?'روز':''}</small></span></button>`;}).join('')}</section>`;}
  // --- low-distraction mode: only the next step ---
  function calmOn(){return db.preferences.calmMode===true||!!ui.calmOnce;}
  function r18Queue(){const k=todayKey(),items=[];for(const r of activeRoutines()){if(routineEnded(r,k))continue;const hs=scheduledHabits(r,k);if(!hs.length)continue;const e=getEntry(k,r.id),left=hs.filter(h=>!e.done?.[h.id]);if(!left.length)continue;const u=usualTime(r);items.push({r,left,total:hs.length,t:u?u.min:2000+items.length});}
    return items.sort((a,b)=>a.t-b.t);}
  function renderCalm(){ui.date=todayKey();const k=ui.date,items=r18Queue(),cur=items[0];let body;
    if(cur){const h=cur.left[0],r=cur.r,lev=levelFor(r,k),rest=items.reduce((n,x)=>n+x.left.length,0)-1;
      body=`<p class="r18-calm-r"><span aria-hidden="true">${esc(r.emoji)}</span> ${esc(r.name)} · ${toFa(cur.total-cur.left.length)} از ${toFa(cur.total)}</p><div class="r18-calm-step"><span class="r18-calm-em" aria-hidden="true">${esc(h.emoji||'⭐')}</span><h2>${esc(h.name)}</h2><p>هدف: ${esc(targetFor(h,r,k,lev))}</p></div>
      <button class="btn btn-primary r18-calm-do" data-action="toggle" data-routine="${esc(r.id)}" data-habit="${esc(h.id)}" aria-pressed="false">${icon('check')} انجام شد</button>
      <div class="r18-calm-more">${moreOn()&&r.mini&&!getEntry(k,r.id).mini?`<button class="btn btn-soft btn-mini" data-action="mini-done" data-routine="${esc(r.id)}">🌱 فقط نسخهٔ کوچک</button>`:''}<button class="btn btn-soft btn-mini" data-action="focus-open" data-id="${esc(r.id)}">${icon('clock')} تمرکز روی همین</button></div>
      <p class="helper r18-calm-left">${rest>0?`بعد از این ${toFa(rest)} قدم دیگر مانده؛ فعلاً فقط همین یکی.`:'این آخرین قدم امروز است. 🌿'}</p>`;}
    else body=`<div class="r18-calm-step"><span class="r18-calm-em" aria-hidden="true">🌿</span><h2>برای امروز کاری نمانده</h2><p>هرچه بود انجام شد یا امروز روز استراحت است.</p></div>`;
    return `<div class="layout r18-calm-layout"><div class="content-stack"><section class="card r18-calm" aria-label="حالت کم‌حواس‌پرتی"><div class="r18-calm-top"><span class="eyebrow-chip">🎯 فقط قدم بعدی</span><button type="button" class="btn btn-soft btn-mini" data-action="r18-calm" data-value="off">نمایش کامل</button></div>${body}</section>${r19MoodQuick(k,'home')}${cur?'':r18JournalCard(true)}</div></div>`;}
  // --- Friday report (Iranian week: Saturday → Friday) ---
  function r18WeekData(end){const start=addDays(end,-6),t=todayKey(),days=Array.from({length:7},(_,i)=>addDays(start,i)).filter(k=>k<=t),prev=Array.from({length:7},(_,i)=>addDays(start,i-7));
    const pct=(r,ds)=>{let s=0,a=0;for(const k of ds){if(k<(r.createdAt||'')||routineEnded(r,k)||!scheduledHabits(r,k).length)continue;s++;if(dayActive(r,k))a++;}return s?{s,a,p:Math.round(100*a/s)}:null;};
    const rs=activeRoutines().map(r=>({r,now:pct(r,days),before:pct(r,prev)})).filter(x=>x.now);
    let sched=0,act=0,bestDay=null;for(const k of days){const sm=summaryForDate(k);if(!sm.planned)continue;sched++;if(sm.done>0||sm.mini>0)act++;if(!bestDay||sm.pct>bestDay.p)bestDay={k,p:sm.pct};}
    const best=rs.slice().sort((a,b)=>b.now.p-a.now.p||b.now.a-a.now.a)[0]||null;
    let dip=rs.filter(x=>x.before&&x.before.p-x.now.p>=15).sort((a,b)=>(b.before.p-b.now.p)-(a.before.p-a.now.p))[0]||null;
    if(!dip){const low=rs.filter(x=>x!==best&&x.now.p<60).sort((a,b)=>a.now.p-b.now.p)[0];if(low)dip=low;}
    const focus=Math.round((db.focusSessions||[]).filter(x=>days.includes(x.day)).reduce((n,x)=>n+(Number(x.durationSeconds)||0)/60,0));
    const moods=days.map(k=>jEntry(k)?.m).filter(Boolean),mood=moods.length?moods.reduce((a,b)=>a+b,0)/moods.length:0;
    const overall=sched?Math.round(100*act/sched):0;let tip;
    if(!sched)tip='هفتهٔ بعد فقط یک روتین کوچک برای سه روز انتخاب کن تا شروع آسان بماند.';
    else if(dip&&dip.r.mini)tip=`در روزهای شلوغ هفتهٔ بعد، نسخهٔ کوچکِ «${dip.r.name}» (${dip.r.mini}) را بزن تا زنجیره نشکند.`;
    else if(dip)tip=`برای «${dip.r.name}» یک نسخهٔ خیلی کوچک تعریف کن یا روزهایش را کمتر کن؛ پیوستگی از حجم مهم‌تر است.`;
    else if(mood&&mood<=2.4)tip='هفتهٔ سنگینی بود؛ هفتهٔ بعد یک روز استراحتِ آگاهانه برنامه‌ریزی کن و به خودت سخت نگیر.';
    else if(activeRoutines().length>3&&overall<60)tip='تعداد روتین‌های فعال را موقتاً کم کن؛ ثبت‌ها پاک نمی‌شوند.';
    else if(overall>=80)tip='عالی بود! همین ریتم را یک هفتهٔ دیگر تثبیت کن، بعد فقط یک قدم کوچک اضافه کن.';
    else if(!focus)tip='هفتهٔ بعد یک جلسهٔ تمرکز ۱۵ دقیقه‌ای برای مهم‌ترین روتینت امتحان کن.';
    else tip='اولین قدم هر روز را از شب قبل مشخص کن تا شروع‌کردن ساده‌تر شود.';
    return {start,end,days,sched,act,overall,best,dip,bestDay,focus,mood,tip};}
  function r18Friday(){const t=todayKey(),d=dayIndex(t);return d===6?t:d===0?addDays(t,-1):'';}
  function r18WeekCard(force){if(!moreOn())return '';let end=r18Friday();if(!end){if(!force)return '';end=addDays(todayKey(),-((dayIndex(todayKey())+1)%7));}if(!force&&db.preferences.weekSeen===end)return '';
    const w=r18WeekData(end),same=w.best&&w.dip&&w.best.r===w.dip.r;const good=same?`${toFa(w.act)} روز از ${toFa(w.sched)} روز برنامه فعال بودی${w.bestDay&&w.bestDay.p>0?` · بهترین روز: ${calendarParts(w.bestDay.k).weekday}`:''}`:!w.sched?'هفتهٔ آرامی بود؛ روز برنامه‌ریزی‌شده‌ای نداشتی.':w.best&&w.best.now.p>0?`«${w.best.r.emoji} ${w.best.r.name}» با ${toFa(w.best.now.p)}٪ روزهای فعال${w.bestDay&&w.bestDay.p>0?` · بهترین روز: ${calendarParts(w.bestDay.k).weekday}`:''}`:`${toFa(w.act)} روز از ${toFa(w.sched)} روز شروع کردی؛ همین هم حساب است.`;
    const dip=w.dip?`«${w.dip.r.emoji} ${w.dip.r.name}»: ${w.dip.before&&w.dip.before.p>w.dip.now.p?`از ${toFa(w.dip.before.p)}٪ به ${toFa(w.dip.now.p)}٪`:`${toFa(w.dip.now.p)}٪ روزها`}`:'افت محسوسی نبود 🌿';
    return `<section class="card card-pad r18-week" id="r18Week" aria-label="گزارش خودکار هفته"><div class="section-head"><div><span class="eyebrow-chip">📬 گزارش جمعه</span><h3>هفته‌ای که گذشت</h3><p class="helper">${esc(jdate(w.start))} تا ${esc(jdate(w.end))}${w.focus?`، ${toFa(w.focus)} دقیقه تمرکز`:''}${w.mood?`، حال میانگین ${R18_MOODS[Math.round(w.mood)-1][0]}`:''}</p></div><div class="r18-head-btns"><span class="weekly-score" title="روزهای فعال از روزهای برنامه‌ریزی‌شده">${toFa(w.overall)}٪</span>${force?'':`<button type="button" class="icon-btn" data-action="r18-week-x" data-value="${end}" aria-label="بستن گزارش این هفته">${icon('close')}</button>`}</div></div>
      <ul class="r18-week-list"><li><b>🌟 خوب پیش رفت</b><span>${esc(good)}</span></li><li><b>📉 کمی افت داشت</b><span>${esc(dip)}</span></li><li><b>💡 پیشنهاد هفتهٔ بعد</b><span>${esc(w.tip)}</span></li></ul>
      <div class="r18-week-act"><button type="button" class="btn btn-soft btn-mini" data-action="open-report" data-value="week">گزارش کامل</button><button type="button" class="btn btn-soft btn-mini" data-action="r18-open" data-m="card" data-kind="week">🖼️ کارت این هفته</button></div></section>`;}
  function r18WeekNotify(){try{const end=r18Friday();if(!end||end!==todayKey()||tehranClock().hour<18||!moreOn()||db.preferences.weekSeen===end)return;if(!('Notification' in window)||Notification.permission!=='granted')return;let on=false;try{on=!!JSON.parse(localStorage.getItem('peyvaste_rem_v1')||'{}').enabled;}catch(e){}if(!on||r18LS('peyvaste_week_ntf')===end)return;r18LS('peyvaste_week_ntf',end);
    const w=r18WeekData(end);navigator.serviceWorker?.ready.then(reg=>reg.showNotification('📬 گزارش هفتهٔ پیوسته',{body:`${toFa(w.overall)}٪ روزهای فعال · ${w.tip}`,tag:'pv-week',lang:'fa',dir:'rtl',icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',data:{url:'./?open=week'}})).catch(()=>{});}catch(e){}}
  // --- seasonal packs (Iranian: Nowruz, Yalda) shown only in season ---
  const R18_SEASONS=[{id:'nowruz',on:j=>j.m===12||(j.m===1&&j.d<=13),em:'🌸',title:'بستهٔ نوروزی پیوسته',line:'خانه‌تکانی آرام، چیدن هفت‌سین و اهداف سال نو؛ هر کدام قدم‌به‌قدم.',tpl:j=>j.m===12?(j.d>=10?['season-khane','season-haftsin','season-newyear']:['season-khane','season-newyear']):['season-newyear']},
    {id:'yalda',on:j=>(j.m===9&&j.d>=15)||(j.m===10&&j.d===1),em:'🍉',title:'شب یلدا نزدیک است',line:'بلندترین شب سال را با یک برنامهٔ کوچک و گرم کنار خانواده آماده کن.',tpl:()=>['season-yalda']}];
  function r18SeasonCard(){if(!moreOn())return '';const t=todayKey(),j=jal(t),s=R18_SEASONS.find(x=>x.on(j));if(!s)return '';const sid=s.id+j.y+(s.id==='nowruz'&&j.m===1?'b':'');if(r18LS('peyvaste_season_x')===sid)return '';
    const ts=s.tpl(j).map(templateById).filter(Boolean);if(!ts.length)return '';
    return `<section class="r18-season" aria-label="${esc(s.title)}"><span class="r18-season-em" aria-hidden="true">${s.em}</span><div class="r18-season-txt"><strong>${esc(s.title)}</strong><small>${esc(s.line)}</small><div class="r18-season-btns">${ts.map(x=>`<button type="button" class="btn btn-soft btn-mini" data-action="template-preview" data-id="${esc(x.id)}">${esc(x.emoji)} ${esc(x.short||x.name)}</button>`).join('')}</div></div><button type="button" class="icon-btn r18-season-x" data-action="r18-season-x" data-value="${sid}" aria-label="بستن پیشنهاد فصلی">${icon('close')}</button></section>`;}
  // --- tools row (keeps the home tidy: one small row) ---
  function r18Tools(){if(!moreOn()||ui.date!==todayKey())return '';return `<nav class="r18-tools" aria-label="ابزارهای بیشتر">${[['goals','🎯','شمارش معکوس'],['builder','✨','سازندهٔ روتین'],['challenge','🏆','چالش گروهی'],['card','🖼️','کارت دستاورد'],['journal','📓','دفتر یک‌خطی']].map(([m,em,l])=>`<button type="button" class="r18-tool" data-action="r18-open" data-m="${m}"><span aria-hidden="true">${em}</span>${l}</button>`).join('')}<button type="button" class="r18-tool" data-action="r19-open" data-m="year"><span aria-hidden="true">🌟</span>سال من</button></nav>`;}
  function r18HomeTop(){if(ui.date!==todayKey())return '';return r18WeekCard()+r19YearBanner()+r18SeasonCard()+(moreOn()?r18GoalsStrip():'');}
  // --- per-routine line: focus minutes this week + challenge rank ---
  function focusMin(rid,from,to){return Math.round((db.focusSessions||[]).filter(x=>x.routineId===rid&&(!from||x.day>=from)&&(!to||x.day<=to)).reduce((n,x)=>n+(Number(x.durationSeconds)||0)/60,0));}
  function r18RoutineLine(r){if(!moreOn())return '';const out=[];const t=todayKey(),wk=focusMin(r.id,addDays(t,-6),t);if(wk>0)out.push(`<span>⏱ ${toFa(wk)} دقیقه تمرکز در ۷ روز اخیر</span>`);
    const c=r.challenge;if(c){const info=chState.list.find(x=>x.code===c.code),me=info&&info.members.find(m=>m.me),rank=me?info.members.indexOf(me)+1:0,day=Math.max(0,Math.min(c.days,r18Days(c.start,t)+1));out.push(`<button type="button" class="r18-ch-chip" data-action="r18-open" data-m="challenge">🏆 ${esc(c.title||'چالش')}: روز ${toFa(day)} از ${toFa(c.days)}${rank&&info.size>1?` · رتبهٔ ${toFa(rank)} از ${toFa(info.size)}`:''}</button>`);}
    return out.length?`<p class="r18-rline">${out.join('')}</p>`:'';}
  // --- focus: pomodoro cycle (break is device-only, never synced) + partial logging ---
  function r18Pomo(){return r18LS('peyvaste_pomo')==='1';}
  function r18BreakLeft(){const u=Number(r18LS('peyvaste_break'))||0;return Math.max(0,u-Date.now());}
  function r18BreakLabel(){const s=Math.ceil(r18BreakLeft()/1000);return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
  let r18BreakWas=false;
  function r18BreakTick(){const left=r18BreakLeft();if(left>0){r18BreakWas=true;const n=document.querySelector('#r18BreakCount');if(n)n.textContent=r18BreakLabel();return;}if(r18BreakWas){r18BreakWas=false;r18LS('peyvaste_break','0');try{window.PeyvasteSound?.play('finish');}catch(e){}if(ui.modal==='focus'&&!ui.deck)render();showToast('استراحت تمام شد؛ آمادهٔ جلسهٔ بعد؟ ⏱');}}
  function r18FocusStats(rid){const t=todayKey(),a=focusMin(rid,t,t),w=focusMin(rid,addDays(t,-6),t),all=focusMin(rid);return `<p class="r18-fstats" aria-label="زمان تمرکز ثبت‌شده">⏱ زمان تمرکز این روتین — امروز: <b>${toFa(a)}</b>، هفت روز اخیر: <b>${toFa(w)}</b>، همه: <b>${toFa(all)}</b> دقیقه</p>`;}
  function r18BreakModal(){return `<div class="modal-overlay" data-action="close-backdrop"><div class="modal focus-modal r18-break" role="dialog" aria-modal="true" aria-label="استراحت کوتاه"><div class="modal-head"><div><span class="eyebrow-chip">☕ پومودورو</span><h3>استراحت کوتاه</h3></div><button class="icon-btn" data-action="close-modal" aria-label="بستن">${icon('close')}</button></div><div class="modal-body focus-body"><p class="focus-intro">از صفحه دور شو، کمی آب بخور و بدنت را کش بده.</p><div class="focus-ring"><div class="focus-ring-inner"><span>تا جلسهٔ بعد</span><strong id="r18BreakCount" dir="ltr">${r18BreakLabel()}</strong><small>استراحت ثبت نمی‌شود</small></div></div><div class="focus-actions"><button class="btn btn-primary" data-action="r18-break-end">${icon('play')} جلسهٔ بعد</button></div></div></div></div>`;}
  // --- group challenges (account needed; members share only a 0/1 day string + a display name) ---
  let chState={loaded:0,list:[],busy:false,err:'',code:''};
  try{const c=JSON.parse(localStorage.getItem('peyvaste_ch_cache')||'null');if(c&&Array.isArray(c.list))chState.list=c.list;}catch(e){}
  async function chApi(path,body){const a=syncAuth();if(!a)throw Object.assign(new Error('auth'),{status:401});const r=await fetch('/api/challenge'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.token},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'http'),{status:r.status,code:j.error});return j;}
  function chDone(r){const c=r.challenge;if(!c)return '';const n=Math.min(c.days,r18Days(c.start,todayKey())+1);let s='';for(let i=0;i<n;i++)s+=dayActive(r,addDays(c.start,i))?'1':'0';return s;}
  let chT=0,chLast={};
  function chPushSoon(){clearTimeout(chT);chT=setTimeout(chPush,2500);}
  async function chPush(){if(!navigator.onLine||!syncAuth())return;let changed=false;for(const r of db.routines){const c=r.challenge;if(!c)continue;const d=chDone(r),sig=c.code+'|'+d;if(chLast[c.code]===sig)continue;try{await chApi('/progress',{code:c.code,done:d});chLast[c.code]=sig;changed=true;}catch(e){if(e.status===404){delete r.challenge;persist();}}}if(changed&&window.PeyvasteR18?.isOpen?.('challenge'))chLoad(true);}
  async function chLoad(force){if(chState.busy||!syncAuth()||!navigator.onLine)return chState;if(!force&&Date.now()-chState.loaded<60000)return chState;chState.busy=true;try{const j=await chApi('');chState.list=j.challenges||[];chState.err='';
      const codes=new Set(chState.list.map(x=>x.code));let drop=false;for(const r of db.routines)if(r.challenge&&!codes.has(r.challenge.code)){delete r.challenge;drop=true;}if(drop)persist();
      try{localStorage.setItem('peyvaste_ch_cache',JSON.stringify({list:chState.list}));}catch(e){}}catch(e){chState.err=e.status===401?'':'اتصال به سرور ممکن نشد.';}chState.loaded=Date.now();chState.busy=false;window.PeyvasteR18?.refresh?.();return chState;}
  // --- notification «انجام شد» ticks: the service worker queues them in IndexedDB; applied here ---
  function r18Drain(){if(!window.indexedDB)return;let rq;try{rq=indexedDB.open('peyvaste_q',1);}catch(e){return;}rq.onupgradeneeded=()=>{try{rq.result.createObjectStore('ticks',{keyPath:'id'});}catch(e){}};rq.onerror=()=>{};
    rq.onsuccess=()=>{const d=rq.result;let tx;try{tx=d.transaction('ticks','readwrite');}catch(e){d.close();return;}const st=tx.objectStore('ticks'),g=st.getAll();let list=[];g.onsuccess=()=>{list=g.result||[];if(list.length)st.clear();};tx.oncomplete=()=>{d.close();if(list.length)r18ApplyTicks(list);};tx.onerror=()=>d.close();};}
  function r18ApplyTicks(list){const names=[],t=todayKey();for(const x of list){const r=db.routines.find(y=>y.id===x.rid),k=r18Ok(x.day)&&x.day<=t?x.day:t;if(!r||r18Days(k,t)>2)continue;const hs=scheduledHabits(r,k);if(!hs.length)continue;const e=entryForWrite(k,r.id);if(x.kind==='mini')e.mini=true;else if(x.hid&&hs.some(h=>h.id===x.hid))e.done[x.hid]=true;else hs.forEach(h=>{e.done[h.id]=true;});names.push(`${r.emoji} ${r.name}`);}
    if(names.length){persist();render();showToast(`از اعلان ثبت شد: ${names.join('، ')} ✓`);}}
  // --- lazy module (modals: goals, builder, challenges, journal list, achievement card) ---
  let r18P=null;
  function loadR18(){if(window.PeyvasteR18)return Promise.resolve(window.PeyvasteR18);if(r18P)return r18P;r18P=new Promise(res=>{const sc=document.createElement('script');sc.src='./r18.js?v=8.6.10-r18-1';sc.onload=()=>res(window.PeyvasteR18||null);sc.onerror=()=>{r18P=null;res(null);};document.head.appendChild(sc);});return r18P;}
  function r18Api(){return {get db(){return db;},get ui(){return ui;},persist,render,esc,icon,toFa,toast:showToast,todayKey,addDays,dayIndex,dateFromKey,jal,jdate,R16_MONTHS,r16Fa,uid,setActive,activeRoutines,scheduledHabits,dayActive,countDone,summaryForDate,activeStats,routineEnded,syncAuth,chApi,chLoad,chState,chDone,chPush,jEntry,R18_MOODS,r18Days,r18GoalPct,r18WeekData,focusMin,TEMPLATES,lookPrefs,bgPresets,lookImg,lookUrl,lookLoadImgs,appLogo,art,garden,gardenTier,monthReportData,haptic:k=>{try{haptic(k||'light');}catch(e){}},go:(tab)=>{ui.modal=null;ui.tab=tab;ui.date=todayKey();render();}};}
  async function r18Open(m,el){const R=await loadR18();if(!R){showToast('بارگذاری این بخش ممکن نشد؛ اتصال را بررسی کن.');return;}R.open(r18Api(),m,el?{...el.dataset}:{});}
  function r18YhMode(){return r18LS('peyvaste_yh_mode')==='mood'?'mood':'done';}
  function r18RoutinesCard(){if(!moreOn())return '';return `<section class="card card-pad r18-rcard" aria-label="سازندهٔ روتین و چالش گروهی"><div class="section-head"><div><h3>✨ ساختن و همراهی</h3><p class="helper">از یک هدف ساده چند روتین کوچک بساز، یا با دوستانت یک چالش گروهی راه بینداز.</p></div></div><div class="r18-rcard-btns"><button type="button" class="btn btn-primary btn-mini" data-action="r18-open" data-m="builder">✨ سازندهٔ هوشمند روتین</button><button type="button" class="btn btn-soft btn-mini" data-action="r18-open" data-m="challenge">🏆 چالش‌های گروهی${chState.list.length?` (${toFa(chState.list.length)})`:''}</button><button type="button" class="btn btn-soft btn-mini" data-action="r18-open" data-m="goals">🎯 شمارش معکوس</button></div></section>`;}
  // ===================== 8.6.11 (r19): rest days, travel mode, quick tick, routine chains, tick-time chart, accessibility, «سال من», custom reminders, daily quotes =====================
  // Data (all additive and synced; newer `at` wins per item): db.plannedRest{day:{all,ids[],at,del}}, db.travel[{id,from,to,title,at,del}], db.rset{rid:{ess,rem[HH:MM],hrem{hid:HH:MM},at}}.
  const R19_HM=/^([01]\d|2[0-3]):[0-5]\d$/;
  function rset(id){const m=db.rset;const s=m&&typeof m==='object'&&!Array.isArray(m)?m[id]:null;return s&&typeof s==='object'?s:{};}
  function rsetPut(id,patch){if(!db.rset||typeof db.rset!=='object'||Array.isArray(db.rset))db.rset={};const n={...rset(id),...patch,at:Date.now()};for(const k of Object.keys(n))if(n[k]===undefined)delete n[k];db.rset[id]=n;persist();}
  function r19Ess(r){return !!rset(r.id).ess;}
  function r19Rest(k){const p=db.plannedRest&&typeof db.plannedRest==='object'?db.plannedRest[k]:null;return p&&!p.del&&(p.all||(p.ids||[]).length)?p:null;}
  function r19Trip(k){return (Array.isArray(db.travel)?db.travel:[]).find(t=>t&&!t.del&&t.from<=k&&k<=t.to)||null;}
  function r19Paused(r,k){return !!r19Trip(k)&&!r19Ess(r);}
  function r19RestFor(r,k){const p=r19Rest(k);return !!p&&(p.all||(p.ids||[]).includes(r.id));}
  function r19DayMark(k){const p=r19Rest(k),t=r19Trip(k);return t?{cls:'r19-trip',em:'✈️',label:'حالت سفر'}:p?{cls:'r19-pr',em:'🛌',label:p.all?'استراحت برنامه‌ریزی‌شده':'استراحت برای بعضی روتین‌ها'}:null;}
  function r19DayBanner(){const k=ui.date,t=r19Trip(k),p=r19Rest(k);if(!t&&!p)return '';
    if(t){const n=activeRoutines().filter(r=>!r19Ess(r)).length;return `<section class="r19-banner r19-banner-trip" role="note"><span aria-hidden="true">✈️</span><div><b>حالت سفر${t.title?' · '+esc(t.title):''}</b><small>تا ${esc(jdate(t.to))} فقط روتین‌های «ضروری» نمایش داده و شمرده می‌شوند${n?`؛ ${toFa(n)} روتین دیگر متوقف است و زنجیره‌اش نمی‌شکند`:''}.</small></div><button type="button" class="btn btn-soft btn-mini" data-action="r19-open" data-m="travel">ویرایش</button></section>`;}
    return `<section class="r19-banner r19-banner-rest" role="note"><span aria-hidden="true">🛌</span><div><b>${p.all?'امروز روز استراحت برنامه‌ریزی‌شده است':'استراحت برنامه‌ریزی‌شده برای بعضی روتین‌ها'}</b><small>زنجیره‌ها نمی‌شکنند؛ اگر دلت خواست، هر کاری اختیاری است.</small></div><button type="button" class="btn btn-soft btn-mini" data-action="r19-open" data-m="rest">ویرایش</button></section>`;}
  function r19HMfa(s){return r16Fa(s);}
  function r19RoutineLine(r){const s=rset(r.id),out=[];const rem=(Array.isArray(s.rem)?s.rem:[]).filter(x=>R19_HM.test(x)),hn=Object.values(s.hrem||{}).filter(x=>R19_HM.test(x)).length;
    if(r19RestFor(r,ui.date))out.push(`<span class="r19-chip">🛌 استراحت برنامه‌ریزی‌شده</span>`);
    if(r19Ess(r)&&r19Trip(ui.date))out.push(`<span class="r19-chip">⭐ ضروری</span>`);
    if(rem.length||hn)out.push(`<button type="button" class="r19-chip r19-chip-btn" data-action="r19-open" data-m="remind" data-id="${esc(r.id)}" aria-label="یادآورهای ${esc(r.name)}">⏰ ${rem.map(x=>`<b dir="ltr">${r19HMfa(x)}</b>`).join(' · ')}${hn?`${rem.length?' + ':''}${toFa(hn)} قدم`:''}</button>`);
    return out.length?`<p class="r19-rline">${out.join('')}</p>`:'';}
  function r19RoutinesCard(){const t=todayKey(),up=Object.entries(db.plannedRest||{}).filter(([k,v])=>k>=t&&v&&!v.del&&(v.all||(v.ids||[]).length)).length,trip=(Array.isArray(db.travel)?db.travel:[]).filter(x=>x&&!x.del&&x.to>=t).length,rem=Object.values(db.rset||{}).filter(s=>s&&((s.rem||[]).length||Object.keys(s.hrem||{}).length)).length;
    return `<section class="card card-pad r19-rcard" aria-label="استراحت، سفر و یادآورها"><div class="section-head"><div><h3>🗓️ استراحت، سفر و یادآورها</h3><p class="helper">روز استراحت و سفر را از قبل بچین تا زنجیره‌ها نشکنند؛ برای هر روتین یا هر قدم، ساعت یادآور دلخواه بگذار.</p></div></div>
      <div class="r18-rcard-btns"><button type="button" class="btn btn-soft btn-mini" data-action="r19-open" data-m="rest">🛌 روزهای استراحت${up?` (${toFa(up)})`:''}</button><button type="button" class="btn btn-soft btn-mini" data-action="r19-open" data-m="travel">✈️ حالت سفر${trip?` (${toFa(trip)})`:''}</button><button type="button" class="btn btn-soft btn-mini" data-action="r19-open" data-m="remind">⏰ یادآور و ساعت انجام${rem?` (${toFa(rem)})`:''}</button><button type="button" class="btn btn-soft btn-mini" data-action="r19-open" data-m="quickhelp">⚡ تیک سریع آیفون</button></div></section>`;}
  // --- custom reminders (H): per routine (up to 3 times) and per step (one time each); exposed to extras.js ---
  function r19Reminders(k){k=k||todayKey();const out=[];for(const r of activeRoutines()){if(routineEnded(r,k)||k<r.createdAt)continue;const hs=scheduledHabits(r,k);if(!hs.length)continue;const s=rset(r.id),e=getEntry(k,r.id),all=hs.every(h=>e.done?.[h.id])||!!e.mini;
      (Array.isArray(s.rem)?s.rem:[]).slice(0,3).forEach((t,i)=>{if(!R19_HM.test(t))return;const left=hs.filter(h=>!e.done?.[h.id]).length;out.push({k:`c:${r.id}:${i}`,rid:r.id,hid:'',time:t,title:`${r.emoji||'⏰'} ${r.name}`,body:left&&left<hs.length?`${toFa(left)} قدم دیگر مانده؛ یک ضربه کافی است.`:r.mini?`وقتش رسید. روز سختی است؟ نسخهٔ کوچکش هم کافی است: ${r.mini}`:'وقتش رسید؛ یک قدم کوچک کافی است.',mini:r.mini||'',done:all});});
      for(const [hid,t] of Object.entries(s.hrem||{})){const h=hs.find(x=>x.id===hid);if(!h||!R19_HM.test(t))continue;out.push({k:`c:${r.id}:h:${hid}`,rid:r.id,hid,time:t,title:`${h.emoji||'⏰'} ${h.name}`,body:`از «${r.name}» — وقت این قدم است.`,mini:'',done:!!e.done?.[hid]||!!e.mini});}}
    return out;}
  function r19NextAfter(id){const k=todayKey();const y=activeRoutines().find(x=>x.afterId===id&&!routineEnded(x,k)&&scheduledHabits(x,k).length&&!dayActive(x,k));return y?{rid:y.id,name:`${y.emoji||''} ${y.name}`.trim(),mini:y.mini||''}:null;}
  // --- routine chains (B): when X is done, Y (set to «بعد از X») gets a nudge ---
  let r19DepSeen=null,r19DepT=0;
  function r19DepCheck(){try{if(!moreOn())return;const k=todayKey(),act=new Set(activeRoutines().filter(r=>dayActive(r,k)).map(r=>r.id)),prev=r19DepSeen;r19DepSeen={k,act};if(!prev||prev.k!==k)return;
    for(const id of act){if(prev.act.has(id))continue;const n=r19NextAfter(id);if(n){r19DepNudge(db.routines.find(x=>x.id===id),db.routines.find(x=>x.id===n.rid));return;}}}catch(e){}}
  async function r19DepNudge(x,y){if(!x||!y)return;const title=`✨ حالا نوبت ${y.emoji||''} ${y.name}`,body=`«${x.name}» انجام شد؛ قرار بود بعدش این را انجام دهی.`;
    if(document.hidden&&'Notification' in window&&Notification.permission==='granted'){try{const reg=await navigator.serviceWorker?.ready;const opt={body,tag:'pv-dep-'+y.id,lang:'fa',dir:'rtl',icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',data:{url:'./?quick='+encodeURIComponent(y.id),rid:y.id,day:todayKey(),name:y.name},actions:[{action:'done',title:'✓ انجام شد'}]};if(reg&&reg.showNotification){await reg.showNotification(title,opt);return;}}catch(e){}}
    document.querySelector('.r19-dep')?.remove();const el=document.createElement('div');el.className='r19-dep';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
    el.innerHTML=`<span aria-hidden="true">${esc(y.emoji||'✨')}</span><div><b>${esc(title)}</b><small>${esc(body)}</small></div><button type="button" class="btn btn-primary btn-mini" data-r19-dep="go">شروع</button><button type="button" class="icon-btn" data-r19-dep="x" aria-label="بستن">${icon('close')}</button>`;
    document.body.appendChild(el);const close=()=>{clearTimeout(r19DepT);el.remove();};el.addEventListener('click',e=>{const b=e.target.closest('[data-r19-dep]');if(!b)return;close();if(b.dataset.r19Dep==='go')r19QuickOpen(y.id,'');});clearTimeout(r19DepT);r19DepT=setTimeout(close,12000);try{haptic('light');}catch(e){}}
  // --- quick tick (A): ?quick=<routineId>|next [&h=<stepId>] [&tick=1] opens a one-tap sheet; nothing is ticked unless tick=1 is in the link ---
  function r19QuickTarget(q){const k=todayKey();if(q==='next'){const n=r18Queue()[0];return n?n.r.id:'';}const r=db.routines.find(x=>x.id===q);return r&&isActive(r.id)?r.id:'';}
  function r19QuickOpen(q,h,tick){if(ui.deck)closeTaskDeck?.();ui.tab='today';ui.date=todayKey();ui.quickRid=r19QuickTarget(q);ui.quickNext=q==='next';ui.quickHid=h||'';ui.modal='quick';
    if(tick&&ui.quickRid){const r=db.routines.find(x=>x.id===ui.quickRid),k=todayKey(),e=getEntry(k,r.id),hs=scheduledHabits(r,k),h0=(h&&hs.find(x=>x.id===h&&!e.done?.[x.id]))||hs.find(x=>!e.done?.[x.id]);if(h0){entryForWrite(k,r.id).done[h0.id]=true;persist();ui.quickUndo={rid:r.id,hid:h0.id};haptic('check');}}
    render();requestAnimationFrame(()=>document.querySelector('.r16-quick .r19-q-big,.r16-quick [data-action=quick-toggle]:not(.done)')?.focus({preventScroll:true}));}
  function r19QuickNextStep(rid){const r=db.routines.find(x=>x.id===rid);if(!r)return null;const k=todayKey(),e=getEntry(k,rid),hs=scheduledHabits(r,k);return (ui.quickHid&&hs.find(x=>x.id===ui.quickHid&&!e.done?.[x.id]))||hs.find(x=>!e.done?.[x.id])||null;}
  // --- tick-time chart (C): first-step minute per day (logs[k][rid].t), last 120 days ---
  function r19Times(rid){const out=[],t=todayKey(),since=addDays(t,-120);for(const [k,b] of Object.entries(db.logs||{})){if(k<since||k>t)continue;const e=b&&b[rid];if(e&&typeof e.t==='number'&&e.t>=0&&e.t<1440)out.push(e.t);}return out;}
  function r19Suggest(xs){if(xs.length<5)return null;let best=null;for(let s=0;s<1440;s+=15){const w=xs.filter(m=>m>=s&&m<s+90);if(!best||w.length>best.w.length)best={s,w};}const w=best.w.slice().sort((a,b)=>a-b),med=w[Math.floor(w.length/2)];let m=Math.round((med-15)/5)*5;m=(m+1440)%1440;return {min:m,hm:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),share:Math.round(100*w.length/xs.length),n:xs.length};}
  // --- Nowruz surfacing for «سال من» (G) ---
  function r19YearBanner(){if(!moreOn()||ui.date!==todayKey())return '';const j=jal(todayKey());if(!((j.m===12&&j.d>=20)||(j.m===1&&j.d<=13)))return '';const id='y'+(j.m===12?j.y:j.y-1);if(r18LS('peyvaste_year_x')===id)return '';
    return `<section class="r18-season r19-year-banner" aria-label="سال من"><span class="r18-season-em" aria-hidden="true">🌟</span><div class="r18-season-txt"><strong>«سال من» آماده است</strong><small>مرور یک سال پیوستگی: آمار، بهترین زنجیره‌ها، روتین‌های برتر و بهترین روزها؛ با کارت قابل اشتراک.</small><div class="r18-season-btns"><button type="button" class="btn btn-primary btn-mini" data-action="r19-open" data-m="year">🌟 دیدن سال من</button></div></div><button type="button" class="icon-btn r18-season-x" data-action="r19-year-x" data-value="${id}" aria-label="بستن">${icon('close')}</button></section>`;}
  // --- accessibility (F) ---
  function r19A11y(){return db.preferences.a11y===true;}
  function r19ApplyA11y(){const d=document.documentElement;d.dataset.a11y=r19A11y()?'on':'off';d.dataset.contrast=(db.preferences.hiContrast===true||r19A11y())?'high':'normal';if(r19A11y())d.dataset.reduceMotion='true';}
  function r19A11yFix(root){try{(root||document).querySelectorAll('button:not([aria-label]),a:not([aria-label])').forEach(b=>{if(b.textContent.trim())return;const t=b.getAttribute('title');if(t)b.setAttribute('aria-label',t);});(root||document).querySelectorAll('svg:not([aria-hidden])').forEach(s=>{if(!s.closest('[role=img]')&&!s.getAttribute('aria-label'))s.setAttribute('aria-hidden','true');});}catch(e){}}
  function r19A11yCard(){const on=r19A11y(),hc=db.preferences.hiContrast===true,rm=!!db.preferences.reduceMotion;
    return `<section class="card card-pad r19-a11y" id="r19A11y" aria-labelledby="r19A11yT"><div class="section-head"><div><h3 id="r19A11yT">♿ دسترس‌پذیری</h3><p class="helper">برای چشم‌های خسته، صفحه‌خوان‌ها و کسانی که حرکت زیاد اذیتشان می‌کند.</p></div></div>
      <div class="appearance-setting"><strong>حالت دسترس‌پذیری</strong><p class="helper">یک‌جا: نوشتهٔ درشت‌تر، کنتراست بالا، بدون پویانمایی، دکمه‌های بزرگ‌تر و حلقهٔ فوکوس پررنگ.</p><div class="appearance-options"><button type="button" class="size-option ${on?'selected':''}" data-action="r19-a11y" aria-pressed="${on}">${on?'روشن است · خاموش کن':'خاموش است · روشن کن'}</button></div></div>
      <div class="appearance-setting"><strong>کنتراست بالا</strong><div class="appearance-options"><button type="button" class="size-option ${hc||on?'selected':''}" data-action="r19-contrast" aria-pressed="${hc||on}" ${on?'disabled':''}>${hc||on?'روشن':'خاموش'}</button></div></div>
      <div class="appearance-setting"><strong>کاهش حرکت</strong><div class="appearance-options"><button type="button" class="size-option ${rm||on?'selected':''}" data-action="r19-motion" aria-pressed="${rm||on}" ${on?'disabled':''}>${rm||on?'روشن':'خاموش'}</button></div></div>
      <div class="appearance-setting"><strong>اندازهٔ نوشته</strong><div class="appearance-options" role="group" aria-label="اندازهٔ نوشته">${[['normal','استاندارد'],['large','درشت'],['xlarge','خیلی درشت'],['xxlarge','بسیار درشت']].map(([v,l])=>`<button type="button" class="size-option ${db.preferences.textSize===v?'selected':''}" data-action="text-size" data-value="${v}" aria-pressed="${db.preferences.textSize===v}">${l}</button>`).join('')}</div></div></section>`;}
  // --- daily quotes (I): lazy bank quotes-r19.js; 3 per day, deterministic, never the same trio twice in a cycle ---
  let r19QP=null,r19QIdx=0,r19QDay='';
  function r19QuotesOn(){return db.preferences.quotes!==false;}
  function loadQuotes(){if(window.PeyvasteQuotes)return Promise.resolve(window.PeyvasteQuotes);if(r19QP)return r19QP;r19QP=new Promise(res=>{const sc=document.createElement('script');sc.src='./quotes-r19.js?v=8.6.11-r20-1';sc.onload=()=>res(window.PeyvasteQuotes||null);sc.onerror=()=>{r19QP=null;res(null);};document.head.appendChild(sc);});return r19QP;}
  function r19DayNo(k){return Math.floor(dateFromKey(k).getTime()/86400000+0.5);}
  function r19Gcd(a,b){while(b){[a,b]=[b,a%b];}return a;}
  function r19Pick(k){const Q=window.PeyvasteQuotes;if(!Q||!Q.length)return [];const N=Q.length;let P=Math.floor(N*0.618)|1;while(r19Gcd(P,N)!==1)P++;const d=r19DayNo(k);return [0,1,2].map(i=>Q[(((d*3+i)%N)*P)%N]);}
  function r19QuoteInner(){const qs=r19Pick(todayKey());if(!qs.length)return `<div class="r19-q-load" aria-busy="true">در حال آوردن نقل‌قول‌های امروز…</div>`;const i=Math.max(0,Math.min(2,r19QIdx)),q=qs[i];
    return `<figure class="r19-q-fig" aria-roledescription="نقل‌قول" aria-label="نقل‌قول ${toFa(i+1)} از ۳">
        <blockquote class="r19-q-orig" lang="${esc(q.l)}" dir="${q.d||'auto'}">${esc(q.o).replace(/\n/g,'<br>')}</blockquote>
        ${q.f?`<p class="r19-q-fa" lang="fa" dir="rtl">${esc(q.f).replace(/\n/g,'<br>')}</p>`:''}
        <figcaption class="r19-q-src"><b>${esc(q.a)}</b>${q.s?` · <cite>${esc(q.s)}</cite>`:''}${q.t?`<small> · ترجمه: ${esc(q.t)}</small>`:''}</figcaption></figure>
      <div class="r19-q-nav"><button type="button" class="icon-btn" data-action="r19-q" data-v="-1" aria-label="نقل‌قول قبلی">${icon('arrow')}</button><span class="r19-q-dots" role="tablist" aria-label="سه نقل‌قول امروز">${[0,1,2].map(n=>`<button type="button" role="tab" class="r19-q-dot ${n===i?'on':''}" data-action="r19-q" data-to="${n}" aria-selected="${n===i}" aria-label="نقل‌قول ${toFa(n+1)}"></button>`).join('')}</span><button type="button" class="icon-btn" data-action="r19-q" data-v="1" aria-label="نقل‌قول بعدی">${icon('back')}</button><span class="r19-q-sp"></span><button type="button" class="btn btn-soft btn-mini" data-action="r19-q-copy">📋 کپی</button><button type="button" class="btn btn-soft btn-mini" data-action="r19-q-share">↗ اشتراک</button></div>`;}
  function r19QuoteCard(){if(!r19QuotesOn()||ui.date!==todayKey())return '';const k=todayKey();if(r19QDay!==k){r19QDay=k;r19QIdx=0;}const open=db.preferences.quotesOpen!==false;
    if(!window.PeyvasteQuotes)loadQuotes().then(Q=>{const b=document.querySelector('#r19Quote .r19-q-body');if(Q&&b){b.innerHTML=r19QuoteInner();r19A11yFix(b);}});
    return `<section class="card r19-quote ${open?'open':'closed'}" id="r19Quote" aria-label="نقل‌قول‌های امروز"><div class="r19-q-head"><span class="r19-q-mark" aria-hidden="true">❝</span><h3>سه سخن برای امروز</h3><button type="button" class="icon-btn r19-q-toggle" data-action="r19-q-fold" aria-expanded="${open}" aria-controls="r19QBody" aria-label="${open?'جمع کردن':'باز کردن'} نقل‌قول‌ها">${icon(open?'close':'plus')}</button></div>${open?`<div class="r19-q-body" id="r19QBody">${r19QuoteInner()}</div>`:''}</section>`;}
  function r19QuoteText(){const q=r19Pick(todayKey())[r19QIdx]||null;if(!q)return '';return `${q.o}${q.f?'\n\n'+q.f:''}\n— ${q.a}${q.s?' · '+q.s:''}${q.t?' (ترجمه: '+q.t+')':''}\n\nپیوسته`;}
  function r19QPaint(){const b=document.querySelector('#r19Quote .r19-q-body');if(b){b.innerHTML=r19QuoteInner();r19A11yFix(b);}}
  function r19QSwipe(){const card=document.querySelector('#r19Quote .r19-q-body');if(!card||card.dataset.sw)return;card.dataset.sw='1';let sx=0,sy=0,on=false;
    card.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;on=true;},{passive:true});
    card.addEventListener('touchend',e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy)*1.3)return;e.stopPropagation();/* RTL: swipe right -> next */r19QIdx=(r19QIdx+(dx>0?1:-1)+3)%3;r19QPaint();},{passive:true});}
  // --- lazy sheets (rest, travel, remind+chart, year, quick help) ---
  let r19P=null;
  function loadR19(){if(window.PeyvasteR19)return Promise.resolve(window.PeyvasteR19);if(r19P)return r19P;r19P=new Promise(res=>{const sc=document.createElement('script');sc.src='./r19.js?v=8.6.11-r20-1';sc.onload=()=>res(window.PeyvasteR19||null);sc.onerror=()=>{r19P=null;res(null);};document.head.appendChild(sc);});return r19P;}
  function r19Api(){const o=r19ApiBase();Object.defineProperty(o,'db',{get:()=>db,enumerable:true});Object.defineProperty(o,'ui',{get:()=>ui,enumerable:true});return o;}
  function r19ApiBase(){return {...r18Api(),rset,rsetPut,r19Rest,r19Trip,r19Ess,r19Times,r19Suggest,R19_HM,kind,levelFor,getEntry,isActive,r16HM,usualTime,loadExtras,jEntry,focusMin,streakInfo:r=>{try{return typeof routineStreak==='function'?routineStreak(r):null;}catch(e){return null;}}};}
  async function r19Open(m,el){const R=await loadR19();if(!R){showToast('بارگذاری این بخش ممکن نشد؛ اتصال را بررسی کن.');return;}R.open(r19Api(),m,el?{...el.dataset}:{});}
  function applyAppearance(){
    try{ window.PeyvasteIcons&&window.PeyvasteIcons.apply(db.preferences.appIcon); }catch(e){}
document.documentElement.dataset.reduceMotion=String(!!db.preferences.reduceMotion);r19ApplyA11y();
    document.documentElement.style.setProperty('--text-scale',String(TEXT_SIZES[db.preferences.textSize]));
    document.documentElement.style.setProperty('--ui-scale',String(UI_SIZES[db.preferences.uiSize]));
    document.documentElement.style.setProperty('--display-scale',String(DISPLAY_SCALES[db.preferences.displayScale]||1));document.documentElement.dataset.displayScale=db.preferences.displayScale||'normal';
    document.documentElement.dataset.theme=db.preferences.theme;
    try{ document.documentElement.dataset.material=deckMaterial(); }catch(e){}
    const dark=themeIsDark();
    document.documentElement.dataset.themeMode=themeTimeOn()?'time':db.preferences.theme;
    document.documentElement.dataset.appearance=dark?'night':'day';
    scheduleThemeTime();
    if(window.PeyvasteNative?.enabled){
      const style=dark?'DARK':'LIGHT';
      if(window.PeyvasteNative.barStyle!==style){window.PeyvasteNative.barStyle=style;window.Capacitor.Plugins.SystemBars.setStyle({style}).catch(console.warn);}
    }
    document.documentElement.dataset.accent=db.preferences.accent;
    syncWorld();
    if(typeof syncDeckTone==='function') syncDeckTone();
    try{ applyLook(); }catch(e){ console.warn(e); }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#f8f6f0');
  }
  let ui={tab:'today',routineId:db.routines.some(r=>r.id===db.lastRoutineId)?db.lastRoutineId:db.routines[0].id,historyScope:'all',date:todayKey(),modal:null,draft:null,templateId:null,libraryFilter:'همه',notice:null,focusRoutineId:db.routines[0].id,focusHabitId:'',focusMinutes:25,gardenRoutineId:null,mascotMessage:null,reportDays:30,deck:false,datedEditId:''};
  let historyView=null, datedSaving=false, datedNotice='';
  let deckMemory={key:'',neighbor:'',index:0};
  let deckScroll=0, deckAudio=null, deckAudioUnlocked=false, deckFocusSelector='', deckNeedsFocus=false, deckDrag=null, deckSwallowClick=false, deckSwallowUntil=0, deckSwallowReason='';
  const wheel={offset:0,plan:0,noted:0,mode:'idle',token:0,raf:0,lastCue:0,originKey:'',focusSel:'',chimed:false};
  let installPrompt=null,toastTimeout=null;
  function persist(){r16Ver++;r16Track();try{db.lastRoutineId=ui.routineId;localStorage.setItem(KEY,JSON.stringify(db));window.PeyvasteNative?.sync(db);try{window.PeyvasteSync?.changed();}catch(e){}}catch(e){showToast('ذخیره انجام نشد؛ فضای ذخیره مرورگر را بررسی کن.');}trackDone();r19DepCheck();if(db.routines.some(r=>r.buddyCode))buddyPushSoon();if(db.routines.some(r=>r.challenge))chPushSoon();}
  // 8.6.0: remember (on this device only) the time of day routine tasks get done, so reminders can default to it.
  let doneMark=null;
  function trackDone(){try{const k=todayKey(),n=summaryForDate(k).done;if(doneMark&&doneMark.k===k&&n>doneMark.n){const d=new Date(),a=JSON.parse(localStorage.getItem('peyvaste_done_times_v1')||'[]');a.push({d:k,m:d.getHours()*60+d.getMinutes()});localStorage.setItem('peyvaste_done_times_v1',JSON.stringify(a.slice(-120)));}doneMark={k,n};window.PeyvasteExtras?.stateChanged();}catch(e){}}
  // 8.6.0: report / reminders / export live in a lazily loaded module.
  let extrasP=null;
  function loadExtras(){
    if(window.PeyvasteExtras) return Promise.resolve(window.PeyvasteExtras);
    if(extrasP) return extrasP;
    extrasP=new Promise(res=>{
      if(!document.querySelector('link[data-extras]')){const l=document.createElement('link');l.rel='stylesheet';l.href='./extras.css?v=8.6.8-r16-1';l.dataset.extras='1';document.head.appendChild(l);}
      const sc=document.createElement('script');sc.src='./extras.js?v=8.6.11-r20-1';sc.onload=()=>res(window.PeyvasteExtras||null);sc.onerror=()=>{extrasP=null;res(null);};document.head.appendChild(sc);
    });
    return extrasP;
  }
  window.PeyvasteExtrasLoad=loadExtras;
  function routine(){return db.routines.find(r=>r.id===ui.routineId)||db.routines[0];}
  function getEntry(key=ui.date,id=ui.routineId){return db.logs[key]?.[id]||{level:null,done:{},notes:''};}
  function entryForWrite(key=ui.date,id=ui.routineId){
    db.logs[key]??={}; db.logs[key][id]??={level:null,done:{},notes:''}; return db.logs[key][id];
  }
  // 8.6.11 (r19) D/E: planned rest days (db.plannedRest[key]={all,ids}) and travel mode (db.travel=[{from,to,del}]; only routines marked «ضروری» (db.rset[rid].ess) count) are rest days, so streaks never break.
  function plannedRestOn(r,key){return r19RestFor(r,key)||r19Paused(r,key);}
  function kind(r,key){ return plannedRestOn(r,key)?'rest':(r.schedule?.[String(dateFromKey(key).getDay())]||'full'); }
  function levelFor(r,key){return getEntry(key,r.id).level || (kind(r,key)==='light'?'normal':'great');}
  function daysSinceStart(key){return Math.max(0,Math.floor((dateFromKey(key)-dateFromKey(db.createdAt))/86400000));}
  function weekPhase(key,r){return Math.min(3,Math.max(0,Math.floor((dateFromKey(key)-dateFromKey(r?.createdAt||db.createdAt))/86400000/7)));}
  const PHASES=[
    {title:'شروع آرام',work:'۶۰ تا ۹۰ دقیقه',subtitle:'فقط عادت به شروع',desc:'۱۰ دقیقه ورزش، ۱۰ دقیقه مطالعه، ۳ دقیقه مراقبه'},
    {title:'ساخت ریتم',work:'۲ ساعت',subtitle:'کم‌کم پایدارتر می‌شوی',desc:'۲۰ دقیقه ورزش، ۱۵ دقیقه مطالعه، ۵ دقیقه مراقبه'},
    {title:'افزایش تمرکز',work:'۳ ساعت',subtitle:'جای پای عادت محکم‌تر می‌شود',desc:'۳۰ دقیقه ورزش، ۲۰ دقیقه مطالعه، ۱۰ دقیقه مراقبه'},
    {title:'روتین کامل',work:'۳ تا ۴ ساعت',subtitle:'قابل حفظ، نه بی‌نقص',desc:'۳۰ دقیقه ورزش، ۳۰ دقیقه مطالعه، ۱۰ دقیقه مراقبه'}
  ];
  function targetFor(h,r,key,level){
    if(!r.isStarter) return h.targets?.[level]||'-';
    const i=weekPhase(key,r);
    const plans={
      work:{great:['۷۵ دقیقه','۲ ساعت','۳ ساعت','۳ ساعت و ۴۵ دقیقه'],normal:['۳۰ دقیقه','۶۰ دقیقه','۹۰ دقیقه','۹۰ دقیقه'],hard:['۱۵ دقیقه','۱۵ دقیقه','۱۵ دقیقه','۱۵ دقیقه']},
      sport:{great:['۱۰ دقیقه','۲۰ دقیقه','۳۰ دقیقه','۳۰ دقیقه'],normal:['۵ دقیقه','۱۰ دقیقه','۱۵ دقیقه','۱۵ دقیقه'],hard:['۵ دقیقه','۵ دقیقه','۵ دقیقه','۵ دقیقه']},
      study:{great:['۱۰ دقیقه','۱۵ دقیقه','۲۰ دقیقه','۳۰ دقیقه'],normal:['۵ دقیقه','۱۰ دقیقه','۱۰ دقیقه','۱۰ دقیقه'],hard:['۲ صفحه','۲ صفحه','۲ صفحه','۲ صفحه']},
      meditate:{great:['۳ دقیقه','۵ دقیقه','۱۰ دقیقه','۱۰ دقیقه'],normal:['۲ دقیقه','۳ دقیقه','۵ دقیقه','۵ دقیقه'],hard:['۲ دقیقه','۲ دقیقه','۲ دقیقه','۲ دقیقه']},
      review:{great:['۵ دقیقه','۵ دقیقه','۵ دقیقه','۵ دقیقه'],normal:['۳ دقیقه','۳ دقیقه','۳ دقیقه','۳ دقیقه'],hard:['۱ دقیقه','۱ دقیقه','۱ دقیقه','۱ دقیقه']}
    };
    return plans[h.id]?.[level]?.[i]||h.targets?.[level]||'-';
  }
  function normHabitDays(h){
    if(!h||typeof h!=='object')return h;
    if(!Array.isArray(h.days)){delete h.days;return h;}
    const d=[...new Set(h.days.map(Number).filter(x=>Number.isInteger(x)&&x>=0&&x<=6))].sort((a,b)=>a-b);
    if(!d.length||d.length===7)delete h.days;else h.days=d;
    return h;
  }
  const DURATIONS=[7,15,30,60,90,123];
  // 8.6.2: custom routine length. Stored exactly like presets (durationDays integer 1..3650), so older clients read it too.
  const DUR_MAX=3650, durState=new WeakMap();
  function durCustomOn(d){return !!(durState.get(d)||{}).on || (!!d.durationDays && !DURATIONS.includes(d.durationDays));}
  function durCustomLabel(d,on){return on&&d.durationDays&&!(durState.get(d)||{}).err?`${toFa(d.durationDays)} روز (دلخواه)`:'تعداد دلخواه…';}
  function durHint(d){const st=durState.get(d)||{};if(st.on&&st.err)return 'تعداد روز را بنویس؛ عدد صحیح بین ۱ و '+toFa(DUR_MAX)+'.';return d.durationDays?`شروع: ${esc(longDate(d.startDate||todayKey()))} · پایان: ${esc(longDate(addDays(d.startDate||todayKey(),d.durationDays-1)))}`:'این روتین تاریخ پایان ندارد.';}
  const ROUTINE_COLORS={mint:'نعنایی',sky:'آسمانی',lavender:'یاسی',peach:'هلویی',rose:'صورتی',lemon:'لیمویی',aqua:'فیروزه‌ای',sage:'مریم‌گلی'};
  const COLOR_KEYS=Object.keys(ROUTINE_COLORS);
  function routineColor(r){if(COLOR_KEYS.includes(r?.color))return r.color;const i=Math.max(0,db.routines.findIndex(x=>x.id===r?.id));return COLOR_KEYS[(i<0?0:i)%COLOR_KEYS.length];}
  function normDuration(r,fallback){
    // روتین‌های قدیمی بدون مدت = بی‌نهایت تا ناگهان تمام نشوند.
    const n=Number(r.durationDays);r.durationDays=Number.isInteger(n)&&n>0&&n<=3650?n:null;
    if(typeof r.startDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.startDate))r.startDate=(typeof r.createdAt==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.createdAt))?r.createdAt:(fallback||todayKey());
    return r;
  }
  function routineEnd(r){return r.durationDays?addDays(r.startDate,r.durationDays-1):null;}
  function routineEnded(r,key){const e=routineEnd(r);return !!e&&key>e;}
  function routineDayNo(r,key){return Math.floor((dateFromKey(key)-dateFromKey(r.startDate))/86400000)+1;}
  const DAY_PRESETS={all:null,fri:[5],weekend:[4,5],work:[0,1,2,3,6]};
  const SHORT_DAYS=['ش','ی','د','س','چ','پ','ج'];
  function daysLabel(h){
    const d=Array.isArray(h.days)&&h.days.length&&h.days.length<7?h.days.slice().sort((a,b)=>a-b):null;
    if(!d)return 'هر روز';
    const eq=a=>a.length===d.length&&a.every((x,i)=>x===d[i]);
    if(eq([0,1,2,3,6]))return 'روزهای کاری';
    if(eq([4,5]))return 'آخر هفته';
    if(d.length===1)return DAY_NAMES[(d[0]+1)%7]+'‌ها';
    return [0,1,2,3,4,5,6].map(i=>(i+6)%7).filter(j=>d.includes(j)).map(j=>DAY_NAMES[(j+1)%7]).join('، ');
  }
  function isPlannedHabit(h,key){return !Array.isArray(h.days) || !h.days.length || h.days.includes(dateFromKey(key).getDay());}
  function scheduledHabits(r,key){return (kind(r,key)==='rest'||routineEnded(r,key))?[]:r.habits.filter(h=>isPlannedHabit(h,key));}
  function countDone(r,key){ const done=getEntry(key,r.id).done||{};return scheduledHabits(r,key).filter(h=>done[h.id]).length; }
  function percent(r,key){const planned=scheduledHabits(r,key).length;return planned ? Math.round(100*countDone(r,key)/planned):0;}
  function stats(r,end=todayKey(),n=30){
    let scheduled=0,active=0,full=0,total=0;
    for(let i=0;i<n;i++){
      const key=addDays(end,-i);
      if(key<(r.createdAt||db.createdAt)||!scheduledHabits(r,key).length) continue;
      scheduled++;
      const c=countDone(r,key);
      total+=c;
      if(c>0||miniDone(r,key))active++;
      if(c===scheduledHabits(r,key).length&&c>0)full++;
    }
    let streak=0;
    for(let i=0;i<730;i++){
      const key=addDays(todayKey(),-i);
      if(key<(r.createdAt||db.createdAt))break;
      if(!scheduledHabits(r,key).length)continue;
      if(dayActive(r,key))streak++;
      else if(i===0)continue; // today can still be unfinished
      else break;
    }
    return {scheduled,active,full,total,streak,consistency:scheduled?Math.round(100*active/scheduled):0};
  }
  function summaryForDate(key){
    let planned=0,done=0,routines=0,resting=0,mini=0;
    for(const r of activeRoutines()){
      if(key<r.createdAt)continue;
      const habits=scheduledHabits(r,key);if(!habits.length){resting++;continue;}
      routines++;planned+=habits.length;const c=countDone(r,key);done+=c;if(!c&&db.logs[key]?.[r.id]?.mini)mini++;
    }
    return {planned,done,routines,resting,mini,pct:planned?Math.round(100*done/planned):0};
  }
  function activeStats(end=todayKey(),n=30){
    let scheduled=0,active=0,full=0;
    for(let i=0;i<n;i++){
      const sum=summaryForDate(addDays(end,-i));
      if(!sum.planned)continue;
      scheduled++;
      if(sum.done>0||sum.mini>0)active++;
      if(sum.done===sum.planned)full++;
    }
    let streak=0;
    for(let i=0;i<730;i++){
      const sum=summaryForDate(addDays(todayKey(),-i));
      if(!sum.planned) continue;
      if(sum.done>0||sum.mini>0)streak++;
      else if(i===0)continue;
      else break;
    }
    return {scheduled,active,full,streak,consistency:scheduled?Math.round(100*active/scheduled):0};
  }
  const HAPTIC={tab:10,check:[15,40,25],uncheck:20,celebrate:[20,50,20,50,40],light:8,error:[40,30,40]};
  function haptic(kind){try{if(db?.preferences?.haptics===false||!('vibrate' in navigator))return;navigator.vibrate(HAPTIC[kind]??8);}catch(e){}}
  window.PeyvasteHaptic=haptic;
  function showToast(message){
    let toast=document.querySelector('#toast');
    if(!toast){toast=document.createElement('div');toast.id='toast';toast.className='toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);}
    toast.textContent=message; clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>toast.remove(),3600);
  }
  function button(text,action,cls='btn-outline',extra=''){return `<button class="btn ${cls}" data-action="${action}" ${extra}>${text}</button>`;}
  function navItems(){return [
    ['today','home','امروز'],['history','calendar','تاریخچه'],['routines','layers','روتین‌ها'],['insights','chart','بینش‌ها'],['settings','gear','تنظیمات']
  ];}
  function title(){return {today:'امروز، یک قدم به جلو',history:'تاریخچه عملکرد',routines:'روتین‌های من و آماده',insights:'آرام و پیوسته',settings:'تنظیمات و پشتیبان'}[ui.tab];}
  function dayGreeting(){ const h=tehranClock().hour;return h<11?'صبح به‌خیر':h<17?'روزت به‌خیر':'عصر و شبت به‌خیر'; }
  function gardenAge(id){return Object.values(db.logs||{}).filter(day=>day && (id?Object.entries(day).some(([rid,e])=>rid===id && e?.done && Object.values(e.done).some(Boolean)):Object.values(day).some(e=>e?.done && Object.values(e.done).some(Boolean)))).length;}
  function garden(){const d=gardenAge(),stage=d<2?'🌱':d<6?'🌿':d<15?'🪴':'🌳';return {d,stage,subtitle:d===0?'اولین برگ با اولین قدمت جوانه می‌زند':d<6?'ریشه‌های یک عادت خوب در حال شکل‌گرفتن‌اند':d<15?'هر قدم کوچک به باغت جان بیشتری می‌دهد':'رشد تو ادامه دارد؛ حتی بعد از روزهای استراحت'};}
  function plantSvg(days,index=0){
    const tier=days===0?0:days<3?1:days<7?2:days<15?3:4;
    const colors=[['#55a47b','#b8e2a1'],['#7f92d2','#c5b5eb'],['#d8946d','#f1cf93'],['#61a9b0','#a2dfd3']][index%4];
    const stem=tier?`<path d="M75 104 Q67 80 76 ${tier===1?80:32}" stroke="${colors[0]}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`:'';
    const leaves=tier?Array.from({length:tier*2},(_,i)=>{const y=88-i*12,side=i%2===0?-1:1;return `<path d="M75 ${y} Q${75+side*26} ${y-27} ${75+side*33} ${y-10} Q${75+side*25} ${y+3} 75 ${y+5}" fill="${i%3===0?colors[1]:colors[0]}" opacity=".96"/>`}).join(''):'';
    return `<svg viewBox="0 0 150 160" class="plant-svg" aria-hidden="true"><ellipse cx="75" cy="139" rx="48" ry="9" fill="#294a3330"/>${stem}${leaves}<path d="M41 104h68l-10 36Q75 152 51 140z" fill="#d49c76"/><path d="M43 104h64" stroke="#b87e58" stroke-width="8" stroke-linecap="round"/><path d="M51 116h48" stroke="#edc4a9" stroke-width="3" opacity=".7"/>${tier===0?'<path d="M75 104v-13" stroke="#81ad78" stroke-width="4"/><path d="M74 91q-23-15-24-1 8 10 24 1" fill="#77ba85"/>':''}</svg>`;
  }
  function gardenTier(days){return days===0?0:days<3?1:days<7?2:days<15?3:4;}
  function weeklyReview(){
    // هفت روز کاملِ گذشته، بدون شمردن امروزِ هنوز تمام‌نشده.
    const days=Array.from({length:7},(_,i)=>addDays(todayKey(),i-7));
    const series=days.map(k=>({day:k,...summaryForDate(k)}));
    const scheduled=series.filter(x=>x.planned>0),active=scheduled.filter(x=>x.done>0),finished=scheduled.filter(x=>x.done===x.planned);
    let suggestion,lead;
    if(!scheduled.length){lead='این هفته روز برنامه‌ریزی‌شده‌ای نداشتی.';suggestion='یک عادت کوچک برای چند روز هفته انتخاب کن تا شروع راحت‌تر شود.';}
    else if(active.length===0){lead='این هفته هنوز قدمی ثبت نشده؛ برای شروع دوباره کاملاً جا هست.';suggestion='فردا فقط نسخه «روز سخت» یک روتین را انجام بده.';}
    else if(active.length/scheduled.length<.5){lead=`در ${toFa(active.length)} روز از ${toFa(scheduled.length)} روز برنامه‌ریزی‌شده شروع کردی.`;suggestion='هفته بعد حجم کار را کمتر و روزهای سبک بیشتری انتخاب کن.';}
    else if(active.length/scheduled.length<.8){lead=`در ${toFa(active.length)} روز از ${toFa(scheduled.length)} روز برنامه‌ریزی‌شده فعال بودی.`;suggestion='همین ریتم را حفظ کن؛ فقط اولین قدم هر روز را از قبل مشخص کن.';}
    else{lead=`در ${toFa(active.length)} روز از ${toFa(scheduled.length)} روز برنامه‌ریزی‌شده قدم برداشتی!`;suggestion='آفرین! قبل از سنگین‌تر کردن برنامه، همین استمرار را یک هفته دیگر تثبیت کن.';}
    return {series,scheduled:scheduled.length,active:active.length,finished:finished.length,percent:scheduled.length?Math.round(100*active.length/scheduled.length):0,lead,suggestion};
  }
  function lastActiveDay(){const keys=Object.keys(db.logs||{}).sort().reverse();return keys.find(k=>k<todayKey() && Object.entries(db.logs[k]||{}).some(([id,e])=>isActive(id)&&Object.values(e?.done||{}).some(Boolean)));}
  function shouldWelcomeBack(){if(Object.entries(db.logs[todayKey()]||{}).some(([id,e])=>isActive(id)&&Object.values(e?.done||{}).some(Boolean)))return false;const k=lastActiveDay()||db.createdAt;return k && db.preferences.returnDismissedDate!==todayKey() && (dateFromKey(todayKey())-dateFromKey(k))/86400000>=3;}
  function safeTimer(){const t=db.focusTimer;if(t.status==='running' && Number.isFinite(t.until) && Date.now()>=t.until){
    db.focusSessions.push({id:uid(),day:dayKey(new Date(t.until)),routineId:t.routineId,habitId:t.habitId||'',durationSeconds:Math.round(t.durationMs/1000),finishedAt:new Date(t.until).toISOString()});
    // Preserve all prior sessions; never truncate history during an upgrade.
    const fresh=Date.now()-t.until<15000;
    t.status='done';t.remainingMs=0;persist();
    if(fresh){ try{ window.PeyvasteSound?.play('finish'); }catch(e){} }
  }}
  function timerRemaining(){const t=db.focusTimer;return Math.max(0,t.status==='running' ? t.until-Date.now():Number(t.remainingMs)||0);}
  function timerLabel(){const ms=timerRemaining(),secs=Math.ceil(ms/1000);return `${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`;}
  function updateTimerUI(){r18BreakTick();const before=db.focusTimer.status;safeTimer();if(before!==db.focusTimer.status){render();return;}const t=document.querySelector('#focusCount');if(t){t.textContent=timerLabel();const ring=document.querySelector('#focusRing');if(ring)ring.style.setProperty('--timer-progress',`${Math.round(100*(1-timerRemaining()/Math.max(1,db.focusTimer.durationMs)))}%`);}}
  function focusMinutesToday(){return (db.focusSessions||[]).filter(x=>x.day===todayKey()).reduce((total,x)=>total+(Number(x.durationSeconds)||0)/60,0);}

  function coachOn(){return db.preferences.coachEnabled!==false && !!window.PEYVASTE_COACH;}
  function coachEnergy(){return db.checkins?.[todayKey()]?.energy||'normal';}
  function renderCoachToday(){
    if(!coachOn())return '';
    const data=window.PEYVASTE_COACH.todayPlan(db,todayKey(),coachEnergy());
    const labels={hard:'روز سخت · قدم کوچک',normal:'روز معمولی · ریتم پایدار',great:'روز عالی · با انعطاف'};
    const energyLabels=[['low','🌧️ کم'],['normal','🌤️ معمولی'],['high','☀️ زیاد']];
    const visible=data.items.filter(x=>!x.rest);
    return `<section class="coach-today-v8" id="coachToday" aria-label="مربی استمرار امروز"><div class="coach-top-v8"><div class="coach-icon-v8">🌱</div><div class="coach-top-copy-v8"><span class="coach-kicker-v8">✦ مربی استمرار · پیشنهاد آفلاین</span><h3>امروز با چه انرژی‌ای شروع می‌کنی؟</h3><p>هیچ پاسخی خوب یا بد نیست؛ فقط برای مناسب‌تر شدن پیشنهادته.</p></div></div><div class="energy-options-v8" role="group" aria-label="سطح انرژی امروز">${energyLabels.map(([val,label])=>`<button class="energy-option-v8 ${coachEnergy()===val?'on':''}" data-action="coach-energy" data-value="${val}" aria-pressed="${coachEnergy()===val}">${label}</button>`).join('')}</div><div class="coach-prescription-v8"><div class="coach-p-title-v8"><div><span>پیشنهاد امروز پیوسته</span><strong>${labels[data.level]}</strong></div><span class="coach-p-spark-v8">✦</span></div><p>${esc(data.reason)}</p><div class="coach-plan-list-v8">${visible.length?visible.map(r=>`<div class="coach-plan-row-v8"><strong>${esc(r.emoji)} ${esc(r.name)}</strong><span>${toFa(r.habits.length)} قدم · ${esc(r.habits.slice(0,2).map(h=>h.name).join('، '))}${r.habits.length>2?'…':''}</span></div>`).join(''):'<div class="coach-plan-empty-v8">امروز برنامه‌ای فعال نیست؛ استراحت هم بخشی از استمرار است.</div>'}</div><div class="coach-plan-actions-v8">${visible.length?`<button class="btn btn-primary coach-apply-v8" data-action="coach-apply">اعمال پیشنهاد به روتین‌های امروز ${icon('check')}</button>`:''}<button class="btn btn-soft" data-action="coach-insights">چرا این پیشنهاد؟ ${icon('arrow')}</button></div><small>اختیاری است؛ بدون تأیید تو، سطح هیچ روتینی تغییر نمی‌کند.</small></div></section>`;
  }
  function renderCoachInsights(){
    if(!coachOn())return '';
    const engine=window.PEYVASTE_COACH, a=engine.analyze(db,todayKey(),ui.reportDays), tips=engine.recommendations(db,todayKey());
    const periods=[[7,'۷ روز'],[30,'۳۰ روز'],[90,'۹۰ روز']];
    const delta=a.delta===null?'هنوز داده کافی برای مقایسه دو دوره نداریم.':(a.delta>=0?'+'+toFa(a.delta):toFa(a.delta))+' واحد درصد نسبت به دوره قبل';
    const bars=(ui.reportDays===90?a.days.filter((v,i)=>i%3===0):a.days);
    const maxFocus=Math.max(1,...a.days.map(d=>d.done));
    const rows=a.habits.filter(h=>h.planned>=2).sort((x,y)=>y.planned-x.planned||y.rate-x.rate).slice(0,6);
    return `<section class="coach-dashboard-v8" id="coachDashboard"><div class="coach-dash-header-v8"><div><span class="coach-kicker-v8">✦ همراه هوشمندِ بدون اینترنت</span><h2>وضعیت من <span aria-hidden="true">🌿</span></h2><p>نمایی واقعی از ثبت‌هایت، بدون قضاوت یا مقایسه با دیگران</p></div><div class="coach-report-picker-v8" role="group" aria-label="بازه گزارش">${periods.map(([n,t])=>`<button data-action="coach-period" data-days="${n}" class="${ui.reportDays===n?'on':''}" aria-pressed="${ui.reportDays===n}">${t}</button>`).join('')}</div></div><div class="coach-metrics-v8"><div><span>روزهای دارای شروع</span><strong>${toFa(a.active)} <small>از ${toFa(a.scheduled)}</small></strong><small>روزهای استراحت حذف شده‌اند</small></div><div><span>استمرار تقویمی</span><strong>${toFa(a.consistency)}٪</strong><small>${esc(delta)}</small></div><div><span>قدم‌های انجام‌شده</span><strong>${toFa(a.done)} <small>از ${toFa(a.planned)}</small></strong><small>پیشرفت فعالیت‌های برنامه‌ریزی‌شده</small></div><div><span>زمان تمرکز ثبت‌شده</span><strong>${toFa(a.focusMinutes)} <small>دقیقه</small></strong><small>${toFa(a.focusSessions)} جلسه تکمیل‌شده</small></div></div><div class="coach-two-col-v8"><div class="coach-panel-v8"><div class="coach-panel-head-v8"><h3>${icon('chart')} روند قدم‌ها</h3><small>${toFa(ui.reportDays)} روز گذشته، بدون امروز</small></div><div class="coach-chart-v8" role="img" aria-label="نمودار روزهای برنامه‌ریزی‌شده و انجام فعالیت‌ها">${bars.map(d=>`<div class="coach-bar-column-v8" title="${esc(longDate(d.day))}: ${toFa(d.done)} از ${toFa(d.planned)} قدم"><span style="height:${d.planned?Math.max(5,Math.round(d.done/d.planned*100)):3}%" class="${d.started?'started':''}"></span></div>`).join('')}</div><p class="coach-chart-note-v8">ستون روشن‌تر = روزی که قدمی ثبت شده · روز آزاد یا استراحت با ارتفاع کم مشخص است.</p></div><div class="coach-panel-v8"><div class="coach-panel-head-v8"><h3>${icon('calendar')} ریتم روزهای هفته</h3><small>صرفاً مشاهده تقویمی، نه پیش‌بینی انرژی</small></div><div class="coach-weekdays-v8">${a.weekdays.map(w=>`<div class="coach-weekday-v8"><span>${w.name}</span><div class="coach-w-track-v8"><i style="width:${w.rate}%"></i></div><b>${w.scheduled?toFa(w.rate)+'٪':'—'}</b></div>`).join('')}</div></div></div><div class="coach-two-col-v8"><div class="coach-panel-v8"><div class="coach-panel-head-v8"><h3>${icon('target')} عادت‌ها از نزدیک</h3><small>نسبت انجام به نوبت‌های برنامه‌ریزی‌شده</small></div>${rows.length?`<div class="coach-habits-v8">${rows.map(h=>`<div class="coach-habit-row-v8"><div><b>${esc(h.emoji)} ${esc(h.name)}</b><small>${esc(h.routine)} · ${toFa(h.done)} از ${toFa(h.planned)} نوبت</small></div><span>${toFa(h.rate)}٪</span><div class="coach-w-track-v8"><i style="width:${h.rate}%"></i></div></div>`).join('')}</div>`:'<p class="helper">برای تحلیل هر عادت، حداقل دو روز برنامه‌ریزی لازم است.</p>'}</div><div class="coach-panel-v8"><div class="coach-panel-head-v8"><h3>${icon('spark')} پیشنهادهای شخصی</h3><small>براساس ثبت‌های همین دستگاه</small></div><div class="coach-reasons-v8">${tips.map(t=>`<div class="coach-reason-v8"><span class="coach-reason-icon-v8">${t.icon}</span><div><strong>${esc(t.title)}</strong><p>${esc(t.body)}</p><small>دلیل: ${esc(t.reason)}</small></div></div>`).join('')}</div></div></div><p class="coach-ethics-v8">🔒 این تحلیل کاملاً محلی و قانون‌محور است، نه تشخیص روانی یا پیش‌بینی قطعی. تغییر برنامه‌های گذشته در تنظیمات ممکن است روی آمار تاریخی اثر بگذارد. برای نتیجه‌گیری دقیق‌تر، حداقل هفت روز برنامه‌ریزی‌شده لازم است.</p></section>`;
  }

  // نمای تمرکز کارها: همان روتین‌های فعال، همان scheduledHabits و همان logs.
  // هیچ فهرست کار جداگانه‌ای ساخته نمی‌شود. برچسب‌های جدید fa/en هستند؛
  // اپ سوییچ زبان ندارد و تا وقتی lang صفحه en نباشد، فقط فارسی نشان داده می‌شود.
  const DECK_COPY = {
    fa: {
      entryKicker: 'اختیاری',
      entryTitle: 'نمای تمرکز کارها',
      entryBody: 'فقط کارت کارهای ماندهٔ امروز. داشبورد، تقویم و آمار کنار می‌روند.',
      entryAction: 'ورود به نمای تمرکز',
      entryPending: n => `${toFa(n)} کار مانده برای امروز`,
      entryNone: 'امروز کار برنامه‌ریزی‌شدهٔ مانده‌ای نیست',
      back: 'بازگشت به داشبورد',
      backShort: 'داشبورد',
      region: 'نمای تمرکز کارهای مانده',
      sound: 'صدا',
      vibrate: 'لرزش',
      soundLabelOn: 'صدای جابه‌جایی کارها روشن است',
      soundLabelOff: 'صدای جابه‌جایی کارها خاموش است',
      vibrateLabelOn: 'لرزش جابه‌جایی کارها روشن است',
      vibrateLabelOff: 'لرزش جابه‌جایی کارها خاموش است',
      vibrateUnsupported: 'لرزش در این مرورگر یا دستگاه در دسترس نیست. انتخاب ذخیره شد؛ iOS و بیشتر رایانه‌ها معمولاً لرزش وب را پشتیبانی نمی‌کنند.',
      soundBlocked: 'صدا روشن شد، ولی مرورگر هنوز پخش را آزاد نکرد. یک بار دیگر دکمهٔ صدا را بزن.',
      prev: 'قبلی',
      next: 'بعدی',
      prevLabel: 'کار قبلی',
      nextLabel: 'کار بعدی',
      done: 'انجام شد',
      doneLabel: 'ثبت انجام این کار',
      emptyTitle: 'کار مانده‌ای برای امروز نیست',
      emptyBody: 'قدم‌های برنامه‌ریزی‌شدهٔ امروز یا انجام شده‌اند، یا امروز در تقویم روتین‌های فعال کاری نیست. اینجا نمونهٔ ساختگی نشان داده نمی‌شود.',
      singleHint: 'فقط همین یک کار مانده است.',
      position: (i, n) => `${toFa(i)} از ${toFa(n)}`,
      today: 'امروز',
      targetLabel: 'هدف این سطح',
      live: (name, i, n) => `کار ${toFa(i)} از ${toFa(n)}: ${name}`,
      saved: 'امروز هم یک قدم جلو رفتیم. 🌱',
      settingsSound: 'صدای نمای تمرکز',
      settingsSoundHelp: 'فقط هنگام عوض شدن کارت کار در نمای تمرکز. پیش‌فرض خاموش است. صدای کوتاه داخل دستگاه ساخته می‌شود و هیچ فایل صوتی از اینترنت گرفته نمی‌شود. تا وقتی خودت روشن نکنی و دکمه‌ای را بزنی، صدایی پخش نمی‌شود.',
      settingsVibrate: 'لرزش نمای تمرکز',
      settingsVibrateHelp: 'جدا از لرزش دکمه‌های داشبورد و پیش‌فرض خاموش. فقط اگر مرورگر تابع لرزش را داشته باشد اثر دارد. در iOS و بیشتر رایانه‌ها معمولاً در دسترس نیست.',
      soundOn: 'روشن است · خاموش کن',
      soundOff: 'خاموش است · روشن کن',
      stageLabel: 'چرخ کارهای ماندهٔ امروز',
      up: 'بالا',
      down: 'پایین',
      upLabel: 'کار بالایی',
      downLabel: 'کار پایینی',
      levelKicker: 'سطح امروز',
      levelGroup: 'سطح این روتین برای امروز',
      levelGreat: 'عالی',
      levelNormal: 'معمولی',
      levelHard: 'سخت'
    },
    en: {
      entryKicker: 'Optional',
      entryTitle: 'Task focus view',
      entryBody: 'Only today’s pending task cards. The dashboard, calendar, and stats step aside.',
      entryAction: 'Open focus view',
      entryPending: n => `${n} pending today`,
      entryNone: 'No scheduled tasks left for today',
      back: 'Back to dashboard',
      backShort: 'Dashboard',
      region: 'Pending task focus',
      sound: 'Sound',
      vibrate: 'Vibration',
      soundLabelOn: 'Task-change sound is on',
      soundLabelOff: 'Task-change sound is off',
      vibrateLabelOn: 'Task-change vibration is on',
      vibrateLabelOff: 'Task-change vibration is off',
      vibrateUnsupported: 'Vibration is not available in this browser or device. The choice was saved; iOS and most computers do not support web vibration.',
      soundBlocked: 'Sound is on, but the browser has not unlocked playback yet. Press the sound button once more.',
      prev: 'Previous',
      next: 'Next',
      prevLabel: 'Previous task',
      nextLabel: 'Next task',
      done: 'Done',
      doneLabel: 'Mark this task done',
      emptyTitle: 'No tasks left for today',
      emptyBody: 'Today’s scheduled steps are done, or nothing is on the calendar for active routines. No sample tasks are shown here.',
      singleHint: 'This is the only task left.',
      position: (i, n) => `${i} of ${n}`,
      today: 'Today',
      targetLabel: 'Target for this level',
      live: (name, i, n) => `Task ${i} of ${n}: ${name}`,
      saved: 'Saved on today’s log.',
      settingsSound: 'Focus view sound',
      settingsSoundHelp: 'Only when the task card changes. Off by default. A short tone is generated on the device; no audio file is downloaded. Nothing plays until you turn it on and press a control.',
      settingsVibrate: 'Focus view vibration',
      settingsVibrateHelp: 'Separate from dashboard button haptics, and off by default. It only runs if the browser provides vibration. iOS and most computers usually do not.',
      soundOn: 'On · turn off',
      soundOff: 'Off · turn on',
      stageLabel: 'Vertical wheel of pending tasks',
      up: 'Up',
      down: 'Down',
      upLabel: 'Task above',
      downLabel: 'Task below',
      levelKicker: 'Today’s level',
      levelGroup: 'This routine’s level for today',
      levelGreat: 'Great',
      levelNormal: 'Steady',
      levelHard: 'Hard'
    }
  };
  function deckLang(){
    const lang = String(document.documentElement.lang || 'fa').toLowerCase();
    return lang.startsWith('en') ? 'en' : 'fa';
  }
  function deckT(){ return DECK_COPY[deckLang()] || DECK_COPY.fa; }
  function deckTaskId(routineId, habitId){ return routineId + '\u001f' + habitId; }
  // ---------- 8.6.11-r20-1: daily quotes as cards inside the wheel (چرخ و فلکی) ----------
  function r19WheelQuotesOn(){ return r19QuotesOn() && db.preferences.quotesWheel!==false; }
  function deckQuotesActive(){ return !!ui.deck && deckViewMode!=='list' && !deckIsPile() && deckActiveDate()===todayKey() && r19WheelQuotesOn(); }
  function deckNavTasks(day, includeDone=false){
    const tasks=pendingDeckTasks(day, includeDone);
    const d=day||todayKey();
    if(includeDone || !ui.deck || deckViewMode==='list' || deckIsPile() || d!==todayKey() || !r19WheelQuotesOn()) return tasks;
    if(!window.PeyvasteQuotes){ loadQuotes().then(Q=>{ if(Q && ui.deck) render(); }); return tasks; }
    const qs=r19Pick(d); if(qs.length<3) return tasks;
    const Q=i=>({id:'quote:'+i, kind:'quote', qi:i, q:qs[i], done:false, date:d, routineId:'', habitId:'', routineName:'نقل‌قول امروز', routineEmoji:'❝', name:'نقل‌قول امروز', emoji:'❝', target:'', level:'normal', levelTitle:'', days:''});
    const n=tasks.length, out=[]; let qi=0;
    const gap=n>=6?3:2;
    tasks.forEach((t,idx)=>{ out.push(t); if(qi<3 && (idx+1)%gap===0 && idx<n-1) out.push(Q(qi++)); });
    while(qi<3) out.push(Q(qi++));
    return out;
  }
  function deckQuoteCard(task, index, active){
    const q=task.q||{}, i=task.qi;
    return `<article class="task-card is-quote${active?' is-current':''}" data-wheel="${index}" data-kind="quote" data-level="normal" data-routine="نقل‌قول امروز" data-emoji="❝" data-task-id="${esc(task.id)}" ${active?'aria-current="true"':'aria-hidden="true"'}>
      ${deckArt()}<div class="task-scroll r19-wq"><div class="r19-wq-head"><span class="r19-q-mark" aria-hidden="true">❝</span><h2 ${active?'id="taskDeckTitle"':''}>سخن امروز</h2><small>${toFa(i+1)} از ۳</small></div>
      <figure class="r19-q-fig r19-wq-fig" aria-roledescription="نقل‌قول" aria-label="نقل‌قول ${toFa(i+1)} از ۳">
        <blockquote class="r19-q-orig" lang="${esc(q.l||'')}" dir="${q.d||'auto'}">${esc(q.o||'').replace(/\n/g,'<br>')}</blockquote>
        ${q.f?`<p class="r19-q-fa" lang="fa" dir="rtl">${esc(q.f).replace(/\n/g,'<br>')}</p>`:''}
        <figcaption class="r19-q-src"><b>${esc(q.a||'')}</b>${q.s?` · <cite>${esc(q.s)}</cite>`:''}${q.t?`<small> · ترجمه: ${esc(q.t)}</small>`:''}</figcaption></figure></div>
      <button type="button" class="btn btn-soft r19-wq-hide" data-action="r19-wheel-quotes-hide" aria-label="دیگر نمایش نده: نقل‌قول‌ها در چرخ کارت‌ها نشان داده نشوند">دیگر نمایش نده</button>
    </article>`;
  }
  function deckDoneBtnHtml(){ const t=deckT(); return `<button type="button" class="btn btn-primary task-done" data-action="deck-done" aria-label="${esc(t.doneLabel)}">${icon('check')} ${esc(t.done)}</button>`; }
  function deckCurIsQuote(){ if(!deckQuotesActive()) return false; const seq=deckNavTasks(deckActiveDate()); if(!seq.length) return false; const it=seq[resolveDeckIndex(seq)]; return !!it && it.kind==='quote'; }
  function pendingDeckTasks(key, includeDone=false){
    const date = key || todayKey();
    const tasks = [];
    for(const r of activeRoutines()){
      const level = levelFor(r, date);
      const done = getEntry(date, r.id).done || {};
      for(const h of scheduledHabits(r, date)){
        if(done[h.id] && !includeDone) continue;
        tasks.push({
          id: deckTaskId(r.id, h.id),
          done: !!done[h.id],
          date,
          routineId: r.id,
          habitId: h.id,
          routineName: r.name,
          routineEmoji: r.emoji || '🌱',
          color: routineColor(r),
          name: h.name,
          emoji: h.emoji || '⭐',
          desc: h.desc || '',
          target: targetFor(h, r, date, level),
          level,
          levelTitle: (LEVELS[level] && LEVELS[level].title) || '',
          days: Array.isArray(h.days) && h.days.length && h.days.length < 7 ? daysLabel(h) : ''
        });
      }
    }
    for(const item of (db.datedTasks||[])){
      if(!item || item.date!==date || (item.done && !includeDone)) continue;
      tasks.push({
        id:'dated:'+item.id, kind:'dated', datedId:item.id, done:!!item.done, date,
        routineId:'', habitId:item.id, routineName:'کار این روز', routineEmoji:'📌',
        name:item.title, emoji:'🗓️', desc:'', target:'یک‌بار، نه عادت تکراری', image:item.image||null,
        level:'normal', levelTitle:'', days:''
      });
    }
    return tasks;
  }
  function resolveDeckIndex(tasks){
    if(!tasks.length) return 0;
    const exact = tasks.findIndex(t => t.id === deckMemory.key);
    if(exact >= 0) return exact;
    if(deckMemory.neighbor){
      const n = tasks.findIndex(t => t.id === deckMemory.neighbor);
      if(n >= 0) return n;
    }
    return Math.min(Math.max(deckMemory.index || 0, 0), tasks.length - 1);
  }
  function rememberDeck(tasks){
    const i = resolveDeckIndex(tasks);
    deckMemory.index = i;
    deckMemory.key = tasks[i] ? tasks[i].id : '';
    deckMemory.neighbor = '';
    return i;
  }
  function unlockDeckAudio(){
    deckAudioUnlocked = true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    try{
      if(!deckAudio) deckAudio = new AC();
      const pending = deckAudio.resume?.();
      if(pending && pending.catch) pending.catch(()=>{});
      return deckAudio;
    }catch(e){ return null; }
  }
  // 8.4.18: soft two-tone glass/wood chime, synthesized with Web Audio (works offline).
  // dir>0 = next card (rising), dir<0 = previous card (falling), 0 = task done (bright resolve).
  let deckChimeLast=0;
  function deckChimeNote(ctx, out, f, t0, peak, len){
    const o1=ctx.createOscillator(), g1=ctx.createGain();
    o1.type='sine'; o1.frequency.setValueAtTime(f, t0);
    g1.gain.setValueAtTime(0.0001, t0);
    g1.gain.exponentialRampToValueAtTime(peak, t0+0.006);
    g1.gain.exponentialRampToValueAtTime(0.0001, t0+len);
    o1.connect(g1); g1.connect(out); o1.start(t0); o1.stop(t0+len+0.02);
    // inharmonic "wood bar" overtone, quick decay
    const o2=ctx.createOscillator(), g2=ctx.createGain();
    o2.type='sine'; o2.frequency.setValueAtTime(f*2.76, t0);
    g2.gain.setValueAtTime(0.0001, t0);
    g2.gain.exponentialRampToValueAtTime(peak*0.32, t0+0.004);
    g2.gain.exponentialRampToValueAtTime(0.0001, t0+len*0.28);
    o2.connect(g2); g2.connect(out); o2.start(t0); o2.stop(t0+len*0.28+0.02);
    // airy "glass" shimmer, very quiet
    const o3=ctx.createOscillator(), g3=ctx.createGain();
    o3.type='sine'; o3.frequency.setValueAtTime(f*4.07, t0);
    g3.gain.setValueAtTime(0.0001, t0);
    g3.gain.exponentialRampToValueAtTime(peak*0.12, t0+0.01);
    g3.gain.exponentialRampToValueAtTime(0.0001, t0+len*0.55);
    o3.connect(g3); g3.connect(out); o3.start(t0); o3.stop(t0+len*0.55+0.02);
  }
  // 8.4.19: seven selectable sound sets (sounds.js). The on/off switch still mutes everything.
  function deckSoundSet(){ const ids=window.PeyvasteSounds?.IDS||['chime']; return ids.includes(db.preferences.soundSet)?db.preferences.soundSet:'chime'; }
  function finishSoundSet(){ const ids=window.PeyvasteSounds?.IDS||[]; return ids.includes(db.preferences.finishSet)?db.preferences.finishSet:deckSoundSet(); }
  function deckPlayKind(kind, force){
    if(!force && (!db.preferences.deckSound || !deckAudioUnlocked)) return;
    const ctx = force ? unlockDeckAudio() : deckAudio;
    if(!ctx || !window.PeyvasteSounds) return;
    const fire = () => { if((force || db.preferences.deckSound) && ctx.state === 'running') window.PeyvasteSounds.play(ctx, kind==='finish'?finishSoundSet():deckSoundSet(), kind); };
    if(ctx.state === 'running') fire();
    else { const pending = ctx.resume?.(); if(pending && pending.then) pending.then(fire).catch(()=>{}); }
  }
  function playDeckChime(dir=1){
    const nowMs = performance.now();
    if(nowMs - deckChimeLast < 70) return;
    deckChimeLast = nowMs;
    deckPlayKind(dir>0?'next':dir<0?'prev':'done');
  }
  let deckTapLast=0;
  function playUiTap(){
    if(!db.preferences.deckSound) return;
    const now=performance.now(); if(now-deckTapLast<60) return; deckTapLast=now;
    unlockDeckAudio(); deckPlayKind('tap');
  }
  window.PeyvasteSound={ play:(kind)=>{ if(db.preferences.deckSound){ unlockDeckAudio(); deckPlayKind(kind); } }, enabled:()=>!!db.preferences.deckSound, set:()=>deckSoundSet(), vibrate:(ms)=>{ if(db.preferences.deckVibrate&&typeof navigator.vibrate==='function'){ try{navigator.vibrate(ms||12);}catch(e){} } } };
  function finishPickerHtml(){
    const sets=window.PeyvasteSounds?.SETS||[], cur=finishSoundSet();
    return `<div class="sound-picker sp-settings sp-finish" role="radiogroup" aria-label="صدای پایان تایمر و تبریک">${sets.map(([id,label,ic])=>`<button type="button" class="sp-opt" role="radio" data-action="finish-set" data-value="${id}" aria-checked="${cur===id}"><span class="sp-ic" aria-hidden="true">${ic}</span><span class="sp-lb">${label}</span><span class="sp-play" aria-hidden="true">▶</span></button>`).join('')}</div>`;
  }
  function soundPickerHtml(cls){
    const sets=window.PeyvasteSounds?.SETS||[['chime','زنگ بلورین','🔔']];
    const cur=deckSoundSet();
    return `<div class="sound-picker ${cls||''}" role="radiogroup" aria-label="${dx('نوع صدای دکمه‌ها و ورق زدن','Sound set')}">${sets.map(([id,label,ic])=>`<button type="button" class="sp-opt" role="radio" data-action="sound-set" data-value="${id}" aria-checked="${cur===id}"><span class="sp-ic" aria-hidden="true">${ic}</span><span class="sp-lb">${label}</span><span class="sp-play" aria-hidden="true">▶</span></button>`).join('')}</div>`;
  }
  function pulseDeckVibrate(){
    if(!db.preferences.deckVibrate) return;
    if(typeof navigator.vibrate !== 'function') return;
    try{ navigator.vibrate(12); }catch(e){}
  }
  function cueDeckChange(dir=0){
    if(db.preferences.deckVibrate) pulseDeckVibrate();
    if(db.preferences.deckSound){
      unlockDeckAudio();
      playDeckChime(dir);
    }
  }
  function announceDeck(task, index, total){
    const t = deckT();
    const text = !total || !task ? t.emptyTitle : t.live(task.name, index + 1, total);
    let live = document.getElementById('deckAnnouncer');
    if(!live){
      live = document.createElement('div');
      live.id = 'deckAnnouncer';
      live.className = 'deck-sr';
      live.setAttribute('aria-live', 'polite');
      live.setAttribute('aria-atomic', 'true');
      document.body.appendChild(live);
    }
    live.textContent = '';
    requestAnimationFrame(() => { if(live) live.textContent = text; });
  }
  function armDeckFocus(selector){
    deckFocusSelector = selector || '';
    deckNeedsFocus = true;
  }
  function focusDeckSoon(){
    if(!deckNeedsFocus) return;
    deckNeedsFocus = false;
    const sel = deckFocusSelector;
    deckFocusSelector = '';
    requestAnimationFrame(() => {
      if(!ui.deck) return;
      let el = sel ? document.querySelector(sel) : null;
      if(el && el.disabled) el = null;
      if(!el) el = document.querySelector('.task-deck-stage') || document.querySelector('[data-action="deck-close"]');
      if(el) el.focus({preventScroll:true});
    });
  }
  // Additive focus-view preferences; routine data and the daily log keep schema 1.
  const DECK_MATERIALS = ['water','fire','air','earth','clear','glass','frost','kashi','clay','borealis','paper','obsidian','neon','carbon','marble','velvet','sakura','abyss','holo','termeh','moss'];
  let deckViewMode = db.preferences.deckView === 'list' ? 'list' : 'wheel';
  let deckNoteFor='';
  // 8.4.7 quick add: a compact sheet on the focus page that writes into the same
  // db.datedTasks store the dashboard uses (canonical Tehran Gregorian day keys).
  let deckAdd=null, deckAddNotice='', deckAddNoticeTimer=0, deckAddDashNotice='', deckAddBackdropDown=false;
  let deckGuideOpen=false, deckGuideBackdropDown=false, deckPendingRoutine=false;
  function deckSheetOpen(){ return !!deckNoteFor || !!deckAdd || deckGuideOpen; }
  // 8.4.9: one shared Persian explanation of + (one-off dated task) vs. a new routine.
  function deckGuideText(){
    return `<p class="deck-guide-line"><b>➕ ${dx('کار تاریخ‌دار','Dated task')}:</b> ${dx('یک کار یک‌باره برای یک روز مشخص (پیش‌فرض امروز). فقط در همان روز میان کارت‌ها و فهرست می‌آید و تکرار نمی‌شود.','A one-off task for one date (today by default). It appears only on that day and does not repeat.')}</p><p class="deck-guide-line"><b>🔁 ${dx('روتین تازه','New routine')}:</b> ${dx('مجموعه‌ای از عادت‌ها که طبق برنامهٔ هفتگی‌اش تکرار می‌شود و در پیشرفت روزانه و تاریخچه حساب می‌شود. دکمهٔ «🔁 ساخت روتین تکراری» همین‌جا در همین کارت است.','A set of habits that repeats on its weekly schedule and counts toward daily progress and history. The «🔁 New repeating routine» button is right here in this sheet.')}</p>`;
  }
  function deckTipHtml(){
    return ''; // 8.4.10: the focus page stays uncluttered; the guide lives only inside the + sheet. deckAddTipSeen is left as-is, unused.
    return `<div class="deck-tip" id="deckTip" role="note"><p><b>${dx('تازه:','New:')}</b> ${dx('دکمهٔ ➕ یک کار یک‌باره برای یک تاریخ می‌سازد که فقط همان روز دیده می‌شود؛ دکمهٔ 🔁 یک روتین تکرارشونده می‌سازد.','➕ adds a one-off task shown only on its date; 🔁 creates a repeating routine.')}</p><div class="deck-tip-actions"><button type="button" class="deck-tip-btn" data-action="deck-guide">${dx('راهنما','Guide')}</button><button type="button" class="deck-tip-btn is-primary" data-action="deck-tip-dismiss">${dx('متوجه شدم','Got it')}</button></div></div>`;
  }
  function deckGuideDialog(){
    if(!deckGuideOpen) return '';
    return `<div class="deck-note-layer deck-guide-layer deck-sheet-layer" data-action="deck-guide-close"><div class="deck-note-dialog deck-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="deckGuideTitle"><h3 id="deckGuideTitle">${dx('راهنما: ➕ یا 🔁؟','Guide: ➕ or 🔁?')}</h3>${deckGuideText()}<div class="dated-form-actions"><button type="button" class="btn btn-primary btn-mini" data-action="deck-add">${dx('➕ کار تاریخ‌دار','➕ Dated task')}</button><button type="button" class="btn btn-soft btn-mini" data-action="deck-new-routine">${dx('🔁 روتین تازه','🔁 New routine')}</button><button type="button" class="btn btn-outline btn-mini" data-action="deck-guide-close">${dx('بستن','Close')}</button></div></div></div>`;
  }
  function deckMarkTipSeen(){ if(db.preferences.deckAddTipSeen!==true){ db.preferences.deckAddTipSeen=true; persist(); } }
  // Keyboard inset from visualViewport (falls back to 0 where the API is missing).
  function deckKeyboardSync(){
    const root=document.documentElement;
    const vv=window.visualViewport;
    if(!vv){ root.style.setProperty('--kb','0px'); root.style.removeProperty('--vvh'); return; }
    const inset=Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    root.style.setProperty('--kb', (inset>40?inset:0)+'px');
    root.style.setProperty('--vvh', Math.round(vv.height)+'px');
    root.classList.toggle('kb-open', inset>40);
    if(inset>40) deckRevealFocused();
  }
  function deckRevealFocused(){
    const el=document.activeElement;
    if(!el || !el.closest || !el.closest('.deck-sheet-layer')) return;
    requestAnimationFrame(()=>{ try{ el.scrollIntoView({block:'nearest',inline:'nearest'}); }catch(e){} });
  }
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', deckKeyboardSync);
    window.visualViewport.addEventListener('scroll', deckKeyboardSync);
  }
  document.addEventListener('focusin', e=>{ if(e.target && e.target.closest && e.target.closest('.deck-sheet-layer')) setTimeout(deckRevealFocused, 260); });
  const TI=()=>window.PeyvasteImages;
  function imgPicker(scope,existing){ try{ return TI()?TI().pickerHtml(scope,existing||null):''; }catch(e){ return ''; } }
  function imgThumb(image,title,cls){ try{ return image&&TI()?TI().thumbHtml(image,title,cls):''; }catch(e){ return ''; } }
  function imgCommit(scope,existing){ try{ return TI()?TI().commit(scope,existing||null):(existing||null); }catch(e){ return existing||null; } }
  function imgClear(scope){ try{ TI()&&TI().clearDraft(scope); }catch(e){} }
  function imgRemove(image){ try{ if(image&&image.id&&TI()) TI().remove(image.id); }catch(e){} }
  function deckAddStart(){
    imgClear('deck');
    const part=calendarParts(todayKey());
    deckAdd={title:'',year:toFaDate(part.yearNum),monthId:part.monthId,dayNum:part.dayNum,error:''};
  }
  function deckAddMonths(){
    const year=westernDigits(deckAdd&&deckAdd.year);
    return year>0?monthsInYear(activeCalendar().id, year):[];
  }
  function deckAddSheet(){
    if(!deckAdd) return '';
    const cal=activeCalendar();
    const months=deckAddMonths();
    const month=months.find(item=>item.id===deckAdd.monthId)||null;
    const days=month?month.days:[];
    const dayOk=days.some(day=>day.num===deckAdd.dayNum);
    return `<div class="deck-note-layer deck-add-layer deck-sheet-layer" data-action="deck-add-close"><div class="deck-note-dialog deck-add-dialog" role="dialog" aria-modal="true" aria-labelledby="deckAddHeading"><h3 id="deckAddHeading">${dx('کار تازه','New task')}</h3><label class="field-label" for="deckAddTitle">${dx('عنوان کار','Task title')}</label><input id="deckAddTitle" class="field deck-add-field" maxlength="120" autocomplete="off" enterkeyhint="done" value="${esc(deckAdd.title)}" placeholder="${dx('مثلاً خرید نان','e.g. Buy bread')}" aria-required="true">
      ${imgPicker('deck')}
      <div class="dated-date-fields deck-add-date" role="group" aria-label="${esc(dx('تاریخ در تقویم ','Date in calendar ')+cal.label)}"><label>${dx('روز','Day')} <select id="deckAddDay" class="deck-add-field">${dayOk?'':`<option value="">${dx('روز','Day')}</option>`}${days.map(day=>`<option value="${day.num}" ${day.num===deckAdd.dayNum?'selected':''}>${esc(day.label)}</option>`).join('')}</select></label><label>${dx('ماه','Month')} <select id="deckAddMonth" class="deck-add-field">${month?'':`<option value="">${dx('ماه','Month')}</option>`}${months.map(item=>`<option value="${esc(item.id)}" ${month&&item.id===month.id?'selected':''}>${esc(item.label)}</option>`).join('')}</select></label><label>${dx('سال','Year')} <input id="deckAddYear" class="field deck-add-field deck-add-year" inputmode="numeric" autocomplete="off" value="${esc(deckAdd.year)}" aria-label="${esc(dx('سال در تقویم ','Year in calendar ')+cal.label)}"></label></div>
      <p id="deckAddError" class="dated-date-error" role="alert">${esc(deckAdd.error||'')}</p>
      <p class="helper deck-add-help">${esc(dx('پیش‌فرض امروز است. تقویم: ','Defaults to today. Calendar: ')+cal.label)}</p>
      <div class="deck-add-guide-row"><details class="deck-add-guide"><summary>ℹ️ ${dx('این چیست؟ فرقش با روتین','What is this? vs. a routine')}</summary>${deckGuideText()}</details><button type="button" class="btn btn-soft btn-mini deck-add-routine" data-action="deck-new-routine" aria-label="${dx('ساخت روتین تکراری در فرم روتین تازه','Create a repeating routine in the new-routine form')}">🔁 ${dx('ساخت روتین تکراری','New repeating routine')}</button></div>
      <div class="dated-form-actions"><button type="button" class="btn btn-primary btn-mini" data-action="deck-add-save">${dx('افزودن','Add')}</button><button type="button" class="btn btn-soft btn-mini" data-action="deck-add-close">${dx('انصراف','Cancel')}</button></div></div></div>`;
  }
  function deckAddSync(el){
    if(!deckAdd||!el) return false;
    if(el.id==='deckAddTitle'){ deckAdd.title=String(el.value||'').slice(0,120); return true; }
    if(el.id==='deckAddYear'){ deckAdd.year=String(el.value||'').slice(0,8); return true; }
    if(el.id==='deckAddMonth'){ deckAdd.monthId=el.value||''; return true; }
    if(el.id==='deckAddDay'){ deckAdd.dayNum=Number(el.value)||0; return true; }
    return false;
  }
  function deckAddDateChanged(el){
    // Rebuild the month/day lists of the sheet for the new year or month, in the active calendar.
    if(!deckAdd) return;
    const months=deckAddMonths();
    if(!months.length){ deckAdd.error='این سال خارج از محدودهٔ ۱ ژانویه ۱۹۰۰ تا ۳۱ دسامبر ۲۱۰۰ میلادی است.'; }
    else {
      const month=months.find(item=>item.id===deckAdd.monthId);
      if(!month) deckAdd.error=el.id==='deckAddYear'?'این ماه در سال انتخاب‌شده وجود ندارد؛ ماه را دوباره انتخاب کن.':'';
      else deckAdd.error=month.days.some(day=>day.num===deckAdd.dayNum)?'':'این روز در ماه انتخاب‌شده وجود ندارد؛ روز را دوباره انتخاب کن.';
    }
    armDeckFocus('#'+el.id);
    render();
  }
  function deckAddSave(){
    if(!deckAdd||datedSaving) return;
    datedSaving=true;
    try{
      const title=String(deckAdd.title||'').trim().slice(0,120);
      if(!title){ deckAdd.error=dx('عنوان کار لازم است.','A title is required.'); armDeckFocus('#deckAddTitle'); render(); return; }
      const cal=activeCalendar();
      const year=westernDigits(deckAdd.year);
      const error=dateChoiceError(cal.id, year, deckAdd.monthId, deckAdd.dayNum);
      if(error){ deckAdd.error=error; armDeckFocus('#deckAddDay'); render(); return; }
      const key=keyFromParts(cal.id, year, deckAdd.monthId, deckAdd.dayNum);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(key)){ deckAdd.error='این تاریخ در محدودهٔ پشتیبانی‌شده نیست.'; render(); return; }
      if(!Array.isArray(db.datedTasks)) db.datedTasks=[];
      const id=uid();
      const image=imgCommit('deck');
      db.datedTasks.push(image?{id,title,date:key,done:false,image}:{id,title,date:key,done:false});
      const today=todayKey();
      const when=datedWhen(key);
      let message;
      if(key===today){
        message=`ذخیره شد: ${title} · امروز در کارت‌ها و فهرست.`;
        deckMemory.key='dated:'+id; deckMemory.neighbor='';
        const pending=pendingDeckTasks(today);
        const idx=pending.findIndex(item=>item.id===deckMemory.key);
        if(idx>=0){ deckMemory.index=idx; wheel.offset=idx; wheel.plan=idx; wheel.noted=idx; }
      } else if(key>today){
        message=`ذخیره شد: ${title} · ${when}. تا آن روز در کارهای پیشِ رو می‌ماند و در کارت‌های امروز نمی‌آید.`;
        deckAddDashNotice=message;
      } else {
        message=`ذخیره شد: ${title} · ${when}.`;
        deckAddDashNotice=message;
      }
      persist();
      deckAdd=null;
      deckAddNotice=message;
      clearTimeout(deckAddNoticeTimer);
      deckAddNoticeTimer=setTimeout(()=>{ deckAddNotice=''; const node=document.getElementById('deckAddSaved'); if(node) node.remove(); }, 5200);
      armDeckFocus('[data-action="deck-add"]');
      render();
      showToast(message);
    } finally { datedSaving=false; }
  }
  function cardDayNote(key, cardId){
    const bag=db.dayNotes && db.dayNotes[key];
    const text=bag && typeof bag==='object' ? bag[cardId] : '';
    return typeof text==='string' ? text : '';
  }
  function setCardDayNote(key, cardId, text){
    if(!db.dayNotes || typeof db.dayNotes!=='object' || Array.isArray(db.dayNotes)) db.dayNotes={};
    const value=String(text||'').replace(/\u0000/g,'').trim().slice(0,2000);
    if(!value){
      if(db.dayNotes[key]) delete db.dayNotes[key][cardId];
      if(db.dayNotes[key] && !Object.keys(db.dayNotes[key]).length) delete db.dayNotes[key];
      return;
    }
    db.dayNotes[key]??={};
    db.dayNotes[key][cardId]=value;
  }
  let deckListDate = ''; // 8.4.15: list-view day ('' = today); in-memory only
  function deckActiveDate(){ if(!deckListDate) return todayKey(); // 8.6.11 (r19): the day also applies to the card wheel
  if(deckListDate===todayKey()){ deckListDate=''; return todayKey(); } return deckListDate; }
  let deckMenuOutsideUntil = 0;
  let deckMenuOpen = false, deckListScroll = 0, deckPinch = null, deckTouchBlock = false, deckLeaving = false, deckExitToken = 0;
  const DECK_TONES = ['auto','day','night'];
  function deckTonePref(){ return ['auto','day','night'].includes(db.preferences.deckTone) ? db.preferences.deckTone : 'auto'; }
  function deckTone(){ const t=deckTonePref(); if(t!=='auto') return t; return document.documentElement.dataset.appearance==='night'?'night':'day'; }
  function syncDeckTone(){ document.querySelectorAll('.task-deck').forEach(el=>{ el.dataset.tone=deckTone(); }); }
  function deckMaterial(){ return DECK_MATERIALS.includes(db.preferences.deckMaterial) ? db.preferences.deckMaterial : 'water'; }
  function dx(fa,en){ return deckLang()==='en' ? en : fa; }
  function deckMaterialName(key){ return (deckLang()==='en' ? {water:'Water',fire:'Fire',air:'Air',earth:'Earth',clear:'Clear',glass:'Colorless glass',frost:'Dew',kashi:'Arabesque',clay:'Clay',borealis:'Northern lights',paper:'Paper and ink',obsidian:'Obsidian',neon:'Neon',carbon:'Carbon',marble:'Marble',velvet:'Velvet',sakura:'Blossom',abyss:'Depths',holo:'Iridescent',termeh:'Termeh',moss:'Moss'} : {water:'آب',fire:'آتش',air:'هوا',earth:'خاک',clear:'شفاف بی‌رنگ',glass:'شیشه‌ای بی‌رنگ',frost:'شبنم',kashi:'اسلیمی',clay:'گِل‌رُس',borealis:'شمال‌تاب',paper:'کاغذین',obsidian:'آبسیدین',neon:'نئون',carbon:'کربن',marble:'مرمر',velvet:'مخمل',sakura:'شکوفه',abyss:'ژرفا',holo:'رنگین‌تاب',termeh:'ترمه',moss:'خزه‌زار'})[key]; }
  function deckArt(){
    const kind=deckMaterial();
    const paths={
      water:'<path d="M-20 161C46 107 111 188 180 147S301 117 380 151V280H-20Z" fill="currentColor" opacity=".09"/><g fill="none" stroke="currentColor"><path d="M-20 161C46 107 111 188 180 147S301 117 380 151" opacity=".35"/><path d="M-20 174C46 120 111 201 180 160S301 130 380 164" opacity=".2"/><path d="M-20 190C46 136 111 217 180 176S301 146 380 180" opacity=".12"/></g>',
      fire:'<path d="M-10 280C15 244 9 206 33 181C22 211 58 205 50 164C82 201 63 225 87 243C80 213 114 210 105 183C147 228 133 250 164 280Z" fill="currentColor" opacity=".14"/><path d="M19 280C47 251 30 234 50 214C46 239 78 236 72 214C104 249 96 258 111 280Z" fill="currentColor" opacity=".12"/><g fill="currentColor" opacity=".4"><circle cx="33" cy="158" r="1.3"/><circle cx="90" cy="184" r="1"/><circle cx="60" cy="145" r=".8"/></g>',
      air:'<g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M-20 185C40 137 120 200 164 160S265 138 380 164" stroke-width="25" opacity=".065"/><path d="M-20 192C40 144 120 207 164 167S265 145 380 171" stroke-width="1.4" opacity=".28"/><path d="M-20 210C40 162 120 225 164 185S265 163 380 189" stroke-width="8" opacity=".06"/></g>',
      earth:'<path d="M-20 204 56 174 114 204 194 177 282 206 380 172V290H-20Z" fill="currentColor" opacity=".08"/><path d="M-20 222 73 193 131 228 213 201 291 228 380 199" fill="none" stroke="currentColor" opacity=".22"/><path d="M-20 245 91 218 151 246 228 223 320 251 380 230" fill="none" stroke="currentColor" opacity=".15"/>'
    };
    if(!paths[kind]) return '';
    return `<div class="deck-element-art" aria-hidden="true"><svg viewBox="0 0 360 280" preserveAspectRatio="none">${paths[kind]}</svg></div>`;
  }
  function deckCard(task, index, active){
    if(task.kind==='quote') return deckQuoteCard(task, index, active);
    const t=deckT();
    const day=deckActiveDate(),future=day>todayKey();
    const note=cardDayNote(day, task.id);
    const noteHtml=note?`<p class="task-day-note">${esc(note)}</p>`:'';
    const noteBtn=active&&!future?`<button type="button" class="task-note-btn" data-action="deck-note" aria-haspopup="dialog" aria-label="${esc((note?dx('ویرایش یادداشت: ','Edit note: '):dx('افزودن یادداشت: ','Add note: '))+task.name)}" title="${esc(note?dx('ویرایش یادداشت','Edit note'):dx('افزودن یادداشت','Add note'))}" data-has-note="${note?'1':'0'}">${icon('edit')}<span>${esc(note?dx('ویرایش یادداشت','Edit note'):dx('افزودن یادداشت','Add note'))}</span></button>`:'';
    return `<article class="task-card${active?' is-current':''}${task.kind==='dated'?' is-dated':''}" data-wheel="${index}" data-kind="${esc(task.kind||'routine')}" data-level="${esc(task.level)}" data-routine="${esc(task.routineName)}" data-emoji="${esc(task.routineEmoji)}" data-task-id="${esc(task.id)}" ${active?'aria-current="true"':'aria-hidden="true"'}>
      ${deckArt()}<div class="task-scroll"><div class="task-face"><div class="task-face-copy"><h2 ${active?'id="taskDeckTitle"':''}>${esc(task.name)}</h2></div>${task.image?imgThumb(task.image,task.name,'ti-card-thumb'):`<div class="task-emoji" aria-hidden="true">${esc(task.emoji)}</div>`}</div><p class="task-target"><strong>${esc(task.target)}</strong></p>${noteHtml}</div>
      ${noteBtn}
      ${active&&!future?`<button type="button" class="btn btn-primary task-done" data-action="deck-done" aria-label="${esc(t.doneLabel)}">${icon('check')} ${esc(t.done)}</button>`:''}
    </article>`;
  }
  function deckNoteDialog(task){
    if(!deckNoteFor || !task || task.id!==deckNoteFor) return '';
    const note=cardDayNote(deckActiveDate(), task.id);
    return `<div class="deck-note-layer deck-sheet-layer" data-action="deck-note-close"><div class="deck-note-dialog" role="dialog" aria-modal="true" aria-labelledby="deckNoteTitle"><h3 id="deckNoteTitle">${dx('یادداشت همین کارت','Note for this card')}</h3><p class="helper">${dx('فقط برای همین کارت و همین روزِ تهران ذخیره می‌شود. فردا روی این کارت دیده نمی‌شود و با یادداشت روتین در صفحهٔ امروز فرق دارد.','Saved for this card and this Tehran day only. It is not shown on the card tomorrow, and it is separate from the routine note.')}</p><label class="field-label" for="deckNoteInput">${esc(task.name)}</label><textarea id="deckNoteInput" maxlength="2000" rows="5" placeholder="${dx('یادداشت این روز…','Note for this day…')}">${esc(note)}</textarea><div class="dated-form-actions"><button type="button" class="btn btn-primary btn-mini" data-action="deck-note-save">${dx('ذخیره','Save')}</button>${note?`<button type="button" class="btn btn-outline btn-mini" data-action="deck-note-delete">${dx('حذف یادداشت','Remove note')}</button>`:''}<button type="button" class="btn btn-soft btn-mini" data-action="deck-note-close">${dx('انصراف','Cancel')}</button></div></div></div>`;
  }
  function deckListHtml(tasks){
    return `<ul class="deck-checklist" aria-label="${tasks[0]&&tasks[0].date!==todayKey()?dx('کارهای برنامه‌ریزی‌شدهٔ این روز','Scheduled tasks for this day'):dx('کارهای برنامه‌ریزی‌شدهٔ امروز','Today’s scheduled tasks')}">${tasks.map((task,index)=>`<li class="deck-list-row ${task.done?'is-done':''}${task.kind==='dated'?' is-dated':''}" data-hue="${index%6}" data-list-task="${esc(task.id)}"><label class="deck-list-label"><input type="checkbox" data-deck-check ${task.kind==='dated'?`data-dated="${esc(task.datedId)}"`:`data-routine="${esc(task.routineId)}" data-habit="${esc(task.habitId)}"`} data-task-id="${esc(task.id)}" ${task.done?'checked':''} ${task.kind!=='dated'&&task.date>todayKey()?'disabled':''}><span class="deck-list-check" aria-hidden="true">${icon('check')}</span><span class="deck-list-copy"><strong>${esc(task.name)}</strong><small>${esc(task.routineName)}</small><span class="deck-list-target">${esc(task.target)}</span></span></label>${task.image?imgThumb(task.image,task.name,'ti-list-thumb'):''}${task.kind==='dated'||task.date!==todayKey()?'':`<button type="button" class="deck-list-open" data-action="deck-open-card" data-task-id="${esc(task.id)}" aria-label="${esc(dx('نمایش کارت: ','Show card: ')+task.name)}">${icon('layers')}</button>`}</li>`).join('')}</ul>`;
  }
  function deckSetView(mode,taskId){
    if(!ui.deck || !['wheel','list'].includes(mode)) return;
    const list=document.querySelector('.deck-list-stage');
    if(list) deckListScroll=list.scrollTop;
    wheelCancel(); deckDrag=null;
    if(taskId && pendingDeckTasks(deckActiveDate()).some(task=>task.id===taskId)) deckMemory.key=taskId;
    deckViewMode=mode; db.preferences.deckView=mode; deckMenuOpen=false; // r19: keep the shown day when switching list <-> cards
    persist(); armDeckFocus('.task-deck-stage'); render();
    showToast(mode==='list' ? dx('نمای فهرست؛ برای بازگشت دو انگشت را باز کن.','List view; spread two fingers to return.') : dx('نمای کارت‌ها','Card view'));
  }
  function deckToggleList(input){
    if(!ui.deck || deckViewMode!=='list')return;
    if(input.dataset.dated){
      const item=(db.datedTasks||[]).find(task=>task.id===input.dataset.dated);
      if(!item) return;
      const checked=!!input.checked;
      if(checked && item.done) return;
      item.done=checked;
      persist(); if(checked) cueDeckChange();
      const row=input.closest('.deck-list-row');
      const paint=()=>render();
      if(checked && row){
        input.disabled=true;
        deckLeaving=true; deckTouchBlock=true;
        deckSwallowClick=true; deckSwallowUntil=Date.now()+900; deckSwallowReason='list';
        row.classList.add('is-just-done');
        row.appendChild(deckCheerNode(deckMotionReduced()));
        deckSayCheer();
        const token=++deckExitToken;
        setTimeout(()=>{ if(token===deckExitToken){ deckLeaving=false; deckTouchBlock=false; paint(); } }, deckMotionReduced()?420:900);
      } else paint();
      return;
    }
    const date=deckActiveDate(),r=db.routines.find(item=>item.id===input.dataset.routine);
    if(date>todayKey()){ input.checked=!input.checked; return; }
    if(!r || !isActive(r.id) || !scheduledHabits(r,date).some(h=>h.id===input.dataset.habit))return;
    deckListScroll=document.querySelector('.deck-list-stage')?.scrollTop||0;
    const record=entryForWrite(date,r.id);
    record.done ||= {};
    const checked=!!input.checked;
    if(checked && record.done[input.dataset.habit]) return;
    record.done[input.dataset.habit]=checked;
    if(!checked)deckMemory.key=deckTaskId(r.id,input.dataset.habit);
    persist(); if(checked)cueDeckChange();
    const rid=r.id,hid=input.dataset.habit;
    const row=input.closest('.deck-list-row');
    const paint=()=>{
      render();
      requestAnimationFrame(()=>{const target=[...document.querySelectorAll('[data-deck-check]')].find(el=>el.dataset.routine===rid&&el.dataset.habit===hid);target?.focus({preventScroll:true});});
    };
    const token=++deckExitToken;
    const finish=()=>{ if(token===deckExitToken){ deckLeaving=false; paint(); } };
    if(checked && row){
      input.disabled=true;
      deckLeaving=true;
      deckTouchBlock=true;
      deckSwallowClick=true;
      deckSwallowUntil=Date.now()+900; deckSwallowReason='list';
      row.classList.add('is-just-done');
      row.appendChild(deckCheerNode(deckMotionReduced()));
      deckSayCheer();
      setTimeout(()=>{ deckTouchBlock=false; finish(); }, deckMotionReduced()?420:900);
      return;
    }
    paint();
  }
  function deckOptionsHtml(){
    if(!deckMenuOpen)return '';
    const auto=db.preferences.deckAutoOpen===true, sound=!!db.preferences.deckSound, vib=!!db.preferences.deckVibrate, iran=db.preferences.accent==='iran';
    const sw=on=>`<span class="hm-switch" data-on="${on}" aria-hidden="true"><i></i></span><span class="hm-state">${dx(on?'روشن':'خاموش',on?'On':'Off')}</span>`;
    const row=(action,ic,label,on)=>`<button type="button" class="hm-row" data-action="${action}" aria-pressed="${on}"><span class="hm-ic" aria-hidden="true">${ic}</span><span class="hm-label">${label}</span>${sw(on)}</button>`;
    const toneIc={auto:'🌗',day:'☀️',night:'🌙'}, toneLb={auto:dx('هماهنگ','Match app'),day:dx('روشن','Light'),night:dx('تیره','Dark')};
    return `<div class="deck-options deck-hmenu" id="deckOptions" role="dialog" aria-modal="false" aria-labelledby="deckMenuTitle"><div class="hm-head"><strong id="deckMenuTitle"><span aria-hidden="true">☰</span> ${dx('منوی کارت‌ها','Card menu')}</strong><button type="button" class="hm-close" data-action="deck-options" aria-label="${dx('بستن منو','Close menu')}"><span aria-hidden="true">✕</span></button></div><div class="hm-section"><p class="hm-title"><span aria-hidden="true">🃏</span> ${dx('چیدمان کارت‌ها','Card layout')}</p><div class="hm-seg hm-seg2" role="radiogroup" aria-label="${dx('چیدمان کارت‌ها','Card layout')}">${[['wheel','🎡',dx('چرخ‌فلکی','Wheel')],['pile','🃏',dx('پرتابی','Pile')]].map(([k,ic,lb])=>`<button type="button" role="radio" data-action="deck-layout" data-value="${k}" aria-checked="${deckLayoutPref()===k}" aria-pressed="${deckLayoutPref()===k}"><span aria-hidden="true">${ic}</span> ${lb}</button>`).join('')}</div></div><div class="hm-section"><button type="button" class="hm-row hm-studio" data-action="look-studio" aria-haspopup="dialog"><span class="hm-ic" aria-hidden="true">🎨</span><span class="hm-label">${dx('شخصی‌سازی تم','Personalize theme')}<small class="hm-sub">${dx('پس‌زمینه، کارت، دکمه‌ها، رنگ، صدا','Background, cards, buttons, colour, sound')}</small></span><span class="hm-go" aria-hidden="true">‹</span></button></div><div class="hm-section hm-rows">${row('deck-iran','<i class="iran-motif"></i>',dx('تم ایران','Iran theme'),iran)}${row('deck-sound','🔔',deckT().sound,sound)}${row('deck-vibrate','📳',deckT().vibrate,vib)}${row('deck-auto-open','🚀',dx('باز شدن مستقیم صفحهٔ تمرکز','Open focus on start'),auto)}</div>${window.PeyvasteDonate?`<div class="hm-section hm-rows"><button type="button" class="hm-row hm-donate" data-action="donate-open" aria-haspopup="dialog"><span class="hm-ic" aria-hidden="true">💛</span><span class="hm-label">${dx('حمایت از پیوسته','Support Peyvaste')}</span><span class="hm-chev" aria-hidden="true">${dx('‹','›')}</span></button></div>`:''}<p class="hm-help">${dx('سطح انتخابی برای همهٔ کارهای روتین فعلی در امروز است. خاموش کردن شروع مستقیم همین‌جا ذخیره می‌شود و برگشت به داشبورد را نمی‌بندد.','The selected level applies to the current routine for today. Turning off the direct start is saved here and still leaves the dashboard reachable.')}</p></div>`;
  }


  function renderDeckEntry(){
    const t = deckT();
    const n = pendingDeckTasks(deckActiveDate()).length;
    return `<section class="deck-entry card" aria-label="${esc(t.entryTitle)}">
      <div class="deck-entry-copy">
        <span class="deck-entry-kicker">✦ ${esc(t.entryKicker)}</span>
        <strong>${esc(t.entryTitle)}</strong>
        <p>${esc(t.entryBody)}</p>
        <p class="deck-entry-count">${esc(n ? t.entryPending(n) : t.entryNone)}</p>
      </div>
      <button type="button" class="btn btn-primary" data-action="open-task-deck">${esc(t.entryAction)} ${icon('arrow')}</button>
    </section>`;
  }
  function deckSettingsHtml(){
    const t = deckT();
    const sound = !!db.preferences.deckSound;
    const vib = !!db.preferences.deckVibrate;
    const choice = on => esc(on ? t.soundOn : t.soundOff);
    const auto=db.preferences.deckAutoOpen===true;
    return `<div class="appearance-setting r17-pointer"><div><strong>🎵 صداها</strong><p class="helper">صدای دکمه‌ها و ورق زدن، صدای پایان و صدای پس‌زمینهٔ تنفس حالا در «شخصی‌سازی تم» است (با پخش نمونه).</p></div><button type="button" class="btn btn-soft" data-action="look-studio" data-section="sound">🎵 انتخاب صداها</button></div><div class="appearance-setting"><strong>📳 ${esc(t.settingsVibrate)}</strong><p class="helper">${esc(t.settingsVibrateHelp)}</p><div class="appearance-options"><button type="button" class="size-option ${vib ? 'selected' : ''}" data-action="deck-vibrate" aria-pressed="${vib}">${choice(vib)}</button></div></div><div class="appearance-setting"><strong>باز شدن مستقیم صفحهٔ تمرکز</strong><p class="helper">پیش‌فرض خاموش است. اگر روشن شود، با هر باز شدن تازهٔ پیوسته، بعد از آماده شدن اطلاعات، صفحهٔ تمرکز می‌آید. برگشت به داشبورد و تنظیمات مثل قبل می‌ماند و خاموش کردن ذخیره می‌شود.</p><div class="appearance-options"><button type="button" class="size-option ${auto?'selected':''}" data-action="deck-auto-open" aria-pressed="${auto}">${auto?'روشن است · خاموش کن':'خاموش است · روشن کن'}</button></div></div>`;
  }
  function deckLevelBar(task){
    const t = deckT();
    const current = task.level;
    const btn = (key, label) => `<button type="button" class="deck-level ${current===key?'on':''}" data-action="deck-level" data-level="${key}" role="radio" aria-checked="${current===key}" aria-label="${esc(LEVELS[key].title)}">${esc(label)}</button>`;
    return `<div class="deck-level-bar"><span class="deck-level-kicker">${esc(t.levelKicker)} · ${esc(task.routineEmoji)} ${esc(task.routineName)}</span><div class="deck-levels" role="radiogroup" aria-label="${esc(t.levelGroup)}">${btn('hard', t.levelHard)}${btn('normal', t.levelNormal)}${btn('great', t.levelGreat)}</div></div>`;
  }
  function deckDateHtml(count){
    const day=deckActiveDate(), today=todayKey();
    const rel=day===today?'':day===addDays(today,-1)?dx('دیروز','Yesterday'):day===addDays(today,1)?dx('فردا','Tomorrow'):'';
    return `<p class="deck-date${day!==today?' is-other-day':''}" data-deck-date data-day="${esc(day)}">${rel?`<b>${esc(rel)}</b> · `:''}${esc(calendarDayLabel(day))}${count!=null?`<span class="deck-pending-count"><i class="dd-sep" aria-hidden="true">•</i>${deckLang()==='en'?count+' left':toFa(count)+' کار مانده'}</span>`:''}</p>${day!==today?`<button type="button" class="deck-today-btn" data-action="deck-list-today">${dx('امروز','Today')}</button>`:''}`;
  }
  function deckSetLevel(level){
    if(!Object.prototype.hasOwnProperty.call(LEVELS, level)) return;
    if(wheel.mode!=='idle') wheelHalt(false);
    const day = deckActiveDate();
    if(day > todayKey()) return;
    const tasks = pendingDeckTasks(day, deckViewMode==='list');
    if(!tasks.length) return;
    if(deckCurIsQuote()) return;
    const task = tasks[resolveDeckIndex(tasks)];
    if(!task || !isActive(task.routineId)) return;
    const record = entryForWrite(day, task.routineId);
    record.level = level;
    persist();
    armDeckFocus(`[data-action="deck-level"][data-level="${level}"]`);
    render();
  }
  function renderTaskDeck(){
    const t=deckT(),day=deckActiveDate(),isToday=day===todayKey(),future=day>todayKey(),real=pendingDeckTasks(day),tasks=deckNavTasks(day),all=pendingDeckTasks(day,true);
    const i=rememberDeck(tasks),curIt=tasks[i],isQ=!!curIt&&curIt.kind==='quote',task=isQ?(real[0]||all[0]):(curIt||all.find(item=>item.id===deckMemory.key)||all[0]);
    const list=deckViewMode==='list';
    const bar=`<button type="button" class="deck-tool deck-menu-btn" data-action="deck-options" aria-haspopup="dialog" aria-expanded="${deckMenuOpen}" aria-controls="deckOptions" aria-label="${dx('منوی کارت‌ها: ظاهر و تنظیمات','Card menu: appearance and settings')}" title="${dx('منو','Menu')}"><svg class="hm-burger" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path class="l1" d="M4 7h16"/><path class="l2" d="M4 12h16"/><path class="l3" d="M4 17h16"/></svg></button>`;
    // 8.4.17: difficulty control sits on the title row; the pending count follows the date.
    const heading=`<div class="deck-heading${task&&!future&&!isQ?' has-levels':''}"><h1>${dx('همین یک قدم','One step at a time')}${task&&!future&&!isQ?deckLevelBar(task):''}</div>`;
    const toolbar=`<div class="deck-toolbar">${deckDateHtml(real.length)}</div>`;
    const mindBtn=`<button type="button" class="deck-tool deck-mind-btn" data-action="mind-open" aria-haspopup="dialog" aria-label="${dx('خودشناسی، تنفس آگاهانه و بازدید درون','Self-knowledge, mindful breathing and inner check-in')}" title="${dx('خودشناسی و تنفس','Mindfulness')}"><svg class="mind-glyph" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M12 4.5c2.1 2.2 2.9 4.6 2.9 7.1 0 2.6-1.3 4.6-2.9 5.9-1.6-1.3-2.9-3.3-2.9-5.9 0-2.5.8-4.9 2.9-7.1z"/><path d="M9.4 9.2C7 8.6 4.8 9 3 10.3c.6 3.8 3.6 6.6 9 7.2"/><path d="M14.6 9.2c2.4-.6 4.6-.2 6.4 1.1-.6 3.8-3.6 6.6-9 7.2"/><path d="M4 19.5c2.6-.9 5.3-1.3 8-1.3s5.4.4 8 1.3"/></g></svg></button>`;
    const viewToggle=`<button type="button" class="deck-tool deck-view-toggle" data-action="deck-view" aria-label="${dx(list?'تبدیل به چرخ کارت‌ها':'تبدیل به فهرست قابل تیک‌زدن',list?'Switch to card wheel':'Switch to checklist')}">${icon(list?'layers':'check')}<span>${dx(list?'کارت‌ها':'فهرست',list?'Cards':'List')}</span></button>`;
    const empty=`<div class="task-empty"><span aria-hidden="true">✦</span><h2>${esc(t.emptyTitle)}</h2><p>${esc(t.emptyBody)}</p>${all.length?`<button type="button" class="btn" data-action="deck-view">${dx('دیدن کارهای انجام‌شده','View completed tasks')}</button>`:''}</div>`;
    const doneExtra=!list&&!future&&isQ&&real.length?deckDoneBtnHtml():'';
    const stage=list?`<div class="task-deck-stage deck-list-stage" tabindex="0" role="region" aria-label="${isToday?dx('فهرست کارهای امروز','Today’s checklist'):dx('فهرست کارهای ','Checklist for ')+esc(calendarDayLabel(day))}" data-day="${esc(day)}">${all.length?deckListHtml(all):empty}</div>`:!tasks.length?`<div class="task-deck-stage" tabindex="0">${empty}</div>`:`<div class="task-deck-stage" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${esc(t.stageLabel)}"><div class="deck-gadget"><div class="task-deck-track" style="--p:0">${tasks.map((item,index)=>deckCard(item,index,index===i)).join('')}</div>${doneExtra}</div></div>`;
    const nav=`<footer class="task-deck-nav has-tools"><div class="deck-nav-menu">${bar}${deckOptionsHtml()}</div>${!list?`<button type="button" class="deck-step" data-action="deck-prev" ${tasks.length<2?'disabled':''} aria-label="${esc(t.upLabel)}">↑</button>`:''}${viewToggle}${!list?`<button type="button" class="deck-step" data-action="deck-next" ${tasks.length<2?'disabled':''} aria-label="${esc(t.downLabel)}">↓</button>`:''}${mindBtn}<button type="button" class="deck-add-btn" data-action="deck-add" aria-haspopup="dialog" aria-expanded="${deckAdd?'true':'false'}" aria-label="${dx('افزودن کار تازه','Add a new task')}" title="${dx('افزودن کار','Add task')}"><svg class="deck-add-glyph" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg></button><button type="button" class="deck-dash-btn" data-action="deck-close" aria-label="${esc(t.backShort)}" title="${esc(t.backShort)}"><svg class="deck-add-glyph deck-dash-glyph" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></g></svg></button></footer>`;
    const addNotice=deckAddNotice?`<p id="deckAddSaved" class="deck-add-saved" role="status">${esc(deckAddNotice)}</p>`:'';
    return `<section class="task-deck" data-layout="${deckLayoutPref()}" data-material="${deckMaterial()}" data-tone="${deckTone()}" data-tone-pref="${deckTonePref()}" data-view="${deckViewMode}" data-sheet="${deckAdd?'add':deckNoteFor?'note':''}" data-count="${tasks.length}" data-index="${i}" data-task-id="${esc(task?.id||'')}" data-level="${esc(task?.level||'')}" lang="${deckLang()}" aria-label="${esc(t.region)}">${heading}${toolbar}${r19MoodQuick(day,'deck')}${stage}${addNotice}${nav}${deckNoteDialog(tasks.find(item=>item.id===deckNoteFor)||task)}${deckAddSheet()}${deckGuideDialog()}</section>`;
  }

  function openTaskDeck(){
    if(ui.modal){ ui.modal = null; ui.draft = null; }
    deckScroll = window.scrollY || 0;
    wheelCancel();
    wheel.offset=0; wheel.plan=0; wheel.noted=0; wheel.originKey='';
    deckMenuOpen=false; deckResetPinch(); deckListDate='';
    ui.deck = true;
    if(!(history.state && history.state.peyvasteDeck)){
      try{ history.pushState({peyvasteDeck:true}, ''); }catch(e){}
    }
    armDeckFocus('.task-deck-stage');
    render();
    const tasks = deckNavTasks(deckActiveDate());
    announceDeck(tasks[0], tasks.length ? 0 : -1, tasks.length);
  }
  function finishCloseDeck(){
    wheelCancel();
    deckExitToken++;
    deckLeaving=false;
    ui.deck = false; deckListDate=''; deckMenuOpen=false; deckNoteFor=''; deckAdd=null; deckGuideOpen=false; deckResetPinch(); deckDrag=null;
    if(deckPendingRoutine){ deckPendingRoutine=false; ui.draft=emptyDraft(); ui.modal='new'; }
    if(deckAddDashNotice){ datedNotice=deckAddDashNotice; deckAddDashNotice=''; }
    render();
    requestAnimationFrame(() => {
      window.scrollTo(0, deckScroll || 0);
      const back = document.querySelector('[data-action="open-task-deck"]');
      if(back) back.focus({preventScroll:true});
    });
  }
  function closeTaskDeck(){
    if(history.state && history.state.peyvasteDeck){
      try{ history.back(); return; }catch(e){}
    }
    finishCloseDeck();
  }
  function deckJump(index, focusSelector){
    const tasks = deckNavTasks(deckActiveDate());
    if(tasks.length < 2) return;
    const next = Math.min(tasks.length - 1, Math.max(0, Math.round(Number(index)||0)));
    const cur = wheelMod(deckMemory.index, tasks.length);
    if(next === cur && wheel.mode === 'idle') return;
    wheelCancel();
    wheel.offset = next;
    wheel.plan = next;
    wheel.noted = next;
    deckMemory.key = tasks[next].id;
    deckMemory.neighbor = '';
    deckMemory.index = next;
    armDeckFocus(focusSelector);
    if(next !== cur) cueDeckChange(next>cur?1:-1);
    announceDeck(tasks[next], next, tasks.length);
    render();
  }
  function deckStep(delta, focusSelector){
    const tasks = deckNavTasks(deckActiveDate());
    if(tasks.length < 2) return;
    if(deckIsPile()){ pileStep(delta, focusSelector); return; }
    const base = wheel.mode==='idle' ? wheelMod(resolveDeckIndex(tasks), tasks.length) : wheel.plan;
    const target = base + delta;
    const next = wheelMod(target, tasks.length);
    if(deckMotionReduced()){
      const cur = wheelMod(deckMemory.index, tasks.length);
      wheelCancel();
      wheel.offset = next; wheel.plan = next; wheel.noted = next;
      deckMemory.index = next; deckMemory.key = tasks[next].id; deckMemory.neighbor = '';
      armDeckFocus(focusSelector);
      if(next !== cur) cueDeckChange(delta>0?1:-1);
      announceDeck(tasks[next], next, tasks.length);
      render();
      return;
    }
    wheel.plan = target;
    wheel.chimed = false;
    deckMemory.index = next;
    deckMemory.key = tasks[next].id;
    wheel.focusSel = focusSelector || '.task-deck-stage';
    if(!wheel.originKey) wheel.originKey = tasks[wheelMod(Math.round(wheel.offset), tasks.length)]?.id || '';
    wheelEase(target);
  }
  function deckCheerNode(reduced){
    const node=document.createElement('div');
    node.className='deck-cheer'+(reduced?' is-still':'');
    const sparks=reduced?'':[0,1,2,3,4].map(i=>`<i class="deck-spark s${i}" aria-hidden="true"></i>`).join('');
    const ring=reduced?'':`<span class="deck-cheer-ring" aria-hidden="true"></span>`;
    node.innerHTML=`<div class="deck-cheer-mark" aria-hidden="true">${ring}<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24"></circle><path d="M20 33.5 28 41.5 45 23"></path></svg>${sparks}</div><p class="deck-cheer-line">یه قدم جلوتر رفتی!</p>`;
    return node;
  }
  function deckSayCheer(){
    let live=document.getElementById('deckAnnouncer');
    if(!live){
      live=document.createElement('div');
      live.id='deckAnnouncer';
      live.className='deck-sr';
      live.setAttribute('aria-live','polite');
      live.setAttribute('aria-atomic','true');
      document.body.appendChild(live);
    }
    if(live.textContent==='یه قدم جلوتر رفتی!') return;
    live.textContent='';
    requestAnimationFrame(()=>{ if(live) live.textContent='یه قدم جلوتر رفتی!'; });
  }
  function deckRevealAfterDone(){
    const date=todayKey();
    const left=deckNavTasks(date);
    const ni=left.length?resolveDeckIndex(left):-1;
    announceDeck(left[ni], ni, left.length);
    armDeckFocus(left.length ? '.task-done' : '[data-action="deck-close"]');
    render();
  }
  function deckPlayLeave(card, token){
    card.classList.add('is-done-leaving');
    const from=card.style.transform || 'translate3d(0, -50%, 0)';
    const lift=-(card.offsetHeight / 2 + 40);
    const motion=card.animate([
      { transform: from, opacity: 1, offset: 0 },
      { transform: from, opacity: 1, offset: 0.2 },
      { transform: `translate3d(0, ${lift}px, 0) rotateX(12deg) scale(0.9)`, opacity: 0, offset: 1 }
    ], { duration: 460, easing: 'cubic-bezier(0.2, 0.75, 0.2, 1)', fill: 'forwards' });
    const finish=()=>{
      if(token!==deckExitToken) return;
      deckExitToken++;
      deckLeaving=false;
      deckTouchBlock=false;
      if(ui.deck) deckRevealAfterDone();
    };
    motion.onfinish=finish;
    setTimeout(finish, 560);
  }
  function deckMarkDone(){
    if(wheel.mode!=='idle' || deckLeaving || deckPinch || deckTouchBlock) return;
    const date = deckActiveDate(); // r19: a card shown for another day is recorded on that day
    if(date>todayKey()) return;
    const tasks = pendingDeckTasks(date);
    if(!tasks.length) return;
    if(deckCurIsQuote()) return; // r19-2: a quote card is not a task
    const i = resolveDeckIndex(tasks);
    const task = tasks[i];
    if(task.kind==='dated'){
      const item=(db.datedTasks||[]).find(entry=>entry.id===task.datedId);
      if(!item || item.done) return;
      item.done=true;
    } else {
    const routine = db.routines.find(r => r.id === task.routineId);
    if(!routine || !isActive(task.routineId) || !scheduledHabits(routine, date).some(h => h.id === task.habitId)) return;
    const record = entryForWrite(date, task.routineId);
    if(record.done[task.habitId]) return;
    record.done[task.habitId] = true;
    }
    deckMemory.key = '';
    deckMemory.neighbor = (tasks[i + 1] || tasks[i - 1] || {}).id || '';
    deckMemory.index = Math.min(i, Math.max(0, tasks.length - 2));
    persist();
    cueDeckChange();
    const card=document.querySelector('.task-card.is-current');
    const reduced=deckMotionReduced();
    if(!card || deckViewMode==='list'){
      deckRevealAfterDone();
      return;
    }
    deckLeaving=true;
    deckTouchBlock=true;
    deckSwallowClick=true;
    deckSwallowUntil=Date.now()+(reduced?700:1400); deckSwallowReason='done';
    const token=++deckExitToken;
    const button=card.querySelector('.task-done');
    if(button){ button.disabled=true; button.setAttribute('aria-disabled','true'); }
    card.classList.add('is-celebrating');
    card.setAttribute('aria-busy','true');
    card.appendChild(deckCheerNode(reduced));
    deckSayCheer();
    const hold=reduced?420:520;
    setTimeout(()=>{
      if(token!==deckExitToken || !ui.deck) return;
      if(reduced){
        deckExitToken++;
        deckLeaving=false;
        deckTouchBlock=false;
        deckRevealAfterDone();
        return;
      }
      deckPlayLeave(card, token);
    }, hold);
  }
  function toggleDeckSound(){
    const next = !db.preferences.deckSound;
    if(next) unlockDeckAudio();
    db.preferences.deckSound = next;
    persist();
    if(next){
      if(!deckAudio) showToast(deckT().soundBlocked);
      else if(deckAudio.state === 'running') playDeckChime(0);
      else {
        const pending = deckAudio.resume?.();
        if(pending && pending.then) pending.then(() => {
          if(deckAudio.state === 'running') playDeckChime(0);
          else showToast(deckT().soundBlocked);
        }).catch(() => showToast(deckT().soundBlocked));
        else showToast(deckT().soundBlocked);
      }
    }
    if(ui.deck) armDeckFocus('[data-action="deck-sound"]');
    render();
  }
  function toggleDeckVibrate(){
    db.preferences.deckVibrate = !db.preferences.deckVibrate;
    persist();
    if(db.preferences.deckVibrate){
      let supported = false;
      try{ supported = typeof navigator.vibrate === 'function' && navigator.vibrate(12) !== false; }
      catch(e){ supported = false; }
      if(!supported) showToast(deckT().vibrateUnsupported);
    }
    if(ui.deck) armDeckFocus('[data-action="deck-vibrate"]');
    render();
  }
  function deckShiftListDay(dir, focusSel){
    if(!ui.deck || deckLeaving || deckSheetOpen() || deckMenuOpen) return false;
    const next=addDays(deckActiveDate(), dir);
    deckListDate = next===todayKey() ? '' : next;
    deckListScroll=0; deckSlideDir=dir;
    armDeckFocus(focusSel||(deckViewMode==='list'?'.deck-list-stage':'.task-deck-stage'));
    render();
    const label=(next===todayKey()?dx('امروز، ','Today, '):'')+calendarDayLabel(next);
    let live=document.getElementById('deckAnnouncer');
    if(!live){ live=document.createElement('div'); live.id='deckAnnouncer'; live.className='deck-sr'; live.setAttribute('aria-live','polite'); live.setAttribute('aria-atomic','true'); document.body.appendChild(live); }
    live.textContent=''; requestAnimationFrame(()=>{ if(live) live.textContent=label; });
    return true;
  }
  let deckSlideDir=0, deckSwipe=null;
  function deckKeydown(e){
    if(!ui.deck) return false;
    const tag = (e.target && e.target.tagName) || '';
    if(deckNoteFor && e.key==='Escape'){ e.preventDefault(); deckNoteFor=''; armDeckFocus('[data-action="deck-note"]'); render(); return true; }
    if(deckGuideOpen && e.key==='Escape'){ e.preventDefault(); deckGuideOpen=false; armDeckFocus('[data-action="deck-add"]'); render(); return true; }
    if(deckAdd && e.key==='Escape'){ e.preventDefault(); deckAdd=null; armDeckFocus('[data-action="deck-add"]'); render(); return true; }
    if(deckAdd && e.key==='Enter' && !e.repeat && (e.target.id==='deckAddTitle'||e.target.id==='deckAddYear')){ e.preventDefault(); const el=e.target; deckAddSync(el); if(el.id==='deckAddYear'){ deckAddDateChanged(el); } else deckAddSave(); return true; }
    if(!deckSheetOpen() && !deckMenuOpen && (e.key==='ArrowLeft'||e.key==='ArrowRight') && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && (deckViewMode!=='list'||e.target.matches?.('.deck-list-stage,[data-deck-check]'))){
      // RTL: the next day sits to the left, the previous day to the right.
      e.preventDefault(); deckShiftListDay(e.key==='ArrowLeft'?1:-1, e.target.matches('[data-deck-check]')?'.deck-list-stage':'.deck-list-stage'); return true;
    }
    if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
    if(deckSheetOpen()){ if(e.key==='Tab'||e.key===' '||e.key==='Enter') return false; e.preventDefault(); return true; }
    if(e.key === 'Escape'){ e.preventDefault(); if(deckMenuOpen){deckMenuOpen=false;armDeckFocus('.deck-menu-btn');render();}else closeTaskDeck(); return true; }
    if(deckLeaving && (e.key==='ArrowUp'||e.key==='ArrowDown'||e.key==='Home'||e.key==='End'||e.key==='Enter'||e.key===' ')){ e.preventDefault(); return true; }
    if(deckViewMode==='list' || deckMenuOpen || e.target.closest?.('.deck-levels')) return false;
    if((e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.closest && e.target.closest('.task-scroll.can-scroll')) return false;
    if(e.key === 'ArrowUp'){ e.preventDefault(); deckStep(-1, '.task-deck-stage'); return true; }
    if(e.key === 'ArrowDown'){ e.preventDefault(); deckStep(1, '.task-deck-stage'); return true; }
    if(e.key === 'Home'){ e.preventDefault(); deckJump(0, '.task-deck-stage'); return true; }
    if(e.key === 'End'){ e.preventDefault(); deckJump(1e9, '.task-deck-stage'); return true; }
    return false;
  }
  function deckMotionReduced(){
    return document.documentElement.dataset.reduceMotion === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function deckTrackOf(stage){ return stage && stage.querySelector ? stage.querySelector('.task-deck-track') : null; }
  function wheelMod(index, count){ return ((index % count) + count) % count; }
  function wheelCancel(){
    wheel.token++;
    if(wheel.raf) cancelAnimationFrame(wheel.raf);
    wheel.raf = 0;
    wheel.mode = 'idle';
  }
  function wheelStride(){
    const track=document.querySelector('.task-deck-track');
    return Number(track?.dataset.stride)||220;
  }
  function wheelFit(){
    const stage=document.querySelector('.task-deck-stage'),track=document.querySelector('.task-deck-track');
    if(!stage||!track)return;
    const avail=Math.max(220,stage.clientHeight-12);
    const scale=Number(getComputedStyle(document.documentElement).getPropertyValue('--text-scale'))||1;
    const base=Math.round(Math.min(350,Math.max(235,avail*.49,250*scale)));
    const peek=Math.max(82,Math.min(135,(avail-base-36)/2));
    track.style.height=avail+'px';track.dataset.cardHeight=base;track.dataset.peekHeight=peek;
    track.dataset.stride=(base+peek)/2+18;
  }

  // ---------- 8.4.19: «پرتابی» pile layout ----------
  function deckLayoutPref(){ return db.preferences.deckLayout==='pile'?'pile':'wheel'; }
  function deckIsPile(){ return deckLayoutPref()==='pile' && deckViewMode!=='list'; }
  const pile={busy:false,drag:null,finish:null};
  function pileSeed(i){ return (((i*7919+13)%17)-8)/8; }
  function pileBase(card, d, i){
    const reduced=deckMotionReduced();
    const k=Math.min(d,3);
    const rot=d<=0?0:(reduced?0:pileSeed(i)*4.2*Math.min(1,d));
    const x=d<=0?0:(reduced?0:pileSeed(i+5)*9*Math.min(1,d));
    return `translate3d(${x.toFixed(2)}px, calc(-50% + ${(k*15).toFixed(2)}px), 0) rotate(${rot.toFixed(2)}deg) scale(${(1-k*.035).toFixed(4)})`;
  }
  function pileLayout(progress=0){
    const track=document.querySelector('.task-deck-track');
    if(!track) return -1;
    const cards=[...track.querySelectorAll('.task-card[data-wheel]')];
    const n=cards.length;
    if(!n) return -1;
    const cur=wheelMod(Math.round(wheel.offset), n);
    const avail=track.clientHeight||parseFloat(track.style.height)||420;
    const h=Math.round(Math.min(440, Math.max(Number(track.dataset.cardHeight||280), avail*0.8-30)));
    cards.forEach(card=>{
      const i=Number(card.dataset.wheel);
      const depth=wheelMod(i-cur,n);
      card.style.height=h+'px';
      card.style.filter='none';
      card.style.zIndex=String(200-depth);
      const d=depth===0?0:Math.max(0,depth-progress);
      card.style.opacity=d>3.4?'0':'1';
      card.style.setProperty('--reveal', depth===0?'1':depth===1?String(Math.min(1,progress)):'0');
      if((pile.drag && pile.drag.card===card) || card.classList.contains('is-flying')) return;
      card.style.transform=pileBase(card,d,i);
    });
    const root=document.querySelector('.task-deck');
    cards.forEach(card=>{
      const i=Number(card.dataset.wheel), current=i===cur;
      card.classList.toggle('is-current', current);
      card.classList.toggle('is-prev', false);
      card.classList.toggle('is-next', n>1 && i===wheelMod(cur+1,n) && !current);
      if(current){ card.setAttribute('aria-current','true'); card.removeAttribute('aria-hidden'); }
      else { card.removeAttribute('aria-current'); card.setAttribute('aria-hidden','true'); }
      const title=card.querySelector('h2');
      if(title){ if(current) title.id='taskDeckTitle'; else title.removeAttribute('id'); }
    });
    const current=track.querySelector('.task-card.is-current');
    const btn=document.querySelector('.task-deck .task-done');
    if(btn && current && btn.parentElement!==current) current.appendChild(btn);
    if(btn) btn.disabled=pile.busy || !!(pile.drag && pile.drag.locked);
    if(root){
      root.dataset.index=String(cur);
      const task=pendingDeckTasks(deckActiveDate())[cur];
      if(task){ root.dataset.taskId=task.id; root.dataset.level=task.level; }
    }
    const card=cards.find(el=>Number(el.dataset.wheel)===cur);
    const kicker=document.querySelector('.deck-level-kicker');
    if(card && kicker) kicker.textContent=`${deckT().levelKicker} · ${card.dataset.emoji || ''} ${card.dataset.routine || ''}`.trim();
    document.querySelectorAll('.deck-level').forEach(button=>{
      const on=!!card && button.dataset.level===card.dataset.level;
      button.classList.toggle('on',on); button.setAttribute('aria-checked',on?'true':'false');
    });
    return cur;
  }
  function pileCommit(next, dir, focusSelector){
    const tasks=pendingDeckTasks(deckActiveDate());
    if(!tasks.length) return;
    next=wheelMod(next,tasks.length);
    wheel.offset=next; wheel.plan=next; wheel.noted=next; wheel.mode='idle';
    deckMemory.index=next; deckMemory.key=tasks[next].id; deckMemory.neighbor='';
    pile.busy=false; pile.finish=null;
    armDeckFocus(focusSelector||'.task-deck-stage');
    cueDeckChange(dir);
    announceDeck(tasks[next], next, tasks.length);
    render();
  }
  function pileTopCard(){ return document.querySelector('.task-deck[data-layout="pile"] .task-card.is-current'); }
  function pileFly(card, from, ux, uy, speed, rot0, next, focusSelector){
    const D=Math.max(innerWidth, innerHeight)*1.25;
    const spin=(Math.sign(ux)||-1)*(22+Math.min(30,speed*14));
    const to=`translate3d(${(from.x+ux*D).toFixed(1)}px, calc(-50% + ${(from.y+uy*D).toFixed(1)}px), 0) rotate(${(rot0+spin).toFixed(1)}deg) scale(.96)`;
    const ms=Math.round(Math.max(300, Math.min(560, D/Math.max(1.6, speed*1.15))));
    const start=card.style.transform;
    pile.busy=true; wheel.mode='pile';
    card.classList.add('is-flying');
    const done=()=>{ if(!pile.busy) return; pileCommit(next, 1, focusSelector); };
    pile.finish=done;
    const track=card.closest('.task-deck-track'); if(track) track.classList.add('pile-settling');
    pileLayout(1);
    let anim=null;
    try{ anim=card.animate([{transform:start, opacity:1},{transform:to, opacity:0.0}],{duration:ms, easing:'cubic-bezier(.18,.62,.32,1)', fill:'forwards'}); }catch(e){}
    if(anim) anim.onfinish=done;
    setTimeout(done, ms+80);
  }
  function pileStep(delta, focusSelector){
    const tasks=pendingDeckTasks(deckActiveDate());
    const n=tasks.length;
    if(n<2) return;
    if(pile.busy && pile.finish) pile.finish();
    if(deckLeaving) return;
    const cur=wheelMod(resolveDeckIndex(tasks), n);
    if(deckMotionReduced()){ pileCommit(cur+delta, delta>0?1:-1, focusSelector); return; }
    const card=pileTopCard();
    if(delta>0){
      if(!card){ pileCommit(cur+1,1,focusSelector); return; }
      pileFly(card,{x:0,y:0},-0.94,-0.34,2.2,0,cur+1,focusSelector);
      return;
    }
    // bring the previous card back from where it was thrown
    pileCommit(cur-1,-1,focusSelector);
    const top=pileTopCard();
    if(!top) return;
    const base=top.style.transform;
    const from=`translate3d(${(-innerWidth*0.9).toFixed(0)}px, calc(-50% + ${(-innerHeight*0.35).toFixed(0)}px), 0) rotate(-34deg) scale(.96)`;
    pile.busy=true;
    const end=()=>{ pile.busy=false; pile.finish=null; const b=document.querySelector('.task-deck .task-done'); if(b) b.disabled=false; };
    pile.finish=end;
    try{ const an=top.animate([{transform:from,opacity:0},{transform:base,opacity:1,offset:.7},{transform:base,opacity:1}],{duration:460,easing:'cubic-bezier(.2,.9,.25,1.12)'}); an.onfinish=end; }catch(e){ end(); }
    setTimeout(end,520);
  }
  function pileDown(e, stage, track){
    if(pile.busy && pile.finish) pile.finish();
    const card=pileTopCard();
    if(!card) return;
    const now=performance.now();
    pile.drag={id:e.pointerId,card,stage,x0:e.clientX,y0:e.clientY,dx:0,dy:0,vx:0,vy:0,px:e.clientX,py:e.clientY,pt:now,locked:false,rot:0};
    if(db.preferences.deckSound) unlockDeckAudio();
    try{ stage.setPointerCapture(e.pointerId); }catch(err){}
  }
  function pileDragTransform(d){
    const rot=Math.max(-28,Math.min(28,d.dx*0.075 + d.dx*d.dy*0.00008));
    d.rot=rot;
    return `translate3d(${d.dx.toFixed(1)}px, calc(-50% + ${d.dy.toFixed(1)}px), 0) rotate(${rot.toFixed(2)}deg)`;
  }
  document.addEventListener('pointermove',e=>{
    const d=pile.drag; if(!d||e.pointerId!==d.id) return;
    const now=performance.now(), dt=Math.max(1,now-d.pt);
    d.vx=d.vx*0.3+((e.clientX-d.px)/dt)*0.7; d.vy=d.vy*0.3+((e.clientY-d.py)/dt)*0.7;
    d.px=e.clientX; d.py=e.clientY; d.pt=now;
    d.dx=e.clientX-d.x0; d.dy=e.clientY-d.y0;
    if(!d.locked){ if(Math.hypot(d.dx,d.dy)<6) return; d.locked=true; d.card.classList.add('is-grabbed'); wheel.mode='pile'; }
    if(e.cancelable) e.preventDefault();
    d.card.style.transform=pileDragTransform(d);
    pileLayout(Math.min(1, Math.hypot(d.dx,d.dy)/200));
  },{passive:false});
  function pileUp(e, cancel){
    const d=pile.drag; if(!d||e.pointerId!==d.id) return;
    pile.drag=null;
    d.card.classList.remove('is-grabbed');
    if(!d.locked){ wheel.mode='idle'; return; }
    deckSwallowClick=true; deckSwallowUntil=Date.now()+380; deckSwallowReason='drag';
    if(performance.now()-d.pt>90){ d.vx=0; d.vy=0; }             // finger rested before letting go
    const n=pendingDeckTasks(deckActiveDate()).length;
    const dist=Math.hypot(d.dx,d.dy), speed=Math.hypot(d.vx,d.vy);
    const cur=wheelMod(Math.round(wheel.offset), Math.max(1,n));
    if(!cancel && n>=2 && (dist>120 || (speed>0.6 && dist>28))){
      if(deckMotionReduced()){ pileCommit(cur+1,1,'.task-deck-stage'); return; }
      let ux=d.vx, uy=d.vy;
      if(speed<0.35){ ux=d.dx; uy=d.dy; }
      const m=Math.hypot(ux,uy)||1;
      pileFly(d.card,{x:d.dx,y:d.dy},ux/m,uy/m,Math.max(speed,1.2),d.rot,cur+1,'.task-deck-stage');
      return;
    }
    // not far enough: spring back onto the pile
    const from=d.card.style.transform;
    const to=pileBase(d.card,0,Number(d.card.dataset.wheel));
    d.card.style.transform=to;
    wheel.mode='idle';
    pileLayout(0);
    if(!deckMotionReduced()){ try{ d.card.animate([{transform:from},{transform:to}],{duration:520,easing:'cubic-bezier(.34,1.56,.64,1)'}); }catch(err){} }
  }
  document.addEventListener('pointerup',e=>pileUp(e,false));
  document.addEventListener('pointercancel',e=>pileUp(e,true));
  function wheelLayout(){
    if(deckIsPile()) return pileLayout();
    const track = document.querySelector('.task-deck-track');
    if(!track) return -1;
    const cards = [...track.querySelectorAll('.task-card[data-wheel]')];
    const n = cards.length;
    if(!n) return -1;
    const stride = wheelStride();
    let nearest = 0, best = Infinity;
    cards.forEach(card => {
      const i = Number(card.dataset.wheel);
      let d = i - wheel.offset;
      if(n > 1) d -= n * Math.round(d / n);
      const ad = Math.abs(d);
      const distance=Math.min(ad,1),scale=1-distance*.045;
      const height=Number(track.dataset.cardHeight||280)*(1-distance)+Number(track.dataset.peekHeight||110)*distance;
      card.style.height=height+'px';
      const tilt=deckMotionReduced()?0:Math.max(-22,Math.min(22,d*20));
      card.style.transform=`translate3d(0, calc(-50% + ${d*stride}px), ${-distance*35}px) rotateX(${tilt}deg) scale(${scale})`;
      card.style.filter=ad<.05?'none':`blur(${Math.min(2.2,ad*1.7)}px)`;
      card.style.opacity=ad>1.48?'0':String(Math.max(.26,1-ad*.45));
      card.style.zIndex = String(30 - Math.round(ad * 8));
      if(ad < best){ best = ad; nearest = i; }
    });
    const root = document.querySelector('.task-deck');
    cards.forEach(card => {
      const i = Number(card.dataset.wheel);
      const current = i === nearest;
      card.classList.toggle('is-current', current);
      card.classList.toggle('is-prev', n > 1 && i === wheelMod(nearest - 1, n) && !current);
      card.classList.toggle('is-next', n > 1 && i === wheelMod(nearest + 1, n) && !current);
      if(current){ card.setAttribute('aria-current', 'true'); card.removeAttribute('aria-hidden'); }
      else { card.removeAttribute('aria-current'); card.setAttribute('aria-hidden', 'true'); }
      const title = card.querySelector('h2');
      if(title){ if(current) title.id = 'taskDeckTitle'; else title.removeAttribute('id'); }
    });
    const current = track.querySelector('.task-card.is-current');
    const btn = document.querySelector('.task-deck .task-done');
    const curQ = !!current && current.dataset.kind==='quote';
    if(btn && current && !curQ && btn.parentElement !== current) current.appendChild(btn);
    if(btn){ btn.disabled = wheel.mode !== 'idle'; btn.hidden = curQ; }
    if(root) root.classList.toggle('r19-on-quote', curQ);
    if(root && (root.dataset.index !== String(nearest) || !root.dataset.taskId)){
      root.dataset.index = String(nearest);
      const task = deckNavTasks(deckActiveDate())[nearest];
      if(task){ root.dataset.taskId = task.id; root.dataset.level = task.level; }
    }
    const pos = document.querySelector('.deck-pos');
    if(pos) pos.textContent = deckT().position(nearest + 1, n);
    const card = cards.find(el => Number(el.dataset.wheel) === nearest);
    const kicker = document.querySelector('.deck-level-kicker');
    if(card && kicker) kicker.textContent = `${deckT().levelKicker} · ${card.dataset.emoji || ''} ${card.dataset.routine || ''}`.trim();
    document.querySelectorAll('.deck-level').forEach(button => {
      const on = !!card && button.dataset.level === card.dataset.level;
      button.classList.toggle('on', on);
      button.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    if((wheel.mode === 'coast' || wheel.mode === 'snap') && nearest !== wheel.noted){
      const chimeDir = nearest > wheel.noted ? 1 : -1;
      wheel.noted = nearest;
      const now = performance.now();
      if(now - wheel.lastCue >= 170){
        wheel.lastCue = now;
        if(db.preferences.deckVibrate) pulseDeckVibrate();
      }
      if(!wheel.chimed && db.preferences.deckSound){
        wheel.chimed = true;
        unlockDeckAudio();
        playDeckChime(chimeDir);
      }
    }
    return nearest;
  }
  function wheelSettle(token){
    if(token !== wheel.token || !ui.deck) return;
    const tasks = deckNavTasks(deckActiveDate());
    if(!tasks.length){ wheel.mode = 'idle'; return; }
    const idx = wheelMod(Math.round(wheel.offset), tasks.length);
    const changed = (tasks[idx] && tasks[idx].id) !== wheel.originKey && wheel.originKey !== '';
    wheel.mode = 'idle';
    wheel.offset = idx;
    wheel.plan = idx;
    wheel.noted = idx;
    deckMemory.index = idx;
    deckMemory.key = tasks[idx].id;
    deckMemory.neighbor = '';
    const origin = wheel.originKey;
    wheel.originKey = '';
    if(changed) announceDeck(tasks[idx], idx, tasks.length);
    armDeckFocus(wheel.focusSel || '.task-deck-stage');
    wheel.focusSel = '';
    if(origin || changed) render();
    else wheelLayout();
  }
  function wheelEase(target){
    const from = wheel.offset;
    const dist = target - from;
    wheel.token++;
    const token = wheel.token;
    wheel.mode = Math.abs(dist) > 1.2 ? 'coast' : 'snap';
    const ms = Math.min(1100, 220 + Math.abs(dist) * 85);
    const t0 = performance.now();
    const step = now => {
      if(token !== wheel.token) return;
      const u = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - u, 3);
      wheel.offset = from + dist * e;
      wheelLayout();
      if(u < 1) wheel.raf = requestAnimationFrame(step);
      else wheelSettle(token);
    };
    wheel.raf = requestAnimationFrame(step);
  }
  function wheelHalt(cue){
    const tasks = deckNavTasks(deckActiveDate());
    wheelCancel();
    if(!tasks.length) return;
    const idx = wheelMod(Math.round(wheel.offset), tasks.length);
    const changed = tasks[idx] && tasks[idx].id !== wheel.originKey && wheel.originKey !== '';
    const originIdx = tasks.findIndex(t => t.id === wheel.originKey);
    wheel.offset = idx;
    wheel.plan = idx;
    wheel.noted = idx;
    deckMemory.index = idx;
    deckMemory.key = tasks[idx].id;
    wheel.originKey = '';
    if(cue && changed) cueDeckChange(originIdx > idx ? -1 : 1);
    render();
  }
  function wheelRelease(commit){
    if(!deckDrag) return;
    const drag = deckDrag;
    deckDrag = null;
    const track = deckTrackOf(drag.stage);
    if(!track || !track.isConnected){ wheel.mode = 'idle'; return; }
    track.classList.remove('is-dragging');
    const movedPx = Math.hypot(drag.dx, drag.dy);
    if(movedPx > 12){ deckSwallowClick = true; deckSwallowUntil = Date.now() + 360; deckSwallowReason='drag'; }
    const n = track.querySelectorAll('.task-card[data-wheel]').length;
    const vertical = drag.locked && Math.abs(drag.dy) > Math.abs(drag.dx);
    const dir = Math.sign(-drag.dy) || Math.sign(-drag.vy);
    const speed = Math.max(Math.abs(drag.vy || 0), (drag.peak || 0) * 0.85);
    if(!commit || !vertical || !dir || n < 2){
      wheel.originKey = wheel.originKey || '';
      wheelEase(Math.round(drag.startOffset));
      return;
    }
    if(deckMotionReduced()){
      wheel.mode = 'idle';
      wheel.plan = wheelMod(Math.round(drag.startOffset), n);
      deckMemory.index = wheel.plan;
      const tasks = deckNavTasks(deckActiveDate());
      if(tasks[wheel.plan]) deckMemory.key = tasks[wheel.plan].id;
      wheel.originKey = '';
      if(Math.abs(drag.dy) > 56 || speed > 0.8) deckStep(dir, '.task-deck-stage');
      else { wheel.offset = wheel.plan; wheelLayout(); track.style.setProperty('--p', '0'); }
      return;
    }
    const traveled = wheel.offset - drag.startOffset;
    if(speed >= 4 && Math.abs(drag.dy) >= 70){
      const stride = drag.slot || wheelStride();
      let cards = (speed * 1000 / stride) / 1.35;
      cards = Math.max(2, Math.min(cards, Math.min(3, n)));
      const target = Math.round(drag.startOffset + dir * cards);
      wheel.plan = target;
      const tasks = deckNavTasks(deckActiveDate());
      const landed = wheelMod(target, n);
      deckMemory.index = landed;
      if(tasks[landed]) deckMemory.key = tasks[landed].id;
      wheelEase(target);
      return;
    }
    if(Math.abs(traveled) >= 0.55){
      const target = Math.round(wheel.offset);
      wheel.plan = target;
      const tasks = deckNavTasks(deckActiveDate());
      const landed = wheelMod(target, n);
      deckMemory.index = landed;
      if(tasks[landed]) deckMemory.key = tasks[landed].id;
      wheelEase(target);
      return;
    }
    if(Math.abs(drag.dy) >= 56 || Math.abs(traveled) >= 0.16){
      wheel.mode = 'idle';
      wheel.plan = Math.round(drag.startOffset);
      const tasks = deckNavTasks(deckActiveDate());
      const start = wheelMod(wheel.plan, n);
      deckMemory.index = start;
      if(tasks[start]) deckMemory.key = tasks[start].id;
      deckStep(dir, '.task-deck-stage');
      return;
    }
    wheelEase(Math.round(drag.startOffset));
  }


  function render(){
    r16Snapshot();
    if(ui.modal!=='quick'){ui.quickRid='';ui.quickNext=false;ui.quickHid='';ui.quickUndo=null;}
    applyAppearance();
    if(!db.routines.find(r=>r.id===ui.routineId)) ui.routineId=db.routines[0].id;
    document.documentElement.classList.toggle('deck-open', !!ui.deck);
    const veil=ui.deck?' inert aria-hidden="true"':'';
    const appRoot=document.querySelector('#app');
    // r10: while the full-screen deck is open the page behind it is hidden, so only
    // the deck is rebuilt (card swaps no longer re-render the whole app). The page
    // is fully re-rendered as soon as the deck closes.
    const shellNode=ui.deck&&appRoot.querySelector(':scope>.v4-shell'), navNode=shellNode&&appRoot.querySelector(':scope>.mobile-nav');
    if(shellNode&&navNode){
      [shellNode,navNode].forEach(n=>{ n.setAttribute('inert',''); n.setAttribute('aria-hidden','true'); });
      [...appRoot.children].forEach(n=>{ if(n!==shellNode&&n!==navNode) n.remove(); });
      appRoot.insertAdjacentHTML('beforeend', renderTaskDeck());
    } else appRoot.innerHTML = `
      <div class="shell v4-shell"${veil}>
        <aside class="sidebar">
          <div class="brand"><div class="brand-mark"><img src="${appLogo()}" alt="" width="44" height="44"></div><div><div class="brand-name">پیوسته<span class="brand-dot">.</span></div><div class="brand-sub">هر روز، یک قدم</div></div></div>
          <div class="nav-label">فضای شخصی تو</div>
          <div class="nav">${navItems().map(([id,ico,t])=>`<button class="nav-btn ${ui.tab===id?'active':''}" data-action="navigate" data-tab="${id}">${icon(ico)}<span>${t}</span></button>`).join('')}</div>
          <div class="sidebar-bottom"><div class="sidebar-tip">${icon('spark')}<b>یادآوری امروز</b>روز سخت هم یک روز موفق است؛ فقط شروع کن.</div>${supportUrl()?`<button class="mini-link support-side" data-action="navigate" data-tab="settings">💛 حمایت از پیوسته ${icon('arrow')}</button>`:''}<div class="sidebar-foot">رایگان، آفلاین، بدون حساب کاربری 🌿</div></div>
        </aside>
        <main class="main"><div class="ambient-aura" aria-hidden="true"></div>
          <div class="topbar"><div class="mobile-brand-top"><img src="${appLogo()}" alt=""/> پیوسته <span aria-hidden="true">✦</span></div><div class="topbar-content"><div><p class="overline">${esc(longDate(todayKey()))}</p><h1 class="page-title">${title()}</h1></div><div class="top-actions"><span class="status-badge ${navigator.onLine?'':'offline'}" id="netBadge"><i class="dot"></i>${navigator.onLine?'ذخیره روی دستگاه':'حالت آفلاین'}</span><button class="icon-btn theme-toggle" data-action="quick-theme" title="تغییر حالت روشن و تاریک" aria-label="تغییر حالت روشن و تاریک">${icon('spark')}</button><button class="icon-btn" data-action="install" title="نصب وب‌اپ" aria-label="نصب وب‌اپ">${icon('download')}</button></div></div></div>
          ${ui.tab==='today'?renderToday():ui.tab==='history'?renderHistory():ui.tab==='routines'?renderRoutines():ui.tab==='insights'?renderInsights():renderSettings()}
        </main>
      </div>
      <nav class="mobile-nav" aria-label="پیمایش اصلی"${veil}>${navItems().map(([id,ico,t])=>`<button data-action="navigate" data-tab="${id}" class="${ui.tab===id?'active':''}" ${ui.tab===id?'aria-current="page"':''}>${icon(ico)}<span>${t}</span></button>`).join('')}</nav>
      ${ui.modal&&!ui.deck?renderModal():''}
      ${ui.deck?renderTaskDeck():''}`;
    if(!ui.deck) window.PeyvasteMotion?.mount();
    if(!ui.deck){r19A11yFix(appRoot);r19QSwipe();}
    if(!ui.deck && ui.tab==='history'){ historyHeatScroll(); yearHeatPlace(); }
    if(!ui.deck && ui.tab==='routines' && (moreOn()||buddyState.code)) buddyLoad(r16LastTab!=='routines'); r16LastTab=ui.tab;
    if(ui.deck){
      wheelFit();
      if(wheel.mode==='idle'){
        const tasks=deckNavTasks(deckActiveDate());
        const idx=tasks.length?wheelMod(resolveDeckIndex(tasks), tasks.length):0;
        wheel.offset=idx; wheel.plan=idx; wheel.noted=idx;
      }
      wheelLayout();
      requestAnimationFrame(() => {
        if(ui.deck && wheel.mode==='idle'){ wheelFit(); wheelLayout(); }
        document.querySelectorAll('.task-scroll').forEach(el => {
          el.classList.toggle('can-scroll', el.scrollHeight > el.clientHeight + 2);
        });
        const list=document.querySelector('.deck-list-stage')||(deckViewMode!=='list'?document.querySelector('.task-deck-stage'):null);if(list&&list.classList.contains('deck-list-stage'))list.scrollTop=deckListScroll;
        if(list&&deckSlideDir&&!deckMotionReduced()){ list.classList.add(deckSlideDir>0?'is-day-next':'is-day-prev'); }
        deckSlideDir=0;
        focusDeckSoon();
        deckKeyboardSync();
      });
    }
  }
  // ---- 8.6.5 (r15): perseverance, goal, savings, compounding (all hidden by «امکانات بیشتر») ----
  function moreOn(){return db.preferences.moreFeatures!==false;}
  function amountOf(e){const a=e&&e.amount;return Number.isInteger(a)&&a>=0&&a<=1e13?a:null;}
  function parseAmount(v){const raw=String(v??'').replace(/[۰-۹٠-٩]/g,ch=>DIGIT_MAP[ch]??ch).replace(/[,٬،\s]/g,'');if(!raw)return null;if(!/^\d{1,13}$/.test(raw))return NaN;return Number(raw);}
  function faMoney(n){return toFa(Math.max(0,Math.round(Number(n)||0)));}
  function anyDone(e){return !!e&&Object.values(e.done||{}).some(Boolean);}
  function dayAmount(r,k){const e=db.logs[k]?.[r.id];if(!e)return 0;const a=amountOf(e);return a!=null?a:(r.saveDaily&&anyDone(e)?r.saveDaily:0);}
  function savedTotal(r,from,to){let sum=0;for(const k in db.logs){if((from&&k<from)||(to&&k>to))continue;sum+=dayAmount(r,k);}return sum;}
  function lastScheduledBefore(r,key){const start=rhStart(r);let k=addDays(key,-1);for(let i=0;i<60&&k>=start;i++,k=addDays(k,-1)){if(scheduledHabits(r,k).length)return k;}return null;}
  function needsComeback(r,key){if(key!==todayKey()||!scheduledHabits(r,key).length||dayActive(r,key))return false;const k=lastScheduledBefore(r,key);return !!k&&!dayActive(r,k);}
  function comebackCount(r){
    // a «comeback» = a scheduled day with a step that follows one or more missed scheduled days, after the routine had started for real.
    let n=0,seen=false,missed=false;const today=todayKey();
    for(let k=rhStart(r),g=0;k<=today&&g<4000;k=addDays(k,1),g++){
      if(!scheduledHabits(r,k).length)continue;
      if(dayActive(r,k)){if(seen&&missed)n++;seen=true;missed=false;}else if(k!==today&&seen)missed=true;
    }
    return n;
  }
  function compoundLines(endKey){
    // real recent rate: up to the last 28 full days (never today, which is still running).
    if(!moreOn())return null;
    const yest=addDays(todayKey(),-1),end=endKey&&endKey<yest?endKey:yest,rows=[];let steps=0;
    for(const r of activeRoutines()){
      const start=rhStart(r);let from=addDays(end,-27);if(from<start)from=start;
      const span=Math.round((dateFromKey(end)-dateFromKey(from))/86400000)+1;if(span<7)continue;
      let act=0,st=0;for(let k=from;k<=end;k=addDays(k,1)){const c=countDone(r,k);if(c>0)act++;st+=c;}
      steps+=st/span*365;
      if(!act)continue;
      const row={emoji:r.emoji,name:r.name,sessions:Math.round(act/span*365),span};
      if(r.tplKind==='savings'){const sv=savedTotal(r,from,end);if(sv>0){row.money=Math.round(sv/span*365);if(r.saveGoal){const left=r.saveGoal-savedTotal(r);row.goal=r.saveGoal;row.goalDays=left<=0?0:Math.ceil(left/(sv/span));}}}
      rows.push(row);
    }
    return {rows,steps:Math.round(steps),end};
  }
  function r15GoalLine(r){return moreOn()&&r.goal?`<p class="r15-goal"><span aria-hidden="true">🎯</span> برای: ${esc(r.goal)}</p>`:'';}
  function r15SaveBlock(r,key){
    if(!moreOn()||r.tplKind!=='savings')return '';
    const e=getEntry(key,r.id),a=amountOf(e),total=savedTotal(r),goal=r.saveGoal,pct=goal?Math.min(100,Math.round(100*total/goal)):0;
    return `<div class="r15-save"><label class="r15-save-in"><span>💰 ${key===todayKey()?'امروز':'این روز'} کنار گذاشتم</span><input type="text" inputmode="numeric" autocomplete="off" maxlength="18" class="field" data-save-amount="${esc(r.id)}" data-date="${key}" value="${a!=null?esc(toFa(a)):''}" placeholder="${r.saveDaily?esc(toFa(r.saveDaily)):'مبلغ'}" aria-label="مبلغ پس‌انداز ${esc(longDate(key))} به تومان"><small>تومان</small></label>${goal?`<div class="r15-goalbar" role="progressbar" aria-label="پیشرفت هدف پس‌انداز" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="r15-goalbar-top"><span>${faMoney(total)} از ${faMoney(goal)} تومان</span><b>${toFa(pct)}٪</b></div><i><b style="width:${pct}%"></b></i></div>`:`<p class="r15-save-sum">تا حالا: ${faMoney(total)} تومان</p>`}</div>`;
  }
  const QUICK15=[
    {id:'rules',emoji:'📏',name:'قانون‌های من',description:'چند قانون شخصی ساده؛ هر روز فقط تیک بزن که رعایت شد.',dur:90,
      habits:[['📵','قبل از ۸ گوشی نه','تا ساعت ۸ هیچ','تا ساعت ۷:۳۰','نیم ساعت اول بیداری'],['⛰️','اول کار سخت','اولین کار روز','قبل از ظهر','۱۰ دقیقه از آن']]},
    {id:'savings',emoji:'💰',name:'پس‌انداز روزانه',description:'هر روز مبلغی کوچک کنار بگذار؛ اثر مرکب کم‌کم دیده می‌شود.',dur:0,
      habits:[['🪙','کنار گذاشتن پول امروز','مبلغ کامل','نصف مبلغ','حتی یک مبلغ کوچک']]},
    {id:'hard',emoji:'🔥',name:'چالش سخت هفته',description:'کاری که مدام عقبش می‌اندازی؛ فقط هفت روز.',dur:7,
      habits:[['🧗','یک قدم از کار سخت','۶۰ دقیقه','۲۵ دقیقه','۱۰ دقیقه']]},
    {id:'nospend',emoji:'🛑',name:'چالش خرج‌نکردن',description:'هفت روز بدون خرید غیرضروری؛ فقط ضروری‌ها.',dur:7,
      habits:[['🧾','امروز خرید غیرضروری نکردم','هیچ خرید غیرضروری','فقط یک مورد کوچک','قبل از هر خرید ۱۰ دقیقه صبر'],['⏳','۲۴ ساعت صبر قبل از خرید','برای هر خرید','برای خریدهای بزرگ','یک بار']]}
  ];
  function applyQuick15(d,id){
    const q=QUICK15.find(x=>x.id===id);if(!q||!d)return false;
    d.name=q.name;d.emoji=q.emoji;d.description=q.description;d.tplKind=q.id;d.durationDays=q.dur||null;durState.delete(d);
    d.schedule={'6':'full','0':'full','1':'full','2':'full','3':'full','4':'full','5':'full'};
    d.habits=q.habits.map(([emoji,name,great,normal,hard])=>({id:uid(),emoji,name,desc:'',targets:{great,normal,hard}}));
    if(q.id!=='savings'){delete d.saveDaily;delete d.saveGoal;}
    return true;
  }
  function r15FormTop(d){
    if(!moreOn()||ui.modal!=='new')return '';
    return `<div class="r15-quick"><span class="field-label" id="r15QuickLbl">شروع سریع با یک ضربه</span><div class="r15-chips" role="group" aria-labelledby="r15QuickLbl">${QUICK15.map(q=>`<button type="button" class="r15-chip ${d.tplKind===q.id?'on':''}" data-action="quick-tpl" data-id="${q.id}" aria-pressed="${d.tplKind===q.id}"><span aria-hidden="true">${q.emoji}</span> ${q.name}</button>`).join('')}</div><p class="field-hint">بعد از انتخاب، همه‌چیز قابل ویرایش است.</p></div>`;
  }
  function r15FormFields(d){
    if(!moreOn())return '';
    const money=v=>v==null||v===''?'':typeof v==='number'?toFa(v):String(v);
    return `<div class="field-group"><label class="field-label" for="routineGoal">برای چه هدفی؟ <small>(اختیاری)</small></label><input id="routineGoal" class="field" maxlength="80" data-edit-field="goal" placeholder="مثلاً انرژی بیشتر برای خانواده" value="${esc(d.goal||'')}"></div>${d.tplKind==='savings'?`<div class="field-row r15-money"><div class="field-group"><label class="field-label" for="routineSaveDaily">مبلغ روزانه <small>(تومان)</small></label><input id="routineSaveDaily" class="field" inputmode="numeric" autocomplete="off" maxlength="18" data-edit-field="saveDaily" placeholder="مثلاً ۵۰٬۰۰۰" value="${esc(money(d.saveDaily))}"></div><div class="field-group"><label class="field-label" for="routineSaveGoal">هدف پس‌انداز <small>(تومان)</small></label><input id="routineSaveGoal" class="field" inputmode="numeric" autocomplete="off" maxlength="18" data-edit-field="saveGoal" placeholder="مثلاً ۵٬۰۰۰٬۰۰۰" value="${esc(money(d.saveGoal))}"></div></div><p class="field-hint r15-money-hint">هر دو اختیاری‌اند. مبلغ هر روز را روی کارت همین روتین هم می‌توانی بنویسی؛ اگر ننویسی و قدم را تیک بزنی، مبلغ روزانه حساب می‌شود.</p>`:''}`;
  }
  // ===================== 8.6.8 (r16): small-version days, stacking, smart reminders, medals, year heatmap, occasions, buddies =====================
  const R16_MONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  const r16Fa=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
  const r16HM=n=>r16Fa(String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0'));
  const r16JalFmt=(()=>{try{return new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'});}catch(e){return null;}})();
  const r16JalCache=new Map();
  function jal(k){let v=r16JalCache.get(k);if(v)return v;v={y:0,m:0,d:0};try{for(const p of r16JalFmt.formatToParts(dateFromKey(k))){const n=parseInt(String(p.value).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)),10);if(p.type==='year'||p.type==='relatedYear')v.y=n;else if(p.type==='month')v.m=n;else if(p.type==='day')v.d=n;}}catch(e){}if(r16JalCache.size>4000)r16JalCache.clear();r16JalCache.set(k,v);return v;}
  function miniDone(r,k){return !!(db.logs[k]?.[r.id]?.mini)&&scheduledHabits(r,k).length>0;}
  function dayActive(r,k){return countDone(r,k)>0||miniDone(r,k);}
  // --- first-step time + medals: recorded only for a change made on this device (snapshot taken at every render) ---
  let r16Snap=null; const r16MedalQ=[];
  function r16Snapshot(){try{const k=todayKey(),m={};for(const r of activeRoutines())m[r.id]=dayActive(r,k);r16Snap={k,m};}catch(e){r16Snap=null;}}
  const MEDALS=[[7,'🌱','مدال هفت روز','هفت روز آمدی؛ ریشه‌ها جان گرفتند.'],[21,'🌿','مدال بیست‌ویک روز','بیست‌ویک روز! این دیگر دارد عادت می‌شود.'],[66,'🌳','مدال شصت‌وشش روز','شصت‌وشش روز؛ حالا این کار بخشی از توست.'],[100,'🏆','مدال صد روز','صد روز پیوستگی. به خودت افتخار کن.']];
  function activeDayList(r){const out=[];for(const k of Object.keys(db.logs).sort()){if(db.logs[k][r.id]&&k<=todayKey()&&dayActive(r,k))out.push(k);}return out;}
  function medalsFor(r){const days=activeDayList(r);return MEDALS.map(([n,em,t,line])=>({n,em,t,line,date:days[n-1]||null,count:days.length}));}
  function medalSeen(){try{return JSON.parse(localStorage.getItem('peyvaste_medals_seen')||'{}')||{};}catch(e){return {};}}
  function r16Track(){try{const k=todayKey();if(!r16Snap||r16Snap.k!==k)return;const now=new Date(),mins=now.getHours()*60+now.getMinutes();
    for(const r of activeRoutines()){if(r16Snap.m[r.id]||!dayActive(r,k))continue;r16Snap.m[r.id]=true;const e=db.logs[k]?.[r.id];if(e&&typeof e.t!=='number')e.t=mins;
      const n=activeDayList(r).length,md=MEDALS.find(x=>x[0]===n),seen=medalSeen();if(md&&!(seen[r.id]||[]).includes(n)){seen[r.id]=[...(seen[r.id]||[]),n];try{localStorage.setItem('peyvaste_medals_seen',JSON.stringify(seen));}catch(e2){}r16MedalQ.push({r,md});}}
    if(r16MedalQ.length)setTimeout(showMedal,420);}catch(e){}}
  function showMedal(){const it=r16MedalQ.shift();if(!it||document.querySelector('.r16-medal'))return;const [n,em,t,line]=it.md;
    const el=document.createElement('div');el.className='r16-medal';el.setAttribute('role','dialog');el.setAttribute('aria-modal','false');el.setAttribute('aria-label',t);
    el.innerHTML=`<div class="r16-medal-card"><div class="r16-medal-em" aria-hidden="true">${em}</div><strong>${esc(t)}</strong><small>${esc(it.r.emoji)} ${esc(it.r.name)} · ${toFa(n)} روز فعال</small><p>${esc(line)}</p><button type="button" class="btn btn-primary btn-mini" data-r16-medal-close>ادامه 🌿</button></div>`;
    document.body.appendChild(el);const close=()=>{el.classList.add('out');setTimeout(()=>{el.remove();if(r16MedalQ.length)showMedal();},260);};
    el.querySelector('[data-r16-medal-close]').addEventListener('click',close);setTimeout(()=>{if(el.isConnected)close();},7000);
    try{deckPlayKind('finish');}catch(e){}haptic('celebrate');el.querySelector('button').focus({preventScroll:true});}
  // --- smart reminder: median of the last 14 first-step times ---
  function usualTime(r){const xs=[];const keys=Object.keys(db.logs).sort();for(let i=keys.length-1;i>=0&&xs.length<14;i--){const e=db.logs[keys[i]][r.id];if(e&&typeof e.t==='number'&&e.t>=0&&e.t<1440)xs.push(e.t);}
    if(xs.length<4)return null;xs.sort((a,b)=>a-b);return {min:Math.round(xs[Math.floor(xs.length/2)]/5)*5%1440,n:xs.length};}
  function routineReminders(){const k=todayKey(),out=[];for(const r of activeRoutines()){if(r.remind!==true||routineEnded(r,k))continue;const u=usualTime(r);if(!u||!scheduledHabits(r,k).length)continue;out.push({id:r.id,name:r.name,emoji:r.emoji,mini:r.mini||'',time:String(Math.floor(u.min/60)).padStart(2,'0')+':'+String(u.min%60).padStart(2,'0'),done:dayActive(r,k)});}return out;}
  function r16RemindLine(r){if(!moreOn()||ui.date!==todayKey())return '';const u=usualTime(r);if(!u)return r.remind===true?'<p class="r16-line r16-remind" role="note"><span aria-hidden="true">⏰</span> یادآور هوشمند روشن است؛ بعد از چند بار ثبت، ساعت معمولت را یاد می‌گیرم.</p>':'';
    if(r.remind===true)return `<p class="r16-line r16-remind" role="note"><span aria-hidden="true">⏰</span> یادآور هوشمند حدود <b dir="ltr">${r16HM(u.min)}</b> <button type="button" class="linkish" data-action="r16-remind" data-id="${esc(r.id)}" data-v="0">خاموش</button></p>`;
    if(r.remind===undefined&&u.n>=5)return `<p class="r16-line r16-remind-ask" role="note"><span aria-hidden="true">⏰</span> معمولاً حدود <b dir="ltr">${r16HM(u.min)}</b> انجامش می‌دهی. همین ساعت یادت بیندازم؟ <button type="button" class="btn btn-soft btn-mini" data-action="r16-remind" data-id="${esc(r.id)}" data-v="1">بله</button><button type="button" class="linkish" data-action="r16-remind" data-id="${esc(r.id)}" data-v="0">نه، ممنون</button></p>`;
    return '';}
  // --- habit stacking ---
  function afterLabel(r){if(r.afterId){const a=db.routines.find(x=>x.id===r.afterId);if(a)return {text:a.name,emoji:a.emoji,anchor:a};}if(r.afterText)return {text:r.afterText,emoji:'',anchor:null};return null;}
  function stackNext(r){if(ui.date!==todayKey()||!moreOn())return false;const l=afterLabel(r);return !!(l&&l.anchor&&isActive(l.anchor.id)&&dayActive(l.anchor,ui.date)&&!dayActive(r,ui.date)&&scheduledHabits(r,ui.date).length);}
  function r16AfterLine(r){if(!moreOn())return '';const l=afterLabel(r);if(!l)return '';
    return stackNext(r)?`<p class="r16-line r16-after is-next" role="note"><span aria-hidden="true">✨</span> «${esc(l.text)}» انجام شد؛ حالا نوبت این است.</p>`:`<p class="r16-line r16-after" role="note"><span aria-hidden="true">🔗</span> بعد از ${l.emoji?esc(l.emoji)+' ':''}${esc(l.text)}</p>`;}
  // --- hard-day minimum («نسخهٔ کوچک») ---
  function r16MiniBlock(r,planned){if(!moreOn()||!r.mini||!planned.length||ui.date>todayKey())return '';const on=!!getEntry(ui.date,r.id).mini;
    return `<div class="r16-mini ${on?'on':''}"><button type="button" class="r16-mini-btn" data-action="mini-done" data-routine="${esc(r.id)}" aria-pressed="${on}"><span aria-hidden="true">🌱</span><span><b>${on?'نسخهٔ کوچک ثبت شد':'نسخهٔ کوچک انجام شد'}</b><small>${esc(r.mini)}</small></span><i aria-hidden="true">${on?'✓':''}</i></button><p class="helper">روز سخت؟ همین حداقل هم زنجیره را نگه می‌دارد.</p></div>`;}
  function r16FormFields(d){if(!moreOn())return '';const others=db.routines.filter(x=>x.id!==d.id);const sel=d.afterSel!==undefined?d.afterSel:(d.afterId||'');
    return `<fieldset class="r16-form"><legend>برای روزهای سخت و پیوستگی <small>(همه اختیاری)</small></legend>
      <div class="field-group"><label class="field-label" for="routineMini">حداقلِ روز سخت</label><input id="routineMini" class="field" maxlength="80" data-edit-field="mini" placeholder="مثلاً فقط ۲ دقیقه کشش" value="${esc(d.mini||'')}"><p class="field-hint">روی کارت، دکمهٔ «نسخهٔ کوچک انجام شد» می‌آید؛ زنجیره را نگه می‌دارد و جدا ثبت می‌شود.</p></div>
      <div class="field-row r16-after-row"><div class="field-group"><label class="field-label" for="routineAfterSel">بعد از روتینِ…</label><select id="routineAfterSel" class="field" data-edit-field="afterSel"><option value="">— هیچ‌کدام —</option>${others.map(x=>`<option value="${esc(x.id)}" ${sel===x.id?'selected':''}>${esc(x.emoji)} ${esc(x.name)}</option>`).join('')}</select></div><div class="field-group"><label class="field-label" for="routineAfterText">یا بعد از یک کار روزمره</label><input id="routineAfterText" class="field" maxlength="60" data-edit-field="afterText" placeholder="مثلاً قهوهٔ صبح" value="${esc(d.afterText||'')}"></div></div>
      <label class="x-switch r16-remind-sw"><input type="checkbox" data-r16-check="remind" ${d.remind===true?'checked':''}><span>یادآور هوشمند در ساعتی که معمولاً انجامش می‌دهی</span></label></fieldset>`;}
  function normR16(d){for(const [f,n] of [['mini',80],['afterText',60]]){if(typeof d[f]==='string'){d[f]=d[f].replace(/\s+/g,' ').trim().slice(0,n);if(!d[f])delete d[f];}}
    if('afterSel' in d){const v=d.afterSel;delete d.afterSel;if(v&&v!==d.id&&db.routines.some(x=>x.id===v))d.afterId=v;else delete d.afterId;}
    if(d.afterId&&(d.afterId===d.id||!db.routines.some(x=>x.id===d.afterId)))delete d.afterId;
    if(d.afterId)delete d.afterText;
    if(d.remind!==true&&d.remind!==false)delete d.remind;}
  // --- Jalali occasions (Iranian / ancient Persian only) ---
  const OCCASIONS={'1-1':['🌸','نوروز پیروز','سال نو، آغاز تازهٔ قدم‌های کوچک.'],'1-13':['🌿','سیزده‌به‌در','روز طبیعت؛ شاید قدم امروزت را در دل سبزه برداری.'],'1-19':['🌼','فروردینگان','جشن یاد و مهر؛ قدم امروز را به نام کسی که دوستش داری بردار.'],'2-3':['🔥','اردیبهشتگان','جشن راستی و نظم؛ یک قدم درست و کوچک کافی است.'],'3-6':['💧','خردادگان','جشن آب و کمال؛ امروز نسخهٔ کامل لازم نیست، پیوستگی کافی است.'],'4-13':['🏹','تیرگان','جشن آب و باران و یاد آرش؛ تیر امروزت را رها کن.'],'5-7':['🌳','امردادگان','جشن گیاه و جاودانگی؛ ریشه‌ها با تکرار قوی می‌شوند.'],'6-4':['✨','شهریورگان','جشن توان و نیکی؛ امروز با یک قدم قوی‌تر شو.'],'7-16':['☀️','مهرگان','جشن مهر و دوستی؛ با خودت هم مهربان باش.'],'8-10':['🌊','آبانگان','جشن آب‌ها؛ مثل آب، نرم و پیوسته.'],'9-9':['🔥','آذرگان','جشن آتش؛ شعلهٔ کوچک امروز را روشن نگه دار.'],'9-30':['🍉','شب یلدا','بلندترین شب سال؛ از فردا روشنی بیشتر می‌شود.'],'10-1':['🌞','خرّم‌روز','زایش خورشید و آغاز دی؛ روز تازه، قدم تازه.'],'11-2':['🌱','بهمنگان','جشن اندیشهٔ نیک؛ یک فکر خوب، یک قدم خوب.'],'11-10':['🔥','جشن سده','صد روز تا نوروز؛ آتش امید را روشن نگه دار.'],'12-5':['💐','سپندارمذگان','جشن زمین و مهر؛ از خودت و عزیزانت قدردانی کن.']};
  function occasionFor(k){const j=jal(k);if(!j.m)return null;const out=[];const o=OCCASIONS[j.m+'-'+j.d];if(o)out.push({id:'o'+j.m+'-'+j.d,em:o[0],title:o[1],line:o[2]});
    if(j.m===12&&dateFromKey(k).getDay()===2&&jal(addDays(k,7)).m===1)out.push({id:'suri',em:'🔥',title:'شب چهارشنبه‌سوری',line:'زردی من از تو، سرخی تو از من؛ امشب سبک‌بار به سال نو نزدیک شو.'});
    if(j.d===1)out.push({id:'month',em:'🌙',title:'آغاز ماه نو · '+R16_MONTHS[j.m-1],line:'یک شروع تازه؛ اگر دوست داری، یک روتین کوچک برای این ماه بساز.',month:true});
    return out.length?out:null;}
  function occOn(){return db.preferences.occasions!==false;}
  function r16OccasionBanner(){if(!occOn()||ui.date!==todayKey())return '';const k=todayKey(),list=occasionFor(k);if(!list)return '';let dis='';try{dis=localStorage.getItem('peyvaste_occ_dismiss')||'';}catch(e){}if(dis===k)return '';
    return `<section class="r16-occ" role="note" aria-label="مناسبت امروز">${list.map(o=>`<div class="r16-occ-row"><span class="r16-occ-em" aria-hidden="true">${o.em}</span><div><strong>${esc(o.title)}</strong><small>${esc(o.line)}</small></div>${o.month?`<button type="button" class="btn btn-soft btn-mini" data-action="r16-month-routine">روتین ماه نو</button>`:''}</div>`).join('')}<button type="button" class="icon-btn r16-occ-x" data-action="r16-occ-dismiss" aria-label="بستن مناسبت امروز">${icon('close')}</button></section>`;}
  // --- yearly heatmap (365 days, Jalali months) ---
  let r16Ver=0,r16YearCache=null;
  function yearHeatHtml(opts={}){const sig=todayKey()+'|'+r16Ver+'|'+(db.activeRoutineIds||[]).join(',')+'|'+!!opts.share+'|'+r18YhMode()+moreOn();if(r16YearCache&&r16YearCache.sig===sig)return r16YearCache.html;const html=yearHeatBuild(opts);r16YearCache={sig,html};return html;}
  function yearHeatBuild(opts){const today=todayKey(),start=addDays(today,-364),lead=dayIndex(start),cells=[],months=[];let lastM=0,act=0,sched=0,mini=0;
    for(let i=0;i<lead;i++)cells.push('<i class="yh-c pad" aria-hidden="true"></i>');
    for(let i=0;i<365;i++){const k=addDays(start,i),j=jal(k),sm=summaryForDate(k),rest=!sm.planned;if(j.m!==lastM){months.push({col:Math.floor((lead+i)/7)+1,label:R16_MONTHS[j.m-1]||''});lastM=j.m;}
      const lv=rest?'r':sm.done>0?(sm.pct>=100?'4':sm.pct>=70?'3':sm.pct>=40?'2':'1'):sm.mini>0?'m':'0';if(!rest){sched++;if(sm.done>0||sm.mini>0)act++;if(!sm.done&&sm.mini)mini++;}
      const je=jEntry(k),md=je&&je.m?R18_MOODS[je.m-1]:null;cells.push(`<i class="yh-c${k===today?' today':''}" data-l="${lv}"${je&&je.m?` data-md="${je.m}"`:''} title="${esc(longDate(k))} · ${rest?'استراحت':lv==='m'?'نسخهٔ کوچک':toFa(sm.pct)+'٪'}${md?' · '+md[0]+' '+md[1]:''}${je&&je.t?' · «'+esc(je.t)+'»':''}"></i>`);}
    const cols=Math.ceil((lead+365)/7),shown=months.filter((m,i)=>i===0?m.col<cols-1:m.col-months[i-1].col>=3);
    return `<section class="card card-pad r16-year" aria-label="یک سال پیوسته"><div class="section-head"><div><h3>🗓️ یک سال پیوسته</h3><p class="helper">${toFa(act)} روز فعال از ${toFa(sched)} روز برنامه‌ریزی‌شده در ۳۶۵ روز اخیر${mini?` · ${toFa(mini)} روز با نسخهٔ کوچک`:''}</p></div>${opts.share?`<div class="r18-head-btns"><button type="button" class="btn btn-soft btn-mini" data-action="r16-share-month">🖼️ تصویر گزارش ماه</button>${moreOn()?`<button type="button" class="btn btn-soft btn-mini" data-action="r18-open" data-m="card">🎉 کارت دستاورد</button>`:''}</div>`:''}</div>${moreOn()?`<div class="r18-yh-mode" role="group" aria-label="نمایش نقشهٔ سال"><button type="button" data-action="r18-yh" data-value="done" aria-pressed="${r18YhMode()!=='mood'}">پیوستگی</button><button type="button" data-action="r18-yh" data-value="mood" aria-pressed="${r18YhMode()==='mood'}">حال روزها 🙂</button></div>`:''}
      <div class="yh-scroll" tabindex="0" role="img" aria-label="نقشهٔ ۳۶۵ روز اخیر؛ ${toFa(act)} روز فعال"><div class="yh${moreOn()&&r18YhMode()==='mood'?' yh-mood':''}" style="--cols:${cols}"><div class="yh-months" aria-hidden="true">${shown.map(m=>`<span style="grid-column:${m.col}/span 4">${esc(m.label)}</span>`).join('')}</div><div class="yh-grid">${cells.join('')}</div></div></div>
      ${moreOn()&&r18YhMode()==='mood'?`<div class="yh-legend r18-mlegend" aria-hidden="true">${R18_MOODS.map(([e,l],i)=>`<span class="yh-k"><i data-md="${i+1}"></i> ${e} ${l}</span>`).join('')}<span class="yh-k"><i></i> بدون یادداشت</span></div>`:''}<div class="yh-legend${moreOn()&&r18YhMode()==='mood'?' r18-hide':''}" aria-hidden="true"><span>کمتر</span><i data-l="0"></i><i data-l="m"></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i><span>بیشتر</span><span class="yh-k"><i data-l="m"></i> نسخهٔ کوچک</span><span class="yh-k"><i data-l="r"></i> استراحت</span></div></section>`;}
  function yearHeatPlace(){document.querySelectorAll('.yh-scroll').forEach(sc=>{if(sc.dataset.placed||!sc.clientWidth)return;sc.dataset.placed='1';const t=sc.querySelector('.yh-c.today');if(t)sc.scrollLeft+=t.getBoundingClientRect().left-sc.getBoundingClientRect().left-12;});}
  // --- monthly report image (canvas → PNG) ---
  function monthReportData(){const today=todayKey(),j=jal(today);let k=today;while(jal(addDays(k,-1)).m===j.m)k=addDays(k,-1);const first=k,days=[];for(let x=first;jal(x).m===j.m;x=addDays(x,1))days.push(x);
    let sched=0,act=0,full=0,mini=0,pctSum=0;const cells=days.map(x=>{if(x>today)return {k:x,f:1};const sm=summaryForDate(x);if(!sm.planned)return {k:x,r:1};sched++;pctSum+=sm.pct;if(sm.done>0||sm.mini>0)act++;if(sm.pct>=100)full++;if(!sm.done&&sm.mini)mini++;return {k:x,p:sm.pct,m:!sm.done&&sm.mini>0};});
    const rs=activeRoutines().map(r=>{let s=0,a=0;for(const x of days){if(x>today||x<(r.createdAt||'')||!scheduledHabits(r,x).length)continue;s++;if(dayActive(r,x))a++;}return {r,s,a,pct:s?Math.round(100*a/s):0};}).filter(x=>x.s).sort((a,b)=>b.pct-a.pct).slice(0,4);
    return {j,first,days,cells,sched,act,full,mini,avg:sched?Math.round(pctSum/sched):0,streak:activeStats().streak,rs};}
  async function monthReportBlob(){const d=monthReportData();try{await document.fonts?.load('700 40px Vazirmatn');await document.fonts?.load('400 30px Vazirmatn');}catch(e){}
    const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#081F36');bg.addColorStop(.55,'#0A3A48');bg.addColorStop(1,'#0E5A57');g.fillStyle=bg;g.fillRect(0,0,W,H);
    const glow=g.createRadialGradient(W*.8,160,10,W*.8,160,520);glow.addColorStop(0,'rgba(124,240,200,.28)');glow.addColorStop(1,'rgba(124,240,200,0)');g.fillStyle=glow;g.fillRect(0,0,W,H);
    g.direction='rtl';g.textAlign='right';const F=(w,s)=>`${w} ${s}px Vazirmatn, Vazir, Tahoma, sans-serif`;
    g.fillStyle='#A8F0D8';g.font=F(700,34);g.fillText('پیوسته · گزارش ماه',W-80,120);
    g.fillStyle='#FFFFFF';g.font=F(800,72);g.fillText(R16_MONTHS[d.j.m-1]+' '+r16Fa(d.j.y),W-80,215);
    const box=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
    const stats=[[toFa(d.act)+' از '+toFa(d.sched),'روز فعال'],[toFa(d.avg)+'٪','میانگین انجام'],[toFa(d.full),'روز کامل'],[toFa(d.streak),'زنجیرهٔ فعلی']];
    stats.forEach(([v,l],i)=>{const w=212,x=W-80-w-(i*(w+16)),y=270;g.fillStyle='rgba(255,255,255,.09)';box(x,y,w,150,28);g.fill();g.strokeStyle='rgba(168,240,216,.25)';g.lineWidth=2;g.stroke();g.textAlign='center';g.fillStyle='#FFFFFF';g.font=F(800,44);g.fillText(v,x+w/2,y+75);g.fillStyle='#BFE9DC';g.font=F(500,26);g.fillText(l,x+w/2,y+120);});
    g.textAlign='right';const lead=dayIndex(d.first),cw=118,ch=86,gx=W-80;g.font=F(600,24);g.fillStyle='#BFE9DC';DAY_NAMES.forEach((n,i)=>{g.textAlign='center';g.fillText(n.slice(0,1),gx-i*(cw+8)-cw/2,480);});
    const col=(p,m)=>m?'#7FD6A3':p>=100?'#3FE0B0':p>=70?'#2BB894':p>=40?'#22907A':p>0?'#1D6E63':'rgba(255,255,255,.08)';
    d.cells.forEach((cl,i)=>{const pos=lead+i,row=Math.floor(pos/7),cc=pos%7,x=gx-cc*(cw+8)-cw,y=500+row*(ch+8);g.fillStyle=cl.f?'rgba(255,255,255,.03)':cl.r?'rgba(255,255,255,.05)':col(cl.p,cl.m);box(x,y,cw,ch,18);g.fill();
      g.textAlign='center';g.fillStyle=cl.f?'rgba(255,255,255,.25)':'#FFFFFF';g.font=F(600,26);g.fillText(r16Fa(jal(cl.k).d)+(cl.m?' 🌱':cl.r?' 🌿':''),x+cw/2,y+ch/2+10);});
    let y=500+Math.ceil((lead+d.cells.length)/7)*(ch+8)+50;g.textAlign='right';
    const fit=Math.max(0,Math.floor((H-175-y)/78)+1);d.rs.slice(0,fit).forEach(x=>{g.fillStyle='#FFFFFF';g.font=F(700,30);g.fillText(`${x.r.emoji} ${String(x.r.name).slice(0,28)}`,W-80,y);g.textAlign='left';g.fillStyle='#A8F0D8';g.font=F(700,28);g.fillText(r16Fa(x.pct)+'٪',80,y);g.textAlign='right';
      g.fillStyle='rgba(255,255,255,.1)';box(80,y+16,W-160,14,7);g.fill();g.fillStyle='#3FE0B0';const bw=Math.max(14,(W-160)*x.pct/100);box(W-80-bw,y+16,bw,14,7);g.fill();y+=78;});
    g.textAlign='center';g.fillStyle='#CDEFE5';g.font=F(500,28);g.fillText(d.mini?`${toFa(d.mini)} روز سخت را با نسخهٔ کوچک نگه داشتی. 🌱`:'هر قدم کوچک، یک پیروزی است. 🌱',W/2,H-110);g.fillStyle='rgba(205,239,229,.7)';g.font=F(500,24);g.fillText('Peyvaste',W/2,H-60);
    return await new Promise(res=>c.toBlob(res,'image/png'));}
  async function shareMonthReport(){try{const blob=await monthReportBlob();if(!blob){showToast('ساخت تصویر ممکن نشد.');return;}const j=jal(todayKey()),name=`peyvaste-${j.y}-${String(j.m).padStart(2,'0')}.png`,file=new File([blob],name,{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'گزارش ماه پیوسته'});return;}catch(e){if(e&&e.name==='AbortError')return;}}
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);showToast('تصویر گزارش ماه ذخیره شد. 🖼️');}catch(e){showToast('ساخت تصویر ممکن نشد.');}}
  // --- quick-done sheet (home-screen shortcut ?action=done) ---
  function quickModal(){const k=todayKey(),one=ui.quickRid?db.routines.find(r=>r.id===ui.quickRid):null,list=one?[one]:activeRoutines().filter(r=>!routineEnded(r,k)&&scheduledHabits(r,k).length);let left=0;
    const groups=list.map(r=>{const e=getEntry(k,r.id),hs=scheduledHabits(r,k);left+=hs.filter(h=>!e.done?.[h.id]).length;
      return `<div class="r16-q-group"><h4><span aria-hidden="true">${esc(r.emoji)}</span> ${esc(r.name)}</h4>${hs.map(h=>{const on=!!e.done?.[h.id];return `<button type="button" class="r16-q-row ${on?'done':''}" data-action="quick-toggle" data-routine="${esc(r.id)}" data-habit="${esc(h.id)}" aria-pressed="${on}"><span aria-hidden="true">${esc(h.emoji||'⭐')}</span><b>${esc(h.name)}</b><i>${on?'✓ انجام شد':'انجام شد'}</i></button>`;}).join('')}${moreOn()&&r.mini?`<button type="button" class="r16-q-row r16-q-mini ${e.mini?'done':''}" data-action="mini-done" data-routine="${esc(r.id)}" data-quick="1" aria-pressed="${!!e.mini}"><span aria-hidden="true">🌱</span><b>نسخهٔ کوچک: ${esc(r.mini)}</b><i>${e.mini?'✓ ثبت شد':'ثبت'}</i></button>`:''}</div>`;}).join('');
    return `<div class="modal-overlay" data-action="close-backdrop"><div class="modal r16-quick" role="dialog" aria-modal="true" aria-labelledby="r16QuickT"><div class="modal-head"><h3 id="r16QuickT">${one?(ui.quickNext?'🎯 فقط بعدی':'⚡ تیک سریع'):'⚡ انجام کار امروز'}</h3><button class="icon-btn" data-action="close-modal" aria-label="بستن">${icon('close')}</button></div><div class="modal-body">${one?r19QuickTop(one):''}<p class="helper" aria-live="polite">${list.length?left?`${toFa(left)} قدم باقی مانده؛ با یک ضربه ثبت کن (ضربهٔ دوباره برمی‌گرداند).`:'همهٔ قدم‌های امروز انجام شده 🌿':'امروز قدمی برنامه‌ریزی نشده؛ روز استراحت است. 🌿'}</p>${groups}</div><div class="modal-footer">${one?button('همهٔ روتین‌های امروز','r19-quick-all','btn-soft'):''}${button('رفتن به صفحهٔ امروز','close-modal','btn-soft')}</div></div></div>`;}
  function r19QuickTop(r){const h=r19QuickNextStep(r.id),u=ui.quickUndo;return `${u?`<p class="r19-q-undo" role="status">✓ ثبت شد. <button type="button" class="linkish" data-action="r19-qundo">برگردان</button></p>`:''}${h?`<button type="button" class="btn btn-primary r19-q-big" data-action="r19-qbig" data-routine="${esc(r.id)}" data-habit="${esc(h.id)}"><span aria-hidden="true">${esc(h.emoji||'✓')}</span> انجام شد: ${esc(h.name)}</button>`:`<p class="r19-q-alldone">🌿 «${esc(r.name)}» برای امروز کامل است.</p>`}`;}
  // --- buddies («همراه»): read-only daily status through the sync account ---
  let r16LastTab='';
  let buddyState={loaded:0,mine:[],following:[],busy:false,err:'',code:''};
  function syncAuth(){try{const s=JSON.parse(localStorage.getItem('peyvaste_sync_v1')||'{}')||{};return s.token?{token:s.token,user:s.user||{}}:null;}catch(e){return null;}}
  async function buddyApi(path,body){const a=syncAuth();if(!a)throw Object.assign(new Error('auth'),{status:401});const r=await fetch('/api/buddy'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.token},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'http'),{status:r.status,code:j.error});return j;}
  function buddyStatus(r,end){let s='';for(let i=34;i>=0;i--){const k=addDays(end,-i);if(k<(r.createdAt||'')){s+='0';continue;}const pl=scheduledHabits(r,k).length;if(!pl){s+='r';continue;}const c=countDone(r,k);s+=c>=pl?'3':c>0?'2':miniDone(r,k)?'1':'0';}return s;}
  let buddyT=0,buddyLast={};
  function buddyPushSoon(){clearTimeout(buddyT);buddyT=setTimeout(buddyPush,3000);}
  async function buddyPush(){if(!navigator.onLine||!syncAuth())return;const end=todayKey();for(const r of db.routines){if(!r.buddyCode)continue;const st=buddyStatus(r,end),sig=end+st;if(buddyLast[r.buddyCode]===sig)continue;try{await buddyApi('/status',{code:r.buddyCode,status:st,end});buddyLast[r.buddyCode]=sig;}catch(e){if(e.status===404){delete r.buddyCode;persist();}}}}
  async function buddyLoad(force){if(buddyState.busy||!syncAuth()||!navigator.onLine)return;if(!force&&Date.now()-buddyState.loaded<60000)return;buddyState.busy=true;try{const j=await buddyApi('');buddyState.mine=j.mine||[];buddyState.following=j.following||[];buddyState.err='';}catch(e){buddyState.err=e.status===401?'':'اتصال به سرور ممکن نشد.';}buddyState.loaded=Date.now();buddyState.busy=false;
    try{localStorage.setItem('peyvaste_buddy_cache',JSON.stringify({mine:buddyState.mine,following:buddyState.following}));}catch(e){}if(ui.tab==='routines'&&!ui.deck&&!ui.modal){const el=document.getElementById('r16Buddy');if(el){el.outerHTML=buddyCardHtml();}}}
  try{const c=JSON.parse(localStorage.getItem('peyvaste_buddy_cache')||'null');if(c){buddyState.mine=c.mine||[];buddyState.following=c.following||[];}}catch(e){}
  function buddyDots(f){const st=String(f.status||''),end=f.end||todayKey(),n=st.length,out=[];for(let i=Math.max(0,n-14);i<n;i++){const k=addDays(end,i-(n-1)),ch=st[i];out.push(`<i class="bd-c" data-l="${ch}" title="${esc(longDate(k))} · ${ch==='3'?'کامل':ch==='2'?'بخشی':ch==='1'?'نسخهٔ کوچک':ch==='r'?'استراحت':'ثبت نشده'}"></i>`);}return out.join('');}
  function buddyToday(f){const st=String(f.status||'');if(!st||f.end!==todayKey())return f.end&&f.end<todayKey()?'امروز هنوز به‌روز نشده':'هنوز خبری نیست';const ch=st[st.length-1];return ch==='3'?'امروز: همه انجام شد ✓':ch==='2'?'امروز: شروع کرده 🌤':ch==='1'?'امروز: نسخهٔ کوچک 🌱':ch==='r'?'امروز: استراحت 🌿':'امروز: هنوز نه';}
  function buddyCardHtml(){if(!moreOn()&&!buddyState.code)return '<div id="r16Buddy" hidden></div>';const a=syncAuth();
    if(!a)return `<section class="card card-pad r16-buddy" id="r16Buddy"><div class="section-head"><div><h3>🤝 همراه</h3><p class="helper">یک روتین را با یک دوست شریک کن تا فقط وضعیت انجام‌دادن روزانه‌اش را ببیند (فقط‌خواندنی). برای همراه شدن، اول در «تنظیمات» وارد حساب همگام‌سازی شو.</p></div></div>${buddyState.code?`<p class="helper">کد دعوت <b dir="ltr">${esc(buddyState.code)}</b> نگه داشته شد؛ بعد از ورود، این‌جا بپیوند.</p>`:''}</section>`;
    const shared=db.routines.filter(r=>r.buddyCode),canShare=db.routines.filter(r=>!r.buddyCode),viewers=c=>{const m=buddyState.mine.find(x=>x.code===c);return m?m.viewers:0;};
    return `<section class="card card-pad r16-buddy" id="r16Buddy"><div class="section-head"><div><h3>🤝 همراه</h3><p class="helper">همراهت فقط می‌بیند هر روز انجام دادی یا نه؛ نه یادداشت، نه جزئیات. هر وقت بخواهی لغوش کن.</p></div></div>
      ${buddyState.err?`<p class="r16-buddy-err" role="alert">${esc(buddyState.err)}</p>`:''}
      ${shared.length?`<ul class="r16-b-list">${shared.map(r=>`<li><span aria-hidden="true">${esc(r.emoji)}</span><div><strong>${esc(r.name)}</strong><small>کد: <b dir="ltr" class="r16-code">${esc(r.buddyCode)}</b> · ${toFa(viewers(r.buddyCode))} همراه</small></div><button type="button" class="btn btn-soft btn-mini" data-action="buddy-copy" data-id="${esc(r.id)}">ارسال دعوت</button><button type="button" class="btn btn-outline btn-mini" data-action="buddy-revoke" data-id="${esc(r.id)}">لغو</button></li>`).join('')}</ul>`:''}
      ${canShare.length?`<div class="r16-b-form"><label class="field-label" for="buddyRoutine">شریک کردن یک روتین</label><div class="r16-b-row"><select id="buddyRoutine" class="field">${canShare.map(r=>`<option value="${esc(r.id)}">${esc(r.emoji)} ${esc(r.name)}</option>`).join('')}</select><input id="buddyName" class="field" maxlength="30" placeholder="نام نمایشی (اختیاری)" aria-label="نامی که همراه می‌بیند (اختیاری)"><button type="button" class="btn btn-primary btn-mini" data-action="buddy-share">ساخت کد دعوت</button></div></div>`:''}
      <div class="r16-b-form"><label class="field-label" for="buddyJoin">پیوستن با کد دعوت</label><div class="r16-b-row"><input id="buddyJoin" class="field" dir="ltr" maxlength="40" autocomplete="off" placeholder="مثلاً ABCD2345" value="${esc(buddyState.code||'')}"><button type="button" class="btn btn-soft btn-mini" data-action="buddy-join">پیوستن</button></div></div>
      ${buddyState.following.length?`<h4 class="r16-b-h">همراه‌هایی که دنبال می‌کنی</h4><ul class="r16-b-list r16-b-follow">${buddyState.following.map(f=>`<li><span aria-hidden="true">${esc(f.emoji||'🎯')}</span><div><strong>${esc(f.title)}${f.name?` · <small>${esc(f.name)}</small>`:''}</strong><small>${esc(buddyToday(f))}</small><div class="bd-dots" aria-label="۱۴ روز اخیر">${buddyDots(f)}</div></div><button type="button" class="btn btn-outline btn-mini" data-action="buddy-leave" data-code="${esc(f.code)}">ترک</button></li>`).join('')}</ul>`:'<p class="helper">هنوز همراهی را دنبال نمی‌کنی.</p>'}
    </section>`;}
  async function buddyAction(a,el){const id=el.dataset.id;try{
    if(a==='buddy-share'){const rid=document.getElementById('buddyRoutine')?.value,r=db.routines.find(x=>x.id===rid);if(!r)return;const name=(document.getElementById('buddyName')?.value||'').trim().slice(0,30);
      const j=await buddyApi('/share',{routineId:r.id,title:r.name,emoji:r.emoji,name});r.buddyCode=j.code;persist();buddyLast={};await buddyPush();await buddyLoad(true);render();showToast('کد دعوت ساخته شد؛ «ارسال دعوت» را بزن. 🤝');return;}
    if(a==='buddy-copy'){const r=db.routines.find(x=>x.id===id);if(!r||!r.buddyCode)return;const url=location.origin+location.pathname.replace(/[^/]*$/,'')+'?buddy='+r.buddyCode,text=`همراهم شو در «${r.name}» روی پیوسته 🌱\nکد: ${r.buddyCode}\n${url}`;
      if(navigator.share){try{await navigator.share({title:'همراه پیوسته',text});return;}catch(e){if(e&&e.name==='AbortError')return;}}
      try{await navigator.clipboard.writeText(text);showToast('متن دعوت کپی شد.');}catch(e){prompt('این متن را برای همراهت بفرست:',text);}return;}
    if(a==='buddy-revoke'){const r=db.routines.find(x=>x.id===id);if(!r||!r.buddyCode)return;if(!confirm('اشتراک این روتین لغو شود؟ همراه‌ها دیگر آن را نمی‌بینند.'))return;await buddyApi('/revoke',{code:r.buddyCode});delete r.buddyCode;persist();await buddyLoad(true);render();showToast('اشتراک لغو شد.');return;}
    if(a==='buddy-join'){const code=String(document.getElementById('buddyJoin')?.value||'').toUpperCase().replace(/.*[?&]BUDDY=/,'').replace(/[^A-Z0-9]/g,'').slice(0,8);if(code.length!==8){showToast('کد دعوت ۸ حرفی است.');return;}
      await buddyApi('/join',{code});buddyState.code='';await buddyLoad(true);render();showToast('همراه شدی 🤝');return;}
    if(a==='buddy-leave'){if(!confirm('دیگر این همراه را دنبال نکنی؟'))return;await buddyApi('/leave',{code:el.dataset.code});await buddyLoad(true);render();return;}
  }catch(e){showToast(e.code==='not_found'?'این کد دعوت پیدا نشد یا لغو شده.':e.code==='own'?'این کد مال خودت است. 🙂':e.code==='too_many'?'به سقف ۲۰ همراه رسیدی.':e.status===429?'کمی بعد دوباره امتحان کن.':e.status===401?'اول وارد حساب همگام‌سازی شو.':'اتصال به سرور ممکن نشد.');}}
  // --- backup import: merge or replace ---
  function importChoice(){return new Promise(res=>{const ov=document.createElement('div');ov.className='modal-overlay r16-import';ov.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="r16ImpT"><div class="modal-head"><h3 id="r16ImpT">📦 بازیابی پشتیبان</h3></div><div class="modal-body"><p>فایل معتبر است. با داده‌های فعلی این دستگاه چه کنم؟</p><div class="r16-imp-opts"><button type="button" class="btn btn-primary" data-v="merge"><b>ادغام</b><small>روتین‌ها و ثبت‌های فایل به داده‌های فعلی اضافه می‌شوند؛ چیزی پاک نمی‌شود.</small></button><button type="button" class="btn btn-outline" data-v="replace"><b>جایگزینی</b><small>همهٔ داده‌های فعلی این دستگاه با فایل عوض می‌شود.</small></button></div></div><div class="modal-footer"><button type="button" class="btn btn-soft" data-v="">انصراف</button></div></div>`;
    const done=v=>{ov.remove();res(v);};ov.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){e.stopPropagation();done(b.dataset.v);}else if(e.target===ov)done('');});ov.addEventListener('keydown',e=>{if(e.key==='Escape')done('');});document.body.appendChild(ov);ov.querySelector('[data-v="merge"]').focus();});}
  function weeklyBars(r){
    const days=Array.from({length:7},(_,i)=>addDays(todayKey(),i-6));
    return `<div class="weekly-bars">${days.map(k=>{
      const pct=r?percent(r,k):summaryForDate(k).pct,height=Math.max(7,Math.round(pct*.8));
      return `<div class="bar-day ${k===todayKey()?'today':''}" title="${esc(longDate(k))} · ${toFa(pct)}٪"><div class="bar-body ${pct>0?'positive':''}" style="height:${height}px"></div><label>${DAY_NAMES[dayIndex(k)].slice(0,2)}</label></div>`;
    }).join('')}</div>`;
  }
  function renderDailyRoutine(r){
    const entry=getEntry(ui.date,r.id),pct=percent(r,ui.date),completed=countDone(r,ui.date);
    const lev=levelFor(r,ui.date),mode=kind(r,ui.date),phase=weekPhase(ui.date,r),planned=scheduledHabits(r,ui.date),visible=mode==='rest'?r.habits.filter(h=>isPlannedHabit(h,ui.date)):planned,restToday=mode!=='rest'&&!planned.length;
    return `<section class="card card-pad daily-routine rc-tint ${stackNext(r)?'r16-next':''}" data-rc="${routineColor(r)}" id="routine-${esc(r.id)}">
      <div class="section-head"><div class="routine-header-title"><span class="routine-header-emoji">${esc(r.emoji)}</span><div><h3>${esc(r.name)}</h3><p class="helper">${esc(r.description||'هر قدم کوچک ارزشمند است')}</p>${r15GoalLine(r)}${r16AfterLine(r)}${r16RemindLine(r)}${r18RoutineLine(r)}${r19RoutineLine(r)}</div></div>${r.durationDays?(()=>{const n=Math.max(1,Math.min(r.durationDays,routineDayNo(r,ui.date)));return `<div class="duration-v83" title="پایان: ${esc(longDate(routineEnd(r)))}"><span>روز ${toFa(n)} از ${toFa(r.durationDays)}</span><i><b style="width:${Math.round(100*n/r.durationDays)}%"></b></i></div>`;})():''}<span class="plan-badge">${mode==='rest'?'استراحت اختیاری':mode==='light'?'روز سبک':r.isStarter?'هفته '+toFa(phase+1)+' از ۴':'روز اصلی'}</span></div>
      ${moreOn()&&needsComeback(r,ui.date)?'<p class="r15-back" role="note"><span aria-hidden="true">🌱</span> امروز برگرد؛ یک قدم کوچک کافی است.</p>':''}
      <div class="section-head level-head"><h3>${icon('spark')} نسخه مناسب این روتین</h3><span class="helper">هر روتین سطح مستقل دارد</span></div>
      <div class="level-grid">${Object.entries(LEVELS).map(([k,l])=>`<button class="level-card ${lev===k?'selected':''}" data-action="level" data-routine="${esc(r.id)}" data-level="${k}" aria-pressed="${lev===k}"><div class="level-top"><span class="emoji">${l.emoji}</span><span class="circle"></span></div><b>${l.title}</b><small>${l.subtitle}</small></button>`).join('')}</div>
      <div class="section-head daily-step-head"><h3>${icon('circle')} قدم‌های ${ui.date===todayKey()?'امروز':'این روز'}</h3><span class="helper">${mode==='rest'?'هر کاری اختیاری است':mode==='light'?'نسخه سبک روز':'بدون نیاز به بی‌نقص بودن'}</span></div>
      <div class="habit-list">${visible.length?visible.map(h=>`<button class="habit ${entry.done?.[h.id]?'done':''}" data-action="toggle" data-routine="${esc(r.id)}" data-habit="${esc(h.id)}" aria-pressed="${!!entry.done?.[h.id]}"><span class="habit-icon">${esc(h.emoji||'⭐')}</span><span class="habit-text"><b>${esc(h.name)}</b><span class="habit-sub">${mode==='rest'?'اختیاری · ':''}${Array.isArray(h.days)?'<i class="days-tag">'+esc(daysLabel(h))+'</i> ':''}هدف: ${esc(targetFor(h,r,ui.date,lev))} ${h.desc?'· '+esc(h.desc):''}</span></span><span class="check">${icon('check')}</span></button>`).join(''):'<div class="rest-today"><span>🌿</span><div><b>'+(ui.date===todayKey()?'امروز استراحت':'این روز استراحت')+'</b><small>برای این روز قدمی برنامه‌ریزی نشده؛ در درصد و استمرار حساب نمی‌شود.</small></div></div>'}</div>
      ${restToday?'':`<div class="progress-meta"><strong>${toFa(completed)} از ${toFa(planned.length)} قدم</strong><span>${toFa(pct)}٪</span></div><div class="progress-inline" role="progressbar" aria-label="پیشرفت روتین ${esc(r.name)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>`}
      ${r16MiniBlock(r,planned)}
      ${r15SaveBlock(r,ui.date)}
      <div class="routine-focus-action"><button class="btn btn-soft" data-action="focus-open" data-id="${esc(r.id)}">${icon('clock')} شروع تایمر تمرکز برای این روتین</button><button type="button" class="btn btn-outline rh-open" data-action="routine-history" data-id="${esc(r.id)}" aria-haspopup="dialog" aria-label="تاریخچهٔ روتین ${esc(r.name)}">${icon('calendar')} تاریخچه</button></div>
      <div class="daily-notes"><label class="note-label" for="note-${esc(r.id)}">${icon('edit')} یادداشت این روتین</label><textarea class="note-input" id="note-${esc(r.id)}" data-note-routine="${esc(r.id)}" placeholder="امروز چه چیزی خوب پیش رفت؟ فردا چه قدمی بردارم؟">${esc(entry.notes||'')}</textarea><p class="helper">برای هر روتین جدا ذخیره می‌شود.</p></div>
      ${mode==='rest'?'<div class="footnote">🌿 امروز استراحت برنامه‌ریزی‌شده است؛ این روتین در درصد کل روز حساب نمی‌شود.</div>':''}
    </section>`;
  }
  function datedWhen(key){const part=calendarParts(key);return calendarDayLabel(key)+' '+part.year;}
  function datedRow(task){
    return `<li class="${task.done?'is-done':''}" data-dated-id="${esc(task.id)}"><label><input type="checkbox" class="dated-check" data-id="${esc(task.id)}" ${task.done?'checked':''} aria-label="انجام ${esc(task.title)}"><span><strong>${esc(task.title)}</strong><small>${esc(datedWhen(task.date))}</small></span></label>${imgThumb(task.image,task.title,'ti-row-thumb')}<button type="button" class="btn btn-soft btn-mini" data-action="dated-edit" data-id="${esc(task.id)}">ویرایش</button><button type="button" class="btn btn-outline btn-mini" data-action="dated-delete" data-id="${esc(task.id)}">حذف</button></li>`;
  }
  function renderDatedTasks(){
    const cal=activeCalendar();
    const today=todayKey();
    const items=(db.datedTasks||[]).filter(task=>task.date===ui.date);
    const upcoming=(db.datedTasks||[]).filter(task=>task.date>today && task.date!==ui.date).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
    const editing=(db.datedTasks||[]).find(task=>task.id===ui.datedEditId)||null;
    const baseKey=editing?editing.date:ui.date;
    const part=calendarParts(baseKey);
    const months=monthsInYear(cal.id, part.yearNum);
    const selectedMonth=months.find(item=>item.id===part.monthId)||null;
    const notice=datedNotice; datedNotice='';
    const dayTitle=ui.date===today?'کارهای امروز':'کارهای '+calendarDayLabel(ui.date);
    return `<section class="card card-pad dated-board" id="datedBoard"><div class="section-head"><div><h3>${icon('calendar')} کارهای تاریخ‌دار</h3><p class="helper">کار امروز میان کارت‌های تمرکز همین روز می‌آید. کار روزهای بعد همین‌جا می‌ماند تا بتوانی آن را ببینی و ویرایش کنی؛ در چرخ و فهرست امروز دیده نمی‌شود. تقویم: ${esc(cal.label)}.</p></div></div>
      ${notice?`<p id="datedSaved" class="dated-saved" role="status">${esc(notice)}</p>`:''}
      <div class="dated-group" id="datedToday"><h4>${esc(dayTitle)}</h4>${items.length?`<ul class="dated-list">${items.map(datedRow).join('')}</ul>`:'<p class="helper">برای این تاریخ کاری ثبت نشده است.</p>'}</div>
      <div class="dated-group" id="datedUpcoming"><h4>کارهای پیشِ رو</h4>${upcoming.length?`<ul class="dated-list">${upcoming.map(datedRow).join('')}</ul>`:'<p class="helper">کار روزهای بعد، با تاریخ همین تقویم، این‌جا می‌ماند.</p>'}</div>
      <div class="dated-form"><input type="hidden" id="datedId" value="${esc(editing?editing.id:'')}"><label class="field-label" for="datedTitle">${editing?'ویرایش کار این تاریخ':'کار تازه برای یک تاریخ'}</label><input id="datedTitle" class="field" maxlength="120" value="${esc(editing?editing.title:'')}" placeholder="مثلاً قرار دندان‌پزشکی">
      ${imgPicker('dated',editing&&editing.image)}
      <div class="dated-date-fields" role="group" aria-label="تاریخ در تقویم ${esc(cal.label)}"><label>سال <input id="datedYear" class="field" inputmode="numeric" autocomplete="off" value="${esc(toFaDate(part.yearNum))}" aria-label="سال در تقویم ${esc(cal.label)}"></label><label>ماه <select id="datedMonth">${months.map(item=>`<option value="${esc(item.id)}" ${selectedMonth&&item.id===selectedMonth.id?'selected':''}>${esc(item.label)}</option>`).join('')}</select></label><label>روز <select id="datedDay">${(selectedMonth?selectedMonth.days:[]).map(day=>`<option value="${day.num}" ${day.num===part.dayNum?'selected':''}>${esc(day.label)}</option>`).join('')}</select></label></div>
      <p id="datedDateError" class="dated-date-error" role="alert"></p>
      <p class="helper">انتخاب تاریخ با تقویم ${esc(cal.label)} است. فقط روز واقعی همان ماه ذخیره می‌شود، بین ۱ ژانویه ۱۹۰۰ و ۳۱ دسامبر ۲۱۰۰ میلادی. ${esc(cal.note)}</p>
      <div class="dated-form-actions"><button type="button" class="btn btn-primary btn-mini" data-action="dated-save">${editing?'ذخیرهٔ ویرایش':'افزودن'}</button>${editing?'<button type="button" class="btn btn-soft btn-mini" data-action="dated-cancel">انصراف</button>':''}</div></div></section>`;
  }
  function renderToday(){
    if(calmOn())return renderCalm();
    const allActive=activeRoutines(),list=allActive.filter(r=>!routineEnded(r,ui.date)&&!r19Paused(r,ui.date)),ended=allActive.filter(r=>routineEnded(r,ui.date)),sum=summaryForDate(ui.date),s=activeStats(),q=QUOTES[daysSinceStart(todayKey())%QUOTES.length];
    return `<div class="layout"><div class="content-stack">
      ${r19QuoteCard()}
      ${r16OccasionBanner()}
      ${r19DayBanner()}
      ${renderDeckEntry()}
      ${r19MoodQuick(ui.date,'home')}
      ${r18HomeTop()}
      <section class="hero card aurora-hero cinematic-hero world-dynamic-v72"><div class="hero-backdrop" aria-hidden="true"></div><div class="hero-lightline" aria-hidden="true"></div><div class="hero-text"><span class="hero-eyebrow"><span class="aurora-pulse"></span> ${dayGreeting()}، همراهِ پیوسته!</span><h2>هر روز، <em>یک قدم</em><br>به سوی شکوفایی.</h2><p>امروز هم یک قدم جلو رفتیم. 🌱 هر قدم کوچیک تو ارزشمنده.</p><button class="hero-cta" data-action="scroll-steps">شروع قدم‌های امروز ${icon('arrow')}</button></div><div class="hero-art aurora-art" aria-hidden="true"><div class="hero-plant-original"><img src="${art('aurora-sprout')}" alt="" width="250" height="286"></div><div class="lottie-field" data-lottie="aurora-sparks"></div></div><div class="hero-metrics" aria-label="خلاصه روز"><div class="cinematic-metric"><span class="metric-orb" style="--p:${sum.pct}%"><b>${toFa(sum.done)}/${toFa(sum.planned)}</b></span><small>قدم‌های امروز</small></div><div class="cinematic-metric"><span class="metric-orb metric-lime" style="--p:${Math.min(100,Math.round(focusMinutesToday()/50*100))}%"><b>${toFa(Math.round(focusMinutesToday()))}</b></span><small>دقیقه تمرکز</small></div><div class="cinematic-metric"><span class="metric-orb metric-violet" style="--p:${Math.min(100,s.streak*10)}%"><b>${toFa(s.streak)}</b></span><small>روزهای پیوسته</small></div></div><span class="aurora-hero-corner" aria-hidden="true">✦ PEYVASTE AURORA</span><div class="scene-indicator-v72" aria-label="زمان محیط"><span data-scene-label>${SCENES[currentScene()].emoji} ${SCENES[currentScene()].label}</span></div>      </section>
      ${mascotCard()}
      ${renderCoachToday()}
      ${shouldWelcomeBack()?`<section class="return-card" aria-label="بازگشت به روتین"><span class="return-icon"><img src="${art('aurora-sprout')}" alt="" width="100" height="120"/></span><div><h3>چه خوب که برگشتی!</h3><p>قرار نیست روزهای گذشته رو جبران کنی. دوست داری امروز با نسخه سبک‌تر شروع کنیم؟</p><div class="return-actions"><button class="btn btn-primary" data-action="return-easy">شروع با روز سخت</button><button class="btn btn-outline" data-action="return-dismiss">فعلاً نه</button></div></div></section>`:''}
      <section class="card card-pad overview-card"><div class="section-head"><div><h3>${icon('layers')} نمای همه روتین‌های فعال</h3><p class="helper">${toFa(list.length)} روتین فعال · برای اضافه یا غیرفعال‌کردن، به «روتین‌ها» برو.</p></div><div class="r18-head-btns"><button type="button" class="btn btn-soft btn-mini" data-action="r18-calm" data-value="on" title="حالت کم‌حواس‌پرتی: فقط قدم بعدی">🎯 فقط بعدی</button>${button(`${icon('plus')} مدیریت`,'go-routines','btn-soft btn-mini')}</div></div>
      <div class="date-nav"><button class="icon-btn" data-action="prev-date" aria-label="روز قبل">${icon('arrow')}</button><span class="date-nav-center">${esc(longDate(ui.date))}</span><button class="icon-btn" data-action="next-date" aria-label="روز بعد" ${ui.date>=todayKey()?'disabled':''}>${icon('back')}</button></div>
      ${list.length?`<div class="active-pills">${list.map(r=>`<span class="active-pill">${esc(r.emoji)} ${esc(r.name)}</span>`).join('')}</div><div class="overview-progress"><div class="progress-ring" role="progressbar" aria-label="پیشرفت همه روتین‌ها" aria-valuenow="${sum.pct}" aria-valuemin="0" aria-valuemax="100" style="--ring:${sum.pct}%"><div><strong>${toFa(sum.pct)}٪</strong><small>امروز</small></div></div><div class="overview-progress-copy"><span class="overline">پیشرفت روزانه</span><strong>${toFa(sum.done)} قدم از ${toFa(sum.planned)} قدم</strong><p>هر قدمی که ثبت می‌کنی، یک پیروزی کوچک است.</p><div class="progress-inline" role="progressbar" aria-label="پیشرفت مجموع روتین‌های فعال" aria-valuenow="${sum.pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${sum.pct}%"></span></div></div></div><p class="helper">${!sum.planned?'امروز همه روتین‌ها در استراحت‌اند؛ ثبت فعالیت اختیاری است.':sum.done?'قدم‌های کوچک تو ثبت شده‌اند. 🌱':'با یکی از قدم‌های کوچک شروع کن.'} ${sum.resting?'· '+toFa(sum.resting)+' روتین در روز استراحت است.':''}</p>`:`<div class="empty-state"><b>فعلاً روتین فعالی نداری 🌱</b><p>می‌توانی هم‌زمان چند روتین فعال کنی؛ با یک یا دو روتین شروع کردن هم کاملاً خوب است.</p>${button('انتخاب روتین آماده یا شخصی','go-routines','btn-primary')}</div>`}
      ${list.length>3?`<p class="gentle-warning">💛 ${toFa(list.length)} روتین فعال داری. اگر حجم کار زیاد شد، بعضی‌ها را موقتاً غیرفعال کن؛ ثبت‌ها پاک نمی‌شوند.</p>`:''}
      ${ui.date!==todayKey()?`<div style="margin-top:14px">${button('برگشت به امروز','today-date','btn-soft btn-mini')}</div>`:''}</section>
      ${r18Tools()}
      ${renderDatedTasks()}
      ${list.map(renderDailyRoutine).join('')}
      ${ended.map(r=>`<section class="card card-pad routine-done-v83"><span class="done-emoji">${esc(r.emoji)}</span><div><h3>${esc(r.name)} · تکمیل‌شده 🎉</h3><p class="helper">${toFa(r.durationDays)} روز از ${esc(dateFmt(r.startDate,{day:'numeric',month:'long'}))} تا ${esc(dateFmt(routineEnd(r),{day:'numeric',month:'long'}))} را پشت سر گذاشتی.</p></div><button class="btn btn-primary btn-mini" data-action="routine-extend" data-id="${esc(r.id)}">${icon('plus')} تمدید ${toFa(r.durationStep||r.durationDays)} روز</button></section>`).join('')}
      ${r18JournalCard()}
      <section class="focus-launch-card"><div class="focus-launch-icon">${icon('clock')}</div><div class="focus-launch-copy"><strong>گوشهٔ تمرکز تو</strong><p>یک بازه کوتاه، دور از حواس‌پرتی. امروز ${toFa(Math.round(focusMinutesToday()))} دقیقه تمرکز ثبت کردی.</p></div><button class="btn btn-primary" data-action="focus-open">شروع تمرکز ${icon('arrow')}</button></section>
    </div><aside class="right-stack">
      <section class="card garden-card"><div class="garden-mini-art aurora-garden-mini" aria-hidden="true"><img src="${art('plant-'+gardenTier(garden().d))}" alt="" loading="lazy"/><div class="lottie-field" data-lottie="garden-fireflies"></div></div><div class="garden-mini-copy"><span class="garden-label">باغ رشد تو</span><strong>${toFa(garden().d)} روز با قدم‌های ثبت‌شده</strong><p>${garden().subtitle}</p><button class="mini-link garden-link" data-action="go-garden">دیدن باغ شخصی ${icon('arrow')}</button></div></section><section class="quote-card"><span class="quote-head">${icon('spark')} یک یادآوری دوستانه</span><p>«${esc(q[0])}»</p><small>${esc(q[1])}</small></section>
      <section class="card stats-card"><div class="section-head" style="margin-bottom:6px"><h3>مجموع استمرار</h3>${icon('chart')}</div>
        <div class="stat-row"><span class="stat-icon">${icon('flame')}</span><div><div class="stat-value">${toFa(s.streak)} روز</div><div class="stat-label">روزهای فعال پی‌درپی (استراحت‌ها حساب نمی‌شوند)</div></div></div>
        <div class="stat-row"><span class="stat-icon">${icon('circle')}</span><div><div class="stat-value">${toFa(s.active)} از ${toFa(s.scheduled)}</div><div class="stat-label">روز دارای دست‌کم یک قدم در ۳۰ روز اخیر</div></div></div>
        <div class="stat-row"><span class="stat-icon">${icon('chart')}</span><div><div class="stat-value">${toFa(s.consistency)}٪</div><div class="stat-label">برای روتین‌های فعال فعلی</div></div></div>
      </section>
      <section class="card card-pad"><div class="section-head"><h3>${icon('calendar')} هفت روز گذشته</h3></div>${weeklyBars(null)}<div style="margin-top:17px"><button class="mini-link" data-action="navigate" data-tab="history">تاریخچه همه روتین‌ها ${icon('arrow')}</button></div></section>
      <section class="card card-pad"><div class="section-head"><h3>${icon('leaf')} راهکار ضدتنبلی</h3></div><div class="roadmap-steps"><div class="roadmap-step"><span class="step-num">۱</span><div><strong>اولویت، نه حجم کار</strong><small>اگر چند روتین داری، برای امروز یک قدم مهم‌تر انتخاب کن.</small></div></div><div class="roadmap-step"><span class="step-num">۲</span><div><strong>روز سخت مجاز است</strong><small>برای هر روتین می‌توانی مستقل سطح سخت را انتخاب کنی.</small></div></div><div class="roadmap-step"><span class="step-num">۳</span><div><strong>استراحت یعنی مراقبت</strong><small>روز استراحت از درصد کل حذف می‌شود؛ اجباری برای جبران نداری.</small></div></div></div></section>
    </aside></div>`;
  }
  function shownHistory(){
    const cal=activeCalendar().id;
    const part=calendarParts(ui.date);
    const months=!historyView||historyView.cal!==cal?[]:monthsInYear(cal, historyView.year);
    if(!historyView || historyView.cal!==cal || !months.some(item=>item.id===historyView.monthId)) historyView={cal, year:part.yearNum, monthId:part.monthId};
    return historyView;
  }
  function shiftHistory(unit, dir){
    const view=shownHistory();
    const months=monthsInYear(view.cal, view.year);
    const index=Math.max(0, months.findIndex(item=>item.id===view.monthId));
    const reject=message=>{showToast(message);};
    if(unit==='month'){
      const next=index+dir;
      if(next>=0 && next<months.length){historyView={cal:view.cal, year:view.year, monthId:months[next].id};render();return;}
      const year=view.year+dir;
      const other=monthsInYear(view.cal, year);
      if(!other.length){reject('این سال خارج از محدودهٔ ۱ ژانویه ۱۹۰۰ تا ۳۱ دسامبر ۲۱۰۰ میلادی است. روز انتخاب‌شده جابه‌جا نشد.');return;}
      historyView={cal:view.cal, year, monthId:dir<0?other[other.length-1].id:other[0].id};
      render();
      return;
    }
    const year=view.year+dir;
    const other=monthsInYear(view.cal, year);
    if(!other.length){reject('این سال خارج از محدودهٔ ۱ ژانویه ۱۹۰۰ تا ۳۱ دسامبر ۲۱۰۰ میلادی است. روز انتخاب‌شده جابه‌جا نشد.');return;}
    const same=other.find(item=>item.id===view.monthId);
    if(!same){reject('این ماه در آن سال وجود ندارد. روز انتخاب‌شده جابه‌جا نشد.');return;}
    historyView={cal:view.cal, year, monthId:same.id};
    render();
  }
  // 8.5.0: days with a mindful-breathing session (marked in the heatmap tooltip).
  function mindBreathDays(){ const set=new Set(), m=db.mind; if(!m||typeof m!=='object') return set; for(const x of Object.values(m.sessions||{})) if(x&&!x.del&&x.date) set.add(x.date); for(const [d,v] of Object.entries(m.breath||{})) if(Number(v)>0) set.add(d); return set; }
  // 8.4.17: optional last-N-days heatmap next to the monthly calendar (remembered on this device).
  const HISTORY_VIEWS=[['month','ماهانه'],['60','۶۰ روز'],['90','۹۰ روز'],['180','۱۸۰ روز'],['365','۳۶۵ روز']];
  function historyMode(){ try{ const v=localStorage.getItem('peyvaste_history_view'); return HISTORY_VIEWS.some(x=>x[0]===v)?v:'month'; }catch(e){ return 'month'; } }
  function historyLevel(future,rest,started,pct){ return future||rest?'':!started||pct<=0?'0':pct>=100?'4':pct>=70?'3':pct>=40?'2':'1'; }
  function historyHeatmap(n, summary, all, r){
    const today=todayKey(), start=addDays(today,-(n-1)), lead=dayIndex(start);
    const cells=[], months=[];
    const breathed=mindBreathDays();
    let sched=0,sumPct=0,full=0,active=0,lastMonth='';
    for(let i=0;i<lead;i++) cells.push('<span class="hm-cell pad" aria-hidden="true"></span>');
    for(let i=0;i<n;i++){
      const k=addDays(start,i), sm=summary(k), rest=all?sm.planned===0:kind(r,k)==='rest', started=sm.done>0, pct=sm.pct, mini=!started&&!rest&&(all?sm.mini>0:miniDone(r,k));
      const part=calendarParts(k);
      if(part.month!==lastMonth){ months.push({col:Math.floor((lead+i)/7)+1,label:part.month}); lastMonth=part.month; }
      if(!rest){ sched++; sumPct+=pct; if(pct>=100) full++; if(started||mini) active++; }
      const label=`${longDate(k)} ${part.year} · ${rest?'استراحت':mini?'نسخهٔ کوچک 🌱':toFa(pct)+'٪'}${breathed.has(k)?' · 🌬 تنفس آگاهانه':''}`;
      cells.push(`<button type="button" class="hm-cell ${rest?'rest':''} ${mini?'mini':''} ${k===today?'today':''} ${ui.date===k?'selected':''}" data-level="${historyLevel(false,rest,started,pct)}" data-action="date" data-date="${k}" title="${esc(label)}" aria-label="${esc(label)}"></button>`);
    }
    let streak=0;
    for(let i=0;i<n;i++){
      const k=addDays(today,-i), sm=summary(k), rest=all?sm.planned===0:kind(r,k)==='rest';
      if(rest) continue;
      if(sm.done>0||(all?sm.mini>0:miniDone(r,k))) streak++; else if(i===0) continue; else break;
    }
    const cols=Math.ceil((lead+n)/7);
    // drop month labels that would collide with the previous one
    const shown=months.filter((m,i)=>i===0||m.col-months[i-1].col>=3||i===months.length-1&&m.col-months[i-1].col>=2);
    const sel=summary(ui.date), selRest=all?sel.planned===0:kind(r,ui.date)==='rest';
    const inRange=ui.date>=start&&ui.date<=today;
    const avg=sched?Math.round(sumPct/sched):0;
    const stat=(v,l)=>`<div class="hm-stat"><strong>${v}</strong><span>${l}</span></div>`;
    return `<div class="hm" data-days="${n}" style="--cols:${cols}">
      <div class="hm-summary">${stat(toFa(avg)+'٪','میانگین انجام')}${stat(toFa(full),'روز کامل')}${stat(toFa(active)+' از '+toFa(sched),'روز با حداقل یک قدم')}${stat(toFa(streak),'زنجیرهٔ فعلی (روز)')}</div>
      <div class="hm-body"><div class="hm-weekdays" aria-hidden="true">${DAY_NAMES.map(d=>`<span>${d.slice(0,1)}</span>`).join('')}</div>
      <div class="hm-scroll" tabindex="0" role="group" aria-label="${toFa(n)} روز گذشته"><div class="hm-months" aria-hidden="true">${shown.map(m=>`<span style="grid-column:${m.col}/span 3">${esc(m.label)}</span>`).join('')}</div><div class="hm-grid">${cells.join('')}</div></div></div>
      <p class="hm-picked" aria-live="polite">${inRange?`<b>${esc(longDate(ui.date))}</b> · ${selRest?'روز استراحت':toFa(sel.pct)+'٪ ('+toFa(sel.done)+' از '+toFa(sel.planned)+')'}`:'روی هر خانه بزن تا تاریخ و درصد آن روز را ببینی.'}</p>
    </div>`;
  }
  function historyHeatScroll(){
    // RTL: the newest week sits at the far (left) end; bring today into view once.
    const sc=document.querySelector('.hm-scroll'), t=sc&&sc.querySelector('.hm-cell.today');
    if(!sc||!t||sc.dataset.placed) return;
    sc.dataset.placed='1';
    sc.scrollLeft += t.getBoundingClientRect().left - sc.getBoundingClientRect().left - 12;
  }
  function renderHistory(){
    const all=ui.historyScope==='all',r=all?null:db.routines.find(x=>x.id===ui.historyScope)||routine();
    const hv=historyMode(), hn=hv==='month'?0:Number(hv);
    const view=shownHistory();
    const months=monthsInYear(view.cal, view.year);
    const month=months.find(item=>item.id===view.monthId)||months[0];
    const today=todayKey();
    const summary=k=>all?summaryForDate(k):{planned:scheduledHabits(r,k).length,done:countDone(r,k),pct:percent(r,k),resting:scheduledHabits(r,k).length?0:1,mini:miniDone(r,k)?1:0};
    const chosen=summary(ui.date),st=all?activeStats():stats(r);
    const notes=all?activeRoutines().map(x=>({name:x.name,notes:getEntry(ui.date,x.id).notes||''})).filter(x=>x.notes):[{name:r.name,notes:getEntry(ui.date,r.id).notes||''}].filter(x=>x.notes);
    const lead=month&&month.days.length?dayIndex(month.days[0].key):0;
    const pads=Array.from({length:lead},()=>'<span class="cal-day pad" aria-hidden="true"></span>').join('');
    const cells=(month?month.days:[]).map(day=>{
      const k=day.key;
      const future=k>today,sm=summary(k),rest=all?sm.planned===0:kind(r,k)==='rest',pct=sm.pct,started=sm.done>0;
      const mk=r19DayMark(k);
      return `<button class="cal-day ${future?'future':''} ${rest?'rest':started?(pct===100?'has-log':'partial'):''} ${mk?mk.cls:''} ${ui.date===k?'selected':''}" data-level="${future||rest?'':!started||pct<=0?'0':pct>=100?'4':pct>=70?'3':pct>=40?'2':'1'}" style="--pct:${started&&!rest?pct:0}" data-action="date" data-date="${k}" title="${esc(longDate(k))} · ${mk?mk.label:toFa(pct)+'٪'}" ${future?'disabled':''} aria-label="${esc(longDate(k))}، ${mk?mk.label+'، ':''}${toFa(pct)} درصد"><span>${esc(day.label)}</span><small>${mk?`<i aria-hidden="true">${mk.em}</i>`:''}${rest?'استراحت':started?toFa(pct)+'٪':'—'}</small></button>`;
    }).join('');
    const monthTitle=month?month.label+' '+toFaDate(view.year):'';
    return `<div class="page-wide">
      <section class="card card-pad history-card" data-history-view="${hv}"><div class="section-head history-heading"><div><h3>${icon('calendar')} ${hn?toFa(hn)+' روز گذشته':'ماه '+esc(activeCalendar().label)}</h3><p class="helper">${hn?`نمای فشردهٔ ${toFa(hn)} روز اخیر تا امروز؛ هر ستون یک هفته است و رنگ‌ها همان رنگ‌های جدول ماهانه‌اند. تاریخ‌ها با تقویم ${esc(activeCalendar().label)}.`:`این جدول خودِ ماه تقویم ${esc(activeCalendar().label)} است. با ماه و سال همین تقویم جابه‌جا می‌شود و عددها روی یک ماه دیگر چسبانده نشده‌اند.`}</p></div><select class="select-clean scope-select" id="historyScopeSelect" aria-label="محدوده تاریخچه"><option value="all" ${all?'selected':''}>همه روتین‌های فعال</option>${db.routines.map(x=>`<option value="${esc(x.id)}" ${r&&x.id===r.id?'selected':''}>${esc(x.emoji)} ${esc(x.name)}${isActive(x.id)?'':' (غیرفعال)'}</option>`).join('')}</select></div>
      <div class="hv-switch" role="radiogroup" aria-label="بازهٔ نمایش تاریخچه">${HISTORY_VIEWS.map(([v,l])=>`<button type="button" class="hv-opt ${hv===v?'selected':''}" data-action="history-view" data-value="${v}" role="radio" aria-checked="${hv===v}">${l}</button>`).join('')}</div>
      ${hn?historyHeatmap(hn,summary,all,r):`<div class="date-nav history-month-nav"><button type="button" class="icon-btn" data-action="history-shift" data-unit="year" data-dir="-1" aria-label="سال قبل">${icon('arrow')}</button><button type="button" class="icon-btn" data-action="history-shift" data-unit="month" data-dir="-1" aria-label="ماه قبل">${icon('arrow')}</button><strong id="historyMonthLabel">${esc(monthTitle)}</strong><button type="button" class="icon-btn" data-action="history-shift" data-unit="month" data-dir="1" aria-label="ماه بعد">${icon('back')}</button><button type="button" class="icon-btn" data-action="history-shift" data-unit="year" data-dir="1" aria-label="سال بعد">${icon('back')}</button></div>
      <div class="history-grid" id="historyGrid" data-calendar="${esc(view.cal)}" data-year="${view.year}" data-year-months="${months.length}" data-month-id="${esc(month?month.id:'')}" data-day-count="${month?month.days.length:0}">${DAY_NAMES.map(d=>`<span class="day-name">${d}</span>`).join('')}${pads}${cells}</div>`}<div class="legend pct-legend"><span><i class="lv lv4"></i> کامل ۱۰۰٪</span><span><i class="lv lv3"></i> ۷۰–۹۹٪</span><span><i class="lv lv2"></i> ۴۰–۶۹٪</span><span><i class="lv lv1"></i> ۱–۳۹٪</span><span><i class="lv lv0"></i> ثبت نشده</span><span>استراحت در آمار الزامی نیست</span></div></section>
      ${yearHeatHtml({share:true})}
      <div class="split-2"><section class="card card-pad"><div class="section-head"><h3>روز انتخاب‌شده</h3></div><div class="date-nav"><button class="icon-btn" data-action="prev-date" aria-label="روز قبل">${icon('arrow')}</button><span class="date-nav-center">${esc(longDate(ui.date))}</span><button class="icon-btn" data-action="next-date" aria-label="روز بعد" ${ui.date>=today?'disabled':''}>${icon('back')}</button></div>
      <div style="margin:24px 0 13px"><div class="progress-meta"><strong>${toFa(chosen.done)} از ${toFa(chosen.planned)} عادت${all?' برنامه‌ریزی‌شده':''}</strong><span>${toFa(chosen.pct)}٪</span></div><div class="progress-inline"><span style="width:${chosen.pct}%"></span></div></div>
      <div class="history-notes">${notes.length?notes.map(x=>`<p class="footnote"><strong>${esc(x.name)}:</strong> ${esc(x.notes)}</p>`).join(''):'<div class="footnote">برای این روز یادداشتی ثبت نشده است.</div>'}</div>
      <div style="margin-top:17px">${all||isActive(r.id)?button('مشاهده و ویرایش این روز','open-selected-date','btn-primary btn-full'):'<p class="helper">برای ثبت جدید، ابتدا این روتین را در بخش روتین‌ها فعال کن.</p>'}</div></section>
      <section class="card card-pad"><div class="section-head"><h3>خلاصه ۳۰ روزه</h3></div><div class="stat-row"><span class="stat-icon">${icon('chart')}</span><div><div class="stat-value">${toFa(st.consistency)}٪</div><div class="stat-label">روزهای دارای حداقل یک قدم</div></div></div><div class="stat-row"><span class="stat-icon">${icon('circle')}</span><div><div class="stat-value">${toFa(st.full)}</div><div class="stat-label">روزهای تکمیل همه قدم‌ها</div></div></div><div class="stat-row"><span class="stat-icon">${icon('leaf')}</span><div><div class="stat-value">${toFa(st.active)}</div><div class="stat-label">روز با فعالیت ثبت‌شده</div></div></div></section></div>
    </div>`;
  }
  function templateById(id){return TEMPLATES.find(t=>t.id===id);}
  function createFromTemplate(t, custom=false){
    const copy=JSON.parse(JSON.stringify(t));
    delete copy.category; delete copy.highlight;
    copy.id=uid(); copy.createdAt=todayKey(); copy.templateId=t.id; copy.startDate=todayKey(); copy.durationDays=t.dur||90; delete copy.dur; delete copy.short;
    // مرحله‌بندی ۴ هفته‌ای مخصوص روتین اصلی است؛ ویرایش آزاد آن را غیرفعال می‌کند.
    copy.isStarter=!!t.isStarter && !custom;
    if(!copy.isStarter) copy.habits.forEach(h=>h.id=uid());
    return copy;
  }
  function renderPlanner(){
    const r=routine();
    return `<section class="card card-pad planner-card" id="weeklyPlanner"><div class="section-head"><div><h3>${icon('calendar')} هفته‌ات را خودت بچین</h3><p class="helper">با لمس هر روز، مشخص کن آن عادت در چه روزهایی انجام شود. تغییرات خودکار ذخیره می‌شوند.</p></div><span class="plan-badge">انعطاف‌پذیر</span></div>
    <label class="field-label" for="plannerRoutineSelect">برنامه مربوط به کدام روتین؟</label><select id="plannerRoutineSelect" class="select-clean planner-select">${db.routines.map(x=>`<option value="${esc(x.id)}" ${r.id===x.id?'selected':''}>${esc(x.emoji)} ${esc(x.name)}</option>`).join('')}</select>
    <div class="planner-grid"><div class="planner-row planner-head"><span>عادت‌ها</span>${DAY_NAMES.map(n=>`<span>${n.slice(0,2)}</span>`).join('')}</div>
    ${r.habits.map(h=>`<div class="planner-row"><span class="planner-habit" title="${esc(h.name)}">${esc(h.emoji)} ${esc(h.name)}</span>${DAY_NAMES.map((name,i)=>{const jsDay=(i+6)%7,on=!Array.isArray(h.days)||h.days.includes(jsDay),isRest=r.schedule?.[String(jsDay)]==='rest';return `<button class="planner-dot ${on?'on':''} ${isRest?'rest-day':''}" aria-label="${esc(h.name)}، ${esc(name)}، ${on?'فعال':'غیرفعال'}" aria-pressed="${on}" title="${esc(h.name)} · ${esc(name)}${isRest?' · روز استراحت روتین':''}" data-action="planner-toggle" data-id="${esc(r.id)}" data-habit="${esc(h.id)}" data-day="${jsDay}">${on?icon('check'):'+'}</button>`;}).join('')}</div>`).join('')}</div>
    <div class="planner-legend"><span><i class="planner-dot on">✓</i> روز انجام عادت</span><span><i class="planner-dot">+</i> روز بدون برنامه</span></div><p class="footnote">روزهای استراحت کل روتین در «ویرایش روتین» تنظیم می‌شوند و حتی اگر عادت فعال باشد، آن روز الزامی نیست. تغییر برنامه روی گزارش‌های محاسبه‌شده گذشته هم اثر می‌گذارد؛ ثبت‌های قبلی پاک نمی‌شوند.</p></section>`;
  }
  function renderRoutines(){
    const shown=TEMPLATES.filter(t=>ui.libraryFilter==='همه'||t.category===ui.libraryFilter);
    return `<div class="page-wide"><section class="hero card" style="min-height:170px"><div class="hero-text"><span class="hero-eyebrow">روتین‌ها مال تو هستند</span><h2>برای هر هدف، یک مسیر کوچک.</h2><p>از یک الگوی آماده شروع کن یا روتین مخصوص خودت را بساز.</p></div><div class="hero-art">${icon('layers')}</div></section>
    <section class="card card-pad"><div class="section-head"><div><h3>${icon('layers')} روتین‌های من</h3><p class="helper">${toFa(db.routines.length)} روتین در این دستگاه ذخیره شده</p></div>${button(`${icon('plus')} ساخت روتین دلخواه`,'new-routine','btn-primary btn-mini')}</div>
      <p class="helper">${toFa(activeRoutines().length)} روتین فعال است. می‌توانی هر تعداد را هم‌زمان روشن کنی، اما برای شروع ۱ تا ۳ روتین معمولاً قابل مدیریت‌تر است.</p>
      ${db.routines.map(r=>`<div class="clickable-row rc-accent ${isActive(r.id)?'current-routine':''}" data-rc="${routineColor(r)}"><span class="routine-emoji">${esc(r.emoji)}</span><div class="r-info"><strong>${esc(r.name)} <span class="current-label ${isActive(r.id)?'':'paused-label'}">${isActive(r.id)?'فعال':'غیرفعال'}</span></strong><p>${esc(r.description||'روتین قابل‌تنظیم')} · ${toFa(r.habits.length)} عادت</p></div><div class="row-actions"><button class="active-switch ${isActive(r.id)?'on':''}" data-action="toggle-active" data-id="${esc(r.id)}" aria-pressed="${isActive(r.id)}" aria-label="${isActive(r.id)?'غیرفعال کردن':'فعال کردن'} ${esc(r.name)}">${isActive(r.id)?'فعال ✓':'فعال کن'}</button><button class="icon-btn" data-action="choose-routine" data-id="${esc(r.id)}" title="نمایش در امروز" aria-label="نمایش ${esc(r.name)} در امروز">${icon('arrow')}</button><button class="icon-btn" data-action="edit-routine" data-id="${esc(r.id)}" title="ویرایش" aria-label="ویرایش ${esc(r.name)}">${icon('edit')}</button><button class="icon-btn" data-action="clone-routine" data-id="${esc(r.id)}" title="ساخت کپی غیرفعال" aria-label="کپی ${esc(r.name)}">${icon('copy')}</button></div></div>`).join('')}
      <div class="footnote">غیرفعال‌کردن یک روتین فقط آن را از صفحه «امروز» کنار می‌گذارد؛ تاریخچه و یادداشت‌هایش پاک نمی‌شوند. کپی‌ها ابتدا غیرفعال می‌مانند.</div></section>
    ${r18RoutinesCard()}
    ${r19RoutinesCard()}
    ${buddyCardHtml()}
    ${renderPlanner()}
    <section class="card card-pad" id="templateLibrary"><div class="section-head"><div><h3>${icon('book')} کتابخانه روتین‌های آماده</h3><p class="helper">الگوها همراه با برنامه روز سخت طراحی شده‌اند؛ همه بدون اینترنت در دسترس‌اند.</p></div><span class="plan-badge">${toFa(TEMPLATES.length)} الگوی رایگان</span></div>
      <div class="filter-row" aria-label="دسته‌بندی الگوها">${CATEGORIES.map(c=>`<button class="filter-chip ${ui.libraryFilter===c?'active':''}" data-action="library-filter" data-category="${esc(c)}" aria-pressed="${ui.libraryFilter===c}">${esc(c)}</button>`).join('')}</div>
      <div class="template-grid">${shown.map(t=>`<article class="template-card"><div class="template-head"><span class="template-icon">${esc(t.emoji)}</span><span class="template-tag">${esc(t.highlight)}</span></div><h4>${esc(t.name)}</h4><p>${esc(t.description)}</p><div class="template-meta"><span>${icon('circle')} ${toFa(t.habits.length)} عادت</span><span>${esc(t.category)}</span></div><div class="template-small-habits">${t.habits.slice(0,3).map(h=>`<span>${esc(h.emoji)} ${esc(h.name)}</span>`).join('')}</div><div class="template-actions"><button class="btn btn-outline btn-mini" data-action="template-preview" data-id="${esc(t.id)}">جزئیات</button><button class="btn btn-primary btn-mini" data-action="template-add" data-id="${esc(t.id)}">${t.id==='personal'&&db.routines.some(r=>r.isStarter)?'فعال کردن':'افزودن +'}</button></div></article>`).join('')}</div>
      ${shown.length?'':'<p class="helper">در این دسته فعلاً الگویی وجود ندارد.</p>'}
      <div class="footnote">با افزودن هر الگو، یک نسخه شخصی در «روتین‌های من» ساخته می‌شود و می‌توانی آن را ویرایش کنی.</div></section>
    <section class="card card-pad"><div class="section-head"><h3>${icon('info')} راز ساختن عادت پایدار</h3></div><div class="phase-grid"><div class="phase"><b>✨ نسخه عالی</b><p>هدف مطلوب برای روزهای پرانرژی.</p></div><div class="phase"><b>🌤️ نسخه معمولی</b><p>نسخه سبک‌تر برای روزهای عادی.</p></div><div class="phase"><b>🌧️ نسخه سخت</b><p>آن‌قدر کوچک که بازگشت به مسیر آسان بماند.</p></div></div></section></div>`;
  }
  function renderWeeklyAndGarden(){
    const w=weeklyReview();
    return `<section class="card card-pad weekly-review" id="weeklyReview"><div class="section-head"><div><span class="eyebrow-chip">✨ مرور مهربانانه</span><h3>${icon('chart')} تحلیل هفت روز گذشته</h3><p class="helper">هفت روز کامل پیش از امروز؛ فقط روزهای دارای برنامه در درصد استمرار حساب می‌شوند.</p></div><span class="weekly-score">${toFa(w.percent)}٪</span></div>
    <div class="weekly-review-bars">${w.series.map(v=>`<div class="weekly-review-day" title="${esc(longDate(v.day))}"><div class="weekly-bar-track"><i style="height:${v.planned?Math.max(6,v.pct):0}%" class="${v.done?'has-done':''}"></i></div><span>${DAY_NAMES[dayIndex(v.day)].slice(0,2)}</span><small>${v.planned?toFa(v.pct)+'٪':'آزاد'}</small></div>`).join('')}</div>
    <p class="review-lead">${esc(w.lead)}</p><div class="review-advice">${icon('spark')} <span><strong>یک پیشنهاد برای هفته بعد</strong>${esc(w.suggestion)}</span></div><div class="weekly-details"><span>${toFa(w.active)} روز فعال</span><span>${toFa(w.finished)} روز کامل</span><span>${toFa(w.scheduled)} روز برنامه‌ریزی‌شده</span></div><p class="helper">این تحلیل بدون هوش مصنوعی ابری و فقط از ثبت‌های دستگاه ساخته می‌شود.</p></section>
    <section class="garden-page card card-pad" id="myGarden"><div class="section-head"><div><span class="eyebrow-chip">🌿 هر روتین یک گیاه</span><h3>باغ کوچک من</h3><p class="helper">گیاه‌های تو با روزهایی که قدمی ثبت کردی بزرگ‌تر می‌شوند. هیچ گیاهی به خاطر استراحت خشک نمی‌شود.</p></div></div>
    ${(()=>{const chosen=db.routines.find(r=>r.id===ui.gardenRoutineId)||db.routines[0];const days=gardenAge(chosen.id);const next=gardenMilestone(days);const previous=([0,2,4,8,15,30,60,100,180,365].filter(x=>x<=days).pop()||0);const pct=Math.min(100,Math.round((days-previous)/(next-previous)*100));return `<div class="garden-feature-scene v72-feature" aria-label="گیاه انتخاب‌شده: ${esc(chosen.name)}"><div class="garden-spotlight-v72" style="--species:${plantSpecies(chosen)}"><img src="${art('plant-'+gardenTier(days))}" alt="گیاه ${esc(chosen.name)} در مرحله ${toFa(gardenTier(days)+1)} از ۵" width="190" height="206" /><div class="lottie-field" data-lottie="garden-fireflies"></div></div><span class="garden-scene-caption">${esc(chosen.emoji)} ${esc(chosen.name)} · ${toFa(days)} روز رشد</span></div><div class="garden-detail-v72"><div><strong>${esc(chosen.name)}</strong><p>${days===0?'با اولین قدم، اولین جوانه ظاهر می‌شه.':days<8?'ریشه‌های کوچیکت دارن محکم‌تر می‌شن.':'آرام‌آرام یک باغ واقعی ساخته‌ای!'} هیچ روز غیبتی چیزی رو ازت نمی‌گیره.</p></div><div class="garden-stage-v72">مرحله ${toFa(gardenTier(days)+1)} از ۵</div><div class="garden-next-v72"><div><span>نقطه عطف بعدی: ${toFa(next)} روز</span><b>${toFa(Math.max(0,next-days))} روز رشد باقی مانده</b></div><div class="growth-track-v72" role="progressbar" aria-label="رشد تا نقطه عطف بعدی" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div></div></div>`;})()}<p class="garden-hint-v72">برای دیدن هر گیاه و داستان رشدش، کارت آن را لمس کن.</p><div class="garden-collection">${db.routines.map((r,i)=>{const days=gardenAge(r.id);const selected=(ui.gardenRoutineId||db.routines[0].id)===r.id;return `<button class="garden-plant-card garden-choose-v72 ${selected?'v72-selected':''}" data-action="garden-select" data-id="${esc(r.id)}" aria-pressed="${selected}" aria-label="نمایش گیاه ${esc(r.name)}، ${toFa(days)} روز رشد"><div class="garden-sky sky-${i%4} v72-species species-${plantSpecies(r)}"><span class="garden-mini-sun"></span><img class="aurora-plant" loading="lazy" src="${art('plant-'+gardenTier(days))}" alt=""/><span class="lottie-field" data-lottie="garden-fireflies"></span></div><strong>${esc(r.emoji)} ${esc(r.name)}</strong><span>${toFa(days)} روز رشد</span><small>${isActive(r.id)?'در حال رشد':'در استراحت · بدون افت'}</small></button>`;}).join('')}</div><p class="footnote">رشد گیاه فقط یک نمایش انگیزشی است؛ معیار ارزش یا موفقیت تو نیست. روتین‌های غیرفعال هم گیاه و تاریخچه‌شان را نگه می‌دارند.</p></section>`;
  }
  function renderInsights(){
    const r=routine(),s=stats(r),overall=activeStats(),p=weekPhase(todayKey(),r);const life=Math.max(1,Math.floor((dateFromKey(todayKey())-dateFromKey(r.createdAt||db.createdAt))/86400000)+1);
    return `<div class="page-wide">${r18WeekCard(true)}<section class="card card-pad x-report-entry"><div class="section-head"><h3>${icon('chart')} گزارش هفتگی و الگوهای تو</h3><span class="plan-badge">شنبه تا جمعه</span></div><p class="helper">جمع‌بندی هر هفته: روتین‌ها، حال و انرژی، تنش بدن، دقیقه‌های تنفس و مراقبه و روش‌های تمرین‌شده؛ به‌علاوهٔ الگوهایی که در داده‌های خودت دیده می‌شود.</p><div class="x-row"><button class="btn btn-primary" data-action="open-report" data-value="week">دیدن گزارش هفته</button><button class="btn btn-outline" data-action="open-report" data-value="ins">الگوها</button></div></section>${renderCoachInsights()}${renderWeeklyAndGarden()}<section class="card card-pad"><div class="section-head"><h3>${icon('spark')} تصویر کلی روتین‌های فعال</h3></div><div class="insight-feature"><div class="insight-circle">${toFa(overall.consistency)}٪</div><div><strong>${toFa(overall.active)} روز فعال از ${toFa(overall.scheduled)} روز برنامه‌ریزی‌شده</strong><p>شاخص ترکیبی روتین‌های فعال فعلی در ۳۰ روز اخیر است؛ روزهای استراحت اجباری نیستند. قرار نیست این عدد معیاری برای قضاوت خودت باشد.</p></div></div><div class="insight-routine-select"><label for="insightRoutineSelect">${icon('layers')} جزئیات و توصیه‌های کدام روتین؟</label><select id="insightRoutineSelect" class="select-clean">${db.routines.map(x=>`<option value="${esc(x.id)}" ${x.id===r.id?'selected':''}>${esc(x.emoji)} ${esc(x.name)}</option>`).join('')}</select></div><p class="helper">روتین انتخابی: ${esc(r.name)} · استمرار ویژه این روتین: ${toFa(s.consistency)}٪</p></section>
      ${r.isStarter?`<div class="split-2"><section class="card card-pad"><div class="section-head"><h3>مسیر ۳۰ روز اول</h3><span class="plan-badge">روز ${toFa(life)}</span></div><div class="roadmap-steps">${PHASES.map((w,i)=>`<div class="roadmap-step ${p===i?'active':''}"><div class="step-num">${toFa(i+1)}</div><div><strong>هفته ${toFa(i+1)}: ${esc(w.title)}</strong><small>${esc(w.work)} کار · ${esc(w.desc)}</small></div></div>`).join('')}</div><p class="helper">اگر حجم هر هفته زیاد بود، همان مرحله را با خیال راحت تکرار کن.</p></section>
      <section class="card card-pad"><div class="section-head"><h3>نقشه ساخت محصول درآمدزا</h3></div><div class="roadmap-steps"><div class="roadmap-step"><span class="step-num">۱</span><div><strong>روز ۱ تا ۳۰: ایده و نمونه اولیه</strong><small>یک ایده، نیازسنجی و ساخت کوچک‌ترین نسخه قابل آزمایش.</small></div></div><div class="roadmap-step"><span class="step-num">۲</span><div><strong>روز ۳۱ تا ۶۰: آزمایش با کاربر</strong><small>نسخه اولیه را کامل کن و از کاربران واقعی بازخورد بگیر.</small></div></div><div class="roadmap-step"><span class="step-num">۳</span><div><strong>روز ۶۱ تا ۹۰: انتشار و آزمایش درآمد</strong><small>انتشار، جذب کاربر، تست درآمدزایی و ساده‌سازی کارهای تکراری.</small></div></div></div><div class="footnote">درآمد خودکار در ۹۰ روز تضمین‌شده نیست؛ اول باید چیزی بسازی که برای کاربر ارزش داشته باشد.</div></section></div>`:`<div class="split-2"><section class="card card-pad"><div class="section-head"><h3>پیشرفت در روتین جدید</h3><span class="plan-badge">روز ${toFa(life)}</span></div><div class="roadmap-steps"><div class="roadmap-step"><span class="step-num">۱</span><div><strong>هفته اول: فقط شروع کن</strong><small>اگر لازم شد با روز سخت جلو برو؛ مهم ریتم است.</small></div></div><div class="roadmap-step"><span class="step-num">۲</span><div><strong>هفته دوم: زمان مناسب خودت را پیدا کن</strong><small>یک محرک مشخص برای شروع هر عادت تعیین کن.</small></div></div><div class="roadmap-step"><span class="step-num">۳</span><div><strong>هفته‌های بعد: آرام حجم کار را زیاد کن</strong><small>تا وقتی نسخه معمولی راحت نشده، عجله نکن.</small></div></div></div></section><section class="card card-pad"><div class="section-head"><h3>بازبینی بدون قضاوت</h3></div><div class="tip-item"><span class="bulb">🌱</span><div><strong>یک پیروزی کوچک پیدا کن</strong><p>هر قدمی که انجام شده شاهد ادامه دادن است.</p></div></div><div class="tip-item"><span class="bulb">📝</span><div><strong>مانع اصلی را نام ببر</strong><p>کمبود انرژی، سختی شروع یا حواس‌پرتی؟ فقط یک مانع را ساده‌تر کن.</p></div></div><div class="tip-item"><span class="bulb">💛</span><div><strong>استراحت حق توست</strong><p>روزهای سبک و استراحت از پیش برنامه‌ریزی‌شده جزئی از موفقیت‌اند.</p></div></div></section></div>`}
      ${r.isStarter?`<section class="card card-pad"><div class="section-head"><h3>${icon('clock')} زمان‌بندی پیشنهادی روتین اصلی</h3><span class="plan-badge">ساعت‌ها قابل جابه‌جایی‌اند</span></div><div class="schedule-list">${[
        ['۷:۳۰','بیدار شدن، آب و نور طبیعی','🌅'],['۷:۴۵','مراقبه کوتاه','🧘'],['۸:۰۰','ورزش یا پیاده‌روی','🏃'],['۸:۳۰','صبحانه و آماده شدن','🥣'],['۹:۳۰','کار عمیق روی بازی/اپ – نوبت اول','💻'],['۱۱:۰۰','استراحت کوتاه','☕'],['۱۱:۱۵','کار عمیق – نوبت دوم','🛠️'],['۱۲:۴۵','ناهار و استراحت','🍽️'],['۱۴:۰۰','انتشار، تست، جذب کاربر یا بازاریابی','🚀'],['۱۵:۰۰','مطالعه و یادگیری هدفمند','📚'],['۲۱:۳۰','مرور روز و انتخاب کار فردا','📝'],['۲۳:۳۰','خواب و بازیابی انرژی','🌙']
      ].map(([time,title,emoji])=>`<div class="schedule-slot"><span class="schedule-time">${time}</span><span class="schedule-emoji">${emoji}</span><span class="schedule-task">${title}</span></div>`).join('')}</div><div class="footnote">کار عمیق را در چهار هفته اول از ۶۰ تا ۹۰ دقیقه به حدود ۳ تا ۴ ساعت برسان. برای روز سخت نسخه کوچک کافی است.</div></section>`:''}
      <section class="card card-pad"><div class="section-head"><h3>${icon('book')} اصول ماندگار شدن یک روتین</h3></div>
      ${[
        ['شروع پنج‌دقیقه‌ای','وقتی مقاومت ذهنی داری، فقط پنج دقیقه را تعهد کن. بعد از آن ادامه دادن اختیاری است.'],
        ['لغزش، پایان نیست','اگر یک روز از دست رفت، فردا با نسخه معمولی یا سخت برگرد؛ برنامه جبرانی سنگین نچین.'],
        ['محیط را برای شروع آماده کن','شب قبل اولین قدم فردا را دقیق بنویس و گوشی را هنگام کار عمیق دور بگذار.'],
        ['استراحت در برنامه جا دارد','روزهای استراحت برنامه‌ریزی‌شده نباید حس شکست ایجاد کنند.'],
        [r.isStarter?'به خروجی نگاه کن، نه فقط ساعت':'پیشرفت را با قدم‌های کوچک بسنج',r.isStarter?'هر هفته یک خروجی ملموس انتخاب کن: نمونه، تست یا انتشار.':'تعداد روزهایی که شروع کردی مهم‌تر از بی‌نقص انجام دادن هر روز است.']
      ].map(([h,d])=>`<div class="tip-item"><span class="bulb">💡</span><div><strong>${h}</strong><p>${d}</p></div></div>`).join('')}
      </section></div>`;
  }
  function nativeSettings(){return '<section class="card card-pad native-settings"><label><input type="checkbox" id="reduceMotion" '+(db.preferences.reduceMotion?'checked':'')+'> کاهش حرکت</label>'+(window.PeyvasteNative?.enabled?'<button class="btn btn-outline" data-action="pin-widget">افزودن ویجت جوانه</button><label><input type="checkbox" id="nativeReminders" '+(db.preferences.nativeReminders?'checked':'')+'> یادآوری روزانه عادت‌ها</label><label>زمان یادآوری <input type="time" id="nativeReminderTime" value="'+esc(db.preferences.nativeReminderTime||'09:00')+'"></label><p class="helper">در حالت ذخیره باتری اعلان ممکن است با تأخیر برسد.</p>':'')+'</section>';}
function renderSettings(){
    if(!window.PeyvasteExtras) loadExtras().then(X=>{ if(X&&ui.tab==='settings'&&!ui.deck) X.refreshSettings(); });
    return `<div class="page-wide">${window.PeyvasteSync?.html(icon)||''}${r19A11yCard()}${window.PeyvasteExtras?window.PeyvasteExtras.settingsHtml():'<section class="card card-pad x-settings" id="pvExtras" aria-busy="true"><div class="section-head"><h3>🔔 یادآورهای هوشمند</h3></div><p class="helper">در حال آماده‌سازی…</p></section>'}${window.PeyvasteUpdate?.html()||''}<section class="card card-pad settings-item android-release-card" aria-label="دانلود نسخه اندروید"><div><strong>دانلود نسخه اندروید APK</strong><p>اگر گوشی اندرویدی داری، می‌توانی نسخه مخصوص اندروید را از همین سایت دریافت کنی. نسخه PWA همچنان رایگان و قابل استفاده است.</p><p class="helper">اطلاعات وب‌اپ به‌صورت خودکار به APK منتقل نمی‌شوند؛ پیش از جابه‌جایی از بخش «دریافت فایل پشتیبان» خروجی بگیر و در برنامه اندروید بازیابی کن.</p>${androidRelease()?.checksum?`<p class="helper checksum">اثر انگشت SHA-256: <code dir="ltr">${esc(androidRelease().checksum)}</code></p>`:''}</div>${androidRelease()?`<a class="btn btn-primary" href="${esc(androidRelease().url)}" download aria-label="دانلود نسخه اندروید APK">${icon('download')} دانلود نسخه اندروید APK ${androidRelease().version?esc(androidRelease().version):''}</a>`:`<span class="android-pending" role="status">🌱 نسخه APK هنوز منتشر نشده</span>`}</section>${nativeSettings()}<section class="card card-pad"><div class="section-head"><h3>${icon('gear')} نمایش و خوانایی</h3></div><p class="helper">اندازه متن و فضای عناصر را جدا تنظیم کن. انتخابت روی همین دستگاه ذخیره می‌شود و بعد از بازکردن دوباره برنامه می‌ماند.</p>
      <div class="appearance-setting"><strong>اندازه نمایش</strong><p class="helper">کل صفحه را کوچک‌تر یا بزرگ‌تر می‌کند؛ «کوچک» برای تبلت و صفحه‌های کوچک مناسب است.</p><div class="appearance-options" role="group" aria-label="اندازه نمایش">${[['small','کوچک ۸۵٪'],['normal','معمولی ۱۰۰٪'],['large','بزرگ ۱۱۵٪']].map(([v,l])=>`<button class="size-option ${(db.preferences.displayScale||'normal')===v?'selected':''}" data-action="display-scale" data-value="${v}" aria-pressed="${(db.preferences.displayScale||'normal')===v}">${l}</button>`).join('')}</div></div>
      <div class="appearance-setting"><strong>اندازه نوشته‌ها</strong><div class="appearance-options" role="group" aria-label="اندازه نوشته‌ها">${[['normal','استاندارد'],['large','درشت'],['xlarge','خیلی درشت'],['xxlarge','بسیار درشت']].map(([v,l])=>`<button class="size-option ${db.preferences.textSize===v?'selected':''}" data-action="text-size" data-value="${v}" aria-pressed="${db.preferences.textSize===v}">${l}</button>`).join('')}</div></div>
      <div class="appearance-setting"><strong>اندازه فضای صفحه و دکمه‌ها</strong><div class="appearance-options" role="group" aria-label="اندازه فضای رابط کاربری">${[['compact','فشرده'],['normal','معمولی'],['roomy','بزرگ‌تر']].map(([v,l])=>`<button class="size-option ${db.preferences.uiSize===v?'selected':''}" data-action="ui-size" data-value="${v}" aria-pressed="${db.preferences.uiSize===v}">${l}</button>`).join('')}</div></div>
      <div class="appearance-setting r17-pointer" id="r17Pointer"><div><strong>🎨 شخصی‌سازی تم</strong><p class="helper">پس‌زمینه (عکس‌های آماده یا عکس خودت)، شکل و سبک دکمه‌ها، جنس و شفافیت کارت، رنگ‌بندی، صداها و حالت نمایش (روشن/تاریک/بر اساس زمان) همه یک‌جا، با پیش‌نمایش زنده.</p></div><button type="button" class="btn btn-primary" data-action="look-studio">🎨 باز کردن استودیوی تم</button></div>
      ${window.PeyvasteIcons?window.PeyvasteIcons.html(db.preferences.appIcon):''}
      <div class="appearance-setting"><strong>🌤️ دنیای زنده پیوسته</strong><p class="helper">حالت خودکار با ساعت همین دستگاه، صبح و روز و غروب و شب را نشان می‌دهد. می‌توانی منظره دلخواهت را ثابت هم نگه داری.</p><div class="appearance-options scene-options-v72" role="group" aria-label="انتخاب منظره روز">${[['auto','🪄 خودکار'],['dawn','🌅 سپیده‌دم'],['day','☀️ روز'],['dusk','🌆 غروب'],['night','🌙 شب']].map(([v,l])=>`<button class="size-option ${db.preferences.sceneMode===v?'selected':''}" data-action="scene-mode" data-value="${v}" aria-pressed="${db.preferences.sceneMode===v}">${l}</button>`).join('')}</div></div>
      <div class="appearance-setting"><strong>تقویم تاریخ‌ها</strong><p class="helper">${esc(activeCalendar().note)} پیش‌نمایش امروز: ${esc(calendarDayLabel(todayKey()))}${activeCalendar().imperial?' · سال '+esc(calendarParts(todayKey()).year):''}. کلید ذخیرهٔ روزها میلادیِ تهران می‌ماند و با عوض کردن تقویم جابه‌جا نمی‌شود.</p><label class="field-label" for="calendarSelect">گاه‌شماری</label><select id="calendarSelect" class="select-clean" aria-label="انتخاب تقویم">${CALENDARS.map(item=>`<option value="${item.id}" ${activeCalendar().id===item.id?'selected':''}>${esc(item.label)}</option>`).join('')}</select></div>
      <div class="appearance-setting"><strong>🧭 مربی استمرار شخصی</strong><p class="helper">پیشنهادها تنها از داده‌های محلی ساخته می‌شوند و تغییر هیچ روتینی بدون تأیید انجام نمی‌شود.</p><div class="appearance-options"><button class="size-option ${coachOn()?'selected':''}" data-action="coach-toggle" aria-pressed="${coachOn()}">${coachOn()?'فعال است · غیرفعال کن':'غیرفعال است · فعال کن'}</button></div></div><div class="appearance-setting r15-more-setting"><strong>✨ امکانات بیشتر</strong><p class="helper">الگوهای آماده (قانون‌های من، پس‌انداز، چالش‌ها)، هدف هر روتین، یادآور آرام «امروز برگرد»، دفعات برگشت، پیش‌بینی «یک سال بعد»، نسخهٔ کوچک روز سخت، «بعد از…»، یادآور هوشمند هر روتین و «همراه». اگر خاموش کنی فقط پنهان می‌شوند و چیزی پاک نمی‌شود.</p><div class="appearance-options"><button class="size-option ${moreOn()?'selected':''}" data-action="more-toggle" aria-pressed="${moreOn()}">${moreOn()?'روشن است · خاموش کن':'خاموش است · روشن کن'}</button></div></div><div class="appearance-setting r19-q-setting"><strong>❝ سه سخن روزانه</strong><p class="helper">کارتی در بالای صفحهٔ امروز با سه نقل‌قول از بزرگان و متون مقدس ادیان؛ به زبان اصلی و ترجمهٔ فارسی، با منبع دقیق.</p><div class="appearance-options"><button class="size-option ${r19QuotesOn()?'selected':''}" data-action="r19-quotes-toggle" aria-pressed="${r19QuotesOn()}">${r19QuotesOn()?'روشن است · خاموش کن':'خاموش است · روشن کن'}</button></div></div><div class="appearance-setting r19-wq-setting"><strong>❝ نقل‌قول‌ها در چرخ کارت‌ها</strong><p class="helper">سه سخن امروز به‌صورت کارت، لابه‌لای کارت‌های کار در نمای تمرکز (چرخ و فلکی). دکمهٔ «دیگر نمایش نده» روی همان کارت‌ها هم این را خاموش می‌کند.</p><div class="appearance-options"><button type="button" class="size-option ${db.preferences.quotesWheel!==false?'selected':''}" data-action="r19-wheel-quotes-toggle" aria-pressed="${db.preferences.quotesWheel!==false}" ${r19QuotesOn()?'':'disabled'}>${db.preferences.quotesWheel!==false?'روشن است · خاموش کن':'خاموش است · روشن کن'}</button></div></div><div class="appearance-setting r16-occ-setting"><strong>🌸 مناسبت‌های ایرانی</strong><p class="helper">نوروز، سیزده‌به‌در، تیرگان، مهرگان، یلدا، سده، چهارشنبه‌سوری و جشن‌های ماهانهٔ ایرانی، و آغاز هر ماه؛ فقط یک نوار کوچک در صفحهٔ امروز.</p><div class="appearance-options"><button class="size-option ${occOn()?'selected':''}" data-action="occasions-toggle" aria-pressed="${occOn()}">${occOn()?'روشن است · خاموش کن':'خاموش است · روشن کن'}</button></div></div><div class="appearance-setting"><strong>📳 لرزش</strong><p class="helper">بازخورد لرزشی کوتاه هنگام لمس دکمه‌ها و تیک زدن فعالیت‌ها (در دستگاه‌های پشتیبانی‌شده).</p><div class="appearance-options"><button class="size-option ${db.preferences.haptics!==false?'selected':''}" data-action="haptics-toggle" aria-pressed="${db.preferences.haptics!==false}">${db.preferences.haptics!==false?'فعال است · غیرفعال کن':'غیرفعال است · فعال کن'}</button></div></div>${deckSettingsHtml()}<div class="appearance-preview">🌱 متن نمونه: امروز هم یک قدم کوچک کافی است.</div>
    </section><section class="card card-pad"><div class="section-head"><h3>${icon('shield')} اطلاعات تو، روی دستگاه تو</h3></div><div class="modal-info">ثبت‌ها در حافظهٔ همین مرورگر ذخیره می‌شوند. اگر همگام‌سازی را روشن کرده باشی، یک نسخه هم روی سرور پیوسته نگه داشته می‌شود و هر هفته به‌طور خودکار از آن پشتیبان گرفته می‌شود. برای انتقال به دستگاه دیگر یا جلوگیری از حذف اتفاقی، از اطلاعاتت فایل پشتیبان بگیر.</div>
      <div class="settings-item"><div><strong>دریافت فایل پشتیبان</strong><p>همه روتین‌ها، تیک‌ها، یادداشت‌ها، تاریخچه و بخش «خودشناسی و آرامش» در یک فایل JSON ذخیره می‌شوند.</p></div>${button(`${icon('download')} خروجی بگیر`,'export','btn-soft')}</div>
      <div class="settings-item"><div><strong>بازیابی اطلاعات</strong><p>یک فایل پشتیبان پیوسته را وارد کن. اطلاعات فعلی با محتوای فایل جایگزین می‌شود.</p></div><label class="btn btn-outline upload-btn">${icon('upload')} انتخاب فایل<input type="file" id="importFile" accept="application/json,.json" aria-label="وارد کردن فایل پشتیبان"></label></div>
      <div class="settings-item"><div><strong>نصب به‌صورت برنامه روی گوشی</strong><p>پس از بازدید اولیه با اینترنت و نصب از آدرس HTTPS، وب‌اپ بدون اینترنت هم باز می‌شود.</p></div>${button(`${icon('download')} راهنمای نصب وب‌اپ`,'install','btn-outline')}</div>
      <div class="settings-item"><div><strong>شروع دوباره از صفر</strong><p>همه داده‌های این مرورگر پاک می‌شوند. قبل از این کار از اطلاعاتت خروجی بگیر.</p></div>${button(`${icon('trash')} پاک کردن داده‌ها`,'reset','btn-danger')}</div></section>
      <section class="card card-pad support-card"><div class="section-head"><h3>💛 حمایت داوطلبانه (Donate)</h3><span class="plan-badge">کاملاً اختیاری</span></div><p class="helper">پیوسته برای همه رایگان است؛ استفاده از هیچ قابلیتی به حمایت مالی وابسته نیست. اگر این برنامه برایت مفید بود، می‌توانی در توسعه آینده آن مشارکت کنی.</p>
      ${supportUrl()?`<div class="support-actions"><a class="btn btn-primary" href="${esc(supportUrl())}" target="_blank" rel="noopener noreferrer">💛 ${esc(CONFIG.donationLabel||'حمایت مالی')}</a><span class="helper">پرداخت در یک وب‌سایت بیرونی و فقط با اتصال به اینترنت انجام می‌شود. خود پیوسته هیچ اطلاعات پرداختی دریافت نمی‌کند.</span></div>`:`<p class="support-pending">درگاه حمایت مالی هنوز از سوی سازنده تنظیم نشده است. استفاده از برنامه همچنان رایگان می‌ماند. 🌿</p>`}
      </section>
      <section class="card card-pad"><div class="section-head"><h3>${icon('info')} درباره پیوسته</h3></div><p class="helper">پیوسته Aurora نسخه ۸.۱ آزمایشی یک وب‌اپ عمومی، رایگان و بدون تبلیغات است: فارسی، راست‌به‌چپ، قابل نصب و قابل استفاده آفلاین بعد از بازدید اولیه. اطلاعات در مرورگر همین دستگاه می‌ماند؛ حساب کاربری و همگام‌سازی ابری ندارد. نسخه اندروید از یادآوری محلی و ویجت پشتیبانی می‌کند. حذف داده‌های سایت می‌تواند ثبت‌ها را پاک کند؛ لطفاً منظم پشتیبان بگیر. <a class="privacy-link" href="./privacy.html">سیاست حریم خصوصی</a></p></section></div>`;
  }
  function emptyDraft(id){
    const base=id?db.routines.find(x=>x.id===id):null;
    return base?JSON.parse(JSON.stringify(base)):{id:uid(),createdAt:todayKey(),startDate:todayKey(),durationDays:90,name:'',emoji:'🎯',description:'',isStarter:false,schedule:{...defaultSchedule},habits:[{id:uid(),name:'',emoji:'✅',desc:'',targets:{great:'۳۰ دقیقه',normal:'۱۰ دقیقه',hard:'۲ دقیقه'}}]};
  }
  function uid(){return 'id_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);}
  // 8.6.2: history of a single routine (opened from its card on «امروز»).
  function rhStart(r){
    let k=[r.startDate,r.createdAt].filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)).sort()[0]||todayKey();
    for(const key in db.logs){ if(key<k && db.logs[key]?.[r.id]) k=key; }
    return k;
  }
  function rhOpen(r,trigger){
    const part=calendarParts(ui.date<=todayKey()?ui.date:todayKey());
    ui.rhist={id:r.id,cal:activeCalendar().id,year:part.yearNum,monthId:part.monthId,all:false};
    rhReturn=trigger?.dataset?.id||r.id; ui.modal='rhist'; render(); rhFocus('.rh-modal .modal-head .icon-btn');
  }
  let rhReturn='';
  function rhFocus(sel){requestAnimationFrame(()=>document.querySelector(sel)?.focus({preventScroll:true}));}
  function rhMonth(){
    const v=ui.rhist; if(!v) return null;
    if(v.cal!==activeCalendar().id){const part=calendarParts(todayKey());Object.assign(v,{cal:activeCalendar().id,year:part.yearNum,monthId:part.monthId});}
    const months=monthsInYear(v.cal,v.year); return {months,month:months.find(m=>m.id===v.monthId)||months[0]};
  }
  function rhShift(dir){
    const v=ui.rhist, mm=rhMonth(); if(!v||!mm||!dir) return;
    const i=Math.max(0,mm.months.findIndex(m=>m.id===(mm.month&&mm.month.id)))+dir;
    if(i>=0&&i<mm.months.length){v.monthId=mm.months[i].id;}
    else{const other=monthsInYear(v.cal,v.year+dir);if(!other.length){showToast('این ماه خارج از محدودهٔ تقویم است.');return;}v.year+=dir;v.monthId=dir<0?other[other.length-1].id:other[0].id;}
    render(); rhFocus(`.rh-modal [data-action="rh-shift"][data-dir="${dir}"]:not(:disabled)`); const b=document.querySelector('.rh-modal .modal-body'); if(b) b.scrollTop=0;
  }
  function rhStreaks(r,start){
    // A streak counts scheduled days with at least one step; rest days neither break nor extend it (same rule as «زنجیره»).
    let best=0,run=0; const today=todayKey();
    for(let k=start,guard=0;k<=today&&guard<4000;k=addDays(k,1),guard++){
      if(!scheduledHabits(r,k).length) continue;
      if(dayActive(r,k)){run++; if(run>best) best=run;} else if(k!==today) run=0;
    }
    return {best,current:stats(r).streak};
  }
  function routineHistoryModal(){
    const r=db.routines.find(x=>x.id===ui.rhist?.id); if(!r){ui.modal=null;return '';}
    const mm=rhMonth(), month=mm&&mm.month, today=todayKey(), start=rhStart(r);
    const days=(month?month.days:[]);
    const past=days.filter(d=>d.key<=today&&d.key>=start);
    let sched=0,active=0,full=0,steps=0,pctSum=0;
    const rows=past.slice().reverse().map(d=>{
      const k=d.key, e=getEntry(k,r.id), planned=scheduledHabits(r,k), done=countDone(r,k), rest=!planned.length;
      const doneHabits=r.habits.filter(h=>e.done?.[h.id]), notes=String(e.notes||'').trim(), pct=planned.length?Math.round(100*done/planned.length):0;
      if(!rest){sched++;pctSum+=pct;if(done>0)active++;if(done===planned.length&&done>0)full++;}
      steps+=doneHabits.length;
      const logged=doneHabits.length>0||!!notes||!!e.level||!!e.mini;
      return {k,d,e,planned,done,rest,doneHabits,notes,pct,logged};
    });
    const shown=ui.rhist.all?rows:rows.filter(x=>x.logged);
    const lead=month&&month.days.length?dayIndex(month.days[0].key):0;
    const cells=days.map(day=>{const k=day.key,future=k>today,before=k<start,planned=future||before?[]:scheduledHabits(r,k),rest=!future&&!before&&!planned.length,done=future||before?0:countDone(r,k),pct=planned.length?Math.round(100*done/planned.length):0;
      return `<button type="button" class="cal-day rh-cell ${future?'future':''} ${rest?'rest':done>0?(pct===100?'has-log':'partial'):''} ${k===today?'is-today':''}" data-level="${future||rest||before?'':done<=0?(miniDone(r,k)?'1':'0'):pct>=100?'4':pct>=70?'3':pct>=40?'2':'1'}" data-action="rh-day" data-date="${k}" ${future||before?'disabled':''} aria-label="${esc(longDate(k))}، ${rest?'استراحت':toFa(pct)+' درصد'}"><span>${esc(day.label)}</span></button>`;}).join('');
    const st=rhStreaks(r,start), avg=sched?Math.round(pctSum/sched):0;
    const firstMonth=month&&month.days.length&&month.days[0].key<=start, lastMonth=month&&month.days.length&&month.days[month.days.length-1].key>=today;
    const title=month?month.label+' '+toFaDate(ui.rhist.year):'';
    const row=x=>{const lv=x.e.level||levelFor(r,x.k), L=LEVELS[lv]||LEVELS.normal;
      return `<li class="rh-row ${x.rest?'is-rest':''} ${x.logged?'':'is-empty'}" id="rh-day-${x.k}" tabindex="-1"><div class="rh-row-head"><strong>${esc(longDate(x.k))}</strong>${x.rest?'<span class="rh-badge rest">🌿 استراحت</span>':x.done>0?`<span class="rh-badge lv-${lv}" title="${esc(L.subtitle)}">${L.emoji} ${esc(L.title)}</span>`:''}${x.e.mini&&!x.rest?'<span class="rh-badge r16-mini-badge">🌱 نسخهٔ کوچک</span>':''}${typeof x.e.t==='number'&&!x.rest?`<span class="rh-time" dir="ltr" title="ساعت اولین قدم">${r16HM(x.e.t)}</span>`:''}</div>
        ${x.rest&&!x.doneHabits.length?'':`<div class="rh-steps"><span>${x.rest?'':`${toFa(x.done)} از ${toFa(x.planned.length)} قدم`}</span>${x.rest?'':`<i class="rh-bar"><b style="width:${x.pct}%"></b></i><small>${toFa(x.pct)}٪</small>`}</div>`}
        ${x.doneHabits.length?`<ul class="rh-habits">${x.doneHabits.map(h=>`<li>${esc(h.emoji||'✅')} ${esc(h.name)}${x.planned.includes(h)?'':' <small>(اختیاری)</small>'}</li>`).join('')}</ul>`:x.e.mini&&!x.rest?`<p class="rh-none">نسخهٔ کوچک: ${esc(r.mini||'حداقل روز سخت')}</p>`:!x.rest?'<p class="rh-none">قدمی ثبت نشده.</p>':''}
        ${x.notes?`<p class="rh-note">${icon('edit')} ${esc(x.notes)}</p>`:''}
        ${isActive(r.id)&&!x.rest?`<button type="button" class="mini-link rh-go" data-action="rh-open-day" data-date="${x.k}">باز کردن این روز ${icon('arrow')}</button>`:''}</li>`;};
    return `<div class="modal-overlay" data-action="close-backdrop"><div class="modal rh-modal rc-tint-soft" data-rc="${routineColor(r)}" role="dialog" aria-modal="true" aria-labelledby="rhTitle"><div class="modal-head"><h3 id="rhTitle"><span aria-hidden="true">${esc(r.emoji)}</span> تاریخچهٔ ${esc(r.name)}</h3><button class="icon-btn" data-action="close-modal" aria-label="بستن">${icon('close')}</button></div><div class="modal-body">
      <div class="rh-stats" role="list">
        <div role="listitem"><b>${toFa(st.current)}</b><span>زنجیرهٔ فعلی (روز)</span></div>
        <div role="listitem"><b>${toFa(st.best)}</b><span>بهترین زنجیره</span></div>
        <div role="listitem"><b>${toFa(avg)}٪</b><span>میانگین تکمیل این ماه</span></div>
        <div role="listitem"><b>${toFa(full)}<small> از ${toFa(sched)}</small></b><span>روز کامل این ماه</span></div>
      </div>
      ${moreOn()?(()=>{const cb=comebackCount(r);return `<p class="r15-comeback"><span aria-hidden="true">🔁</span> دفعات برگشت: <b>${toFa(cb)}</b><small>${cb?'هر بار بعد از یک روز جاافتاده دوباره شروع کردی.':'بعد از هر روز جاافتاده، برگشتن این‌جا شمرده می‌شود.'}</small></p>${r.goal?`<p class="r15-goal rh-goal"><span aria-hidden="true">🎯</span> برای: ${esc(r.goal)}</p>`:''}${r.tplKind==='savings'?`<p class="r15-goal rh-goal"><span aria-hidden="true">💰</span> تا حالا ${faMoney(savedTotal(r))} تومان${r.saveGoal?' از '+faMoney(r.saveGoal):''}</p>`:''}`;})():''}
      ${(()=>{const ms=medalsFor(r),got=ms.filter(m=>m.date).length,cnt=ms[0].count,nx=ms.find(m=>!m.date);return `<div class="r16-medals" aria-label="مدال‌ها"><div class="r16-medal-row">${ms.map(m=>`<span class="r16-md ${m.date?'got':''}" title="${esc(m.t)}${m.date?' · '+esc(longDate(m.date)):''}"><i aria-hidden="true">${m.em}</i><b>${toFa(m.n)}</b><small>${m.date?esc(dateFmt(m.date,{day:'numeric',month:'short'})):'روز'}</small></span>`).join('')}</div><p class="helper">${toFa(cnt)} روز فعال تا امروز${nx?` · ${toFa(nx.n-cnt)} روز تا مدال ${toFa(nx.n)}`:' · همهٔ مدال‌ها را گرفتی 🏆'}</p></div>`;})()}
      <div class="date-nav rh-nav"><button type="button" class="icon-btn" data-action="rh-shift" data-dir="-1" aria-label="ماه قبل" ${firstMonth?'disabled':''}>${icon('arrow')}</button><strong id="rhMonth" aria-live="polite">${esc(title)}</strong><button type="button" class="icon-btn" data-action="rh-shift" data-dir="1" aria-label="ماه بعد" ${lastMonth?'disabled':''}>${icon('back')}</button></div>
      <div class="history-grid rh-grid" aria-label="روزهای ${esc(title)}">${DAY_NAMES.map(d=>`<span class="day-name">${d.slice(0,1)}</span>`).join('')}${Array.from({length:lead},()=>'<span class="cal-day pad" aria-hidden="true"></span>').join('')}${cells}</div>
      <p class="rh-sum">${sched?`${toFa(active)} روز با دست‌کم یک قدم از ${toFa(sched)} روز برنامه‌ریزی‌شده؛ در مجموع ${toFa(steps)} قدم انجام‌شده`:'در این ماه روزی برای این روتین برنامه‌ریزی نشده بود.'}</p>
      <div class="rh-list-head"><h4>روزهای این ماه</h4><button type="button" class="rh-filter" data-action="rh-filter" aria-pressed="${ui.rhist.all}">${ui.rhist.all?'فقط روزهای ثبت‌شده':'نمایش همهٔ روزها'}</button></div>
      ${shown.length?`<ul class="rh-list">${shown.map(row).join('')}</ul>`:`<p class="rh-empty">${past.length?'در این ماه چیزی برای این روتین ثبت نشده است.':'این ماه پیش از شروع این روتین است.'}</p>`}
    </div><div class="modal-footer">${button('بستن','close-modal','btn-soft')}</div></div></div>`;
  }
  function renderModal(){
    if(ui.modal==='rhist') return routineHistoryModal();
    if(ui.modal==='quick') return quickModal();
    if(ui.modal==='focus'){
      if(r18BreakLeft()>0&&!['running','paused'].includes(db.focusTimer.status))return r18BreakModal();
      safeTimer();const t=db.focusTimer,r=db.routines.find(x=>x.id===ui.focusRoutineId)||db.routines[0],running=t.status==='running',paused=t.status==='paused',done=t.status==='done',busy=running||paused;
      const habit=ui.focusHabitId;
      const remaining=timerRemaining(),pct=Math.round(100*(1-remaining/Math.max(1,t.durationMs||25*60000)));
      return `<div class="modal-overlay" data-action="close-backdrop"><div class="modal focus-modal" role="dialog" aria-modal="true" aria-label="فضای تمرکز"><div class="modal-head"><div><span class="eyebrow-chip">✦ آرام و عمیق</span><h3>لحظهٔ تمرکز</h3></div><button class="icon-btn" data-action="close-modal" aria-label="بستن">${icon('close')}</button></div><div class="modal-body focus-body"><div class="focus-aurora-backdrop" aria-hidden="true"><img src="${art('focus-world')}" alt=""/><div class="lottie-field" data-lottie="focus-breathe"></div></div>
      <p class="focus-intro">فقط همین یک کار مهم است. باقی دنیا چند دقیقه صبر می‌کند.</p>
      <div class="focus-ring" id="focusRing" style="--timer-progress:${pct}%"><div class="focus-ring-inner"><span>زمان باقی‌مانده</span><strong id="focusCount" dir="ltr">${timerLabel()}</strong><small>${done?'🌱 یک جلسه تمرکز ثبت شد':running?'در حال تمرکز':paused?'مکث کرده‌ای':'آماده‌ای؟'}</small></div></div>
      ${!busy&&!done?`<div class="focus-presets">${[15,25,50].map(n=>`<button class="preset-pill ${ui.focusMinutes===n?'on':''}" data-action="focus-preset" data-value="${n}" aria-pressed="${ui.focusMinutes===n}">${toFa(n)} دقیقه</button>`).join('')}<button class="preset-pill r18-pomo ${r18Pomo()?'on':''}" data-action="r18-pomo" aria-pressed="${r18Pomo()}" title="بعد از هر جلسه، ۵ دقیقه استراحت">🍅 پومودورو</button></div>`:''}${r18FocusStats(r.id)}
      ${!busy&&!done?`<div class="focus-selects"><label>روتین<select class="field" id="focusRoutineSelect">${db.routines.map(x=>`<option value="${esc(x.id)}" ${r.id===x.id?'selected':''}>${esc(x.emoji)} ${esc(x.name)}</option>`).join('')}</select></label><label>فعالیت (اختیاری)<select class="field" id="focusHabitSelect"><option value="">بدون انتخاب فعالیت</option>${r.habits.map(h=>`<option value="${esc(h.id)}" ${habit===h.id?'selected':''}>${esc(h.emoji)} ${esc(h.name)}</option>`).join('')}</select></label></div>`:''}
      <div class="focus-actions">${running?`<button class="btn btn-primary" data-action="focus-pause">${icon('pause')} مکث</button>`:paused?`<button class="btn btn-primary" data-action="focus-resume">${icon('play')} ادامه</button>`:done?`<button class="btn btn-primary" data-action="focus-reset">جلسه جدید ${icon('refresh')}</button>`:`<button class="btn btn-primary" data-action="focus-start">${icon('play')} شروع تمرکز</button>`}${busy&&(t.durationMs-timerRemaining())>=60000?`<button class="btn btn-soft" data-action="r18-focus-log">پایان و ثبت زمان</button>`:''}${busy?`<button class="btn btn-outline" data-action="focus-reset">پایان بدون ثبت</button>`:''}${done&&r18Pomo()?`<button class="btn btn-soft" data-action="r18-break">☕ استراحت ۵ دقیقه</button>`:''}</div>
      ${done&&t.habitId?`<button class="btn btn-soft btn-full" data-action="focus-complete-habit">✓ ثبت انجام فعالیت انتخاب‌شده</button>`:''}
      <p class="focus-footnote">زمان با ساعت دستگاه محاسبه می‌شود و حتی با خروج از صفحه پیش می‌رود. پایان جلسه فقط زمان تمرکز را ثبت می‌کند؛ تیک عادت به انتخاب خودت است. اعلان خارج از برنامه ندارد.</p></div></div></div>`;
    }
    if(ui.modal==='install') return `<div class="modal-overlay" data-action="close-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="راهنمای نصب"><div class="modal-head"><h3>📱 نصب پیوسته روی گوشی</h3><button class="icon-btn" data-action="close-modal" aria-label="بستن">${icon('close')}</button></div><div class="modal-body"><div class="modal-info">برای نصب واقعی و پشتیبانی آفلاین، این اپ باید از نشانی HTTPS باز شود (یا برای آزمایش از localhost). باز کردن مستقیم فایل روی گوشی کافی نیست.</div><div class="tip-item"><span class="bulb">🤖</span><div><strong>اندروید + کروم</strong><p>منوی سه‌نقطه مرورگر → Install app یا Add to Home screen. اگر مرورگر نصب مستقیم را فعال کند، دکمه زیر هم کار می‌کند.</p></div></div><div class="tip-item"><span class="bulb">🍎</span><div><strong>آیفون + سافاری</strong><p>دکمه Share (اشتراک‌گذاری) → Add to Home Screen (افزودن به صفحه اصلی) → Add.</p></div></div><div class="tip-item"><span class="bulb">📡</span><div><strong>کارکرد آفلاین</strong><p>پس از اولین بارگیری کامل فایل‌ها، می‌توانی بدون اینترنت از ثبت‌ها و تاریخچه استفاده کنی. اطلاعات در همین دستگاه باقی می‌مانند.</p></div></div></div><div class="modal-footer">${button('متوجه شدم','close-modal','btn-soft')}${installPrompt?button('نصب برنامه','trigger-install','btn-primary'):''}</div></div></div>`;
    if(ui.modal==='template'){
      const t=templateById(ui.templateId);
      if(!t)return '';
      return `<div class="modal-overlay" data-action="close-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="جزئیات روتین ${esc(t.name)}"><div class="modal-head"><h3>${esc(t.emoji)} ${esc(t.name)}</h3><button class="icon-btn" data-action="close-modal" aria-label="بستن">${icon('close')}</button></div><div class="modal-body"><p class="helper">${esc(t.description)}</p><div class="template-modal-meta"><span class="template-tag">${esc(t.category)}</span><span class="template-tag">${toFa(t.habits.length)} قدم</span></div><div class="template-preview-head"><strong>سه سطح برای هر عادت</strong><span>روز سخت را هم می‌توانی موفق حساب کنی</span></div>${t.habits.map(h=>`<div class="preview-habit"><strong>${esc(h.emoji)} ${esc(h.name)}</strong><div class="preview-targets"><span>✨ عالی: ${esc(h.targets.great)}</span><span>🌤️ معمولی: ${esc(h.targets.normal)}</span><span>🌧️ سخت: ${esc(h.targets.hard)}</span></div><p class="helper">${esc(h.desc||'')}</p></div>`).join('')}<div class="modal-info">الگو بعد از افزودن قابل ویرایش است. اطلاعات و تاریخچه هر روتین جداگانه در دستگاهت نگهداری می‌شود.</div></div><div class="modal-footer template-modal-footer">${button('بستن','close-modal','btn-outline')}${button('شخصی‌سازی الگو','template-customize','btn-soft',`data-id="${esc(t.id)}"`)}${button('افزودن و شروع','template-add','btn-primary',`data-id="${esc(t.id)}"`)}</div></div></div>`;
    }
    const d=ui.draft;
    return `<div class="modal-overlay" data-action="close-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="ویرایش روتین"><div class="modal-head"><h3>${ui.modal==='edit'?'ویرایش روتین':'ساخت یک روتین تازه'}</h3><button class="icon-btn" data-action="close-modal" aria-label="بستن">${icon('close')}</button></div><div class="modal-body">
      ${r15FormTop(d)}
      <div class="field-row"><div class="field-group"><label class="field-label" for="routineEmoji">نماد</label><input id="routineEmoji" class="field" maxlength="8" data-edit-field="emoji" value="${esc(d.emoji)}"></div><div class="field-group"><label class="field-label" for="routineName">نام روتین *</label><input id="routineName" class="field" maxlength="55" placeholder="مثلاً زبان انگلیسی" data-edit-field="name" value="${esc(d.name)}"></div></div>
      <div class="field-group"><label class="field-label" for="routineDesc">توضیح کوتاه</label><input id="routineDesc" class="field" maxlength="150" data-edit-field="description" placeholder="چرا می‌خواهی این روتین را حفظ کنی؟" value="${esc(d.description)}"></div>
      ${r15FormFields(d)}
      ${r16FormFields(d)}
      <div class="field-group"><div class="section-head"><h3 style="font-size:13px">عادت‌ها و سه نسخه هرکدام</h3>${button(`${icon('plus')} عادت جدید`,'add-habit','btn-soft btn-mini')}</div>
        ${d.habits.map((h,i)=>`<div class="habit-editor ${ui.habitFlash===h.id?'habit-flash':''}" id="he-${esc(h.id)}"><div class="habit-editor-top"><strong>عادت ${toFa(i+1)}</strong><span class="habit-editor-acts"><button type="button" class="dup-link" data-action="dup-habit" data-habit="${esc(h.id)}" aria-label="تکثیر عادت ${toFa(i+1)}${h.name?' ('+esc(h.name)+')':''}">${icon('layers')} تکثیر</button><button class="delete-link" data-action="remove-habit" data-habit="${esc(h.id)}" ${d.habits.length===1?'disabled':''}>حذف عادت</button></span></div>
        <div class="field-row"><div class="field-group"><label class="field-label">نماد</label><input class="field" data-habit-id="${esc(h.id)}" data-habit-field="emoji" maxlength="8" value="${esc(h.emoji)}"></div><div class="field-group"><label class="field-label">نام عادت *</label><input class="field" data-habit-id="${esc(h.id)}" data-habit-field="name" maxlength="75" placeholder="نام این قدم" value="${esc(h.name)}"></div></div>
        <div class="habit-days-v83"><div class="habit-days-head"><label class="field-label">روزهای انجام</label><span class="days-summary">${esc(daysLabel(h))}</span></div><div class="day-chips" role="group" aria-label="روزهای ${esc(h.name||'عادت')}">${SHORT_DAYS.map((c,i)=>{const j=(i+6)%7,on=!Array.isArray(h.days)||h.days.includes(j);return `<button type="button" class="day-chip ${on?'on':''}" data-action="habit-day" data-habit="${esc(h.id)}" data-day="${j}" aria-pressed="${on}" aria-label="${DAY_NAMES[i]}" title="${DAY_NAMES[i]}">${c}</button>`;}).join('')}</div><div class="day-presets">${[['all','هر روز'],['work','روزهای کاری'],['weekend','آخر هفته'],['fri','فقط جمعه']].map(([k,t])=>{const p=DAY_PRESETS[k],cur=Array.isArray(h.days)?h.days.join():'',on=p?cur===p.join():!cur;return `<button type="button" class="day-preset ${on?'on':''}" data-action="habit-days-preset" data-habit="${esc(h.id)}" data-preset="${k}" aria-pressed="${on}">${t}</button>`;}).join('')}</div></div>
        <div class="habit-editor-fields"><div><label class="field-label">روز عالی</label><input class="field" data-habit-id="${esc(h.id)}" data-target="great" maxlength="40" value="${esc(h.targets.great)}" placeholder="۳۰ دقیقه"></div><div><label class="field-label">روز معمولی</label><input class="field" data-habit-id="${esc(h.id)}" data-target="normal" maxlength="40" value="${esc(h.targets.normal)}" placeholder="۱۰ دقیقه"></div><div><label class="field-label">روز سخت</label><input class="field" data-habit-id="${esc(h.id)}" data-target="hard" maxlength="40" value="${esc(h.targets.hard)}" placeholder="۲ دقیقه"></div></div>
        <div style="margin-top:11px"><label class="field-label">توضیح کوچک (اختیاری)</label><input class="field" data-habit-id="${esc(h.id)}" data-habit-field="desc" maxlength="100" value="${esc(h.desc||'')}" placeholder="مثلاً کتاب قبل از خواب"></div></div>`).join('')}
      </div>
      <div class="field-group"><label class="field-label">رنگ روتین</label><div class="rc-swatches" role="radiogroup" aria-label="رنگ روتین"><button type="button" class="rc-swatch rc-auto ${d.color?'':'on'}" data-action="routine-color" data-color="" role="radio" aria-checked="${!d.color}">خودکار</button>${COLOR_KEYS.map(k=>`<button type="button" class="rc-swatch ${d.color===k?'on':''}" data-rc="${k}" data-action="routine-color" data-color="${k}" role="radio" aria-checked="${d.color===k}" aria-label="${ROUTINE_COLORS[k]}" title="${ROUTINE_COLORS[k]}"></button>`).join('')}</div></div>
      <div class="field-group"><label class="field-label" for="routineDuration">مدت روتین</label>${(()=>{const cu=durCustomOn(d);return `<select id="routineDuration" class="field select-clean" data-duration="1">${DURATIONS.map(n=>`<option value="${n}" ${!cu&&(d.durationDays||0)===n?'selected':''}>${toFa(n)+' روز'}</option>`).join('')}<option value="custom" ${cu?'selected':''} id="durCustomOpt">${durCustomLabel(d,cu)}</option><option value="0" ${!cu&&!d.durationDays?'selected':''}>بی‌نهایت ∞</option></select>${cu?`<div class="dur-custom"><label class="field-label" for="routineDurationCustom">تعداد روز دلخواه</label><div class="dur-custom-row"><input id="routineDurationCustom" class="field" type="text" inputmode="numeric" autocomplete="off" maxlength="6" data-duration-custom="1" value="${(durState.get(d)||{}).raw!=null?esc((durState.get(d)||{}).raw):d.durationDays?esc(toFaDate(d.durationDays)):''}" placeholder="مثلاً ۴۵" aria-describedby="durCustomErr durHint" aria-invalid="${!!(durState.get(d)||{}).err}"><span>روز</span></div><p class="dur-custom-err" id="durCustomErr" role="alert">${esc((durState.get(d)||{}).msg||'')}</p></div>`:''}`;})()}<p class="field-hint" id="durHint">${durHint(d)}</p></div>
      <div class="field-group"><label class="field-label">برنامه هر روز هفته</label><div class="weekly-schedule-editor">${DAY_NAMES.map((label,i)=>{const jsDay=(i+6)%7;return `<div class="schedule-day"><span>${label.slice(0,3)}</span><select aria-label="برنامه ${label}" data-day="${jsDay}"><option value="full" ${d.schedule[jsDay]==='full'?'selected':''}>اصلی</option><option value="light" ${d.schedule[jsDay]==='light'?'selected':''}>سبک</option><option value="rest" ${d.schedule[jsDay]==='rest'?'selected':''}>استراحت</option></select></div>`}).join('')}</div><p class="field-hint">روزهای استراحت از محاسبه روزهای الزامی حذف می‌شوند؛ انجام عادت در آن روزها اختیاری است.</p></div>
      ${ui.modal==='edit' && db.routines.length>1?`<button class="delete-link" data-action="delete-routine" data-id="${esc(d.id)}">حذف این روتین</button>`:''}
    </div><div class="modal-footer">${button('انصراف','close-modal','btn-outline')}${button('ذخیره روتین','save-routine','btn-primary')}</div></div></div>`;
  }
  function syncDraft(el){
    if(!ui.draft) return;
    if(el.dataset.editField)ui.draft[el.dataset.editField]=el.value;
    if(el.dataset.r16Check&&ui.draft)ui.draft[el.dataset.r16Check]=!!el.checked;
    if(el.dataset.habitId){
      const h=ui.draft.habits.find(x=>x.id===el.dataset.habitId);
      if(!h)return;
      if(el.dataset.habitField)h[el.dataset.habitField]=el.value;
      if(el.dataset.target)h.targets[el.dataset.target]=el.value;
    }
    if(el.dataset.duration){
      // 8.6.2: «تعداد دلخواه…» keeps the current value until a valid number is typed.
      if(el.value==='custom'){ if((durState.get(ui.draft)||{}).on) return; durState.set(ui.draft,{on:true,err:!ui.draft.durationDays,msg:''}); render(); requestAnimationFrame(()=>{const f=document.getElementById('routineDurationCustom'); if(f){f.focus(); f.select?.();}}); return; }
      const n=Number(el.value);durState.delete(ui.draft);ui.draft.durationDays=DURATIONS.includes(n)?n:null;delete ui.draft.durationStep;if(!ui.draft.startDate)ui.draft.startDate=todayKey();render();return;}
    if(el.dataset.durationCustom){
      const raw=String(el.value||'').replace(/[۰-۹٠-٩]/g,ch=>DIGIT_MAP[ch]??ch).trim(), st=durState.get(ui.draft)||{on:true};
      const n=/^\d+$/.test(raw)?Number(raw):NaN, ok=Number.isInteger(n)&&n>=1&&n<=DUR_MAX;
      st.on=true; st.err=!ok; st.raw=el.value; st.msg=ok?'':!raw?'یک عدد بنویس.':!/^\d+$/.test(raw)?'فقط عدد صحیح و مثبت (بدون اعشار یا علامت).':n<1?'دست‌کم ۱ روز.':`حداکثر ${toFa(DUR_MAX)} روز (حدود ده سال).`;
      durState.set(ui.draft,st);
      if(ok){ if(ui.draft.durationDays!==n) delete ui.draft.durationStep; ui.draft.durationDays=n; if(!ui.draft.startDate)ui.draft.startDate=todayKey(); }
      const err=document.getElementById('durCustomErr'); if(err) err.textContent=st.msg;
      el.setAttribute('aria-invalid',String(!ok));
      const hint=document.getElementById('durHint'); if(hint) hint.innerHTML=durHint(ui.draft);
      const opt=document.getElementById('durCustomOpt'); if(opt) opt.textContent=durCustomLabel(ui.draft,true);
      return;
    }
    if(el.dataset.day!==undefined) ui.draft.schedule[el.dataset.day]=el.value;
  }
  async function exportData(){
if(window.PeyvasteNative?.enabled){try{await window.PeyvasteNative.export(db);showToast('فایل پشتیبان ذخیره شد.');}catch(e){showToast('ذخیره فایل انجام نشد یا لغو شد.');}return;}
    const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`peyvaste-backup-${todayKey()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);showToast('فایل پشتیبان آماده شد. آن را جای امن نگه دار.');
  }
  async function importData(file){
    if(!file)return;
    if(file.size>5_000_000){showToast('فایل بیش از حد بزرگ است.');return;}
    let parsed;
    try{parsed=JSON.parse(await file.text());}catch(e){showToast('این فایل JSON معتبر نیست.');return;}
    const good=window.PeyvasteBackup.valid(parsed);
    if(!good){showToast('ساختار فایل پشتیبان سازگار نیست.');return;}
    const how=await importChoice();if(!how)return;
    if(how==='merge'){
      // 8.6.8: merge = the sync merge (this device's routine settings and preferences win; the file adds routines, habits and logged days).
      let merged;try{const cur=JSON.parse(JSON.stringify(db)),inc=normalizeDb(parsed);merged=window.PeyvasteSync?.merge?window.PeyvasteSync.merge(inc,cur):null;if(merged)merged.preferences={...(inc.preferences||{}),...(cur.preferences||{})};}catch(e){merged=null;}
      if(!merged||!window.PeyvasteBackup.valid(merged)){showToast('ادغام ممکن نشد؛ می‌توانی «جایگزینی» را امتحان کنی.');return;}
      db=normalizeDb(merged);r16Snap=null;await window.PeyvasteNative?.replace(db);ui.historyScope='all';persist();render();showToast('پشتیبان با داده‌های فعلی ادغام شد. 🌿');return;
    }
    haptic('error');if(!confirm('همهٔ اطلاعات فعلی این دستگاه با فایل جایگزین می‌شود. مطمئنی؟'))return;
    db=normalizeDb(parsed);r16Snap=null;await window.PeyvasteNative?.replace(db);ui.routineId=db.routines[0].id;ui.historyScope='all';ui.tab='today';ui.date=todayKey();persist();render();showToast('اطلاعات با موفقیت بازیابی شد.');
  }
  async function install(){
    if(installPrompt){await triggerInstall();return;}
    ui.modal='install';render();
  }
  async function triggerInstall(){
    if(!installPrompt){ui.modal='install';render();return;}
    const p=installPrompt;installPrompt=null;ui.modal=null;render();
    try{await p.prompt();await p.userChoice;}catch(e){console.warn(e);}
  }
  function saveDatedTask(){
    if(datedSaving) return;
    datedSaving=true;
    try{
      const title=(document.getElementById('datedTitle')?.value||'').trim().slice(0,120);
      const year=westernDigits(document.getElementById('datedYear')?.value);
      const monthId=document.getElementById('datedMonth')?.value||'';
      const dayNum=Number(document.getElementById('datedDay')?.value);
      const error=dateChoiceError(activeCalendar().id, year, monthId, dayNum);
      if(!title){showToast('عنوان کار لازم است.');return;}
      if(error){const node=document.getElementById('datedDateError'); if(node) node.textContent=error; showToast(error); return;}
      const key=keyFromParts(activeCalendar().id, year, monthId, dayNum);
      const existing=(db.datedTasks||[]).find(task=>task.id===document.getElementById('datedId')?.value);
      if(existing){existing.title=title;existing.date=key;const image=imgCommit('dated',existing.image);if(image)existing.image=image;else delete existing.image;}
      else {const image=imgCommit('dated');db.datedTasks.push(image?{id:uid(),title,date:key,done:false,image}:{id:uid(),title,date:key,done:false});}
      ui.datedEditId='';
      const when=datedWhen(key);
      const message=key>todayKey()?`ذخیره شد: ${title} · ${when}. تا آن روز در کارهای پیشِ رو می‌ماند و در کارت‌های امروز نمی‌آید.`:`ذخیره شد: ${title} · ${when}.`;
      datedNotice=message;
      persist();render();
      showToast(message);
      requestAnimationFrame(()=>document.getElementById('datedSaved')?.scrollIntoView({block:'nearest'}));
    } finally { datedSaving=false; }
  }
  document.addEventListener('click',async e=>{
    const el=e.target.closest('[data-action]');if(!el)return;
    const a=el.dataset.action, id=el.dataset.id;
    if(a!=='toggle'&&!String(a).startsWith('deck-')&&!(a==='close-backdrop'&&e.target!==el))haptic(a==='navigate'?'tab':'light');
    if(a==='open-task-deck'){openTaskDeck();return;}
    if(a==='open-report'){const tab=el.dataset.value==='ins'?'ins':'week';loadExtras().then(X=>X&&X.openReport({tab}));return;}
    if(a==='deck-close'){closeTaskDeck();return;}
    if(a==='deck-list-today'){ if(deckListDate){ const dir=deckListDate<todayKey()?1:-1; deckListDate=''; deckListScroll=0; deckSlideDir=dir; armDeckFocus('.deck-list-stage'); render(); } return; }
    if(a==='deck-view'){deckSetView(deckViewMode==='wheel'?'list':'wheel');deckSwallowClick=false;deckSwallowReason='';return;}
    if(a==='deck-open-card'){deckSetView('wheel',el.dataset.taskId);return;}
    if(a==='deck-options'){deckMenuOpen=!deckMenuOpen;armDeckFocus(deckMenuOpen?'#deckOptions [data-action=deck-layout][aria-checked=true]':'.deck-menu-btn');render();return;}
    if(a==='deck-tone'){if(DECK_TONES.includes(el.dataset.value)){db.preferences.deckTone=el.dataset.value;persist();armDeckFocus('[data-action=deck-tone][aria-pressed=true]');render();}return;}
    if(a==='deck-material'){if(DECK_MATERIALS.includes(el.dataset.material)){db.preferences.deckMaterial=el.dataset.material;persist();armDeckFocus('[data-action=deck-material][aria-pressed=true]');render();}return;}
    if(a==='deck-prev'){deckStep(-1,'[data-action="deck-prev"]');return;}
    if(a==='deck-next'){deckStep(1,'[data-action="deck-next"]');return;}
    if(a==='deck-auto-open'){db.preferences.deckAutoOpen=db.preferences.deckAutoOpen!==true;persist();if(ui.deck)armDeckFocus('[data-action="deck-auto-open"]');render();return;}
    if(a==='dated-edit'){imgClear('dated');ui.datedEditId=el.dataset.id||'';render();document.getElementById('datedTitle')?.focus();return;}
    if(a==='dated-cancel'){imgClear('dated');ui.datedEditId='';render();return;}
    if(a==='dated-delete'){imgRemove((db.datedTasks||[]).find(task=>task.id===el.dataset.id)?.image);if(ui.datedEditId===el.dataset.id)imgClear('dated');db.datedTasks=(db.datedTasks||[]).filter(task=>task.id!==el.dataset.id);if(ui.datedEditId===el.dataset.id)ui.datedEditId='';persist();render();return;}
    if(a==='dated-save'){saveDatedTask();return;}
    if(a==='deck-note'){
      const nd=deckActiveDate(); if(nd>todayKey()) return;
      const tasks=pendingDeckTasks(nd);
      if(deckCurIsQuote()) return;
      const task=tasks[resolveDeckIndex(tasks)];
      if(!task || deckLeaving) return;
      deckNoteFor=task.id;
      render();
      document.getElementById('deckNoteInput')?.focus();
      return;
    }
    if(a==='deck-note-close'){
      if(e.target.closest('.deck-note-dialog') && !e.target.closest('button[data-action="deck-note-close"]')) return;
      deckNoteFor='';
      armDeckFocus('[data-action="deck-note"]');
      render();
      return;
    }
    if(a==='deck-note-save' || a==='deck-note-delete'){
      if(deckNoteFor) setCardDayNote(deckActiveDate(), deckNoteFor, a==='deck-note-save' ? (document.getElementById('deckNoteInput')?.value||'') : '');
      deckNoteFor='';
      persist();
      armDeckFocus('[data-action="deck-note"]');
      render();
      return;
    }
    if(a==='deck-tip-dismiss'){deckMarkTipSeen();armDeckFocus('[data-action="deck-add"]');render();return;}
    if(a==='deck-guide'){if(deckNoteFor||deckAdd||deckPinch||deckTouchBlock||deckLeaving)return;deckMenuOpen=false;deckGuideOpen=true;armDeckFocus('#deckGuideTitle');render();return;}
    if(a==='deck-guide-close'){
      const viaButton=!!e.target.closest('button[data-action="deck-guide-close"]');
      if(!viaButton && (e.target.closest('.deck-guide-dialog') || !deckGuideBackdropDown)) return;
      deckGuideOpen=false; armDeckFocus('[data-action="deck-add"]'); render(); return;
    }
    if(a==='deck-new-routine'){if(deckNoteFor||deckPinch||deckTouchBlock||deckLeaving)return;deckAdd=null;deckGuideOpen=false;deckMenuOpen=false;deckPendingRoutine=true;closeTaskDeck();return;}
    if(a==='deck-add'){if(deckNoteFor||deckPinch||deckTouchBlock||deckLeaving)return;if(wheel.mode!=='idle')wheelHalt(false);deckMenuOpen=false;deckGuideOpen=false;deckAddStart();armDeckFocus('#deckAddTitle');render();return;}
    if(a==='deck-add-close'){
      const viaButton=!!e.target.closest('button[data-action="deck-add-close"]');
      if(!viaButton && (e.target.closest('.deck-add-dialog') || !deckAddBackdropDown)) return;
      deckAdd=null; armDeckFocus('[data-action="deck-add"]'); render(); return;
    }
    if(a==='deck-add-save'){deckAddSave();return;}
    if(a==='deck-done'){if(deckSheetOpen()||deckPinch||deckTouchBlock||deckLeaving||wheel.mode!=='idle')return;deckMarkDone();return;}
    if(a==='deck-level'){deckSetLevel(el.dataset.level);return;}
    if(a==='deck-sound'){toggleDeckSound();return;}
    if(a==='deck-vibrate'){toggleDeckVibrate();return;}
    if(a==='pin-widget'){try{const result=await window.PeyvasteNative.pinWidget();if(!result.supported)showToast('از منوی ویجت‌های صفحه اصلی، پیوسته را اضافه کن.');}catch(e){showToast('افزودن ویجت انجام نشد.');}return;}
    if(a==='close-backdrop'&&e.target!==el)return;
    if(a==='navigate'){ui.tab=el.dataset.tab;ui.modal=null;ui.date=todayKey();render();window.scrollTo(0,0);return;}
    if(a==='coach-energy' && ['low','normal','high'].includes(el.dataset.value)){db.checkins[todayKey()]={...(db.checkins[todayKey()]||{}),energy:el.dataset.value};persist();render();return;}
    if(a==='coach-apply'){
      if(!coachOn())return;
      const plan=window.PEYVASTE_COACH.todayPlan(db,todayKey(),coachEnergy());
      if(!confirm('سطح پیشنهادی «'+({hard:'روز سخت',normal:'روز معمولی',great:'روز عالی'}[plan.level])+'» برای روتین‌های دارای برنامه امروز ثبت شود؟ تیک‌ها و تاریخچه تغییر نمی‌کنند.'))return;
      let count=0;for(const item of plan.items){if(item.rest)continue;entryForWrite(todayKey(),item.routineId).level=plan.level;count++;}
      persist();ui.date=todayKey();render();showToast('پیشنهاد برای '+toFa(count)+' روتین اعمال شد. 🌱');return;
    }
    if(a==='coach-period' && [7,30,90].includes(Number(el.dataset.days))){ui.reportDays=Number(el.dataset.days);render();document.querySelector('#coachDashboard')?.scrollIntoView({block:'start'});return;}
    if(a==='coach-insights'){ui.tab='insights';render();window.scrollTo(0,0);return;}
    if(a==='haptics-toggle'){db.preferences.haptics=db.preferences.haptics===false;persist();render();if(db.preferences.haptics)haptic('check');return;}
    if(a==='coach-toggle'){db.preferences.coachEnabled=!coachOn();persist();render();return;}
    if(a==='more-toggle'){db.preferences.moreFeatures=!moreOn();persist();render();requestAnimationFrame(()=>document.querySelector('[data-action="more-toggle"]')?.focus({preventScroll:true}));return;}
    if(a==='go-garden'){ui.tab='insights';render();requestAnimationFrame(()=>document.querySelector('#myGarden')?.scrollIntoView({behavior:'smooth'}));return;}
    if(a==='return-dismiss'){db.preferences.returnDismissedDate=todayKey();persist();render();return;}
    if(a==='return-easy'){for(const r of activeRoutines()){entryForWrite(todayKey(),r.id).level='hard';}db.preferences.returnDismissedDate=todayKey();ui.date=todayKey();persist();render();document.querySelector('.daily-routine')?.scrollIntoView({behavior:'smooth'});return;}
    if(a==='routine-color'){if(!ui.draft)return;const c=el.dataset.color;if(COLOR_KEYS.includes(c))ui.draft.color=c;else delete ui.draft.color;haptic('light');const sc=document.querySelector('.modal-body')?.scrollTop;render();const mb=document.querySelector('.modal-body');if(mb&&sc!=null)mb.scrollTop=sc;return;}
    if(a==='routine-extend'){const r=db.routines.find(x=>x.id===id);if(!r||!r.durationDays)return;
      // ادامه از امروز به اندازه همان مدت؛ سوابق قبلی حفظ می‌شوند.
      const step=r.durationStep||r.durationDays;r.durationStep=step;r.durationDays=Math.max(r.durationDays,routineDayNo(r,todayKey())-1)+step;if(r.durationDays>3650){r.startDate=todayKey();r.durationDays=step;}
      haptic('celebrate');persist();render();showToast(`روتین ${r.name} تمدید شد؛ تا ${longDate(routineEnd(r))} 🌱`);return;}
    if(a==='habit-day'||a==='habit-days-preset'){
      const h=ui.draft?.habits.find(x=>x.id===el.dataset.habit);if(!h)return;
      if(a==='habit-days-preset'){const p=DAY_PRESETS[el.dataset.preset];if(p===undefined)return;if(p)h.days=p.slice();else delete h.days;}
      else{const d=Number(el.dataset.day);if(!Number.isInteger(d)||d<0||d>6)return;const days=Array.isArray(h.days)?h.days.slice():[0,1,2,3,4,5,6];
        const next=days.includes(d)?days.filter(x=>x!==d):[...days,d];
        if(!next.length){haptic('error');showToast('دست‌کم یک روز باید انتخاب شود.');return;}
        h.days=next;}
      normHabitDays(h);haptic('light');
      if(Array.isArray(h.days)){const fixed=h.days.filter(x=>ui.draft.schedule?.[String(x)]==='rest');fixed.forEach(x=>ui.draft.schedule[String(x)]='full');if(fixed.length)showToast(`${fixed.map(x=>DAY_NAMES[(x+1)%7]).join('، ')} در برنامه روتین «استراحت» بود؛ برای این عادت «اصلی» شد.`);}
      const sc=document.querySelector('.modal-body')?.scrollTop;render();const mb=document.querySelector('.modal-body');if(mb&&sc!=null)mb.scrollTop=sc;return;
    }
    if(a==='planner-toggle'){
      const r=db.routines.find(x=>x.id===id);const h=r?.habits.find(x=>x.id===el.dataset.habit);const d=Number(el.dataset.day);
      if(!h || !Number.isInteger(d) || d<0 || d>6) return;
      const days=Array.isArray(h.days)?h.days.slice():[0,1,2,3,4,5,6];
      const next=days.includes(d)?days.filter(x=>x!==d):[...days,d];
      if(!next.length){haptic('error');showToast('دست‌کم یک روز باید انتخاب شود.');return;}
      h.days=next;normHabitDays(h);haptic('light');persist();render();return;
    }
    if(a==='focus-open'){safeTimer();if(['running','paused'].includes(db.focusTimer.status) && db.focusTimer.routineId)ui.focusRoutineId=db.focusTimer.routineId;else if(id&&db.routines.some(r=>r.id===id))ui.focusRoutineId=id;ui.focusHabitId='';ui.modal='focus';render();return;}
    if(a==='focus-preset'){const n=Number(el.dataset.value);if([15,25,50].includes(n)){ui.focusMinutes=n;db.focusTimer={status:'idle',durationMs:n*60000,remainingMs:n*60000};persist();render();}return;}
    if(a==='focus-start'){
      if(window.PeyvasteNative?.enabled){try{const permission=await window.PeyvasteNative.permission();if(permission.notifications!=='granted')showToast('برای اعلان پایان تمرکز، مجوز اعلان را فعال کن.');}catch(e){console.warn(e);}}
      const ms=ui.focusMinutes*60000;
      db.focusTimer={status:'running',until:Date.now()+ms,durationMs:ms,remainingMs:ms,routineId:ui.focusRoutineId,habitId:ui.focusHabitId||''};persist();render();return;
    }
    if(a==='focus-pause'){
      const t=db.focusTimer;if(t.status==='running'){t.remainingMs=timerRemaining();t.status='paused';delete t.until;persist();render();}return;
    }
    if(a==='focus-resume'){
      const t=db.focusTimer;if(t.status==='paused'){t.status='running';t.until=Date.now()+timerRemaining();persist();render();}return;
    }
    if(a==='focus-reset'){db.focusTimer={status:'idle',durationMs:ui.focusMinutes*60000,remainingMs:ui.focusMinutes*60000};persist();render();return;}
    if(a==='focus-complete-habit'){
      const t=db.focusTimer;if(t.status==='done' && db.routines.some(r=>r.id===t.routineId && r.habits.some(h=>h.id===t.habitId))){entryForWrite(todayKey(),t.routineId).done[t.habitId]=true;persist();showToast('انجام فعالیت ثبت شد 🌱');}
      db.focusTimer={status:'idle',durationMs:ui.focusMinutes*60000,remainingMs:ui.focusMinutes*60000};persist();ui.modal=null;render();return;
    }
    if(a==='mini-done'){
      const rid=el.dataset.routine,k=el.dataset.quick?todayKey():ui.date;if(k>todayKey()||!isActive(rid))return;
      const rec=entryForWrite(k,rid);if(rec.mini)delete rec.mini;else rec.mini=true;persist();haptic(rec.mini?'check':'uncheck');render();
      if(rec.mini&&!el.dataset.quick)showToast('نسخهٔ کوچک ثبت شد؛ زنجیره‌ات سالم ماند. 🌱');
      if(el.dataset.quick)document.querySelector(`.r16-quick [data-action="mini-done"][data-routine="${CSS.escape(rid)}"]`)?.focus({preventScroll:true});return;
    }
    if(a==='quick-toggle'){
      const rid=el.dataset.routine,hid=el.dataset.habit,k=todayKey();if(!isActive(rid))return;
      const rec=entryForWrite(k,rid),was=!!rec.done[hid];rec.done[hid]=!was;persist();haptic(was?'uncheck':'check');render();
      document.querySelector(`.r16-quick [data-action="quick-toggle"][data-routine="${CSS.escape(rid)}"][data-habit="${CSS.escape(hid)}"]`)?.focus({preventScroll:true});return;
    }
    if(a==='r16-remind'){
      const r=db.routines.find(x=>x.id===el.dataset.id);if(!r)return;r.remind=el.dataset.v==='1';persist();render();
      if(r.remind){const X=await loadExtras();const ok=X&&X.routineRemindersOn?await X.routineRemindersOn():false;showToast(ok?'یادآور هوشمند روشن شد ⏰':'یادآور روشن شد؛ برای اعلان، «یادآورها» را در تنظیمات روشن کن.');}
      else showToast('باشه؛ یادآور این روتین خاموش است.');return;
    }
    if(a==='r16-occ-dismiss'){try{localStorage.setItem('peyvaste_occ_dismiss',todayKey());}catch(e2){}render();return;}
    if(a==='r16-month-routine'){const j=jal(todayKey());ui.draft=emptyDraft();ui.draft.name='روتین ماه '+R16_MONTHS[j.m-1];ui.draft.emoji='🌙';ui.modal='new';render();return;}
    if(a==='occasions-toggle'){db.preferences.occasions=!occOn();persist();render();requestAnimationFrame(()=>document.querySelector('[data-action="occasions-toggle"]')?.focus({preventScroll:true}));return;}
    if(a==='r16-share-month'){el.disabled=true;await shareMonthReport();el.disabled=false;return;}
    if(a&&a.startsWith('buddy-')){await buddyAction(a,el);return;}
    if(a==='toggle'){
      if(ui.date>todayKey() || !isActive(el.dataset.routine))return;
      const record=entryForWrite(ui.date,el.dataset.routine);const wasDone=!!record.done[el.dataset.habit];record.done[el.dataset.habit]=!wasDone;persist();{const rr=db.routines.find(x=>x.id===el.dataset.routine);haptic(wasDone?'uncheck':(rr&&percent(rr,ui.date)===100?'celebrate':'check'));}if(!wasDone&&ui.date===todayKey())ui.mascotMessage='امروز هم یک قدم جلو رفتیم. 🌱';render();if(!wasDone&&ui.date===todayKey()){showToast('امروز هم یک قدم جلو رفتیم. 🌱');document.querySelector('.companion-button')?.classList.add('mascot-bounce-v72');}return;
    }
    if(a==='level'){
      if(!isActive(el.dataset.routine))return;
      entryForWrite(ui.date,el.dataset.routine).level=el.dataset.level;persist();render();return;
    }
    if(a==='history-shift'){shiftHistory(el.dataset.unit, Number(el.dataset.dir)||0);return;}
    if(a==='prev-date'){ui.date=addDays(ui.date,-1);historyView=null;render();return;}
    if(a==='next-date'){if(ui.date<todayKey()){ui.date=addDays(ui.date,1);historyView=null;render();}return;}
    if(a==='today-date'){ui.date=todayKey();historyView=null;render();return;}
    if(a==='history-view'){if(HISTORY_VIEWS.some(x=>x[0]===el.dataset.value)){try{localStorage.setItem('peyvaste_history_view',el.dataset.value);}catch(err){}const kb=e.detail===0;render();requestAnimationFrame(()=>{if(kb)document.querySelector(`[data-action="history-view"][data-value="${el.dataset.value}"]`)?.focus({preventScroll:true});historyHeatScroll();});}return;}
    if(a==='date'){if(el.dataset.date){const sx=document.querySelector('.hm-scroll')?.scrollLeft;ui.date=el.dataset.date;historyView=null;render();const sc=document.querySelector('.hm-scroll');if(sc&&sx!=null){sc.scrollLeft=sx;document.querySelector(`.hm-cell[data-date="${el.dataset.date}"]`)?.focus({preventScroll:true});}}return;}
    if(a==='open-selected-date'){ui.tab='today';render();return;}
    if(a==='go-routines'){ui.tab='routines';ui.date=todayKey();render();return;}
    if(a==='toggle-active'){
      if(!db.routines.some(r=>r.id===id))return;
      const was=isActive(id);setActive(id,!was);persist();render();
      if(!was&&activeRoutines().length>3)showToast('روتین فعال شد؛ برای جلوگیری از شلوغی می‌توانی بعضی روتین‌ها را استراحت بدهی.');
      return;
    }
    if(a==='mascot-hello'){
      const messages=['هر قدم کوچیکت مهمه. امروز فقط شروع کن 🌱','اگر روز سختی داری، نسخه کوتاه هم کاملاً کافیه 💚','پیوسته بودن یعنی مهربانانه برگردی؛ نه بی‌نقص باشی ✨'];
      ui.mascotMessage=messages[Math.floor(Math.random()*messages.length)];
      const speech=document.querySelector('#mascotSpeech');if(speech)speech.textContent=ui.mascotMessage;
      el.classList.remove('mascot-bounce-v72');void el.offsetWidth;el.classList.add('mascot-bounce-v72');return;
    }
    if(a==='garden-select'){
      if(!db.routines.some(r=>r.id===id))return;
      ui.gardenRoutineId=id;render();document.querySelector('#myGarden')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});return;
    }
    if(a==='scene-mode' && ['auto','dawn','day','dusk','night'].includes(el.dataset.value)){
      db.preferences.sceneMode=el.dataset.value;persist();render();return;
    }
    if(a==='quick-theme'){const wasDark=themeIsDark();if(db.preferences.themeTime&&db.preferences.themeTime.on)db.preferences.themeTime={...db.preferences.themeTime,on:false};db.preferences.theme=wasDark?'light':'dark';persist();render();return;}
    if(a==='app-icon' && window.PeyvasteIcons && window.PeyvasteIcons.valid(el.dataset.icon)){const changed=db.preferences.appIcon!==el.dataset.icon&&!(db.preferences.appIcon===undefined&&el.dataset.icon===window.PeyvasteIcons.DEFAULT);db.preferences.appIcon=el.dataset.icon;persist();render();requestAnimationFrame(()=>document.querySelector(`[data-action="app-icon"][data-icon="${el.dataset.icon}"]`)?.focus({preventScroll:true}));if(changed)showToast(window.PeyvasteIcons.NOTE);return;}
    if(a==='theme' && el.dataset.value==='time'){db.preferences.themeTime={...(db.preferences.themeTime||{light:'06:00',dark:'18:00'}),on:true};db.preferences.theme='auto';persist();render();return;}
    if(a==='theme' && THEMES.includes(el.dataset.value)){if(db.preferences.themeTime&&db.preferences.themeTime.on)db.preferences.themeTime={...db.preferences.themeTime,on:false};db.preferences.theme=el.dataset.value;persist();render();return;}
    if(a==='accent' && ACCENTS.includes(el.dataset.value)){if(el.dataset.value==='iran'&&db.preferences.accent!=='iran')db.preferences.accentBeforeIran=db.preferences.accent;db.preferences.accent=el.dataset.value;persist();render();return;}
    if(a==='finish-set'){const ids=window.PeyvasteSounds?.IDS||[];if(ids.includes(el.dataset.value)){db.preferences.finishSet=el.dataset.value;persist();deckPlayKind('finish',true);armDeckFocus(`[data-action=finish-set][data-value=${el.dataset.value}]`);render();}return;}
    if(a==='sound-set'){const ids=window.PeyvasteSounds?.IDS||[];if(ids.includes(el.dataset.value)){db.preferences.soundSet=el.dataset.value;persist();deckChimeLast=0;deckPlayKind('next',true);armDeckFocus(`[data-action=sound-set][data-value=${el.dataset.value}]`);render();}return;}
    if(a==='deck-layout'&&['wheel','pile'].includes(el.dataset.value)){if(pile.busy&&pile.finish)pile.finish();db.preferences.deckLayout=el.dataset.value;persist();if(deckViewMode==='list')deckSetView('wheel');armDeckFocus(`[data-action=deck-layout][data-value=${el.dataset.value}]`);render();return;}
    if(a==='look-studio'){openStudio(el.dataset.section||'');return;}
    if(a==='r18-open'){r18Open(el.dataset.m,el);return;}
    if(a==='r19-open'){r19Open(el.dataset.m,el);return;}
    if(a==='r19-year-x'){r18LS('peyvaste_year_x',el.dataset.value||'');render();return;}
    if(a==='r19-a11y'){const on=!r19A11y();db.preferences.a11y=on;if(on){db.preferences.a11yPrevText=db.preferences.textSize;if(TEXT_SIZES[db.preferences.textSize]<TEXT_SIZES.xlarge)db.preferences.textSize='xlarge';}else if(db.preferences.a11yPrevText in TEXT_SIZES){db.preferences.textSize=db.preferences.a11yPrevText;delete db.preferences.a11yPrevText;}persist();render();showToast(on?'حالت دسترس‌پذیری روشن شد.':'حالت دسترس‌پذیری خاموش شد.');r18Focus('[data-action=r19-a11y]');return;}
    if(a==='r19-contrast'){db.preferences.hiContrast=!(db.preferences.hiContrast===true);persist();render();r18Focus('[data-action=r19-contrast]');return;}
    if(a==='r19-motion'){db.preferences.reduceMotion=!db.preferences.reduceMotion;persist();render();r18Focus('[data-action=r19-motion]');return;}
    if(a==='r19-wheel-quotes-hide'){ db.preferences.quotesWheel=false; persist(); render(); showToast('نقل‌قول‌ها دیگر در چرخ کارت‌ها نمایش داده نمی‌شوند. هر وقت خواستی از تنظیمات دوباره روشنشان کن.'); return; }
    if(a==='r19-wheel-quotes-toggle'){ db.preferences.quotesWheel=db.preferences.quotesWheel===false; persist(); render(); r18Focus('[data-action=r19-wheel-quotes-toggle]'); return; }
    if(a==='r19-quotes-toggle'){db.preferences.quotes=!r19QuotesOn();persist();render();r18Focus('[data-action=r19-quotes-toggle]');return;}
    if(a==='r19-q-fold'){db.preferences.quotesOpen=db.preferences.quotesOpen===false;persist();render();r18Focus('[data-action=r19-q-fold]');return;}
    if(a==='r19-q'){r19QIdx=el.dataset.to!=null?Number(el.dataset.to)||0:(r19QIdx+(Number(el.dataset.v)||1)+3)%3;r19QPaint();r18Focus(el.dataset.to!=null?`[data-action=r19-q][data-to="${r19QIdx}"]`:`[data-action=r19-q][data-v="${el.dataset.v}"]`);return;}
    if(a==='r19-q-copy'){const t=r19QuoteText();try{await navigator.clipboard.writeText(t);showToast('نقل‌قول کپی شد 📋');}catch(err){showToast('کپی ممکن نشد.');}return;}
    if(a==='r19-q-share'){const t=r19QuoteText();if(navigator.share){try{await navigator.share({text:t});}catch(err){}}else{try{await navigator.clipboard.writeText(t);showToast('اشتراک‌گذاری در این مرورگر نیست؛ متن کپی شد.');}catch(err){}}return;}
    if(a==='r19-qbig'){const rid=el.dataset.routine,hid=el.dataset.habit,k=todayKey();if(!isActive(rid))return;entryForWrite(k,rid).done[hid]=true;ui.quickUndo={rid,hid};if(ui.quickHid===hid)ui.quickHid='';persist();haptic('check');if(ui.quickNext&&!r19QuickNextStep(rid)){const n=r18Queue()[0];if(n)ui.quickRid=n.r.id;}render();requestAnimationFrame(()=>document.querySelector('.r16-quick .r19-q-big,.r16-quick [data-action=close-modal]')?.focus({preventScroll:true}));return;}
    if(a==='r19-qundo'){const u=ui.quickUndo;if(u){const e=entryForWrite(todayKey(),u.rid);delete e.done[u.hid];ui.quickRid=u.rid;ui.quickUndo=null;persist();haptic('uncheck');render();r18Focus('.r16-quick .r19-q-big');}return;}
    if(a==='r19-quick-all'){ui.quickRid='';ui.quickNext=false;ui.quickUndo=null;render();return;}
    if(a==='r18-calm'){const on=el.dataset.value==='on';ui.calmOnce=false;db.preferences.calmMode=on;if(on){ui.tab='today';ui.date=todayKey();}persist();render();window.scrollTo?.(0,0);r18Focus(on?'.r18-calm-do,[data-action=r18-calm]':'[data-action=r18-calm][data-value=on]');return;}
    if(a==='r19-moodq'){const k=el.dataset.date;if(!r18Ok(k)||k>todayKey())return;const v=Number(el.dataset.value),cur=jEntry(k),box=el.closest('.r19-moodq'),inp=box&&box.querySelector('[data-moodq-note]');jSet(k,cur&&cur.m===v?0:v,inp?inp.value:cur?.t||'');
      if(box&&box.classList.contains('r19-moodq-deck')&&jEntry(k)?.m){r19MoodDeckFade(box,k);return;}
      render();r18Focus(`.r19-moodq[data-date="${k}"] [data-action=r19-moodq][data-value="${v}"]`);return;}
    if(a==='r19-moodq-note'){const k=el.dataset.date;if(!r18Ok(k)||k>todayKey())return;const box=el.closest('.r19-moodq'),inp=box&&box.querySelector('[data-moodq-note]'),cur=jEntry(k);jSet(k,cur?.m||0,inp?inp.value:cur?.t||'');render();showToast('ثبت شد ✍️');return;}
    if(a==='r18-mood'){const k=el.dataset.date;if(!r18Ok(k)||k>todayKey())return;const v=Number(el.dataset.value),cur=jEntry(k),inp=document.getElementById('r18JText');jSet(k,cur&&cur.m===v?0:v,inp?inp.value:cur?.t||'');render();r18Focus(`[data-action=r18-mood][data-value="${v}"]`);return;}
    if(a==='r18-j-save'){r18JSave(el.dataset.date);return;}
    if(a==='r18-week-x'){db.preferences.weekSeen=el.dataset.value||'';persist();render();return;}
    if(a==='r18-season-x'){r18LS('peyvaste_season_x',el.dataset.value||'');render();return;}
    if(a==='r18-yh'){r18LS('peyvaste_yh_mode',el.dataset.value==='mood'?'mood':'done');render();r18Focus(`[data-action=r18-yh][data-value=${el.dataset.value==='mood'?'mood':'done'}]`);return;}
    if(a==='r18-pomo'){r18LS('peyvaste_pomo',r18Pomo()?'0':'1');if(r18Pomo()&&ui.focusMinutes!==25){ui.focusMinutes=25;db.focusTimer={status:'idle',durationMs:25*60000,remainingMs:25*60000};persist();}render();r18Focus('[data-action=r18-pomo]');return;}
    if(a==='r18-break'){r18LS('peyvaste_break',String(Date.now()+5*60000));db.focusTimer={status:'idle',durationMs:ui.focusMinutes*60000,remainingMs:ui.focusMinutes*60000};persist();render();return;}
    if(a==='r18-break-end'){r18LS('peyvaste_break','0');r18BreakWas=false;render();r18Focus('[data-action=focus-start]');return;}
    if(a==='r18-focus-log'){const t=db.focusTimer;if(!['running','paused'].includes(t.status))return;const sec=Math.round((t.durationMs-timerRemaining())/1000);if(sec>=60){db.focusSessions.push({id:uid(),day:todayKey(),routineId:t.routineId,habitId:t.habitId||'',durationSeconds:sec,finishedAt:new Date().toISOString(),partial:true});showToast(`${toFa(Math.round(sec/60))} دقیقه تمرکز ثبت شد ⏱`);}db.focusTimer={status:'idle',durationMs:ui.focusMinutes*60000,remainingMs:ui.focusMinutes*60000};persist();render();return;}
    if(a==='mind-open'){deckMenuOpen=false;if(window.PeyvasteMind){render();window.PeyvasteMind.open();}return;}
    if(a==='donate-open'){deckMenuOpen=false;render();if(window.PeyvasteDonate)window.PeyvasteDonate.open();return;}
    if(a==='deck-iran'){const on=db.preferences.accent==='iran';if(on){db.preferences.accent=ACCENTS.includes(db.preferences.accentBeforeIran)&&db.preferences.accentBeforeIran!=='iran'?db.preferences.accentBeforeIran:'aurora';}else{db.preferences.accentBeforeIran=db.preferences.accent;db.preferences.accent='iran';}persist();armDeckFocus('[data-action=deck-iran]');render();return;}
    if(a==='scroll-steps'){document.querySelector('.daily-routine')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});return;}
    if(a==='text-size' && el.dataset.value in TEXT_SIZES){db.preferences.textSize=el.dataset.value;persist();render();return;}
    if(a==='display-scale' && el.dataset.value in DISPLAY_SCALES){db.preferences.displayScale=el.dataset.value;haptic('light');persist();render();return;}
    if(a==='ui-size' && el.dataset.value in UI_SIZES){db.preferences.uiSize=el.dataset.value;persist();render();return;}
    if(a==='choose-routine'){
      if(!db.routines.some(r=>r.id===id))return;
      setActive(id,true);ui.routineId=id;ui.tab='today';ui.date=todayKey();persist();render();return;
    }
    if(a==='library-filter'){
      if(CATEGORIES.includes(el.dataset.category)){ui.libraryFilter=el.dataset.category;render();}
      return;
    }
    if(a==='template-preview'){
      if(templateById(id)){ui.templateId=id;ui.modal='template';render();}
      return;
    }
    if(a==='template-add'){
      const t=templateById(id);if(!t)return;
      if(t.isStarter){const already=db.routines.find(r=>r.isStarter);
        if(already){setActive(already.id,true);ui.routineId=already.id;ui.date=todayKey();ui.tab='today';ui.modal=null;persist();render();showToast('روتین رشد شخصی‌ات فعال شد 🌱');return;}}
      const r=createFromTemplate(t);db.routines.push(r);setActive(r.id,true);ui.routineId=r.id;ui.date=todayKey();ui.tab='today';ui.modal=null;persist();render();showToast('روتین آماده و فعال شد؛ قدم اول را بردار!');return;
    }
    if(a==='template-customize'){
      const t=templateById(id);if(!t)return;
      ui.draft=createFromTemplate(t,true);ui.modal='new';ui.templateId=null;render();return;
    }
    if(a==='new-routine'){ui.draft=emptyDraft();ui.modal='new';render();return;}
    if(a==='quick-tpl'){if(ui.draft&&applyQuick15(ui.draft,id)){render();requestAnimationFrame(()=>document.querySelector(`[data-action="quick-tpl"][data-id="${id}"]`)?.focus({preventScroll:true}));showToast('الگو آماده شد؛ اگر خواستی تغییرش بده و ذخیره کن.');}return;}
    if(a==='edit-routine'){ui.draft=emptyDraft(id);ui.modal='edit';render();return;}
    if(a==='clone-routine'){
      const original=db.routines.find(r=>r.id===id);if(!original)return;
      const clone=JSON.parse(JSON.stringify(original));clone.id=uid();clone.createdAt=todayKey();clone.isStarter=false;clone.name+=' (کپی)';clone.habits.forEach(h=>h.id=uid());db.routines.push(clone);persist();render();showToast('کپی ساخته شد و فعلاً غیرفعال است؛ هر وقت آماده بودی آن را فعال کن.');return;
    }
    if(a==='routine-history'){const r=db.routines.find(x=>x.id===id);if(!r)return;rhOpen(r,el);return;}
    if(a==='rh-shift'){rhShift(Number(el.dataset.dir)||0);return;}
    if(a==='rh-filter'){if(ui.rhist){ui.rhist.all=!ui.rhist.all;render();rhFocus('[data-action="rh-filter"]');}return;}
    if(a==='rh-day'){const k=el.dataset.date;if(!ui.rhist||!k)return;let row=document.getElementById('rh-day-'+k);if(!row&&!ui.rhist.all){ui.rhist.all=true;render();row=document.getElementById('rh-day-'+k);}if(row){row.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});row.classList.add('rh-hl');setTimeout(()=>row.classList.remove('rh-hl'),1400);row.focus({preventScroll:true});}return;}
    if(a==='rh-open-day'){const k=el.dataset.date,rid=ui.rhist&&ui.rhist.id;if(!k||!rid)return;ui.modal=null;ui.rhist=null;ui.tab='today';ui.date=k;ui.routineId=rid;render();requestAnimationFrame(()=>document.getElementById('routine-'+rid)?.scrollIntoView({block:'start'}));return;}
    if(a==='close-modal'){const was=ui.modal;ui.modal=null;ui.draft=null;render();if(was==='rhist'){ui.rhist=null;rhFocus(`[data-action="routine-history"][data-id="${CSS.escape(rhReturn)}"]`);}return;}
    if(a==='close-backdrop'){ui.modal=null;ui.draft=null;render();return;}
    if(a==='add-habit'){
      ui.draft.habits.push({id:uid(),emoji:'✅',name:'',desc:'',targets:{great:'۳۰ دقیقه',normal:'۱۰ دقیقه',hard:'۲ دقیقه'}});render();return;
    }
    if(a==='dup-habit'){
      // 8.6.2: copy every field of the habit (name, icon, days, three targets, note) into a new habit right below it.
      const ix=ui.draft.habits.findIndex(h=>h.id===el.dataset.habit);if(ix<0)return;
      const copy=JSON.parse(JSON.stringify(ui.draft.habits[ix]));copy.id=uid();
      ui.draft.habits.splice(ix+1,0,copy);ui.habitFlash=copy.id;render();
      requestAnimationFrame(()=>{const box=document.getElementById('he-'+copy.id);if(box){box.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});box.querySelector('[data-habit-field="name"]')?.focus({preventScroll:true});}});
      setTimeout(()=>{if(ui.habitFlash===copy.id){ui.habitFlash=null;document.getElementById('he-'+copy.id)?.classList.remove('habit-flash');}},1600);
      showToast('عادت تکثیر شد؛ نسخهٔ تازه درست زیر آن است.');return;
    }
    if(a==='remove-habit'){
      if(ui.draft.habits.length>1){ui.draft.habits=ui.draft.habits.filter(h=>h.id!==el.dataset.habit);render();}return;
    }
    if(a==='save-routine'){
      const d=ui.draft;if(!d.name.trim()){showToast('نام روتین را وارد کن.');return;}
      if(d.habits.some(h=>!h.name.trim())){showToast('برای همه عادت‌ها یک نام بگذار.');return;}
      if((durState.get(d)||{}).on&&(durState.get(d)||{}).err){showToast('تعداد روزِ مدت روتین را درست وارد کن (عدد صحیح ۱ تا '+toFa(DUR_MAX)+').');document.getElementById('routineDurationCustom')?.focus();return;}
      {const bad=[];for(const f of ['saveDaily','saveGoal']){if(d[f]===undefined||d[f]===null)continue;const n=typeof d[f]==='number'?d[f]:parseAmount(d[f]);if(n===null||n===0)delete d[f];else if(Number.isNaN(n))bad.push(f);else d[f]=n;}
        if(bad.length){showToast('مبلغ را فقط با عدد بنویس (به تومان).');document.getElementById(bad[0]==='saveDaily'?'routineSaveDaily':'routineSaveGoal')?.focus();return;}
        if(typeof d.goal==='string'){d.goal=d.goal.replace(/\s+/g,' ').trim().slice(0,80);if(!d.goal)delete d.goal;}
        normR15(d);normR16(d);}
      durState.delete(d);
      d.emoji=d.emoji.trim()||'🎯';d.name=d.name.trim();d.habits.forEach(h=>{normHabitDays(h);h.name=h.name.trim();h.emoji=h.emoji.trim()||'✅';Object.keys(LEVELS).forEach(l=>h.targets[l]=h.targets[l].trim()||'یک قدم کوچک');});
      if(ui.modal==='edit'){const ix=db.routines.findIndex(r=>r.id===d.id);if(ix>=0)db.routines[ix]=d;}
      else {db.routines.push(d);setActive(d.id,true);}
      ui.routineId=d.id;ui.modal=null;ui.draft=null;ui.tab='today';ui.date=todayKey();persist();render();showToast('روتینت ذخیره شد 🌱');return;
    }
    if(a==='delete-routine'){
      if(db.routines.length<2)return;
      haptic('error');if(confirm('این روتین و تمام تاریخچه ثبت‌شده آن حذف شوند؟')){
        setActive(id,false);db.routines=db.routines.filter(r=>r.id!==id);
        for(const k of Object.keys(db.logs)){delete db.logs[k][id];if(!Object.keys(db.logs[k]).length)delete db.logs[k];}
        if(ui.routineId===id)ui.routineId=db.routines[0].id;
        ui.modal=null;ui.draft=null;persist();render();showToast('روتین حذف شد.');
      }return;
    }
    if(a==='export'){exportData();return;}
    if(a==='reset'){
      haptic('error');if(confirm('همه ثبت‌ها و روتین‌ها پاک شوند؟ این کار برگشت‌پذیر نیست.')){
        db=normalizeDb(newSeed());await window.PeyvasteNative?.replace(db);ui.routineId=db.routines[0].id;ui.historyScope='all';ui.tab='today';ui.date=todayKey();persist();render();showToast('برنامه از نو شروع شد.');
      }return;
    }
    if(a==='install'){await install();return;}
    if(a==='trigger-install'){await triggerInstall();return;}
  });
  document.addEventListener('input',e=>{
    if(deckAdd && deckAddSync(e.target)){ if(e.target.id==='deckAddTitle' && deckAdd.error){ deckAdd.error=''; const node=document.getElementById('deckAddError'); if(node) node.textContent=''; } return; }
    if(e.target.dataset.noteRoutine){if(isActive(e.target.dataset.noteRoutine)){entryForWrite(ui.date,e.target.dataset.noteRoutine).notes=e.target.value.slice(0,10000);persist();}}
    else if(ui.draft)syncDraft(e.target);
  });
  document.addEventListener('change',async e=>{
    const el=e.target;
    if(deckAdd && deckAddSync(el)){ if(el.id==='deckAddYear'||el.id==='deckAddMonth'||el.id==='deckAddDay') deckAddDateChanged(el); return; }
    if(el.dataset&&el.dataset.themeTime&&/^([01]\d|2[0-3]):[0-5]\d$/.test(el.value)){const tt=db.preferences.themeTime||{on:true,light:'06:00',dark:'18:00'};tt[el.dataset.themeTime==='dark'?'dark':'light']=el.value;db.preferences.themeTime=tt;persist();render();return;}
    if(el.dataset&&el.dataset.saveAmount){const rid=el.dataset.saveAmount,k=el.dataset.date,r=db.routines.find(x=>x.id===rid);if(!r||!/^\d{4}-\d{2}-\d{2}$/.test(k||''))return;const n=parseAmount(el.value);if(Number.isNaN(n)){showToast('مبلغ را فقط با عدد بنویس (به تومان).');el.focus();return;}const e=entryForWrite(k,rid);if(n===null)delete e.amount;else e.amount=n;persist();render();showToast(n===null?'مبلغ این روز پاک شد.':'ذخیره شد: '+faMoney(n)+' تومان 💰');return;}
    if(el.id==='reduceMotion'){db.preferences.reduceMotion=el.checked;persist();render();}
else if(el.id==='nativeReminders'){const requested=el.checked;try{const result=requested?await window.PeyvasteNative.permission():null;db.preferences.nativeReminders=requested&&result?.notifications==='granted';persist();render();if(requested&&!db.preferences.nativeReminders)showToast('مجوز اعلان داده نشد.');}catch(e){showToast('تنظیم اعلان انجام نشد.');}}
else if(el.id==='nativeReminderTime'){db.preferences.nativeReminderTime=el.value;persist();}
else if(el.id==='historyScopeSelect'){ui.historyScope=el.value;render();}
    else if(el.id==='calendarSelect'){if(calendarById(el.value).id===el.value){db.preferences.calendar=el.value;historyView=null;persist();render();}}
    else if(el.classList.contains('dated-check')){const item=(db.datedTasks||[]).find(task=>task.id===el.dataset.id);if(item){item.done=el.checked===true;persist();render();}}
    else if(el.id==='datedYear'||el.id==='datedMonth'){
      const year=westernDigits(document.getElementById('datedYear').value);
      const months=monthsInYear(activeCalendar().id, year);
      const error=document.getElementById('datedDateError');
      const monthSelect=document.getElementById('datedMonth');
      const day=document.getElementById('datedDay');
      if(!months.length){ if(error) error.textContent='این سال خارج از محدودهٔ ۱ ژانویه ۱۹۰۰ تا ۳۱ دسامبر ۲۱۰۰ میلادی است. ماه و روز قبلی عوض نشد.'; return; }
      if(el.id==='datedYear'){
        const prev=monthSelect.value;
        const keepMonth=months.some(item=>item.id===prev);
        monthSelect.innerHTML=(keepMonth?'':'<option value="">ماه</option>')+months.map(item=>`<option value="${esc(item.id)}">${esc(item.label)}</option>`).join('');
        monthSelect.value=keepMonth?prev:'';
      }
      const month=months.find(item=>item.id===monthSelect.value);
      const prevDay=Number(day.value);
      if(!month){ day.innerHTML='<option value="">روز</option>'; if(error) error.textContent='این ماه در سال انتخاب‌شده وجود ندارد و به ماه دیگری منتقل نشد.'; return; }
      const keep=month.days.some(item=>item.num===prevDay);
      day.innerHTML=(keep?'':'<option value="">روز</option>')+month.days.map(item=>`<option value="${item.num}">${esc(item.label)}</option>`).join('');
      day.value=keep?String(prevDay):'';
      if(error) error.textContent=keep?'':'این روز در ماه انتخاب‌شده وجود ندارد و به روز دیگری منتقل نشد.';
    }
    else if(el.id==='plannerRoutineSelect'){if(db.routines.some(r=>r.id===el.value)){ui.routineId=el.value;persist();render();}}
    else if(el.id==='focusRoutineSelect'){if(db.routines.some(r=>r.id===el.value)){ui.focusRoutineId=el.value;ui.focusHabitId='';render();}}
    else if(el.id==='focusHabitSelect'){ui.focusHabitId=el.value;}
    else if(el.id==='insightRoutineSelect'){if(db.routines.some(r=>r.id===el.value)){ui.routineId=el.value;persist();render();}}
    else if(el.id==='importFile'){importData(el.files?.[0]);}
    else if(ui.draft)syncDraft(el);
  });
  // 8.4.18: hamburger menu closes on an outside tap/click; that tap is consumed so it never also acts on the card behind.
  document.addEventListener('pointerdown',e=>{
    if(!ui.deck||!deckMenuOpen)return;
    if(e.target.closest?.('#deckOptions,.deck-menu-btn'))return;
    deckMenuOpen=false; deckMenuOutsideUntil=Date.now()+600;
    e.stopPropagation();
    armDeckFocus('.deck-menu-btn'); render();
  },true);
  document.addEventListener('click',e=>{
    if(deckMenuOutsideUntil && Date.now()<deckMenuOutsideUntil && !e.target.closest?.('.deck-menu-btn')){deckMenuOutsideUntil=0;e.preventDefault();e.stopPropagation();}
  },true);
  // 8.4.19: soft "tap" from the chosen sound set on button presses (only when sound is on).
  document.addEventListener('click',e=>{
    if(!db.preferences.deckSound||e.defaultPrevented) return;
    const b=e.target.closest?.('button,[role=button],[data-action]');
    if(!b||b.disabled) return;
    const a=b.dataset?.action||'';
    if(/^(deck-next|deck-prev|deck-done|sound-set|deck-sound|mind-preview)$/.test(a)) return;
    playUiTap();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Enter' && !e.repeat && e.target.closest && e.target.closest('#datedBoard') && e.target.matches && e.target.matches('#datedTitle,#datedYear')){
      e.preventDefault();
      saveDatedTask();
      return;
    }
    if(deckKeydown(e))return;
    if(e.key==='Enter'&&!e.isComposing&&e.target&&e.target.id==='r18JText'){e.preventDefault();r18JSave(e.target.dataset.date);return;}
    if(e.key==='Escape'&&ui.modal){const was=ui.modal;ui.modal=null;ui.draft=null;render();if(was==='rhist'){ui.rhist=null;rhFocus(`[data-action="routine-history"][data-id="${CSS.escape(rhReturn)}"]`);}}
  });
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
  window.addEventListener('appinstalled',()=>{installPrompt=null;showToast('پیوسته به صفحه اصلی اضافه شد!');});
  window.addEventListener('online',render);window.addEventListener('offline',render);
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(db.preferences.theme==='auto')applyAppearance();});
  window.addEventListener('storage',e=>{if(e.key===KEY){db=normalizeDb(load());render();}});
  if(!window.PeyvasteNative?.enabled && 'serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
    window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('SW registration failed',e)));
  }
  window.addEventListener('native-save-error',()=>showToast('همگام‌سازی اندروید انجام نشد؛ داده‌ها در برنامه محفوظ‌اند.'));
  let draining=false;
  async function drainNative(){if(draining||!window.PeyvasteNative?.enabled)return;draining=true;try{if(await window.PeyvasteNative.drain(db)){safeTimer();render();}}catch(e){console.error(e);}finally{draining=false;}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)drainNative();});
  setInterval(()=>{if(!document.hidden)drainNative();},5000);
  window.PeyvasteMindStore={get:()=>db.mind&&typeof db.mind==='object'?db.mind:{},save(fn){if(!db.mind||typeof db.mind!=='object'||Array.isArray(db.mind))db.mind={};try{fn(db.mind);}catch(e){}persist();},today:()=>todayKey(),label:k=>calendarDayLabel(k),completion:k=>{try{const m=summaryForDate(k);return {planned:m.planned,done:m.done,pct:m.pct};}catch(e){return {planned:0,done:0,pct:0};}},appDark:()=>document.documentElement.dataset.appearance==='night'};
  window.PeyvasteApp={get:()=>JSON.parse(JSON.stringify(db)),valid:d=>window.PeyvasteBackup.valid(d),replace(d){if(!window.PeyvasteBackup.valid(d))return false;db=normalizeDb(d);r16Snap=null;r19DepSeen=null;persist();render();return true;},routineReminders:()=>routineReminders(),routineDoneToday:id=>{const r=db.routines.find(x=>x.id===id);return !r||dayActive(r,todayKey());},yearHeat:()=>yearHeatHtml({share:false}),yearPlace:()=>yearHeatPlace(),shareMonth:()=>shareMonthReport(),monthBlob:()=>monthReportBlob(),occasionFor:k=>occasionFor(k),medals:id=>{const r=db.routines.find(x=>x.id===id);return r?medalsFor(r):[];},render:()=>render(),haptic:k=>haptic(k),toast:m=>showToast(m),pendingTasks:()=>pendingDeckTasks(deckActiveDate()).map(t=>({id:t.id,name:t.name,routineId:t.routineId,habitId:t.habitId,target:t.target})),deckOpen:()=>!!ui.deck,compound:k=>compoundLines(k),customReminders:k=>r19Reminders(k),nextAfter:id=>r19NextAfter(id)};
  safeTimer();
  persist();
  render();
  if(db.preferences.deckAutoOpen===true) openTaskDeck();
  // 8.6.0: reminder links (?open=check|method|routine|report) and messages from the service worker.
  // 8.6.8: home-screen shortcuts (?action=done|new) and buddy invites (?buddy=CODE). Nothing is marked automatically.
  (()=>{let act='',bud='';try{const u=new URL(location.href);act=u.searchParams.get('action')||'';bud=(u.searchParams.get('buddy')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);chState.code=(u.searchParams.get('ch')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);if(act||u.searchParams.has('buddy')||u.searchParams.has('ch')){u.searchParams.delete('action');u.searchParams.delete('buddy');u.searchParams.delete('ch');history.replaceState(history.state,'',u.pathname+(u.search||'')+u.hash);}}catch(e){}
    let q19='',h19='',t19=false;try{const u=new URL(location.href);q19=(u.searchParams.get('quick')||'').slice(0,80);h19=(u.searchParams.get('h')||'').slice(0,80);t19=u.searchParams.get('tick')==='1';if(u.searchParams.has('quick')){['quick','h','tick'].forEach(x=>u.searchParams.delete(x));history.replaceState(history.state,'',u.pathname+(u.search||'')+u.hash);}}catch(e){}
    if(q19){r19QuickOpen(q19,h19,t19);}
    else if(act==='done'){if(ui.deck)closeTaskDeck?.();ui.tab='today';ui.date=todayKey();ui.modal='quick';render();}
    else if(act==='next'){if(ui.deck)closeTaskDeck?.();ui.tab='today';ui.date=todayKey();ui.calmOnce=true;render();}
    else if(act==='focus'){if(ui.deck)closeTaskDeck?.();ui.tab='today';ui.date=todayKey();safeTimer();if(['running','paused'].includes(db.focusTimer.status)&&db.focusTimer.routineId)ui.focusRoutineId=db.focusTimer.routineId;else{const q=r18Queue()[0];if(q)ui.focusRoutineId=q.r.id;}ui.focusHabitId='';ui.modal='focus';render();}
    else if(act==='journal'){if(ui.deck)closeTaskDeck?.();ui.tab='today';ui.date=todayKey();ui.r18JOpen=true;render();requestAnimationFrame(()=>{document.getElementById('r18Journal')?.scrollIntoView({block:'center'});r18Focus('#r18JText');});}
    else if(act==='new'){if(ui.deck)closeTaskDeck?.();ui.tab='routines';ui.draft=emptyDraft();ui.modal='new';render();}
    if(chState.code.length===8)setTimeout(()=>r18Open('challenge',{dataset:{join:chState.code}}),300);
    if(bud.length===8){buddyState.code=bud;if(!ui.modal){ui.tab='routines';render();requestAnimationFrame(()=>document.getElementById('r16Buddy')?.scrollIntoView({block:'center'}));}showToast(syncAuth()?'کد دعوت آماده است؛ «پیوستن» را بزن. 🤝':'برای پیوستن به همراه، اول در تنظیمات وارد حساب شو.');}
  })();
  (()=>{let target='';try{const u=new URL(location.href);target=u.searchParams.get('open')||'';if(target){u.searchParams.delete('open');history.replaceState(history.state,'',u.pathname+(u.search||'')+u.hash);}}catch(e){}
    if(target==='week'){ui.tab='insights';render();target='';}
    if(target) setTimeout(()=>loadExtras().then(X=>X&&X.handleOpen(target)),400);
    let remOn=false;try{remOn=!!JSON.parse(localStorage.getItem('peyvaste_rem_v1')||'{}').enabled;}catch(e){}
    if(remOn&&!target)(window.requestIdleCallback||(f=>setTimeout(f,3000)))(()=>loadExtras(),{timeout:8000});
    if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='pv-tick'){r18Drain();return;}if(e.data&&e.data.type==='pv-quick'){r18Drain();r19QuickOpen(String(e.data.rid||'next').slice(0,80),String(e.data.h||'').slice(0,80));return;}if(e.data&&e.data.type==='pv-open'){if(e.data.target==='week'){if(ui.deck)closeTaskDeck?.();ui.modal=null;ui.tab='insights';render();return;}loadExtras().then(X=>X&&X.handleOpen(e.data.target));}});
    setTimeout(()=>{r18Drain();r18WeekNotify();if(db.routines.some(r=>r.challenge))chLoad();},1200);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){r18Drain();r18WeekNotify();}});
  })();
  setInterval(updateTimerUI,1000);
  setInterval(()=>{if(db.preferences.sceneMode==='auto' && document.documentElement.dataset.scene!==sceneForTime())syncWorld();},60000);
  function tehranViewStamp(now=new Date()){
    const clock=tehranClock(now);
    const h=clock.hour;
    const greet=h<11?'morning':h<17?'day':'evening';
    const scene=h>=5&&h<9?'dawn':h>=9&&h<17?'day':h>=17&&h<20?'dusk':'night';
    return {key:clock.key,stamp:`${clock.key}|${greet}|${scene}`};
  }
  let shownToday=todayKey();
  let shownStamp=tehranViewStamp().stamp;
  function refreshTehranDay(){
    const view=tehranViewStamp();
    if(view.stamp===shownStamp) return;
    if(view.key!==shownToday&&ui.date===shownToday) ui.date=view.key;
    shownToday=view.key;
    shownStamp=view.stamp;
    render();
  }
  setInterval(refreshTehranDay,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshTehranDay();const before=db.focusTimer.status;safeTimer();if(ui.deck||before!==db.focusTimer.status)render();else updateTimerUI();}});
  window.addEventListener('popstate',()=>{const want=!!(history.state&&history.state.peyvasteDeck);if(want===!!ui.deck)return;if(want){ui.deck=true;armDeckFocus('.task-deck-stage');render();}else finishCloseDeck();});
  document.addEventListener('click',e=>{
    if(!deckSwallowClick||Date.now()>deckSwallowUntil){deckSwallowClick=false;deckSwallowReason='';return;}
    if(e.target.closest && e.target.closest('.deck-sheet-layer,.deck-add-btn,.deck-dash-btn,.deck-routine-btn,.deck-tip')) return;
    if(deckSwallowReason!=='pinch' && deckSwallowReason!=='swipe' && e.target.closest && e.target.closest('[data-deck-check],.deck-list-label')) return;
    const done=e.target.closest&&e.target.closest('.task-deck-stage');
    if(!done)return;
    e.preventDefault();
    e.stopPropagation();
  },true);
  document.addEventListener('pointerdown',e=>{
    deckAddBackdropDown=!!(deckAdd && e.target && e.target.classList && e.target.classList.contains('deck-add-layer'));
    deckGuideBackdropDown=!!(deckGuideOpen && e.target && e.target.classList && e.target.classList.contains('deck-guide-layer'));
    if(!ui.deck||e.button>0||deckViewMode==='list'||deckTouchBlock||deckLeaving||deckMenuOpen||deckSheetOpen())return;
    const controls=e.target.closest&&e.target.closest('button,a,input,textarea,select,.deck-levels');
    if(controls){
      if((wheel.mode==='coast'||wheel.mode==='snap')&&e.target.closest('[data-action="deck-done"]')){
        deckSwallowClick=true; deckSwallowUntil=Date.now()+420; deckSwallowReason='done';
        wheelHalt(false);
      }
      return;
    }
    const stage=e.target.closest&&e.target.closest('.task-deck-stage');
    if(!stage)return;
    if(e.target.closest&&e.target.closest('.task-scroll.can-scroll'))return;
    const track=deckTrackOf(stage);
    if(!track)return;
    if(deckIsPile()){ pileDown(e, stage, track); return; }
    const tasks=deckNavTasks(deckActiveDate());
    const n=tasks.length;
    wheelCancel();
    const nearest=n?wheelMod(Math.round(wheel.offset), n):0;
    wheel.plan=wheel.offset; wheel.noted=nearest;
    wheel.originKey=tasks[nearest]?tasks[nearest].id:'';
    wheel.chimed=false;
    const now=performance.now();
    deckDrag={id:e.pointerId,x0:e.clientX,y0:e.clientY,dx:0,dy:0,stage,slot:wheelStride(),startOffset:wheel.offset,t0:now,prevY:e.clientY,prevT:now,vy:0,locked:false};
    wheel.mode='drag';
    if(db.preferences.deckSound) unlockDeckAudio();
    track.classList.add('is-dragging');
    track.style.setProperty('--p','0');
    try{stage.setPointerCapture(e.pointerId);}catch(err){}
  });
  document.addEventListener('pointermove',e=>{
    if(deckTouchBlock||!deckDrag||e.pointerId!==deckDrag.id)return;
    const drag=deckDrag;
    const now=performance.now();
    const inst=(e.clientY-drag.prevY)/Math.max(1,now-drag.prevT);
    drag.vy=drag.vy*0.35+inst*0.65;
    drag.peak=Math.max(drag.peak||0, Math.abs(inst));
    drag.prevY=e.clientY;drag.prevT=now;
    drag.dx=e.clientX-drag.x0;drag.dy=e.clientY-drag.y0;
    if(!drag.locked){
      if(Math.abs(drag.dx)>28&&Math.abs(drag.dx)>Math.abs(drag.dy)*1.2){wheelRelease(false);return;}
      if(Math.abs(drag.dy)<6||Math.abs(drag.dy)<Math.abs(drag.dx))return;
      drag.locked=true;
    }
    const track=deckTrackOf(drag.stage);
    if(!track)return;
    if(e.cancelable)e.preventDefault();
    const n=track.querySelectorAll('.task-card[data-wheel]').length;
    const stride=drag.slot||wheelStride();
    const delta=-drag.dy/stride;
    wheel.offset=n<2?drag.startOffset+delta*0.22:drag.startOffset+delta;
    wheel.mode='drag';
    track.style.setProperty('--p', (-(wheel.offset-drag.startOffset)).toFixed(4));
    track.classList.add('is-dragging');
    wheelLayout();
  });
  document.addEventListener('pointerup',e=>{if(deckDrag&&e.pointerId===deckDrag.id)wheelRelease(true);});
  document.addEventListener('pointercancel',e=>{
    if(!(deckDrag&&e.pointerId===deckDrag.id))return;
    deckSwallowClick=true; deckSwallowUntil=Date.now()+700; deckSwallowReason='drag';
    if(deckPinch||deckTouchBlock){deckDrag=null;wheelCancel();return;}
    wheelRelease(false);
  });
  // Two fingers inside the focus screen switch wheel and list. One finger still
  // moves the wheel or scrolls the list. Pinching outside this screen is left
  // to the browser, including page zoom.
  // 8.4.15: one-finger horizontal swipe in list view moves between days.
  // RTL convention (same as the dashboard date arrows, where «روز قبل» is on the right):
  // swipe toward the right (finger moves right) = next day; toward the left = previous day.
  const DECK_SWIPE_MIN=56, DECK_SWIPE_RATIO=1.6, DECK_SWIPE_MAX_MS=900;
  document.addEventListener('pointerdown',e=>{
    deckSwipe=null;
    if(!ui.deck||e.button>0||!e.isPrimary||deckPinch||deckTouchBlock||deckLeaving||deckMenuOpen||deckSheetOpen())return;
    const t=e.target;
    if(!t||!t.closest||!t.closest('.task-deck'))return;
    // 8.6.11 (r19): in the card views a horizontal swipe on the header (title + date) changes the day; in the wheel layout
    // (cards move vertically) also on the stage. The pile layout drags cards sideways, so there only the header counts.
    if(deckViewMode==='list'){ if(!t.closest('.deck-list-stage'))return; }
    else if(!(t.closest('.deck-toolbar,.deck-heading')||(!deckIsPile()&&t.closest('.task-deck-stage'))))return;
    if(t.closest('.deck-levels'))return;
    if(t.closest('textarea,select,input:not([type=checkbox]),[contenteditable],.deck-sheet-layer,#deckOptions'))return;
    deckSwipe={id:e.pointerId,x0:e.clientX,y0:e.clientY,t0:performance.now(),dx:0,dy:0,dead:false};
  },true);
  document.addEventListener('pointermove',e=>{
    if(!deckSwipe||e.pointerId!==deckSwipe.id)return;
    if(!e.isPrimary||deckPinch){deckSwipe=null;return;}
    deckSwipe.dx=e.clientX-deckSwipe.x0; deckSwipe.dy=e.clientY-deckSwipe.y0;
    if(Math.abs(deckSwipe.dy)>24&&Math.abs(deckSwipe.dy)>Math.abs(deckSwipe.dx))deckSwipe.dead=true;
  },true);
  document.addEventListener('pointerup',e=>{
    const sw=deckSwipe; deckSwipe=null;
    if(!sw||e.pointerId!==sw.id||sw.dead||deckPinch)return;
    const dx=e.clientX-sw.x0, dy=e.clientY-sw.y0;
    if(Math.abs(dx)<DECK_SWIPE_MIN||Math.abs(dx)<Math.abs(dy)*DECK_SWIPE_RATIO||performance.now()-sw.t0>DECK_SWIPE_MAX_MS)return;
    deckSwallowClick=true; deckSwallowUntil=Date.now()+600; deckSwallowReason='swipe';
    deckShiftListDay(dx>0?1:-1);
  },true);
  document.addEventListener('pointercancel',e=>{ if(deckSwipe&&e.pointerId===deckSwipe.id) deckSwipe=null; },true);
  function deckTouchDistance(touches){return Math.hypot(touches[0].clientX-touches[1].clientX,touches[0].clientY-touches[1].clientY);}
  function deckResetPinch(){deckPinch=null;deckTouchBlock=false;}
  function deckTouchesInside(touches){
    const deck=document.querySelector('.task-deck');
    if(!deck)return false;
    const rect=deck.getBoundingClientRect();
    return [...touches].every(t=>t.clientX>=rect.left&&t.clientX<=rect.right&&t.clientY>=rect.top&&t.clientY<=rect.bottom);
  }
  function deckHoldCard(){
    const tasks=deckNavTasks(deckActiveDate());
    const index=tasks.length?wheelMod(Math.round(wheel.offset),tasks.length):0;
    if(tasks[index]){deckMemory.key=tasks[index].id;deckMemory.index=index;}
    wheelCancel();
    deckDrag=null;
    wheel.offset=index; wheel.plan=index; wheel.mode='idle'; wheel.originKey='';
    document.querySelector('.is-dragging')?.classList.remove('is-dragging');
    if(document.querySelector('.task-deck-track')) wheelLayout();
  }
  function deckBeginPinch(touches){
    if(deckPinch||touches.length<2||!deckTouchesInside(touches))return;
    const distance=deckTouchDistance(touches);
    if(!(distance>=24))return;
    deckHoldCard();
    deckTouchBlock=true;
    deckSwallowClick=true; deckSwallowUntil=Date.now()+700; deckSwallowReason='pinch';
    const x=(touches[0].clientX+touches[1].clientX)/2,y=(touches[0].clientY+touches[1].clientY)/2;
    const touched=document.elementFromPoint(x,y)?.closest('[data-list-task]');
    deckPinch={distance,last:distance,mode:deckViewMode,next:'',taskId:touched?.dataset.listTask||deckMemory.key};
  }
  function deckReadPinch(touches){
    if(!deckPinch||touches.length<2)return;
    const current=deckTouchDistance(touches);
    const ratio=current/deckPinch.distance, delta=current-deckPinch.distance;
    deckPinch.last=current;
    if(deckPinch.mode==='wheel'&&ratio<=.84&&delta<=-28) deckPinch.next='list';
    else if(deckPinch.mode==='list'&&ratio>=1.16&&delta>=28) deckPinch.next='wheel';
  }
  function deckFinishPinch(commit){
    const gesture=deckPinch;
    deckResetPinch();
    deckSwallowClick=true; deckSwallowUntil=Date.now()+700; deckSwallowReason='pinch';
    if(commit&&gesture&&ui.deck&&gesture.next) deckSetView(gesture.next,gesture.taskId);
  }
  document.addEventListener('touchstart',e=>{
    if(!ui.deck||deckLeaving||deckSheetOpen()||e.touches.length<2||!deckTouchesInside(e.touches))return;
    if(e.cancelable)e.preventDefault();
    deckBeginPinch(e.touches);
  },{passive:false,capture:true});
  document.addEventListener('touchmove',e=>{
    if(!deckPinch)return;
    if(e.touches.length>=2){
      if(e.cancelable)e.preventDefault();
      deckReadPinch(e.touches);
    }
  },{passive:false,capture:true});
  document.addEventListener('touchend',e=>{
    if(!deckPinch)return;
    if(e.cancelable)e.preventDefault();
    if(e.touches.length>=2){deckReadPinch(e.touches);return;}
    deckFinishPinch(true);
  },{passive:false,capture:true});
  document.addEventListener('touchcancel',e=>{
    if(!deckPinch && !(e.touches&&e.touches.length)) {return;}
    if(deckPinch) deckFinishPinch(false);
  },{capture:true});
  document.addEventListener('change',e=>{if(e.target.matches?.('[data-deck-check]'))deckToggleList(e.target);});
  // 8.4.17: desktop mouse wheel / trackpad moves exactly one card per notch or swipe gesture.
  const deckWheelNav={acc:0,last:0,lockUntil:0,lockSince:0};
  function deckWheelScrollable(target,dy){
    for(let el=target; el && el!==document.body; el=el.parentElement){
      if(el.classList && el.classList.contains('task-deck')) break;
      const cs=getComputedStyle(el);
      if(!/(auto|scroll)/.test(cs.overflowY) || el.scrollHeight<=el.clientHeight+1) continue;
      if(dy>0 ? el.scrollTop+el.clientHeight<el.scrollHeight-1 : el.scrollTop>0) return true;
    }
    return false;
  }
  document.addEventListener('wheel',e=>{
    if(!ui.deck || e.ctrlKey || deckViewMode==='list' || deckSheetOpen() || deckMenuOpen || deckLeaving || deckTouchBlock || deckPinch || deckDrag || ui.modal) return;
    if(document.querySelector('.ti-viewer')) return;
    const deck=e.target && e.target.closest ? e.target.closest('.task-deck') : null;
    if(!deck || e.target.closest('.deck-sheet-layer,.deck-options,.deck-note-layer,.deck-tip,select,textarea,input')) return;
    let dy=e.deltaY; if(e.deltaMode===1) dy*=16; else if(e.deltaMode===2) dy*=window.innerHeight;
    if(Math.abs(dy)<Math.abs(e.deltaX)) return;           // horizontal swipe: leave it alone
    if(deckWheelScrollable(e.target,dy)) return;            // let a scrollable card body scroll first
    if(deckNavTasks(deckActiveDate()).length<2) return;
    e.preventDefault();
    const now=performance.now(), gap=now-deckWheelNav.last, mag=Math.abs(dy), prev=deckWheelNav.mag||0;
    deckWheelNav.last=now; deckWheelNav.mag=mag;
    if(now<deckWheelNav.lockUntil || (gap<140 && now-deckWheelNav.lockSince<3000 && mag<=prev*1.25+1)){
      // same notch burst or trackpad inertia (events keep flowing and are not growing): one gesture = one card
      if(gap<140) deckWheelNav.lockUntil=Math.max(deckWheelNav.lockUntil, Math.min(now+140, deckWheelNav.lockSince+3000));
      deckWheelNav.acc=0; return;
    }
    if(gap>220) deckWheelNav.acc=0;
    deckWheelNav.acc+=dy;
    if(Math.abs(deckWheelNav.acc)<40) return;
    const dir=deckWheelNav.acc>0?1:-1;
    deckWheelNav.acc=0; deckWheelNav.lockSince=now; deckWheelNav.lockUntil=now+400;
    deckStep(dir, dir>0?'[data-action="deck-next"]':'[data-action="deck-prev"]');
  },{passive:false});
  document.addEventListener('scroll',e=>{if(e.target.matches?.('.deck-list-stage'))deckListScroll=e.target.scrollTop;},true);
  window.addEventListener('blur',()=>{deckResetPinch();if(deckDrag){deckDrag=null;wheelCancel();if(ui.deck)render();}});

  window.addEventListener('resize',()=>{ if(ui.deck && wheel.mode==='idle' && !deckLeaving){ wheelFit(); wheelLayout(); } });
})();
