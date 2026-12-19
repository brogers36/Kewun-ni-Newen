/* Kewün Newen · service worker: offline play + fresh updates when online. */
const CACHE = 'kewun-v6';
/* novedades: tells players about updates (novedades.js in the page; background check and notification click in novedades_sw.js) */
self.NOV_FEEDS = [['kewun', 'Kewün Newen', 'novedades.json', 'icon-192.png', './']];
try { importScripts('novedades_sw.js'); } catch (e) {}
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

/* Dec 19 (ported from Kuyfi Mapu; Brandon: "still slow on a low connection… still trying to download the newest file"): installing a new service worker used to
   download the whole game again (CORE holds './'), and until that finished on a weak connection the old network-first worker
   stayed in charge. Now a new worker fetches only the small files (and lets them fail) and takes over at once. The game already saved
   by an older worker is kept and served, and copied into the new cache in the background; old caches go only once that copy is done. */
const SMALL = CORE.filter(u => u !== './' && u !== 'index.html');
const HTML = { 'Content-Type': 'text/html; charset=utf-8' };
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
function savedPage() {   // the saved game in this cache, or else in any older kewun- cache (an entry still being written is not waited for long)
  return within(caches.open(CACHE).then(c => c.match('./')), 1500).then(r => r || caches.keys().then(ks => {
    const old = ks.filter(k => k.startsWith('kewun-') && k !== CACHE).reverse();
    const tryKey = i => i >= old.length ? Promise.resolve(null) : within(caches.open(old[i]).then(o => o.match('./').then(x => x || o.match('index.html'))), 2500).then(x => x || tryKey(i + 1));
    return tryKey(0);
  }));
}
let carrying = null;
function carry() {   // copy the older cache's game into this one, then drop the older caches
  if (carrying) return carrying;
  carrying = caches.open(CACHE).then(c => c.match('./').then(have => have ? true : caches.keys().then(ks => {
    const old = ks.filter(k => k.startsWith('kewun-') && k !== CACHE).reverse();
    const tryKey = i => i >= old.length ? Promise.resolve(null) : caches.open(old[i]).then(o => o.match('./').then(x => x || o.match('index.html'))).then(x => x || tryKey(i + 1));
    return tryKey(0).then(r => r ? r.blob().then(b => Promise.all([c.put('./', new Response(b, { headers: HTML })), c.put('index.html', new Response(b, { headers: HTML }))])).then(() => true) : false);
  }))).then(ok => ok ? caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kewun-') && k !== CACHE).map(k => caches.delete(k)))) : null)
    .catch(() => null).then(() => { carrying = null; });
  return carrying;
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SMALL)).catch(() => null).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
  carry();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf('version.txt') >= 0) return; // always straight to the network
  if (/\/novedades\.json$/.test(new URL(req.url).pathname)) return; // always from the network: novedades.js compares it with what the player has seen
  if (/\.mp4(\?|$)/.test(req.url)) return; // the films stream from the network (range requests), never cached
  const nav = req.mode === 'navigate' || req.url.indexOf('/index.html') >= 0;
  if (nav) {
    /* Dec 19 (ported from Kuyfi Mapu; Brandon: "my app can't run without a connection… with low internet it doesn't load fast or doesn't load at all"):
       the game is one large page, and it used to be fetched from the network first on every launch, falling back to the saved
       copy only once the network gave up: on a weak connection that meant a long wait, or nothing. Now the saved copy opens at
       once, with or without a connection. A new build is downloaded in the background only when the page asks for it
       (it reads version.txt), and the page switches to it once the whole file is saved, so a cut download never breaks the game. */
    e.respondWith(savedPage().then(r => r || fetch(req).then(f => {
      if (f && f.ok) { const copy = f.clone(); caches.open(CACHE).then(c => { c.put('./', copy.clone()); c.put('index.html', copy); }); }
      return f;
    })));
    e.waitUntil(carry());
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(f => {
      const copy = f.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return f;
    })));
  }
});

/* the page found a newer build in version.txt: download it whole, save it, then tell the page it can switch */
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.t !== 'kyupd') return;
  const src = e.source;
  e.waitUntil(fetch('index.html', { cache: 'no-store' }).then(r => {
    if (!r.ok) throw 0;
    return r.blob().then(b => {   // read to the end first: a dropped connection fails here, before the saved copy is touched
      const h = { 'Content-Type': 'text/html; charset=utf-8' };
      return caches.open(CACHE).then(c => Promise.all([c.put('./', new Response(b, { headers: h })), c.put('index.html', new Response(b, { headers: h }))]));
    });
  }).then(() => { if (src) src.postMessage({ t: 'kyupd-ok', v: d.v }); }).catch(() => { if (src) src.postMessage({ t: 'kyupd-fail', v: d.v }); }));
});
