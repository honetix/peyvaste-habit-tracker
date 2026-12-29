/* آفلاین-first: فقط فایل‌های عمومی اپ کش می‌شوند؛ اطلاعات شخصی در localStorage باقی می‌مانند. */
const CACHE = 'peyvaste-static-v8.6.11-r20-1';
const MEDIA = 'peyvaste-media-v1';
const FILES = [
  './', './index.html', './favicon.ico', './sync.js', './sync.css', './tablet.css', './days.css', './deck.css', './deck-elements-8.4.0.css', './colors.css', './update-card.js', './task-images.js', './task-images.css', './r3.css','./r4.css','./r5.css','./sounds.js','./mind.js', './perf.css', './glass-8.6.1.css', './r12.css', './r13.css', './r14.css', './r15.css', './r16.css', './r17.css','./r18.css','./r19.css','./r19.js','./quotes-r19.js','./r18.js', './r17.js', './bg-presets.js', './donate.js', './donate.css', './extras.js', './extras.css', './methods-data.js', './methods.js','./mind-data.js','./mind.css', './app-icons.js', './icons/choice/loop-aurora-180.png', './icons/choice/loop-aurora-192.png', './icons/choice/loop-aurora.svg', './icons/choice/loop-aurora.manifest.json', './icons/choice/loop-forest-180.png', './icons/choice/loop-forest-192.png', './icons/choice/loop-forest.svg', './icons/choice/loop-forest.manifest.json', './icons/choice/loop-night-180.png', './icons/choice/loop-night-192.png', './icons/choice/loop-night.svg', './icons/choice/loop-night.manifest.json', './icons/choice/loop-ocean-180.png', './icons/choice/loop-ocean-192.png', './icons/choice/loop-ocean.svg', './icons/choice/loop-ocean.manifest.json', './icons/choice/loop-sunset-180.png', './icons/choice/loop-sunset-192.png', './icons/choice/loop-sunset.svg', './icons/choice/loop-sunset.manifest.json', './icons/choice/seed-aurora-180.png', './icons/choice/seed-aurora-192.png', './icons/choice/seed-aurora.svg', './icons/choice/seed-aurora.manifest.json', './icons/choice/seed-forest-180.png', './icons/choice/seed-forest-192.png', './icons/choice/seed-forest.svg', './icons/choice/seed-forest.manifest.json', './icons/choice/seed-night-180.png', './icons/choice/seed-night-192.png', './icons/choice/seed-night.svg', './icons/choice/seed-night.manifest.json', './icons/choice/seed-ocean-180.png', './icons/choice/seed-ocean-192.png', './icons/choice/seed-ocean.svg', './icons/choice/seed-ocean.manifest.json', './icons/choice/seed-sunset-180.png', './icons/choice/seed-sunset-192.png', './icons/choice/seed-sunset.svg', './icons/choice/seed-sunset.manifest.json', './icons/choice/sprout-aurora.svg', './icons/choice/sprout-forest-180.png', './icons/choice/sprout-forest-192.png', './icons/choice/sprout-forest.svg', './icons/choice/sprout-forest.manifest.json', './icons/choice/sprout-night-180.png', './icons/choice/sprout-night-192.png', './icons/choice/sprout-night.svg', './icons/choice/sprout-night.manifest.json', './icons/choice/sprout-ocean-180.png', './icons/choice/sprout-ocean-192.png', './icons/choice/sprout-ocean.svg', './icons/choice/sprout-ocean.manifest.json', './icons/choice/sprout-sunset-180.png', './icons/choice/sprout-sunset-192.png', './icons/choice/sprout-sunset.svg', './icons/choice/sprout-sunset.manifest.json', './icons/choice/sunrise-aurora-180.png', './icons/choice/sunrise-aurora-192.png', './icons/choice/sunrise-aurora.svg', './icons/choice/sunrise-aurora.manifest.json', './icons/choice/sunrise-forest-180.png', './icons/choice/sunrise-forest-192.png', './icons/choice/sunrise-forest.svg', './icons/choice/sunrise-forest.manifest.json', './icons/choice/sunrise-night-180.png', './icons/choice/sunrise-night-192.png', './icons/choice/sunrise-night.svg', './icons/choice/sunrise-night.manifest.json', './icons/choice/sunrise-ocean-180.png', './icons/choice/sunrise-ocean-192.png', './icons/choice/sunrise-ocean.svg', './icons/choice/sunrise-ocean.manifest.json', './icons/choice/sunrise-sunset-180.png', './icons/choice/sunrise-sunset-192.png', './icons/choice/sunrise-sunset.svg', './icons/choice/sunrise-sunset.manifest.json', './privacy.js', './art/aurora-landscape.svg', './art/aurora-sanctuary-v81.webp', './art/aurora-sprout.svg', './art/aurora-world.svg', './art/daylight-garden.svg', './art/focus-landscape.svg', './art/focus-world.svg', './art/garden-world.svg', './art/gentle-return-v71.webp', './art/magic-bloom-v71.webp', './art/mascot-cheer-v72.svg', './art/mascot-happy-v72.svg', './art/mascot-sleepy-v72.svg', './art/plant-0.svg', './art/plant-1.svg', './art/plant-2.svg', './art/plant-3.svg', './art/plant-4.svg', './art/sigil.svg', './art/sunrise-lake-v71.webp', './art/welcome-world.svg', './animations/aurora-sparks.json', './animations/focus-breathe.json', './animations/garden-fireflies.json', './animations/javaneh-growth-v81.json', './fonts/Estedad-Bold.woff2', './fonts/Lalezar-Regular.woff2', './fonts/Vazir-Regular.woff2', './fonts/Vazir-Bold.woff2', './fonts/OFL-Vazir.txt', './fonts/OFL-Estedad.txt', './fonts/OFL-Lalezar.txt', './fonts/OFL-Vazirmatn.txt', './fonts/Vazirmatn-Variable.woff2', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './app-8.6.1.js', './atelier-v71.css', './aurora-edition.css', './aurora.css', './backup-schema.js', './cinematic.css', './coach-v8.css', './coach-v8.js', './config.js', './contrast-v8.css', './day-night.css', './fonts.css', './history-heat.css', './living-v72.css', './manifest.webmanifest', './motion.js', './native-bridge-8.6.1.js', './privacy.html', './styles.css', './templates.js', './update.js'
];
const ASSET_PATHS = new Set(FILES.map(path => new URL(path, self.registration.scope).pathname));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(FILES.map(async path => {
    const fresh = new URL(path, self.registration.scope);
    fresh.searchParams.set('release', CACHE);
    const response = await fetch(fresh, {cache:'reload'});
    if (!response.ok) throw new Error('Precache failed: ' + path);
    await cache.put(path, response);
  }))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(
    names.filter(name => name.startsWith('peyvaste-static-') && name !== CACHE).map(name => caches.delete(name))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // هرگز پاسخ API کش نمی‌شود
  if (request.mode === 'navigate') {
    if (url.pathname !== '/' && url.pathname !== '/index.html' && /\.[a-z0-9]+$/i.test(url.pathname)) return;
    event.respondWith((async () => {
      const cached = await caches.match('./index.html');
      try {
        // کش چندساعتهٔ HTTP نباید index قدیمی را به‌جای نسخهٔ تازه برگرداند یا پیش‌کش را بازنویسی کند.
        const net = fetch(request.url, {cache:'reload', credentials:'same-origin'});
        const res = cached ? await Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 4000))]) : await net;
        if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then(cache => cache.put('./index.html', c)); }
        return res;
      } catch (e) {
        return cached || new Response('<meta charset=utf-8><p dir=rtl>پیوسته آفلاین است.</p>', {headers:{'Content-Type':'text/html; charset=utf-8'}});
      }
    })());
    return;
  }
  // 8.6.3: glass-scene photos are not precached; cached on first use in a separate cache that survives app updates.
  if (url.pathname.startsWith('/art/glass/') || url.pathname.startsWith('/art/bg/')) {
    event.respondWith(caches.open(MEDIA).then(async cache => {
      const hit = await cache.match(url.pathname);
      if (hit) return hit;
      try { const res = await fetch(request); if (res.ok && res.type === 'basic') event.waitUntil(cache.put(url.pathname, res.clone())); return res; }
      catch (e) { return new Response('', {status: 504, statusText: 'offline'}); }
    }));
    return;
  }
  if (!ASSET_PATHS.has(url.pathname)) return;
  event.respondWith(caches.match(request, {ignoreSearch:true}).then(
    cached => cached || fetch(request.url, {cache:'reload', credentials:'same-origin'}).then(response => {
      if (response.ok) {
        const clone=response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(request,clone)));
      }
      return response;
    }).catch(() => new Response('', {status: 504, statusText: 'offline'}))
  ));
});

self.addEventListener('message',event => {
 if(event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
 if(event.data && event.data.type === 'VERSION' && event.ports && event.ports[0]) event.ports[0].postMessage({cache:CACHE, version:CACHE.replace('peyvaste-static-v','')});
});

// 8.6.0: Web Push reminders (payload encrypted by the peyvaste API; aes128gcm) and notification clicks.
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { try { d = {body: event.data.text()}; } catch (_) {} }
  const kind = /^(routine|check|method|test|report)$/.test(d.kind || '') ? d.kind : 'routine';
  const title = d.title || 'پیوسته';
  const opt = {body: d.body || 'یک قدم کوچک امروز کافی است.', tag: d.tag || ('pv-' + kind), lang: 'fa', dir: 'rtl',
    icon: './icons/icon-192.png', badge: './icons/icon-192.png', renotify: false, data: {url: './?open=' + (kind === 'test' ? 'routine' : kind)}};
  if (d.rid && /^[\w-]{1,80}$/.test(d.rid)) { const h = d.h && /^[\w-]{1,80}$/.test(d.h) ? d.h : ''; opt.data = {url: './?quick=' + encodeURIComponent(d.rid) + (h ? '&h=' + encodeURIComponent(h) : ''), rid: d.rid, hid: h, day: d.day || '', name: d.title || '', next: d.next || null}; opt.actions = [{action: 'done', title: '✓ انجام شد'}].concat(d.mini ? [{action: 'mini', title: '🌱 نسخهٔ کوچک'}] : []); }
  event.waitUntil(self.registration.showNotification(title, opt));
});
// 8.6.10 (r18): «انجام شد» / «نسخهٔ کوچک» right from a routine reminder. The tick is queued in IndexedDB
// (the worker cannot reach the app's localStorage) and applied the moment the app is open or next opened.
function pvQueue(t){return new Promise(res=>{let rq;try{rq=indexedDB.open('peyvaste_q',1);}catch(e){res(false);return;}
  rq.onupgradeneeded=()=>{try{rq.result.createObjectStore('ticks',{keyPath:'id'});}catch(e){}};rq.onerror=()=>res(false);
  rq.onsuccess=()=>{const d=rq.result;try{const tx=d.transaction('ticks','readwrite');tx.objectStore('ticks').put(t);tx.oncomplete=()=>{d.close();res(true);};tx.onerror=()=>{d.close();res(false);};}catch(e){d.close();res(false);}};});}
self.addEventListener('notificationclick', event => {
  const nd = event.notification.data || {};
  if ((event.action === 'done' || event.action === 'mini') && nd.rid) {
    event.notification.close();
    event.waitUntil((async () => {
      const ok = await pvQueue({id: nd.rid + '|' + (nd.day || '') + '|' + event.action + (nd.hid ? '|' + nd.hid : ''), rid: nd.rid, hid: nd.hid || '', day: nd.day || '', kind: event.action, at: Date.now()});
      const list = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
      list.forEach(c => { try { c.postMessage({type: 'pv-tick'}); } catch (e) {} });
      await self.registration.showNotification(ok ? '✓ ثبت شد' : 'ثبت نشد', {body: ok ? ((nd.name || 'روتین') + (list.length ? ' — در پیوسته ثبت شد.' : ' — دفعهٔ بعد که پیوسته باز شود، در برنامه‌ات ثبت می‌شود.')) : 'پیوسته را باز کن و از همان‌جا ثبت کن.',
        tag: 'pv-tick', silent: true, renotify: false, lang: 'fa', dir: 'rtl', icon: './icons/icon-192.png', badge: './icons/icon-192.png', data: {url: './'}});
      // 8.6.11 (r19): routine chains — when this routine has a «بعد از …» follower, remind it right away.
      const nx = nd.next && nd.next.rid && /^[\w-]{1,80}$/.test(nd.next.rid) ? nd.next : null;
      if (ok && nx && event.action === 'done' && !nd.hid) {
        await self.registration.showNotification('✨ حالا نوبت ' + String(nx.name || '').slice(0, 60), {body: (nd.name || 'روتین') + ' انجام شد؛ قرار بود بعدش این را انجام دهی.', tag: 'pv-dep-' + nx.rid, lang: 'fa', dir: 'rtl', icon: './icons/icon-192.png', badge: './icons/icon-192.png',
          data: {url: './?quick=' + encodeURIComponent(nx.rid), rid: nx.rid, day: nd.day || '', name: String(nx.name || '').slice(0, 60)}, actions: [{action: 'done', title: '✓ انجام شد'}].concat(nx.mini ? [{action: 'mini', title: '🌱 نسخهٔ کوچک'}] : [])});
      }
      await new Promise(r => setTimeout(r, 5000));
      try { (await self.registration.getNotifications({tag: 'pv-tick'})).forEach(n => n.close()); } catch (e) {}
    })());
    return;
  }
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope);
  const target = url.searchParams.get('open') || '', quick = url.searchParams.get('quick') || '', qh = url.searchParams.get('h') || '';
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const c of list) {
      if (new URL(c.url).origin === url.origin) { try { await c.focus(); } catch (e) {} c.postMessage(quick ? {type: 'pv-quick', rid: quick, h: qh} : {type: 'pv-open', target}); return; }
    }
    await self.clients.openWindow(url.href);
  })());
});
