/* Peyvaste 8.0 — offline, deterministic and explainable coaching.
   Pure analysis only; no network access, tracking, or data mutation. */
(function(root, factory) {
  const coach = factory();
  if (typeof module === 'object' && module.exports) module.exports = coach;
  root.PEYVASTE_COACH = coach;
})(typeof window !== 'undefined' ? window : globalThis, function() {
  'use strict';
  const pad = n => String(n).padStart(2,'0');
  const keyFor = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const dateFor = key => {const [y,m,d] = key.split('-').map(Number);return new Date(y,m-1,d,12);};
  const plus = (key,n) => {const d=dateFor(key);d.setDate(d.getDate()+n);return keyFor(d);};
  const DOW = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
  const isDay = s => typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const safe = arr => Array.isArray(arr)?arr:[];
  const eligible = (r,key) => isDay(r.createdAt) ? key>=r.createdAt : true;
  const scheduleMode = (r,key) => r.schedule?.[String(dateFor(key).getDay())] || 'full';
  const plannedHabits = (r,key) => scheduleMode(r,key)==='rest' ? [] : safe(r.habits).filter(h=>!Array.isArray(h.days)||h.days.includes(dateFor(key).getDay()));
  function collect(data, endKey, count=30) {
    const ids = new Set(safe(data.activeRoutineIds));
    const routines=safe(data.routines).filter(r=>ids.has(r.id));
    const dates=[], byHabits=new Map(), weekdays=Array.from({length:7},(_,i)=>({day:i,scheduled:0,started:0,done:0,total:0}));
    for(let i=count-1;i>=0;i--){
      const day=plus(endKey,-i);
      let planned=0,done=0;
      for(const r of routines) {
        if(!eligible(r,day))continue;
        const log=data.logs?.[day]?.[r.id]||{};
        for(const h of plannedHabits(r,day)){
          planned++;
          const ok=!!log.done?.[h.id];if(ok)done++;
          const id=r.id+':'+h.id;
          if(!byHabits.has(id))byHabits.set(id,{id,routineId:r.id,routine:r.name,name:h.name,emoji:h.emoji||'🌱',planned:0,done:0});
          const entry=byHabits.get(id);entry.planned++;if(ok)entry.done++;
        }
      }
      const weekday=weekdays[dateFor(day).getDay()];
      if(planned){weekday.scheduled++; if(done)weekday.started++;weekday.done+=done;weekday.total+=planned;}
      dates.push({day,planned,done,started:done>0,percent:planned?Math.round(done/planned*100):0});
    }
    const relevant=dates.filter(d=>d.planned>0), started=relevant.filter(d=>d.started), complete=relevant.filter(d=>d.done===d.planned);
    const totalPlanned=relevant.reduce((s,d)=>s+d.planned,0), totalDone=relevant.reduce((s,d)=>s+d.done,0);
    const sessions=safe(data.focusSessions).filter(s=>isDay(s.day)&&s.day>=plus(endKey,1-count)&&s.day<=endKey);
    const focusMinutes=Math.round(sessions.reduce((a,s)=>a+Math.max(0,Math.min(86400,Number(s.durationSeconds)||0)),0)/60);
    const perHabit=Array.from(byHabits.values()).map(h=>({...h,rate:Math.round(100*h.done/Math.max(1,h.planned))}));
    const weekdayRows=weekdays.map(w=>({...w,name:DOW[w.day],rate:w.scheduled?Math.round(100*w.started/w.scheduled):0}));
    return {
      from:plus(endKey,1-count),to:endKey,days:dates,
      scheduled:relevant.length,active:started.length,fullyComplete:complete.length,
      consistency:relevant.length?Math.round(100*started.length/relevant.length):0,
      completion:totalPlanned?Math.round(100*totalDone/totalPlanned):0,
      done:totalDone,planned:totalPlanned,focusMinutes,focusSessions:sessions.length,
      habits:perHabit,weekdays:weekdayRows,
      hasEnoughDays:relevant.length>=7,
      // These are calendar observations; NOT causal predictions.
      goodDay:weekdayRows.filter(w=>w.scheduled>=3).sort((a,b)=>b.rate-a.rate||b.scheduled-a.scheduled)[0]||null,
      softerDay:weekdayRows.filter(w=>w.scheduled>=3).sort((a,b)=>a.rate-b.rate||b.scheduled-a.scheduled)[0]||null
    };
  }
  function analyze(data,today=keyFor(new Date()),windowDays=30){
    const end=plus(today,-1); // never score incomplete current day
    const recent=collect(data,end,windowDays);
    const previous=collect(data,plus(end,-windowDays),windowDays);
    const delta=recent.scheduled>=7&&previous.scheduled>=7?recent.consistency-previous.consistency:null;
    return {...recent,previousConsistency:previous.consistency,previousScheduled:previous.scheduled,delta,range:windowDays};
  }
  function recommendations(data,today=keyFor(new Date())){
    const report=analyze(data,today,30);
    const advice=[];
    if(report.scheduled===0){
      advice.push({icon:'🌱',title:'از یک قدم قابل انجام شروع کن',body:'هنوز داده‌ای برای تحلیل نداریم. یک روتین کوچک برای چند روز هفته فعال کن.',reason:'هیچ روز برنامه‌ریزی‌شده ثبت نشده است.',kind:'start'});
    } else if(report.scheduled<7){
      advice.push({icon:'🔎',title:'فعلاً فقط تجربه جمع کن',body:'چند روز دیگه ادامه بده تا الگوهای واقعی روشن بشن. فعلاً برنامه رو سنگین‌تر نکن.',reason:`فقط ${report.scheduled} روز برنامه‌ریزی‌شده در داده‌ها داریم.`,kind:'learn'});
    } else if(report.consistency<45){
      advice.push({icon:'🪴',title:'کوچک‌تر شروع کن',body:'برای چند روز «روز سخت» رو امتحان کن و فقط یک عادت رو در اولویت بذار.',reason:`در ${report.active} روز از ${report.scheduled} روز برنامه‌ریزی‌شده شروع شده.`,kind:'lighter'});
    } else if(report.consistency>=80){
      advice.push({icon:'✨',title:'ریتمت رو نگه دار',body:'پیش از افزایش زمان یا تعداد روتین‌ها، همین الگو رو یک هفته دیگه حفظ کن.',reason:`در ${report.active} روز از ${report.scheduled} روز برنامه‌ریزی‌شده فعال بودی.`,kind:'steady'});
    } else {
      advice.push({icon:'💚',title:'اولین قدم فردا رو مشخص کن',body:'برنامه فعلی قابل ادامه‌ست. امشب فقط یک کار خیلی واضح برای فردا بنویس.',reason:`در ${report.active} روز از ${report.scheduled} روز برنامه‌ریزی‌شده شروع کردی.`,kind:'maintain'});
    }
    if(report.habits.length && report.scheduled>=7){
      const needingHelp=report.habits.filter(h=>h.planned>=5&&h.rate<=40).sort((a,b)=>a.rate-b.rate)[0];
      if(needingHelp)advice.push({icon:'🎯',title:`شروع آسان‌تر برای «${needingHelp.name}»`,body:'این فعالیت رو برای یک هفته به نسخه کوتاه‌تر تبدیل کن یا روزهای برنامه‌ریزی‌شده‌ش رو کمتر کن.',reason:`${needingHelp.done} انجام از ${needingHelp.planned} نوبت برنامه‌ریزی‌شده.`,kind:'habit'});
    }
    if(report.softerDay&&report.goodDay&&report.softerDay.day!==report.goodDay.day&&report.goodDay.rate-report.softerDay.rate>=35){
      advice.push({icon:'📅',title:`${report.softerDay.name} رو سبک‌تر امتحان کن`,body:'این فقط یک الگوی تقویمیه، نه پیش‌بینی انرژی. برای دو هفته، نسخه کوتاه‌تر رو در این روز آزمایش کن.',reason:`شروع در ${report.softerDay.started} نوبت از ${report.softerDay.scheduled} ${report.softerDay.name} ثبت شده.`,kind:'weekday'});
    }
    const activeCount=safe(data.activeRoutineIds).length;
    if(activeCount>=4)advice.push({icon:'⚖️',title:'فضای استراحت هم بگذار',body:'اگر فشار زیادی حس می‌کنی، می‌تونی یک روتین رو موقتاً غیرفعال کنی؛ تاریخچه‌اش می‌مونه.',reason:`در حال حاضر ${activeCount} روتین فعال داری.`,kind:'load'});
    return advice.slice(0,4);
  }
  function todayPlan(data,today=keyFor(new Date()),energy='normal'){
    const report=analyze(data,today,30);
    const ids=new Set(safe(data.activeRoutineIds));
    const routines=safe(data.routines).filter(r=>ids.has(r.id));
    const recommendation=energy==='low'?'hard':energy==='high'&&report.scheduled>=7&&report.consistency>=75?'great':'normal';
    const reasons={low:'انرژی امروز رو کم انتخاب کردی؛ هدف، یک شروع سبک و بدون فشار است.',normal:'نسخه معمولی برای ساخت ریتم انتخاب شده است.',high:'انرژی بالاست؛ نسخه عالی فقط وقتی پیشنهاد می‌شود که سابقه کافی از استمرار داشته باشیم.'};
    return {level:recommendation,reason:reasons[energy]||reasons.normal,items:routines.map(r=>{
      const planned=eligible(r,today)?plannedHabits(r,today):[];
      return {routineId:r.id,name:r.name,emoji:r.emoji||'🌱',rest:!planned.length,habits:planned.map(h=>({id:h.id,name:h.name,emoji:h.emoji||'🌱',target:h.targets?.[recommendation]||'یک قدم کوچک'}))};
    }),scheduled:routines.length};
  }
  return {analyze,recommendations,todayPlan,collect};
});
