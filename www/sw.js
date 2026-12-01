/* Kewün Newen · service worker: offline play + fresh updates when online. */
const CACHE = 'kewun-v3';
/* novedades: tells players about updates (novedades.js in the page; background check and notification click in novedades_sw.js) */
self.NOV_FEEDS = [['kewun', 'Kewün Newen', 'novedades.json', 'icon-192.png', './']];
try { importScripts('novedades_sw.js'); } catch (e) {}
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  /* only this game's caches: the other Mapudungun apps share the address (brogers36.github.io) and keep their own */
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kewun-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf('version.txt') >= 0) return; // always straight to the network
  if (/\/novedades\.json$/.test(new URL(req.url).pathname)) return; // always from the network: novedades.js compares it with what the player has seen
  if (/\.mp4(\?|$)/.test(req.url)) return; // the credits film streams from the network (range requests), never cached
  const nav = req.mode === 'navigate' || req.url.indexOf('/index.html') >= 0;
  if (nav) {
    // network first with forced revalidation, so a new build is picked up on the next online launch
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => { c.put('./', copy.clone()); c.put('index.html', copy); });
      return r;
    }).catch(() => caches.match('./').then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(f => {
      const copy = f.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return f;
    })));
  }
});
