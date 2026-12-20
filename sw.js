// Service worker : met l'application en cache pour qu'elle fonctionne hors ligne.
// À chaque mise à jour des fichiers, augmenter VERSION (et APP_VERSION dans index.html).
const VERSION = 'solfege-v25';
const FILES = ['./', 'index.html', 'theorie.js', 'melodies.js', 'rythme.js', 'cours.js', 'micro.js', 'manifest.json',
  'fonts/noto-music.woff2', 'fonts/figtree-400.woff2', 'fonts/figtree-600.woff2', 'fonts/figtree-800.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  // cache: 'reload' contourne le cache HTTP du navigateur : on copie bien les fichiers neufs.
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // La page elle-même : réseau d'abord (version la plus récente), cache si hors ligne.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 4000);
        const r = await fetch(req, {cache: 'no-cache', signal: ctrl.signal});
        clearTimeout(t);
        if (r.ok) c.put('./', r.clone());
        return r;
      } catch (err) {
        return (await c.match('./')) || (await c.match('index.html')) || Response.error();
      }
    })());
    return;
  }
  // Polices, icônes… : cache d'abord (ils changent rarement et la version du cache les renouvelle).
  e.respondWith(caches.open(VERSION).then(async c =>
    (await c.match(req, {ignoreSearch: true})) ||
    fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })));
});
