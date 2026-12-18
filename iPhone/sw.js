/* Screw Diagrams — service worker du mode hors ligne.
   Pages HTML : réseau d’abord (contenu toujours frais), copie locale si le réseau
   ne répond pas en 4 s ou s’il est coupé.
   Assets du pack (css, js, images, fonts, json) : copie locale d’abord (réponse
   instantanée) + rafraîchissement en arrière-plan. Les clés excluent ?v= : à chaque
   version nouvelle, la copie locale est remplacée dès la revalidation finie.
   Les fichiers sont téléchargés par js/offline.js. */
const CACHE = 'mayday-screw-offline';
const DELAI = 4000;
const STATIQUE = /\.(css|js|png|svg|webp|jpe?g|gif|woff2?|ttf|json)$/i;


// Préchargement par modèle : la page guide demande au SW de mettre au chaud
// les fichiers de CETTE page dans le cache hors ligne (mêmes clés que le fetch).
self.addEventListener('message', (e) => {
  const d = e.data;
  if (!d || d.type !== 'precache' || !Array.isArray(d.urls)) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    let ok = 0;
    for (const u of d.urls) {
      if (new URL(u).origin !== self.location.origin) continue;
      try {
        const r = await fetch(u, { cache: 'no-store' });
        if (r.ok) { await cache.put(cle(u), r); ok += 1; }
      } catch (_) {}
    }
    if (e.ports && e.ports[0]) e.ports[0].postMessage({ precache: ok });
  })());
});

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
  const cleReq = cle(req.url);
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const local = await cache.match(cleReq);

    const refresh = fetch(req).then(async (r) => {
      if (r.ok && r.status === 200 && !r.redirected) cache.put(cleReq, r.clone()).catch(() => {});
      return r;
    }).catch(() => null);

    if (local && STATIQUE.test(u.pathname)) {
      refresh;                                              // revalidation silencieuse en arrière-plan
      return local;                                         // réponse instantanée
    }

    const minuterie = new Promise((ok) => setTimeout(() => ok(null), DELAI));
    try {
      const r = await Promise.race([refresh, minuterie]);
      if (r && (r.ok || r.status === 401 || r.type === 'opaqueredirect')) return r;
      if (local) return local;                              // réseau lent ou en erreur : copie locale
      return fetch(req);                                    // pas de copie locale : comportement normal
    } catch (_) {
      if (local) return local;                              // hors ligne
      return fetch(req);
    }
  })());
});
