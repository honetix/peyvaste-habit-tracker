/* پیوسته 8.4.16 — انتخاب آیکون برنامه (فقط نسخهٔ وب). پیش‌فرض همان آیکون همیشگی است. */
(() => {
 'use strict';
 const LS='peyvaste_app_icon', DEF='sprout-aurora';
 const DESIGNS=[['sprout','جوانه'],['seed','دانه'],['loop','بی‌نهایت'],['sunrise','طلوع']];
 const COLORS=[['aurora','شفق'],['forest','جنگل'],['sunset','غروب'],['ocean','اقیانوس'],['night','شب']];
 const native=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
 const valid=k=>typeof k==='string'&&/^[a-z]+-[a-z]+$/.test(k)&&DESIGNS.some(d=>k.startsWith(d[0]+'-'))&&COLORS.some(c=>k.endsWith('-'+c[0]));
 const norm=k=>valid(k)?k:DEF;
 function paths(k){
  k=norm(k);
  if(k===DEF)return {svg:'./art/sigil.svg',png:'./icons/icon-192.png',apple:'./icons/icon-192.png',manifest:'./manifest.webmanifest',ico:'./favicon.ico'};
  const b='./icons/choice/'+k;
  return {svg:b+'.svg',png:b+'-192.png',apple:b+'-180.png',manifest:b+'.manifest.json',ico:b+'-192.png'};
 }
 const setHref=(sel,href)=>{const el=document.head.querySelector(sel);if(el&&el.getAttribute('href')!==href)el.setAttribute('href',href);};
 let applied='';
 function apply(k){
  k=norm(k);
  try{localStorage.setItem(LS,k);}catch(e){}
  const p=paths(k);
  document.querySelectorAll('.brand-mark img').forEach(img=>{if(img.getAttribute('src')!==p.svg)img.setAttribute('src',p.svg);});
  if(applied===k)return; applied=k;
  setHref('link[rel="icon"][sizes="any"]',p.ico);
  setHref('link[rel="icon"][type="image/png"]',p.png);
  setHref('link[rel="apple-touch-icon"]',p.apple);
  if(!native())setHref('link[rel="manifest"]',p.manifest);
  document.documentElement.dataset.appIcon=k;
 }
 function logo(k){return paths(k).svg;}
 function html(cur){
  if(native())return '';
  cur=norm(cur); const [d0,c0]=cur.split('-');
  const sw=(k,label,pressed,extra)=>`<button type="button" class="ai-swatch${pressed?' selected':''}" data-action="app-icon" data-icon="${k}" aria-pressed="${pressed}" aria-label="${label}"${extra||''}><img src="${paths(k).svg}" alt="" width="52" height="52" loading="lazy"><span>${label}</span></button>`;
  return `<div class="appearance-setting app-icon-setting" id="appIconSetting"><strong>آیکون برنامه</strong><p class="helper">شکل و رنگ آیکون را انتخاب کن؛ آیکون داخل برنامه و زبانهٔ مرورگر همین حالا عوض می‌شود.</p>
   <div class="ai-group"><span class="ai-legend">طرح</span><div class="ai-row" role="group" aria-label="طرح آیکون">${DESIGNS.map(([d,l])=>sw(d+'-'+c0,l,d===d0)).join('')}</div></div>
   <div class="ai-group"><span class="ai-legend">رنگ</span><div class="ai-row" role="group" aria-label="رنگ آیکون">${COLORS.map(([c,l])=>sw(d0+'-'+c,l,c===c0)).join('')}</div></div>
   <p class="helper ai-note">آیکون روی صفحهٔ اصلی گوشی بعد از حذف برنامه و افزودن دوبارهٔ آن به صفحهٔ اصلی عوض می‌شود؛ در کروم اندروید ممکن است بعد از مدتی خودش هم به‌روز شود.${cur!==DEF?' <button type="button" class="ai-reset" data-action="app-icon" data-icon="'+DEF+'">بازگشت به آیکون پیش‌فرض</button>':''}</p></div>`;
 }
 const NOTE='آیکون عوض شد. روی صفحهٔ اصلی گوشی بعد از حذف برنامه و افزودن دوباره به‌روز می‌شود (در کروم اندروید شاید خودش هم بعد از مدتی).';
 // early apply (before the app renders), from the local mirror
 try{const k=localStorage.getItem(LS);if(k&&k!==DEF)apply(k);}catch(e){}
 window.PeyvasteIcons={apply,html,logo,valid,norm,NOTE,DEFAULT:DEF,list:()=>DESIGNS.flatMap(([d])=>COLORS.map(([c])=>d+'-'+c))};
})();
