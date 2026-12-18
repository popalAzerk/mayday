// Main Application Entry Point
// macData is global
// state, loadSettings, buildFlatMacList are global
// initElements, render are global
// handlers functions are global
// diagnosticsData is global

// Synchronisation serveur (/api/data) : en cas d'échec, message visible dans la
// carte Planning (au lieu de la seule console) ; masqué quand le serveur répond.
window.updateSyncStatus = function (ok) {
    const el = document.getElementById('sync-status');
    if (el) el.hidden = !!ok;
};
window.syncFromServer = function () {
    return window.checkServerStatus().then(online => {
        if (!online) { window.updateSyncStatus(false); return false; }
        return fetch(window.SERVER_URL)
            .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
            .then(data => {
                window.updateSyncStatus(true);
                if (Array.isArray(data) && data.length > 0) {
                    console.log("Sync: Loaded schedule from server");
                    window.state.scheduledRepairs = data;
                    window.render(window.macData);
                }
                return true;
            })
            .catch(e => {
                // Réponse illisible (ex. page HTML au lieu de JSON) : ne pas annoncer
                // ensuite une sauvegarde serveur qui n'aura pas lieu.
                console.error("Sync Error:", e);
                window.isServerAvailable = false;
                window.updateSyncStatus(false);
                return false;
            });
    });
};
window.retrySync = function (btn) {
    if (btn) btn.disabled = true;
    window.syncFromServer().then(ok => {
        if (btn) btn.disabled = false;
        if (ok) window.showToast('Synchronisation rétablie');
    });
};

// Initialize Application
window.init = function () {
    try {
        // Initialize DOM elements
        window.initElements();
    window.setAppMode(window.appMode);
    // Restaurer la sélection courante (mode Genius)
    if (window.appMode === 'genius') {
      try {
        const saved = JSON.parse(localStorage.getItem('mayday-current-repair') || 'null');
        if (saved && saved.modelData) {
          if (saved.validated === undefined) saved.validated = false;
          window.state.currentRepair = saved;
          if (typeof window.renderRepairInfo === 'function') window.renderRepairInfo();
        }
      } catch (e) { /* ignore */ }
    }

        // Load settings from localStorage
        window.loadSettings();

        // Build flat mac list for search
        window.buildFlatMacList(window.macData);

        // Setup event listeners
        window.setupSliderEvents();

        // Check for Auto-Sync Server (état affiché dans la carte Planning)
        window.syncFromServer();

        // Initial render
        window.render(window.macData);

        console.log('Mac Admin Support initialized successfully');
    } catch (error) {
        console.error('Failed to initialize application:', error);
    }
};

// Clavier : les cartes et lignes cliquables (role="button") s'activent avec
// Entrée ou Espace, comme un bouton natif.
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    const el = e.target;
    if (!el || !el.matches || el.matches('button, a, input, select, textarea')) return;
    if (!el.matches('[role="button"]')) return;
    e.preventDefault();
    el.click();
});

// Start the application when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.init);
} else {
    window.init();
}

// Init mode Admin/Genius via l'app (après initElements)
