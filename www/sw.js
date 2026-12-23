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
  e.waitUntil(moveOver());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (/version\.txt|build\.txt/.test(req.url)) return; // always straight to the network
  if (/\/novedades\.json$/.test(new URL(req.url).pathname)) return; // always from the network: novedades.js compares it with what the player has seen
  if (/\.mp4(\?|$)/.test(req.url)) return; // the films stream from the network (range requests), never cached
  const nav = req.mode === 'navigate' || req.url.indexOf('/index.html') >= 0;
  if (nav) {
    /* Dec 19 (ported from Kuyfi Mapu; Brandon: "my app can't run without a connection… with low internet it doesn't load fast or doesn't load at all"):
       the game is one large page, and it used to be fetched from the network first on every launch, falling back to the saved
       copy only once the network gave up: on a weak connection that meant a long wait, or nothing. Now the saved copy opens at
       once, with or without a connection. A new build is downloaded in the background only when the page asks for it
       (it reads build.txt), and the page switches to it once the whole file is saved, so a cut download never breaks the game. */
    e.respondWith(savedPage().then(r => r || fetch(req).then(f => {
      if (f && f.ok) { const copy = f.clone(); caches.open(CACHE).then(c => { c.put('./', copy.clone()); c.put('index.html', copy); }); }
      return f;
    })));
    e.waitUntil(moveOver());
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(f => {
      if (f && f.ok) { const copy = f.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return f;
    })));
  }
});

/* Dec 23 (Brandon: split the art into separate files): the page is now about 5 MB and the pictures are in a/<hash>.js, named after their
   contents. A new build is saved in this order: the art files this phone does not have yet, each kept as soon as it arrives (a cut
   download goes on where it stopped), and the page last. So the saved copy is always a whole game, the old one or the new one. */
const artOf = t => Array.from(new Set((t.match(/src="a\/[0-9a-f]{12}\.js"/g) || []).map(x => x.slice(5, -1))));
function saveArt(c, list) {   // four at a time
  let i = 0;
  const next = () => {
    if (i >= list.length) return Promise.resolve();
    const u = list[i++];
    return c.match(u).then(h => (h && h.ok) ? null : fetch(u).then(r => {
      if (!r.ok) throw 0;
      return r.blob().then(b => c.put(u, new Response(b, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } })));
    })).then(next);
  };
  return Promise.all([next(), next(), next(), next()]);
}
function prune(c, list) {   // art no longer used by the saved page
  const ok = new Set(list.map(u => new URL(u, self.registration.scope).href));
  return c.keys().then(ks => Promise.all(ks.filter(k => /\/a\/[0-9a-f]{12}\.js$/.test(k.url) && !ok.has(k.url)).map(k => c.delete(k))));
}
let job = Promise.resolve();   // one at a time
const queue = f => { const p = job.then(f, f); job = p.catch(() => null); return p; };
function takeNew() {
  return fetch('index.html', { cache: 'no-store' }).then(r => {
    if (!r.ok) throw 0;
    return r.blob();   // read to the end first: a dropped connection fails here, before the saved copy is touched
  }).then(b => b.text().then(t => {
    if (t.indexOf('</html>') < 0) throw 0;
    const list = artOf(t);
    return caches.open(CACHE).then(c => saveArt(c, list)
      .then(() => Promise.all([c.put('./', new Response(b, { headers: HTML })), c.put('index.html', new Response(b, { headers: HTML }))]))
      .then(() => prune(c, list))).then(() => (t.match(/KEWUN_BUILD='([^']+)'/) || [])[1]);
  }));
}
function keepWhole() {   // the page asks after each start: is the saved game complete?
  return caches.open(CACHE).then(c => c.match('./').then(r => r ? r.text().then(t => saveArt(c, artOf(t))) : (carrying || Promise.resolve()).then(() => c.match('./')).then(x => x ? null : takeNew())));
}

/* A game saved before Dec 23 is one 34 MB page. Its replacement is fetched here, art first and page last, at each start until it is whole;
   then the open page is told it can switch. Those old pages never ask for it themselves (version.txt is empty now). */
let moving = null;
function moveOver() {
  if (moving) return moving;
  moving = Promise.resolve(carry()).then(() => caches.open(CACHE)).then(c => c.match('./')).then(r => r ? r.blob() : null)
    .then(b => (b && b.size > 2e7) ? queue(takeNew).then(v => self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then(ws => ws.forEach(w => w.postMessage({ t: 'kyupd-ok', v })))) : null)
    .catch(() => null).then(() => { moving = null; });
  return moving;
}

/* the page found a newer build in build.txt: save it whole, then tell the page it can switch */
self.addEventListener('message', e => {
  const d = e.data || {}, src = e.source;
  if (d.t === 'kykeep') e.waitUntil(queue(keepWhole).catch(() => null));
  if (d.t === 'kyupd') e.waitUntil(queue(takeNew).then(() => { if (src) src.postMessage({ t: 'kyupd-ok', v: d.v }); }).catch(() => { if (src) src.postMessage({ t: 'kyupd-fail', v: d.v }); }));
});
