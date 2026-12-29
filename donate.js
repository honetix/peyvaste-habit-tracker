/* 8.6.7-support: «حمایت از پیوسته» opens the configured support page in a new tab / the system browser. */
(()=>{
  const DONATE_URL=(window.PEYVASTE_CONFIG&&window.PEYVASTE_CONFIG.donationUrl)||'';
  function openExternal(url){
    try{
      const Browser=window.Capacitor?.Plugins?.Browser;
      if(Browser&&typeof Browser.open==='function'){ Browser.open({url}); return; }
    }catch(e){}
    const w=window.open(url,'_blank','noopener,noreferrer');
    if(w){ try{ w.opener=null; }catch(e){} return; }
    const a=document.createElement('a');
    a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; a.referrerPolicy='no-referrer';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function open(){ openExternal(DONATE_URL); }
  window.PeyvasteDonate={open,close(){},isOpen:()=>false};
})();
