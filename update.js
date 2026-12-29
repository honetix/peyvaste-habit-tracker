  // مستقل از app.js تا هنگام عبور از کش نسخه ۳ نیز پیشنهاد ارتقا نمایش داده شود.
  (function(){
    if(window.Capacitor?.isNativePlatform() || !('serviceWorker' in navigator) || !(/^https:$/.test(location.protocol) || location.hostname==='localhost' || location.hostname==='127.0.0.1')) return;
    let refreshing=false; const hadController=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(hadController&&!refreshing){refreshing=true;location.reload();} });
    function offer(reg){
      if(!reg.waiting || !navigator.serviceWorker.controller || document.getElementById('peyvaste-update'))return;
      const notice=document.createElement('div');notice.id='peyvaste-update';notice.setAttribute('role','status');
      notice.style.cssText='position:fixed;bottom:calc(90px + env(safe-area-inset-bottom));left:14px;right:14px;max-width:460px;margin:auto;z-index:1000;background:#244d3f;color:white;border:1px solid #ffffff55;border-radius:18px;padding:15px 16px;box-shadow:0 14px 35px #0004;font:600 14px Tahoma,Arial,sans-serif;direction:rtl;display:flex;gap:12px;align-items:center;justify-content:space-between';
      notice.innerHTML='<span>🌱 نسخه تازه پیوسته آماده است</span><button type="button" style="border:0;border-radius:12px;background:#e5f5e9;padding:10px 12px;color:#234e3d;font:700 12px Tahoma,Arial;cursor:pointer">به‌روزرسانی</button>';
      notice.querySelector('button').addEventListener('click',()=>{notice.querySelector('button').disabled=true;reg.waiting?.postMessage({type:'SKIP_WAITING'});});
      document.body.appendChild(notice);
    }
    window.addEventListener('load',async()=>{
      try {
        const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
        offer(reg);
        reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed')offer(reg);});});
        // هر بار ورود آنلاین یک بررسی تازه، بدون درخواست تکراری بی‌مورد
        if(navigator.onLine)reg.update().then(()=>offer(reg)).catch(()=>{});
      }catch(e){console.warn('Unable to check update',e);}
    });
  })();
