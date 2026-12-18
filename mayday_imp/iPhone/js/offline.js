/* Screw Diagrams — bouton « Télécharger hors ligne » (accueil iPhone).
   Télécharge tout le pack listé dans offline-manifest.json dans le cache du navigateur,
   puis le service worker (sw.js) le sert quand le réseau manque. */
(function () {
  const CACHE = 'mayday-screw-offline';
  const CLE_ETAT = 'mayday-offline';
  const zone = document.getElementById('offlineZone');
  if (!zone || !('caches' in window) || !('serviceWorker' in navigator)) { if (zone) zone.hidden = true; return; }

  const css = document.createElement('style');
  css.textContent = `
  .offline-zone{display:flex;justify-content:flex-end;margin:4px 0 32px;padding:0;box-sizing:border-box}
  .offline-btn{display:inline-flex;align-items:center;gap:10px;border:0;border-radius:980px;padding:12px 20px;
    font:600 15px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif;cursor:pointer;
    background:var(--apple-card-bg,#fff);color:var(--apple-text,#1d1d1f);box-shadow:0 4px 18px rgba(0,0,0,.10);
    transition:transform .15s ease, box-shadow .15s ease}
  .offline-btn:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(0,0,0,.14)}
  .offline-btn:active{transform:scale(.97)}
  .offline-btn svg{width:20px;height:20px;flex:none;color:var(--apple-blue,#0071e3)}
  .offline-btn.ok svg{color:var(--apple-green,#34c759)}
  .offline-btn.err svg{color:var(--apple-orange,#ff9500)}
  .offline-btn .tourne{animation:offline-tourne 1s linear infinite}
  @keyframes offline-tourne{to{transform:rotate(360deg)}}
  .offline-btn[disabled]{cursor:default;transform:none}
  .offline-sous{display:block;font-weight:400;font-size:12px;color:var(--apple-text-secondary,#6e6e73);margin-top:2px}
  .offline-barre{height:4px;border-radius:2px;background:rgba(0,0,0,.08);margin-top:6px;overflow:hidden;min-width:180px}
  .offline-barre>span{display:block;height:100%;width:0;background:var(--apple-blue,#0071e3);transition:width .2s}
  `;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'offline-btn';
  zone.appendChild(btn);

  const mo = (o) => (o / 1048576).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' Mo';
  const lireEtat = () => { try { return JSON.parse(localStorage.getItem(CLE_ETAT)) || null; } catch (_) { return null; } };
  const P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const ICONES = {
    'fa-cloud-arrow-down': `<svg viewBox="0 0 24 24" ${P}><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1 0 9.5"/><path d="M12 11v9m-3.5-3.5L12 20l3.5-3.5"/></svg>`,
    'fa-circle-check': `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg>`,
    'fa-arrows-rotate': `<svg viewBox="0 0 24 24" ${P}><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8m0-4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16m0 4v-4h-4"/></svg>`,
    'fa-spinner fa-spin': `<svg class="tourne" viewBox="0 0 24 24" ${P}><path d="M12 3a9 9 0 1 0 9 9"/></svg>`,
    'fa-triangle-exclamation': `<svg viewBox="0 0 24 24" ${P}><path d="M12 4 2.5 20h19z"/><path d="M12 10v4m0 3v.01"/></svg>`,
  };
  function afficher(icone, titre, sous, ok, barre) {
    btn.classList.toggle('ok', !!ok);
    btn.classList.toggle('err', icone === 'fa-triangle-exclamation');
    btn.innerHTML = ICONES[icone] + `<span>${titre}` +
      (sous ? `<span class="offline-sous">${sous}</span>` : '') +
      (barre != null ? `<span class="offline-barre"><span style="width:${barre}%"></span></span>` : '') + `</span>`;
  }
  function cle(url) {
    const u = new URL(url, location.href); let p = u.pathname;
    if (p.endsWith('/index.html')) p = p.slice(0, -10); else if (p.endsWith('.html')) p = p.slice(0, -5);
    else if (p.endsWith('/index')) p = p.slice(0, -5);
    p = p.split('/').map((s) => { try { return encodeURIComponent(decodeURIComponent(s)); } catch (_) { return s; } }).join('/');   // « , » et « %2C » → même clé
    return u.origin + p;
  }

  let manifeste = null;
  async function chargerManifeste() {
    const r = await fetch('offline-manifest.json?t=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' });
    if (!r.ok) throw new Error('manifeste ' + r.status);
    return r.json();
  }

  async function etatInitial() {
    const etat = lireEtat();
    const present = etat && (await caches.has(CACHE));
    if (present && navigator.serviceWorker) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
    try { manifeste = await chargerManifeste(); } catch (_) { manifeste = null; }
    if (present && manifeste && manifeste.version !== etat.version) {
      afficher('fa-arrows-rotate', 'Mettre à jour la version hors ligne', 'Nouveau contenu · ' + mo(manifeste.octets));
    } else if (present) {
      const d = new Date(etat.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      afficher('fa-circle-check', 'Disponible hors ligne', 'Téléchargé le ' + d + ' · ' + mo(etat.octets), true);
    } else {
      afficher('fa-cloud-arrow-down', 'Télécharger hors ligne', manifeste ? 'Tous les modèles · ' + mo(manifeste.octets) : 'Tous les modèles');
    }
  }

  async function telecharger() {
    btn.disabled = true;
    try {
      afficher('fa-spinner fa-spin', 'Préparation…', null, false, 0);
      manifeste = await chargerManifeste();
      await navigator.serviceWorker.register('sw.js', { scope: './' });
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      const cache = await caches.open(CACHE);
      const liste = manifeste.fichiers; let fait = 0, octets = 0, echecs = 0, session = false;
      let i = 0;
      async function ouvrier() {
        while (i < liste.length && !session) {
          const [chemin, taille] = liste[i++];
          try {
            const r = await fetch(chemin, { cache: 'reload', credentials: 'same-origin' });
            if (r.status === 401 || r.status === 403) { session = true; break; }
            if (!r.ok) throw new Error(r.status);
            const corps = await r.blob();
            await cache.put(cle(chemin), new Response(corps, { status: 200, headers: { 'Content-Type': r.headers.get('Content-Type') || '' } }));
          } catch (_) { echecs++; }
          fait++; octets += taille;
          if (fait % 5 === 0 || fait === liste.length) {
            const pc = Math.round(octets / manifeste.octets * 100);
            afficher('fa-spinner fa-spin', 'Téléchargement… ' + pc + ' %', mo(octets) + ' sur ' + mo(manifeste.octets), false, pc);
          }
        }
      }
      await Promise.all(Array.from({ length: 6 }, ouvrier));
      if (session) { afficher('fa-triangle-exclamation', 'Session expirée', 'Recharge la page, reconnecte-toi puis réessaie'); return; }
      if (echecs) { afficher('fa-triangle-exclamation', 'Téléchargement incomplet · Réessayer', echecs + ' fichier(s) manquant(s)'); return; }
      localStorage.setItem(CLE_ETAT, JSON.stringify({ version: manifeste.version, date: Date.now(), octets: manifeste.octets }));
      await etatInitial();
    } catch (e) {
      afficher('fa-triangle-exclamation', 'Échec · Réessayer', navigator.onLine ? 'Erreur : ' + e.message : 'Pas de connexion');
    } finally { btn.disabled = false; }
  }

  btn.addEventListener('click', () => {
    const etat = lireEtat();
    if (btn.classList.contains('ok') && etat) {
      if (!confirm('La version hors ligne est à jour. La retélécharger quand même ?')) return;
    }
    telecharger();
  });
  // Calage dans le coin inférieur droit des cartes de modèle (la grille défile à l'horizontale
  // et sa largeur utile change avec l'écran : on mesure les cartes visibles)
  function aligner() {
    const cartes = [...document.querySelectorAll('.series-card')].map((c) => c.getBoundingClientRect())
      .filter((r) => r.width && r.right <= window.innerWidth + 1 && r.left >= -1);
    if (!cartes.length) return;
    zone.style.paddingRight = zone.style.marginRight = zone.style.transform = '';
    const z = zone.getBoundingClientRect();
    const droite = Math.max(...cartes.map((r) => r.right)), bas = Math.max(...cartes.map((r) => r.bottom));
    const d = Math.round(z.right - droite);
    if (d >= 0) zone.style.paddingRight = d + 'px'; else zone.style.marginRight = d + 'px';
    const ecart = Math.round(z.top - bas - 18);
    if (ecart > 0) zone.style.transform = 'translateY(-' + ecart + 'px)';   // la page est une colonne flex centrée : on remonte visuellement
  }
  window.addEventListener('resize', () => requestAnimationFrame(aligner));
  window.addEventListener('load', aligner);
  setTimeout(aligner, 300); setTimeout(aligner, 1500);   // après l'animation d'entrée des cartes
  etatInitial();
})();
