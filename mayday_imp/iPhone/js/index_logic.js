// iPhone Index Page Logic (chargé par index.html — source unique)
document.addEventListener('DOMContentLoaded', () => {
    const hamburgerBtn = document.getElementById('hamburgerButton');
    const closeMenuBtn = document.getElementById('closeMenu');
    const menu = document.getElementById('hamburgerMenu');
    const overlay = document.getElementById('menuOverlay');

    function toggleMenu() {
        const open = menu.classList.toggle('open');
        overlay.classList.toggle('open', open);
        if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (hamburgerBtn) hamburgerBtn.addEventListener('click', toggleMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', toggleMenu);
    if (overlay) overlay.addEventListener('click', toggleMenu);

    // Dropdown logic for hamburger menu
    document.querySelectorAll('.dropdown-header').forEach(header => {
        header.addEventListener('click', () => {
            const dropdown = header.parentElement;
            dropdown.classList.toggle('open');
        });
    });

    // Submenu toggle logic (global for onclick)
    window.toggleSubmenu = function(event, element) {
        event.preventDefault();
        event.stopPropagation();
        const wrapper = element.closest('.dropdown-item-wrapper');
        const submenu = wrapper.querySelector('.submenu');
        if (submenu) {
            submenu.classList.toggle('open');
        }
    };

    // Accès direct Série → Modèle (téléphone). Source unique : les cartes de la page
    // (titre de série + liens des pastilles, nom complet dans leur aria-label).
    const picker = document.getElementById('modelPicker');
    const selSerie = document.getElementById('pickSerie');
    const selModele = document.getElementById('pickModele');
    if (picker && selSerie && selModele) {
        const series = [...document.querySelectorAll('.series-card[data-serie]')].map(card => ({
            id: card.dataset.serie,
            nom: (card.querySelector('.series-title') || {}).textContent.trim(),
            modeles: [...card.querySelectorAll('a.model-pill[href]')].map(a => ({
                href: a.getAttribute('href'),
                nom: a.getAttribute('aria-label') || a.textContent.trim()
            }))
        })).filter(s => s.nom && s.modeles.length);

        const option = (value, label) => {
            const o = document.createElement('option');
            o.value = value;
            o.textContent = label;
            return o;
        };

        series.forEach(s => selSerie.appendChild(option(s.id, s.nom)));

        function remplirModeles() {
            const s = series.find(x => x.id === selSerie.value);
            selModele.textContent = '';
            selModele.appendChild(option('', s ? 'Choisir…' : 'Série d’abord'));
            if (s) s.modeles.forEach(m => selModele.appendChild(option(m.href, m.nom)));
            selModele.disabled = !s;
        }

        selSerie.addEventListener('change', remplirModeles);
        selModele.addEventListener('change', () => {
            if (selModele.value) window.location.href = selModele.value;
        });
        // Retour arrière (cache de page) : on repart d'un modèle non choisi
        window.addEventListener('pageshow', () => { selModele.value = ''; });

        remplirModeles();
        picker.hidden = false;
    }
});
