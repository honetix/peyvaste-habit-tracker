/* Additive native bridge; web backups remain schema version 1. */
(() => {
  const native = window.Capacitor?.isNativePlatform();
  const plugin = native ? window.Capacitor.Plugins.Aurora : null;
  let queue = Promise.resolve();
  // A WebView reload can race native callback registration. Retry reads only;
  // never continue with a blank database while the bridge is unavailable.
  async function readReady(method) {
    for (let attempt=0;attempt<3;attempt++) {
      let timeout;
      try {
        return await Promise.race([plugin[method](),new Promise((_,reject)=>{
          timeout=setTimeout(()=>reject(new Error('Native bridge timeout')),5000);
        })]);
      } catch(e) { if(attempt===2)throw e; }
      finally {clearTimeout(timeout);}
    }
  }
  function merge(db, events) {
    for (const e of events || []) {
      const r = db.routines.find(r => r.id === e.routine);
      if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(e.day)) continue;
      db.logs[e.day] ??= {};
      const entry = db.logs[e.day][r.id] ??= {level:null,done:{},notes:''};
      entry.done ??= {};
      if (e.action === 'done' && r.habits.some(h => h.id === e.habit)) entry.done[e.habit] = true;
      if (e.action === 'hard') entry.level = 'hard';
    }
    return db;
  }
  window.PeyvasteNative = {
    enabled: !!native, merge,
    sync(db) {
      if (!plugin) return;
      queue = queue.then(() => plugin.save({data:JSON.stringify(db)})).catch(e => {
        console.error('Native save failed', e);
        window.dispatchEvent(new Event('native-save-error'));
      });
    },
    async drain(db) {
      if (!plugin) return false;
      const operation = queue.then(async () => {
        const {events = []} = await readReady('pending');
        if (!events.length) return false;
        merge(db, events);
        localStorage.setItem('peyvaste_v1', JSON.stringify(db));
        await plugin.save({data:JSON.stringify(db),ack:events.map(e => e.id)});
        return true;
      });
      queue = operation.catch(e => console.error(e));
      return operation;
    },
    async export(db) { await plugin.exportBackup({data:JSON.stringify(db,null,2)}); },
    replace(db) {
      if (!plugin) return Promise.resolve();
      const operation=queue.then(()=>plugin.save({data:JSON.stringify(db),replace:true}));
      queue=operation.catch(e=>console.error(e));
      return operation;
    },
    async pinWidget() { return plugin.pinWidget(); },
    async permission() { return plugin.requestPermissions(); }
  };
  // Restore only when WebView storage is absent; never overwrite existing user data.
  async function start() {
    if (plugin) {
      try {
        const saved = await readReady('read');
        if (!localStorage.getItem('peyvaste_v1') && saved.data) localStorage.setItem('peyvaste_v1',saved.data);
        const raw = localStorage.getItem('peyvaste_v1');
        if (raw) await window.PeyvasteNative.drain(JSON.parse(raw));
      } catch (e) {
        document.getElementById('app').textContent = 'خواندن داده‌ها انجام نشد. برنامه را دوباره باز کن؛ اطلاعاتت تغییر نکرده است.';
        console.error(e); return;
      }
    }
    const script = document.createElement('script'); script.src='./app-8.6.1.js?v=8.6.11-r20-1'; document.body.appendChild(script);
  }
  start();
})();
