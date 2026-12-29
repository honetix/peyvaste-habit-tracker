/* Schema 1 remains compatible with v8. Unknown additive fields are preserved. */
(() => {
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const id=x=>typeof x==='string'&&x.length>0&&x.length<=200&&!['__proto__','prototype','constructor'].includes(x);
 const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
 function valid(db){
  if(!object(db)||db.version!==1||!date(db.createdAt)||!Array.isArray(db.routines)||!db.routines.length||db.routines.length>100||!object(db.logs))return false;
  const ids=new Set();
  for(const r of db.routines){
   if(!object(r)||!id(r.id)||ids.has(r.id)||typeof r.name!=='string'||!object(r.schedule)||!Array.isArray(r.habits)||!r.habits.length||r.habits.length>100)return false;
   ids.add(r.id);const hs=new Set();
   for(const h of r.habits){if(!object(h)||!id(h.id)||hs.has(h.id)||typeof h.name!=='string'||!object(h.targets))return false;hs.add(h.id);}
  }
  for(const [day,logs] of Object.entries(db.logs)){
   if(!date(day)||!object(logs))return false;
   for(const [rid,e] of Object.entries(logs)){
    if(!id(rid)||!object(e)||(e.done!==undefined&&!object(e.done)))return false;
    if(e.done&&Object.keys(e.done).some(k=>!id(k)))return false;
   }
  }
  return true;
 }
 globalThis.PeyvasteBackup={valid};
 if(typeof module!=='undefined')module.exports={valid};
})();
