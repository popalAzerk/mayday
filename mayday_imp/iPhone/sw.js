/* Screw Diagrams — service worker du mode hors ligne.
   Réseau d'abord (contenu toujours frais quand on est connecté), copie locale si le réseau
   ne répond pas en 4 s ou s'il est coupé. Les fichiers sont téléchargés par js/offline.js. */
const CACHE = 'mayday-screw-offline';
const DELAI = 4000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Clé normalisée : sans ?v=, sans .html, /index → /  (Cloudflare Pages redirige *.html vers l'URL nue)
function cle(url) {
  const u = new URL(url);
  let p = u.pathname;
  if (p.endsWith('/index.html')) p = p.slice(0, -10);
  else if (p.endsWith('.html')) p = p.slice(0, -5);
  else if (p.endsWith('/index')) p = p.slice(0, -5);
  p = p.split('/').map((s) => { try { return encodeURIComponent(decodeURIComponent(s)); } catch (_) { return s; } }).join('/');   // « , » et « %2C » → même clé
  return u.origin + p;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;           // photos Apple : réseau seul
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const local = await cache.match(cle(req.url));
    if (!local) return fetch(req);                          // hors du pack : comportement normal
    const reseau = fetch(req).then(async (r) => {
      if (r.ok && r.status === 200 && !r.redirected) cache.put(cle(req.url), r.clone()).catch(() => {});
      return r;
    });
    const minuterie = new Promise((ok) => setTimeout(() => ok(null), DELAI));
    try {
      const r = await Promise.race([reseau, minuterie]);
      if (r && (r.ok || r.status === 401 || r.type === 'opaqueredirect')) return r;
      return local;                                         // réseau lent ou en erreur : copie locale
    } catch (_) {
      return local;                                         // hors ligne
    }
  })());
});
