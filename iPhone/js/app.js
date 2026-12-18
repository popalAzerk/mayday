// Global DOM Elements (found after DOMContentLoaded)
let repairToggleBtn, repairRow, overlayButtonsGlobal, repairBackBtn;
let currentIndex = 0;
let currentRotation = 0;
let images = [];
let imageTitles = [];
let componentOverrideTitle = null;
let repairParts = [];
let repairPartIndex = 0;

document.addEventListener('DOMContentLoaded', () => {
    // Synchronize local data from injected window properties
    images = window.injectedImages || [];
    imageTitles = window.injectedTitles || [];
    // Boutons de pièce du schéma : la clé technique anglaise (celle de
    // selectRepairPart) passe dans data-key ; le libellé visible et le nom lu par
    // VoiceOver suivent la langue des cartes (français par défaut).
    initBoutonsPieces();
    repairParts = Array.from(document.querySelectorAll('.repair-btn'))
        .map(b => b.dataset.key || b.getAttribute('aria-label')).filter(Boolean);
    
    repairToggleBtn = document.getElementById('repair-toggle-btn');
    repairRow = document.getElementById('repairRow');
    overlayButtonsGlobal = document.querySelector('.overlay-buttons');
    repairBackBtn = document.getElementById('repairBackBtn');

    if (repairToggleBtn && repairRow) {
        repairToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = repairRow.classList.contains('active');
            closeAllToolRows();
            if (!isOpen) {
                repairRow.classList.add('active');
                if (overlayButtonsGlobal) overlayButtonsGlobal.classList.add('repair-mode');
            } else {
                if (overlayButtonsGlobal) overlayButtonsGlobal.classList.remove('repair-mode');
            }
        });
    }

    if (repairBackBtn) {
        repairBackBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (repairRow) repairRow.classList.remove('active');
            if (overlayButtonsGlobal) overlayButtonsGlobal.classList.remove('repair-mode');
            const prereq = document.getElementById('prereq-container');
            if (prereq) prereq.style.display = 'none';
        });
    }

    // Tools Toggle
    const toolsBtn = document.getElementById('toolsBtn');
    const toolsRow = document.getElementById('toolsRow');
    const toolsBackBtn = document.getElementById('toolsBackBtn');
    if (toolsBtn && toolsRow) {
        toolsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = toolsRow.classList.contains('active');
            closeAllToolRows();
            if (!isOpen) {
                toolsRow.classList.add('active');
                if (overlayButtonsGlobal) overlayButtonsGlobal.classList.add('tools-mode');
            }
        });
    }
    if (toolsBackBtn) {
        toolsBackBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (toolsRow) toolsRow.classList.remove('active');
            if (overlayButtonsGlobal) overlayButtonsGlobal.classList.remove('tools-mode');
        });
    }

    // Screw Types Toggle
    const screwsBtn = document.getElementById('screwsBtn');
    const screwTypesRow = document.getElementById('screwTypesRow');
    const screwTypesBackBtn = document.getElementById('screwTypesBackBtn');
    if (screwsBtn && screwTypesRow) {
        screwsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeAllToolRows();
            screwTypesRow.classList.add('active');
            if (overlayButtonsGlobal) overlayButtonsGlobal.classList.add('screws-mode');
        });
    }
    if (screwTypesBackBtn) {
        screwTypesBackBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (screwTypesRow) screwTypesRow.classList.remove('active');
            if (overlayButtonsGlobal) overlayButtonsGlobal.classList.remove('screws-mode');
            if (toolsRow) toolsRow.classList.add('active');
            if (overlayButtonsGlobal) overlayButtonsGlobal.classList.add('tools-mode');
        });
    }

    // Screwdriver Torques Toggle
    const screwdriversBtn = document.getElementById('screwdriversBtn');
    const screwdriverTypesRow = document.getElementById('screwdriverTypesRow');
    const screwdriverTypesBackBtn = document.getElementById('screwdriverTypesBackBtn');
    if (screwdriversBtn && screwdriverTypesRow) {
        screwdriversBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeAllToolRows();
            screwdriverTypesRow.classList.add('active');
            if (overlayButtonsGlobal) overlayButtonsGlobal.classList.add('screws-mode');
        });
    }
    if (screwdriverTypesBackBtn) {
        screwdriverTypesBackBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (screwdriverTypesRow) screwdriverTypesRow.classList.remove('active');
            if (overlayButtonsGlobal) overlayButtonsGlobal.classList.remove('screws-mode');
            if (toolsRow) toolsRow.classList.add('active');
            if (overlayButtonsGlobal) overlayButtonsGlobal.classList.add('tools-mode');
        });
    }

    // Plateau button initialization
    const plateauBtn = document.querySelector('.icon-custom[data-plateau]');
    const plateauModal = document.getElementById('plateauModal');
    const plateauImage = document.getElementById('plateauImage');
    const closePlateauBtn = document.getElementById('closePlateau');

    if (plateauBtn) {
        const plateauSrc = plateauBtn.getAttribute('data-plateau');
        if (plateauSrc) {
            plateauBtn.classList.add('has-plateau');

            plateauBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (plateauModal && plateauImage) {
                    plateauImage.src = plateauSrc;
                    plateauModal.classList.add('active');
                }
            });
        }
    }

    if (closePlateauBtn && plateauModal) {
        closePlateauBtn.addEventListener('click', () => {
            plateauModal.classList.remove('active');
            if (plateauImage) plateauImage.src = '';
        });
    }

    if (plateauModal) {
        plateauModal.addEventListener('click', (e) => {
            if (e.target === plateauModal) {
                plateauModal.classList.remove('active');
                if (plateauImage) plateauImage.src = '';
            }
        });
    }

    // Initialize Notes Modal logic
    const notesModal = document.getElementById('notesModal');
    const closeNotesBtn = document.getElementById('closeNotesModal');
    if (closeNotesBtn && notesModal) {
        closeNotesBtn.addEventListener('click', closeNotesModal);
    }

    // Menu des modèles : fermé = inerte (ni tabulable ni lu par VoiceOver)
    const hamburgerButton = document.getElementById('hamburgerButton');
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const menuOverlay = document.getElementById('menuOverlay');
    const closeMenuButton = document.getElementById('closeMenu');

    if (hamburgerMenu) definirMenuModeles(hamburgerMenu.classList.contains('open'), false);
    if (hamburgerButton && hamburgerMenu) {
        hamburgerButton.addEventListener('click', () => definirMenuModeles(true, true));
    }
    if (closeMenuButton) {
        closeMenuButton.addEventListener('click', () => definirMenuModeles(false, true));
    }
    if (menuOverlay) {
        menuOverlay.addEventListener('click', () => definirMenuModeles(false, true));
    }

    initAccessibiliteEntete();

    // Language button initial state - sync UI with currentLanguage
    setLanguage(currentLanguage);

    // Notes button (open)
    const noteBtn = document.querySelector('.icon-note');
    if (noteBtn) noteBtn.addEventListener('click', openNotesModal);

    // Notes combinées (mode +) — la carte « + » est créée par
    // generateNotesCards et se câble via plusCard.onclick
    const combineCopyBtn = document.getElementById('combineCopy');
    if (combineCopyBtn) combineCopyBtn.addEventListener('click', copyCombinedNote);
    const combineClearBtn = document.getElementById('combineClear');
    if (combineClearBtn) combineClearBtn.addEventListener('click', () => {
        combineSelection = [];
        updateCombineUI();
        generateNotesCards();
    });

    // Title click to return to grid
    const mainTitle = document.querySelector('.title');
    if (mainTitle) {
        mainTitle.addEventListener('click', () => {
            const componentGrid = document.getElementById('componentGrid');
            const hasGrid = componentGrid && componentGrid.children.length > 0 &&
                          !componentGrid.innerHTML.includes('COMPONENT_GRID_PLACEHOLDER');
            if (hasGrid) {
                try{history.pushState(null, '', window.location.pathname + window.location.search)}catch(e){}
                switchView('grid');
            }
        });
    }

    // Initialize state on load
    handleHashChange();
});

let activePrereqPart = null;

function showPrereqPopover(prereqs, event) {
    if (event) event.stopPropagation();
    // Le badge « N Prérequis » de la vue Guide a sa propre bulle (#prereq-popover,
    // hors du schéma masqué en vue Guide) ; repli sur l'encart du schéma.
    const depuisGuide = !!(event && event.target && event.target.closest && event.target.closest('#guidePrereqBadge'));
    const popover = (depuisGuide && document.getElementById('prereq-popover')) || document.getElementById('prereq-container');
    if (!popover) return;

    // Use absolute positioning for the guide popover
    if (depuisGuide) {
        const rect = event.target.closest('#guidePrereqBadge').getBoundingClientRect();
        const largeur = Math.min(240, window.innerWidth - 16);
        popover.style.display = 'flex';
        popover.style.position = 'fixed';
        popover.style.transform = 'none';
        popover.style.left = Math.max(8, Math.min(rect.left - 100, window.innerWidth - largeur - 8)) + 'px';
        popover.style.top = (rect.bottom + 10) + 'px';
        popover.style.bottom = 'auto';
        popover.style.width = largeur + 'px';
    } else {
        popover.style.display = 'flex';
        popover.style.position = 'absolute';
    }

    let html = '<div class="prereq-title">Prérequis</div>';
    prereqs.forEach(req => {
        html += puceComposant(req);
    });
    popover.innerHTML = html;
}

function selectRepairPart(partName) {
    const prereqContainer = document.getElementById('prereq-container');
    const diagramSection = document.getElementById('diagramSection');

    // 1. Navigation Logic (restore linking) - Use live window properties
    const imagesArray = window.injectedImages || [];
    const titlesArray = window.injectedTitles || [];

    if (imagesArray.length > 0 && titlesArray.length > 0) {
        // Find matching diagram index
        let targetIndex = titlesArray.findIndex(title =>
            title.toLowerCase() === partName.toLowerCase() ||
            title.toLowerCase().includes(partName.toLowerCase()) ||
            partName.toLowerCase().includes(title.toLowerCase())
        );

        // Fallback for security screws
        const securityKeywords = ['pentalobe', 'torx', 'vis', 'screw', 'security', 'minuit', 'stellaire', 'sidéral', 'pacifique', 'titane', 'argent', 'bleu', 'orange', 'mauve', 'jaune', 'vert'];
        if (targetIndex === -1 && securityKeywords.some(kw => partName.toLowerCase().includes(kw))) {
            targetIndex = titlesArray.findIndex(title => title.toLowerCase() === 'enclosure' || title.toLowerCase().includes('enclosure'));
        }

        if (targetIndex !== -1) {
            // Navigate directly (same pattern as component card clicks)
            currentIndex = targetIndex;
            try{history.pushState(null, '', '#img=' + targetIndex)}catch(e){}
            switchView('diagram');
        }
    }

    // 2. Prerequisites Toggle Logic
    if (!prereqContainer) return;

    // Toggle off if clicking the same part
    if (activePrereqPart === partName && prereqContainer.style.display === 'flex') {
        prereqContainer.style.display = 'none';
        activePrereqPart = null;
        return;
    }

    activePrereqPart = partName; // Set new active part
    prereqContainer.innerHTML = '';

    // Check both injected and local data
    const localPartData = window.repairDependencyData || {};
    const partInfo = localPartData[partName];
    
    if (!partInfo) {
        // If no info, just close the container
        prereqContainer.style.display = 'none';
        return;
    }

    const reqs = partInfo.prerequisites || [];

    if (reqs.length === 0) {
        let html = `<span class="prereq-message">Aucun prérequis.</span>`;
        if (partInfo.note) {
            html += `<div style="width: 100%; height: 8px;"></div><span class="prereq-message" style="font-weight: 400; font-size: 13px; color: #555;">${partInfo.note}</span>`;
        }
        prereqContainer.innerHTML = html;
    } else {
        let html = '<div class="prereq-title">Prérequis (Retirer d\'abord)</div> ';
        reqs.forEach(req => {
            html += puceComposant(req);
        });
        if (partInfo.note) {
            html += `<div style="width: 100%; height: 8px;"></div><div class="prereq-title">Note</div><span class="prereq-message" style="font-weight: 400; font-size: 13px; color: #555;">${partInfo.note}</span>`;
        }
        prereqContainer.innerHTML = html;
    }

    prereqContainer.style.display = 'flex';
}

// Map component names to bilingual repair data
const repairData = {
    'Display': {
        en: `- Display replaced\nDisplay added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nPost Repair diags\nCamera diags\n  : 20 mins left`,
        fr: `- Écran remplacé\nÉcran ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags post-réparation\nDiags caméra\n  : 20 min restantes`
    },
    'Back Glass': {
        en: `- Back Glass replaced\nBack Glass added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nPost Repair diags\nCamera diags\n  : 20 mins left`,
        fr: `- Vitre arrière remplacée\nVitre arrière ajoutée aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags post-réparation\nDiags caméra\n  : 20 min restantes`
    },
    'Battery': {
        en: `- Battery replaced\nBattery added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nPost Repair diags\n  : 20 mins left`,
        fr: `- Batterie remplacée\nBatterie ajoutée aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags post-réparation\n  : 20 min restantes`
    },
    'Rear Camera': {
        en: `- Rear Camera replaced\nCamera added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nPost Repair diags\nCamera diags\n  : 20 mins left`,
        fr: `- Caméra arrière remplacée\nCaméra ajoutée aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags post-réparation\nDiags caméra\n  : 20 min restantes`
    },
    'TrueDepth Camera': {
        en: `- TrueDepth Camera replaced\nCamera added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nPost Repair diags\nCamera diags\n  : 20 mins left`,
        fr: `- Caméra TrueDepth remplacée\nCaméra ajoutée aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags post-réparation\nDiags caméra\n  : 20 min restantes`
    },
    'Top Speaker': {
        en: `- Top Speaker replaced\nSpeaker added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nPost Repair diags\nAudio Diags\n  : 20 mins left`,
        fr: `- Haut-parleur supérieur remplacé\nHaut-parleur ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags post-réparation\nDiags audio\n  : 20 min restantes`
    },
    'Bottom Speaker': {
        en: `- Bottom Speaker replaced\nSpeaker added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nPost Repair diags\nAudio Diags\n  : 20 mins left`,
        fr: `- Haut-parleur inférieur remplacé\nHaut-parleur ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags post-réparation\nDiags audio\n  : 20 min restantes`
    },
    'Taptic Engine': {
        en: `- Taptic Engine replaced\nTaptic Engine added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nPost Repair diags\n  : 20 mins left`,
        fr: `- Taptic Engine remplacé\nTaptic Engine ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags post-réparation\n  : 20 min restantes`
    },
    'Main Microphone': {
        en: `- Main Microphone replaced\nMicro added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nAudio Diags\nPost Repair diags\n  : 20 mins left`,
        fr: `- Micro principal remplacé\nMicro ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags audio\nDiags post-réparation\n  : 20 min restantes`
    },
    'Logic Board': {
        en: `- Logic board replaced\nLogic board added to parts used\nAST2: System Configuration REQUIRED - one session, one attempt\nAn interruption forces the device to prompt for support assistance\n\nTest Needed\nConfiguration system\nPost Repair diags\n  : 40 mins left`,
        fr: `- Carte logique remplacée\nCarte logique ajoutée aux pièces utilisées\nAST2 : Configuration système OBLIGATOIRE - une session, une seule tentative\nUne interruption fait afficher au device un renvoi vers le support\n\nTest Requis\nConfiguration système\nDiags post-réparation\n  : 40 min restantes`
    },
    'Rear System': {
        en: `- Rear System replaced\nRear System added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\nSystem restore for configuration preparation in progress\n\nTest Needed\nConfiguration system\nPost Repair diags\n  : 40 mins left`,
        fr: `- Système arrière remplacé\nSystème ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\nRestauration du système pour la préparation de la configuration du système en cours\n\nTest Requis\nConfiguration système\nDiags post-réparation\n  : 40 min restantes`
    },
    'Enclosure': {
        en: `- Enclosure replaced\nEnclosure added to parts used\nAll parts transferred, adhesive renewed\nDevice closed and pressed\nAST2: check System Configuration\n\nTest Needed\nPost Repair diags\n  : 45 mins left`,
        fr: `- Châssis remplacé\nChâssis ajouté aux pièces utilisées\nToutes les pièces transférées, adhésif renouvelé\nAppareil fermé et pressé\nAST2 : contrôle de la Configuration système\n\nTest Requis\nDiags post-réparation\n  : 45 min restantes`
    },
    'Mid System': {
        en: `- Mid System replaced\nMid System added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\nSystem restore for configuration preparation in progress\n\nTest Needed\nConfiguration system\nPost Repair diags\n  : 40 mins left`,
        fr: `- Système central remplacé\nSystème central ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\nRestauration du système pour la préparation de la configuration du système en cours\n\nTest Requis\nConfiguration système\nDiags post-réparation\n  : 40 min restantes`
    },
    'Post Diags OK': {
        en: `Post-Repair Diagnostics: PASSED\nAll functional tests successful\nSystem Configuration complete\nDevice ready for customer pickup.`,
        fr: `Diagnostics post-réparation : RÉUSSIS\nTous les tests fonctionnels ont réussi\nConfiguration système terminée\nAppareil prêt pour le client.`
    },
    'Post Diags Failed': {
        en: `Post-Repair Diagnostics: FAILED\nIssue detected during final testing\nFurther isolation required\nEscalating to lead technician.`,
        fr: `Diagnostics post-réparation : ÉCHEC\nProblème détecté lors des tests finaux\nIsolation supplémentaire requise\nEscalade vers le technicien référent.`
    },
    'Outer Display': {
        en: `- Outer display replaced
Outer display added to parts used
New adhesive applied, display pressed
Device closed and pressed

Test Needed
Post Repair diags
Camera diags
  : 20 mins left`,
        fr: `- Écran externe remplacé
Écran externe ajouté aux pièces utilisées
Nouvel adhésif posé, écran pressé
Appareil fermé et pressé

Test Requis
Diags post-réparation
Diags caméra
  : 20 min restantes`
    },
    'Inner Display': {
        en: `- Inner display replaced
Inner display added to parts used
Hinge freed of residual adhesive
New adhesive applied, display pressed

Test Needed
Post Repair diags
Display and touch diags
  : 25 mins left`,
        fr: `- Écran interne remplacé
Écran interne ajouté aux pièces utilisées
Charnière nettoyée de tout adhésif
Nouvel adhésif posé, écran pressé

Test Requis
Diags post-réparation
Diags écran et tactile
  : 25 min restantes`
    },
    'Inner Display Assembly': {
        en: `- Inner display assembly replaced
Assembly added to parts used
Hinge checked for play
Device closed and pressed

Test Needed
Post Repair diags
Display and touch diags
  : 30 mins left`,
        fr: `- Ensemble écran interne remplacé
Ensemble ajouté aux pièces utilisées
Jeu de charnière contrôlé
Appareil fermé et pressé

Test Requis
Diags post-réparation
Diags écran et tactile
  : 30 min restantes`
    },
    'Battery 1': {
        en: `- Battery 1 replaced\nBattery 1 added to parts used\nBattery 2 state checked\nAST2: MRI, battery diagnostics and battery health\n\nTest Needed\nPost Repair diags\nBattery diags\n  : 20 mins left`,
        fr: `- Batterie 1 remplacée\nBatterie 1 ajoutée aux pièces utilisées\nÉtat de la batterie 2 contrôlé\nAST2 : MRI, diagnostics batterie et état de santé\n\nTest Requis\nDiags post-réparation\nDiags batterie\n  : 20 min restantes`
    },
    'Battery 2': {
        en: `- Battery 2 replaced\nBattery 2 added to parts used\nBattery 1 state checked\nAST2: MRI, battery diagnostics and battery health\n\nTest Needed\nPost Repair diags\nBattery diags\n  : 20 mins left`,
        fr: `- Batterie 2 remplacée\nBatterie 2 ajoutée aux pièces utilisées\nÉtat de la batterie 1 contrôlé\nAST2 : MRI, diagnostics batterie et état de santé\n\nTest Requis\nDiags post-réparation\nDiags batterie\n  : 20 min restantes`
    },
    'Camera': {
        en: `- Camera replaced\nCamera added to parts used\nAST2: run MRI, then the camera diagnostics\n\nTest Needed\nPost Repair diags\nCamera diags\n  : 15 mins left`,
        fr: `- Appareil photo remplacé\nAppareil photo ajouté aux pièces utilisées\nAST2 : MRI, puis les diagnostics caméra\n\nTest Requis\nDiags post-réparation\nDiags caméra\n  : 15 min restantes`
    },
    'FaceTime Camera': {
        en: `- FaceTime camera replaced
Camera added to parts used
Connector seated, no cable pinched

Test Needed
Post Repair diags
Camera diags
  : 15 mins left`,
        fr: `- Caméra avant interne remplacée
Caméra ajoutée aux pièces utilisées
Connecteur enclenché, aucun câble pincé

Test Requis
Diags post-réparation
Diags caméra
  : 15 min restantes`
    },
    'Outer Front Camera': {
        en: `- Outer front camera replaced
Camera added to parts used
Cover glass cleaned before closing

Test Needed
Post Repair diags
Camera diags
  : 10 mins left`,
        fr: `- Caméra avant externe remplacée
Caméra ajoutée aux pièces utilisées
Verre de protection nettoyé avant fermeture

Test Requis
Diags post-réparation
Diags caméra
  : 10 min restantes`
    },
    'Input Output Board': {
        en: `- I/O board replaced\nI/O board added to parts used\nAST2: System Configuration REQUIRED - one session, one attempt\nAn interruption forces the device to prompt for support assistance\n\nTest Needed\nConfiguration system\nPost Repair diags\n  : 30 mins left`,
        fr: `- Carte entrées-sorties remplacée\nCarte E/S ajoutée aux pièces utilisées\nAST2 : Configuration système OBLIGATOIRE - une session, une seule tentative\nUne interruption fait afficher au device un renvoi vers le support\n\nTest Requis\nConfiguration système\nDiags post-réparation\n  : 30 min restantes`
    },
    'USB C Connector': {
        en: `- USB-C connector replaced
Connector added to parts used
Port cleared of debris

Test Needed
Post Repair diags
Charging and data diags
  : 10 mins left`,
        fr: `- Connecteur USB-C remplacé
Connecteur ajouté aux pièces utilisées
Port nettoyé de tout débris

Test Requis
Diags post-réparation
Diags charge et données
  : 10 min restantes`
    },
    'Touch ID Control Buttons': {
        en: `- Touch ID and camera control buttons replaced
Buttons added to parts used
Touch ID pairing checked

Test Needed
Post Repair diags
Touch ID diags
  : 15 mins left`,
        fr: `- Boutons Touch ID et appareil photo remplacés
Boutons ajoutés aux pièces utilisées
Appairage Touch ID vérifié

Test Requis
Diags post-réparation
Diags Touch ID
  : 15 min restantes`
    },
    'Volume Buttons': {
        en: `- Volume buttons replaced
Buttons added to parts used
Button travel checked

Test Needed
Post Repair diags
Button diags
  : 10 mins left`,
        fr: `- Boutons de volume remplacés
Boutons ajoutés aux pièces utilisées
Course des boutons contrôlée

Test Requis
Diags post-réparation
Diags boutons
  : 10 min restantes`
    },
    'Cover Layer': {
        en: `- Cover layer replaced
Cover layer added to parts used
Surface cleaned before fitting

Test Needed
Visual inspection
  : 10 mins left`,
        fr: `- Couche de protection remplacée
Couche de protection ajoutée aux pièces utilisées
Surface nettoyée avant pose

Test Requis
Inspection visuelle
  : 10 min restantes`
    },
    'Rear System Module': {
        en: `- Rear System Module replaced\nRear System Module added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\nSystem restore for configuration preparation in progress\n\nTest Needed\nConfiguration system\nPost Repair diags\n  : 40 mins left`,
        fr: `- Module système arrière remplacé\nModule ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\nRestauration du système pour la préparation de la configuration du système en cours\n\nTest Requis\nConfiguration système\nDiags post-réparation\n  : 40 min restantes`
    },
    'Mid System Module': {
        en: `- Mid System Module replaced\nMid System Module added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\nSystem restore for configuration preparation in progress\n\nTest Needed\nConfiguration system\nPost Repair diags\n  : 40 mins left`,
        fr: `- Module système central remplacé\nModule ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\nRestauration du système pour la préparation de la configuration du système en cours\n\nTest Requis\nConfiguration système\nDiags post-réparation\n  : 40 min restantes`
    },
    'Main Mic': {
        en: `- Main Mic replaced\nMic added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nAudio Diags\nPost Repair diags\n  : 20 mins left`,
        fr: `- Micro principal remplacé\nMicro ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags audio\nDiags post-réparation\n  : 20 min restantes`
    },
    'Aux Mic': {
        en: `- Aux Mic replaced\nMic added to parts used\nNew adhesive pressed\nDevice closed and pressed\nScrewed security screws\n\nTest Needed\nConfiguration system\nAudio Diags\nPost Repair diags\n  : 20 mins left`,
        fr: `- Micro auxiliaire remplacé\nMicro ajouté aux pièces utilisées\nNouvel adhésif posé\nAppareil fermé et pressé\nVis de sécurité vissées\n\nTest Requis\nConfiguration système\nDiags audio\nDiags post-réparation\n  : 20 min restantes`
    },
};


const translations = {
    en: {
        modalTitle: 'Repair Notes',
        noNotes: 'No notes available.',
        copyToast: 'Copied to clipboard!',
        combineCardLabel: 'Combined note',
        combineBar: 'Combined mode: select <span class="combine-count" id="combineCount">0</span>/3 parts',
        combineCopy: 'Copy combined note',
        combineClear: 'Clear',
        combineLimit: 'Maximum 3 parts',
        combineTitle: 'The browser blocked the combined note'
    },
    fr: {
        modalTitle: 'Notes de Réparation',
        noNotes: 'Aucune note disponible.',
        copyToast: 'Copié dans le presse-papier!',
                combineCardLabel: 'Note combinée',
combineBar: 'Mode combiné : sélectionne <span class="combine-count" id="combineCount">0</span>/3 pièces',
        combineCopy: 'Copier la note combinée',
        combineClear: 'Effacer',
        combineLimit: 'Maximum 3 pièces',
        combineLimitMsg: 'Maximum 3 pièces',
        combineTitle: 'Note combinée'
    }
};

let currentLanguage = localStorage.getItem('notesLanguage') || 'fr';

function setLanguage(lang, event) {
    if (event) event.stopPropagation();
    currentLanguage = lang;
    localStorage.setItem('notesLanguage', lang);
    
    // Update button states
    document.querySelectorAll('.lang-btn').forEach(btn => {
        const actif = btn.id === (lang === 'en' ? 'langBtnEn' : 'langBtnFr');
        btn.classList.toggle('active', actif);
        btn.setAttribute('aria-pressed', String(actif));
    });
    
    // Update modal title
    const titleEl = document.querySelector('.notes-modal-title');
    if (titleEl && translations[lang]) titleEl.textContent = translations[lang].modalTitle;
    
    // Update disclaimer if needed (optional, but good for consistency)
    const disclaimer = document.querySelector('.notes-disclaimer strong');
    if (disclaimer) disclaimer.textContent = lang === 'en' ? 'Note: ' : 'Note : ';
    
    if (document.getElementById('notesModal').classList.contains('active')) {
        generateNotesCards();
        updateCombineUI();
        const combineCopyBtn = document.getElementById('combineCopy');
        if (combineCopyBtn) {
            const tr = (typeof translations !== 'undefined' ? translations[currentLanguage] : null) || {};
            combineCopyBtn.textContent = tr.combineCopy || combineCopyBtn.textContent;
        }
        const combineClearBtn = document.getElementById('combineClear');
        if (combineClearBtn) {
            const tr = (typeof translations !== 'undefined' ? translations[currentLanguage] : null) || {};
            combineClearBtn.textContent = tr.combineClear || combineClearBtn.textContent;
        }
        generateNotesCards();
    }
}

// Vitre arrière : icône rouge propre au Duo, ancienne icône sur tous les autres modèles.
const estPageDuo = /iphone_duo/i.test(window.location.pathname);

const getSquareIconPath = (path) => {
    const isGuide = window.location.pathname.includes('/guides/');
    return (isGuide ? '../' : '') + 'icons_repair/square/' + path;
};

// Large icons for overlay/main buttons (icons_repair/ root, not square/)
const getIconPath = (path) => {
    const isGuide = window.location.pathname.includes('/guides/');
    return (isGuide ? '../' : '') + 'icons_repair/' + path;
};

// Springboard icons — square format (icons_repair/square/)
const componentIcons = {
    'Display': getSquareIconPath('Display.svg'),
    'Back Glass': getSquareIconPath(estPageDuo ? 'Back_Glass.png?v=5' : 'Back_Glass.svg'),
    'Battery': getSquareIconPath('Battery.svg'),
    'Camera': getSquareIconPath('Camera.svg'),
    'Rear Camera': getSquareIconPath('Camera.svg'),
    'TrueDepth Camera': getSquareIconPath('True_Depth.svg'),
    'True Depth': getSquareIconPath('True_Depth.svg'),
    'Top Speaker': getSquareIconPath('Top_Speaker.svg'),
    'Bottom Speaker': getSquareIconPath('Bottom_Speaker.svg'),
    'Speaker': getSquareIconPath('Top_Speaker.svg'),
    'Taptic Engine': getSquareIconPath('Taptic_Engine.svg'),
    'Main Microphone': getSquareIconPath('Main_microphone.svg'),
    'Main Mic': getSquareIconPath('Main_microphone.svg'),
    'Aux Mic': getSquareIconPath('Main_microphone.svg'),
    'Logic Board': getSquareIconPath('Logic_Board.svg'),
    'Enclosure': getSquareIconPath('enclosure.svg'),
    'Rear System': getSquareIconPath('Rear_system.svg'),
    'Rear System Module': getSquareIconPath('Rear_system.svg'),
    'Mid System': getSquareIconPath('Mid_system.svg'),
    'Mid System Module': getSquareIconPath('Mid_system.svg'),
    'Post Diags OK': getIconPath('Post_Diags_OK.svg'),
    'Post Diags Failed': getIconPath('Post_Diags_Failed.svg'),
    'pSIM': getSquareIconPath('enclosure.svg'),
    'Outer Display': getSquareIconPath('Outer_Display.png?v=5'),
    'Inner Display': getSquareIconPath('Inner_Display.png?v=5'),
    'Inner Display Assembly': getSquareIconPath('Inner_Display_Assembly.png?v=11'),
    'Battery 1': getSquareIconPath('Battery_1.png?v=5'),
    'Battery 2': getSquareIconPath('Battery_2.png?v=6'),
    'FaceTime Camera': getSquareIconPath('FaceTime_Camera.png?v=5'),
    'Outer Front Camera': getSquareIconPath('Outer_Front_Camera.png?v=5'),
    'Input Output Board': getSquareIconPath('Input_Output_Board.png?v=5'),
    'USB C Connector': getSquareIconPath('USB_C.png?v=5'),
    'Touch ID Control Buttons': getSquareIconPath('Touch_ID.png?v=5'),
    'Volume Buttons': getSquareIconPath('Volume_Buttons.png?v=5'),
    'Cover Layer': getSquareIconPath('Cover_Layer.png?v=7')
};

// Large icons for overlay/main buttons (icons_repair/ root — full-size SVGs)
const componentIconsLarge = {
    'Display': getIconPath('Display.svg'),
    'Back Glass': estPageDuo ? getSquareIconPath('Back_Glass_round.png?v=1') : getIconPath('Back_Glass.svg'),
    'Battery': getIconPath('Battery.svg'),
    'Camera': getIconPath('Camera.svg'),
    'Rear Camera': getIconPath('Camera.svg'),
    'TrueDepth Camera': getIconPath('True_Depth.svg'),
    'True Depth': getIconPath('True_Depth.svg'),
    'Top Speaker': getIconPath('Top_Speaker.svg'),
    'Bottom Speaker': getIconPath('Bottom_Speaker.svg'),
    'Speaker': getIconPath('Top_Speaker.svg'),
    'Taptic Engine': getIconPath('Taptic_Engine.svg'),
    'Main Microphone': getIconPath('Main_microphone.svg'),
    'Main Mic': getIconPath('Main_microphone.svg'),
    'Aux Mic': getIconPath('Main_microphone.svg'),
    'Logic Board': getIconPath('Logic_Board.svg'),
    'Enclosure': getIconPath('enclosure.svg'),
    'Rear System': getIconPath('Rear_system.svg'),
    'Rear System Module': getIconPath('Rear_system.svg'),
    'Mid System': getIconPath('Mid_system.svg'),
    'Mid System Module': getIconPath('Mid_system.svg'),
    'Post Diags OK': getIconPath('Post_Diags_OK.svg'),
    'Post Diags Failed': getIconPath('Post_Diags_Failed.svg'),
    'pSIM': getIconPath('enclosure.svg'),
    'Outer Display': getSquareIconPath('Outer_Display_round.png?v=1'),
    'Inner Display': getSquareIconPath('Inner_Display_round.png?v=1'),
    'Inner Display Assembly': getSquareIconPath('Inner_Display_Assembly_round.png?v=7'),
    'Battery 1': getSquareIconPath('Battery_1_round.png?v=1'),
    'Battery 2': getSquareIconPath('Battery_2_round.png?v=2'),
    'FaceTime Camera': getSquareIconPath('FaceTime_Camera_round.png?v=1'),
    'Outer Front Camera': getSquareIconPath('Outer_Front_Camera_round.png?v=1'),
    'Input Output Board': getSquareIconPath('Input_Output_Board_round.png?v=1'),
    'USB C Connector': getSquareIconPath('USB_C_round.png?v=5'),
    'Touch ID Control Buttons': getSquareIconPath('Touch_ID_round.png?v=5'),
    'Volume Buttons': getSquareIconPath('Volume_Buttons_round.png?v=5'),
    'Cover Layer': getSquareIconPath('Cover_Layer_round.png?v=3')
};

const notesModal = document.getElementById('notesModal');
const closeNotesModalBtn = document.getElementById('closeNotesModal');
const notesGrid = document.getElementById('notesGrid');
const copyToast = document.getElementById('copyToast');

let notesElementOrigine = null;

function openNotesModal() {
    if (notesModal) {
        notesElementOrigine = document.activeElement;
        notesModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        generateNotesCards();
        // Focus dans la fenêtre (bouton Fermer) : VoiceOver et le clavier y entrent
        const fermer = document.getElementById('closeNotesModal');
        const dialogue = notesModal.querySelector('[role="dialog"]') || notesModal;
        setTimeout(() => { (fermer || dialogue).focus({ preventScroll: true }); }, 0);
    }
}

function closeNotesModal() {
    if (notesModal) {
        const etaitOuverte = notesModal.classList.contains('active');
        notesModal.classList.remove('active');
        document.body.style.overflow = '';
        // Rendre le focus à l'élément qui a ouvert la fenêtre
        if (etaitOuverte && notesElementOrigine && typeof notesElementOrigine.focus === 'function' && document.contains(notesElementOrigine)) {
            notesElementOrigine.focus({ preventScroll: true });
        }
        notesElementOrigine = null;
    }
}

// === Notes combinées (mode +) ===
let combineMode = false;
let combineSelection = [];

function toggleCombineMode() {
    combineMode = !combineMode;
    const bar = document.getElementById('combineBar');
    const actions = document.getElementById('combineActions');
    if (bar) bar.classList.toggle('visible', combineMode);
    if (actions) actions.classList.toggle('visible', combineMode);
    combineSelection = [];
    updateCombineUI();
    generateNotesCards();
}


function updateCombineUI() {
    const bar = document.getElementById('combineBar');
    const count = document.getElementById('combineCount');
    if (count) count.textContent = String(combineSelection.length);
    if (bar && window.translations) {
        bar.innerHTML = (typeof translations !== 'undefined' ? (translations[currentLanguage] || {}).combineBar : null) || bar.innerHTML;
    }
}

// Libellés français des pièces pour la fenêtre Notes. Priorité : le name_fr de la page
// (window.repairDependencyData, renseigné pour les modèles récents), puis ce dictionnaire
// commun aux 30 modèles, puis le nom anglais.
const componentLabelsFr = {
    'Display': 'Écran', 'Back Glass': 'Vitre arrière', 'Battery': 'Batterie',
    'Camera': 'Appareil photo', 'Rear Camera': 'Appareil photo arrière',
    'TrueDepth Camera': 'Caméra TrueDepth', 'True Depth': 'Caméra TrueDepth',
    'Top Speaker': 'Haut-parleur supérieur', 'Bottom Speaker': 'Haut-parleur inférieur',
    'Speaker': 'Haut-parleur', 'Main Microphone': 'Microphone principal',
    'Main Mic': 'Microphone principal', 'Aux Mic': 'Microphone auxiliaire',
    'Taptic Engine': 'Moteur Taptic', 'Logic Board': 'Carte logique',
    'Enclosure': 'Châssis', 'Rear System': 'Système arrière', 'Mid System': 'Système central',
    'Rear System Module': 'Module système arrière',
    'Post Diags OK': 'Diags OK', 'Post Diags Failed': 'Diags en échec'
};

function labelPour(componentName) {
    const brut = componentName.replace(/_/g, ' ');
    if (currentLanguage !== 'fr') return brut;
    const pageData = window.repairDependencyData || {};
    const nomPage = pageData[componentName] && pageData[componentName].name_fr;
    return nomPage || componentLabelsFr[brut] || componentLabelsFr[componentName] || brut;
}

function generateNotesCards() {
    if (!notesGrid) return;
    notesGrid.innerHTML = '';
    // Carte « + » (note combinée) en tête de grille:
    const plusCard = document.createElement('div');
    plusCard.className = 'notes-card combine-card';
    plusCard.id = 'combineCard';
    if (combineMode) plusCard.classList.add('active');
    plusCard.onclick = toggleCombineMode;
    const plusLabel = (typeof translations !== 'undefined' && translations[currentLanguage]) ? translations[currentLanguage].combineCardLabel : 'Combined note';
    plusCard.innerHTML = `<div class="combine-plus">+</div><div class="notes-card-title">${plusLabel}</div>`;
    notesGrid.appendChild(plusCard);
    // La grille doit refléter les pièces DU MODÈLE affiché. repairData est unique et
    // partagé par les 30 modèles : une liste statique affichait les mêmes 15 notes sur
    // toutes les pages, et jamais les pièces propres à l'appareil ouvert (les 20 pièces
    // du Duo, par exemple, n'apparaissaient nulle part).
    // Seuls les deux verdicts de diagnostics sont génériques : ils closent une réparation
    // sur n'importe quel modèle. Les notes « système » (Rear/Mid System) ne doivent
    // apparaître que sur les modèles qui possèdent réellement cette pièce : le Duo
    // n'en a aucune, et les iPhone 12 à 17e déclarent eux-mêmes leur module système.
    const ALWAYS_SHOWN = ['Post Diags OK', 'Post Diags Failed'];
    const pageParts = Object.keys(window.repairDependencyData || {});
    let componentsToShow = Object.keys(repairData);
    if (pageParts.length) {
        const duModele = pageParts.filter(n => repairData[n]);
        const toujours = ALWAYS_SHOWN.filter(n => repairData[n] && !duModele.includes(n));
        componentsToShow = duModele.concat(toujours);
        // garde-fou : jamais de grille vide si aucun nom de pièce ne correspond
        if (!duModele.length) componentsToShow = Object.keys(repairData);
    }
    componentsToShow.forEach(componentName => {
        const card = document.createElement('div');
        card.className = 'notes-card';
        if (combineMode && combineSelection.includes(componentName)) card.classList.add('combine-selected');
        card.onclick = () => {
            if (combineMode) { toggleCombineSelection(componentName); }
            else { copyRepairText(componentName); }
        };
        const iconPath = componentIcons[componentName] || getSquareIconPath('enclosure.svg');
        const displayLabel = labelPour(componentName);
        card.innerHTML = `<img src="${iconPath}" alt="${displayLabel}" class="notes-card-icon"><div class="notes-card-title">${displayLabel}</div>`;
        rendreActivableAuClavier(card, combineMode
            ? (currentLanguage === 'en' ? 'Select: ' : 'Sélectionner : ') + displayLabel
            : (currentLanguage === 'en' ? 'Copy note: ' : 'Copier la note : ') + displayLabel,
            combineMode ? combineSelection.includes(componentName) : null);
        notesGrid.appendChild(card);
    });
    rendreActivableAuClavier(plusCard, plusLabel, combineMode);
}

// Les cartes de la fenêtre Notes sont des <div> cliquables : les rendre
// atteignables au clavier (Tab), activables par Entrée/Espace et nommées.
function rendreActivableAuClavier(el, nom, presse) {
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    if (nom) el.setAttribute('aria-label', nom);
    if (presse === true || presse === false) el.setAttribute('aria-pressed', String(presse));
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const id = el.id;
            const index = Array.from(el.parentNode ? el.parentNode.children : []).indexOf(el);
            el.click();
            // la grille est régénérée après un choix : garder le focus au même endroit
            const grille = document.getElementById('notesGrid');
            const cible = (id && document.getElementById(id)) || (grille && grille.children[index]);
            if (cible && cible !== document.activeElement) cible.focus({ preventScroll: true });
        }
    });
}

function toggleCombineSelection(componentName) {
    const idx = combineSelection.indexOf(componentName);
    if (idx > -1) {
        combineSelection.splice(idx, 1);
    } else {
        if (combineSelection.length >= 3) {
            const tr = (typeof translations !== 'undefined' ? translations[currentLanguage] : null) || {};
            showToastMsg(tr.combineLimitMsg || 'Maximum 3 pièces');
            return;
        }
        combineSelection.push(componentName);
    }
    updateCombineUI();
    generateNotesCards();
}

// Parse une note en segments réutilisables:
const RESTORE_LINE = {
    fr: 'Restauration du système pour la préparation de la configuration du système en cours',
    en: 'System restore for configuration preparation in progress'
};

function parseNoteSegments(text, lang) {
    const lines = text.split('\n');
    return {
        replaced: lines[0] || '',
        added: lines[1] || '',
        restore: lang && RESTORE_LINE[lang] ? lines.some(l => l.trim() === RESTORE_LINE[lang]) : false,
        diags: lines.map(l => l.trim()).filter(l =>
            l.startsWith('Diags ') || l === 'Post Repair diags' ||
            l === 'Audio Diags' || l === 'Camera diags')
    };
}

// Ordre canonique des diags dans une note combinée:
const COMBINE_DIAG_ORDER_FR = ['Diags post-réparation', 'Diags audio', 'Diags caméra'];
const COMBINE_DIAG_ORDER_EN = ['Post Repair diags', 'Audio Diags', 'Camera diags'];
const COMBINE_SHARED = {
    fr: ['Nouvel adhésif posé', 'Appareil fermé et pressé', 'Vis de sécurité vissées', 'Test Requis', 'Configuration système'],
    en: ['New adhesive pressed', 'Device closed and pressed', 'Screwed security screws', 'Test Needed', 'Configuration system']
};

function buildCombinedNote(names, lang) {
    const shared = COMBINE_SHARED[lang];
    const diagOrder = lang === 'fr' ? COMBINE_DIAG_ORDER_FR : COMBINE_DIAG_ORDER_EN;
    const lines = [];
    let hasRestore = false;
    names.forEach(n => {
        const entry = repairData[n];
        if (!entry) return;
        const seg = parseNoteSegments(entry[lang] || entry['en'], lang);
        if (seg.restore) hasRestore = true;
        lines.push(seg.replaced, seg.added);
    });
    lines.push(...shared.slice(0, 3));
    if (hasRestore) lines.push(RESTORE_LINE[lang]);
    lines.push('');
    lines.push(shared[3], shared[4]);
    const diags = [];
    names.forEach(n => {
        const entry = repairData[n];
        if (!entry) return;
        const seg = parseNoteSegments(entry[lang] || entry['en'], lang);
        seg.diags.forEach(d => { if (!diags.includes(d)) diags.push(d); });
    });
    diags.sort((x, y) => {
        const ix = diagOrder.indexOf(x), iy = diagOrder.indexOf(y);
        return (ix === -1 ? 99 : ix) - (iy === -1 ? 99 : iy);
    });
    lines.push(...diags);
    lines.push(lang === 'fr' ? (hasRestore ? '  : 40 min restantes' : '  : 20 min restantes') : (hasRestore ? '  : 40 mins left' : '  : 20 mins left'));
    return lines.join('\n');
}

async function copyCombinedNote() {
    if (combineSelection.length < 2) return;
    const text = buildCombinedNote(combineSelection, currentLanguage);
    try {
        await navigator.clipboard.writeText(text);
        showCopyToast();
    } catch (err) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showCopyToast();
    }
}

function showToastMsg(msg) {
    if (!copyToast) return;
    const toastSpan = copyToast.querySelector('span');
    if (toastSpan) toastSpan.textContent = msg;
    copyToast.classList.add('show');
    setTimeout(() => copyToast.classList.remove('show'), 2000);
}

async function copyRepairText(componentName) {
    const entry = repairData[componentName];
    if (!entry) return;
    const repairText = entry[currentLanguage] || entry['en'];
    try {
        await navigator.clipboard.writeText(repairText);
        showCopyToast();
    } catch (err) {
        const textArea = document.createElement('textarea');
        textArea.value = repairText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showCopyToast();
    }
}

function showCopyToast() {
    if (!copyToast) return;
    const toastSpan = copyToast.querySelector('span');
    if (toastSpan) toastSpan.textContent = translations[currentLanguage].copyToast;
    copyToast.classList.add('show');
    setTimeout(() => copyToast.classList.remove('show'), 2000);
}

// Hash Handling
function handleHashChange() {
    const hash = window.location.hash;
    const isImageSelection = hash.startsWith('#img=');
    const componentGrid = document.getElementById('componentGrid');
    
    // Check if we have a functional grid (not just placeholder)
    const hasGrid = componentGrid && componentGrid.children.length > 0 && 
                  !componentGrid.innerHTML.includes('COMPONENT_GRID_PLACEHOLDER');

    if (isImageSelection) {
        const index = parseInt(hash.substring(5));
        const imagesArray = window.injectedImages || [];
        
        if (!isNaN(index) && index >= 0 && index < imagesArray.length) {
            currentIndex = index;
            // Même pièce active qu'après un toucher de la carte (bouton de pièce, guide)
            const cartes = Array.from(document.querySelectorAll('.component-card'));
            const iCarte = cartes.findIndex(c => { const m = (c.getAttribute('href') || '').match(/#img=(\d+)/); return m && parseInt(m[1]) === index; });
            if (iCarte >= 0 && iCarte < repairParts.length) repairPartIndex = iCarte;
            // Always switch to diagram view when an image is selected
            switchView('diagram');
        }
    } else if (hash && hash.length > 1) {
        // Support direct component name hashes (e.g. #Logic-Board or #Logic%20Board)
        const name = decodeURIComponent(hash.substring(1)).replace(/[-_]/g, ' ');
        const titlesArray = window.injectedTitles || [];
        const index = titlesArray.findIndex(t => t.toLowerCase() === name.toLowerCase() || t.toLowerCase().includes(name.toLowerCase()));
        
        if (index !== -1) {
            currentIndex = index;
            switchView('diagram');
        } else if (hasGrid) {
            switchView('grid');
        }
    } else if (hasGrid) {
        // No hash and has grid -> Show Grid
        switchView('grid');
    } else {
        // No grid (single image model) -> Show Diagram by default
        switchView('diagram');
    }
}

window.addEventListener('hashchange', handleHashChange);

// Direct click handler on component cards (more reliable than hashchange in file:// context)
document.addEventListener('click', (e) => {
    const card = e.target.closest('.component-card');
    if (!card) return;

    const href = card.getAttribute('href') || '';
    const match = href.match(/#img=(\d+)/);
    if (!match) return;

    e.preventDefault(); // Prevent default anchor navigation

    const index = parseInt(match[1]);
    const imagesArray = window.injectedImages || [];

    if (!isNaN(index) && index >= 0 && index < imagesArray.length) {
        componentOverrideTitle = libelleDeCarte(card);
        const cards = Array.from(document.querySelectorAll('.component-card'));
        const cardIdx = cards.indexOf(card);
        if (cardIdx >= 0 && cardIdx < repairParts.length) repairPartIndex = cardIdx;
        currentIndex = index;
        // Update URL without triggering hashchange (to avoid double call)
        try{history.pushState(null, '', '#img=' + index)}catch(e){}
        switchView('diagram');
    }
});

// Hamburger Menu Toggle Handlers
function toggleSubmenu(event, element) {
    if (event) event.stopPropagation();
    const wrapper = element.closest('.dropdown-item-wrapper');
    if (!wrapper) return;
    
    const submenu = wrapper.querySelector('.submenu');
    const toggle = wrapper.querySelector('.submenu-toggle');
    
    if (submenu) {
        submenu.classList.toggle('open');
        if (toggle) toggle.classList.toggle('rotated');
    }
}

// Add global listener for hamburger menu dropdowns
document.addEventListener('click', (e) => {
    const header = e.target.closest('.hamburger-menu .dropdown-header');
    if (header) {
        const dropdown = header.closest('.dropdown');
        if (dropdown) {
            dropdown.classList.toggle('open');
        }
    }
});

// Close prereq popover on outside click (encart du schéma et bulle de la vue Guide)
document.addEventListener('click', (e) => {
    if (e.target.closest('#prereq-container, #prereq-popover')) return;
    ['prereq-container', 'prereq-popover'].forEach(id => {
        const container = document.getElementById(id);
        if (!container || !container.style.display || container.style.display === 'none') return;
        container.style.display = 'none';
        if (id === 'prereq-container') activePrereqPart = null;
    });
});

// View Switching (Grid vs Diagram vs Guide)
let currentView = 'grid';

function switchView(view) {
    const componentGrid = document.getElementById('componentGrid');
    const diagramSection = document.getElementById('diagramSection');
    const guideContainer = document.getElementById('guideContainer');
    const viewToggle = document.getElementById('viewToggle');
    const overlayButtons = document.querySelector('.overlay-buttons');
    const diagramBtn = document.getElementById('diagramBtn');
    const guideBtn = document.getElementById('guideBtn');
    const imageTitle = document.querySelector('.image-title');
    const subtitleContainer = document.getElementById('subtitleContainer');
    const prevComponentBtn = document.getElementById('prevComponentBtn');
    const nextComponentBtn = document.getElementById('nextComponentBtn');

    currentView = view;

    // Always auto-scroll to top when switching view
    window.scrollTo({ top: 0, behavior: 'auto' });

    // Component grid is controlled by body.view-active via CSS (display:grid by default, hidden in view-active state)
    // Diagram and guide containers are controlled by their .active class (display:none by default)
    if (diagramSection) diagramSection.classList.toggle('active', view === 'diagram');
    if (guideContainer) guideContainer.classList.toggle('active', view === 'guide');
    
    // Toggle overall view visibility state
    if (view === 'grid') {
        document.body.classList.remove('view-active');
        if (viewToggle) viewToggle.style.display = 'none';
        if (imageTitle) imageTitle.style.display = 'none';
        if (subtitleContainer) subtitleContainer.style.display = 'none';
        if (overlayButtons) overlayButtons.style.display = 'none';
        
        // Reset navigation visibility
        if (prevComponentBtn) prevComponentBtn.classList.remove('show-in-guide');
        if (nextComponentBtn) nextComponentBtn.classList.remove('show-in-guide');
        
        // Clear hash to allow re-selection
        if (window.location.hash && !window.location.hash.includes('grid')) {
            try{history.pushState("", document.title, window.location.pathname + window.location.search)}catch(e){}
        }
    } else {
        document.body.classList.add('view-active');
        document.body.classList.toggle('guide-view-active', view === 'guide');
        majBasculeVue();
        if (imageTitle) imageTitle.style.display = 'block';
        if (subtitleContainer) subtitleContainer.style.display = 'flex';
        
        // Update toggle button states
        if (diagramBtn) { diagramBtn.classList.toggle('active', view === 'diagram'); diagramBtn.setAttribute('aria-pressed', String(view === 'diagram')); }
        if (guideBtn) { guideBtn.classList.toggle('active', view === 'guide'); guideBtn.setAttribute('aria-pressed', String(view === 'guide')); }

        if (view === 'diagram') {
            if (overlayButtons) overlayButtons.style.display = 'flex';
            if (prevComponentBtn) prevComponentBtn.classList.remove('show-in-guide');
            if (nextComponentBtn) nextComponentBtn.classList.remove('show-in-guide');
            if (typeof updateImage === 'function') updateImage();
        } else {
            if (overlayButtons) overlayButtons.style.display = 'none';
            const hasMultiple = (window.injectedImages || []).length > 1;
            if (prevComponentBtn) prevComponentBtn.classList.toggle('show-in-guide', hasMultiple);
            if (nextComponentBtn) nextComponentBtn.classList.toggle('show-in-guide', hasMultiple);
            if (typeof initGuide === 'function') initGuide();
        }
    }
}

// Diagram Controls
function updateImage() {
    const img = document.getElementById('diagramImage');
    const title = document.querySelector('.image-title');
    if (!img || images.length === 0) return;

    const newSrc = images[currentIndex];
    const currentSrc = img.getAttribute('src');

    // Helper for side effects that should happen regardless of image change
    const updateSideEffects = () => {
        const repairToggleContainer = document.getElementById('repair-toggle-container');
        const smartRepairContainer = document.getElementById('smart-repair-container');
        const isMultiImage = (images && images.length > 1);

        let currentTitle = '';
        if (title) {
            // Libellé de la langue active (FR par défaut), identique après un toucher
            // de carte, un rechargement ou un lien direct #img=N ; la clé anglaise reste
            // dans imageTitles pour loadGuide et le bouton de pièce.
            const paire = componentOverrideTitle || libelleImage(currentIndex);
            componentOverrideTitle = null;
            poserLibelle(title, paire);
            currentTitle = paire.en;
            // loadGuide needs English key — use imageTitles (multi-image) or repairParts (single)
            const guideKey = isMultiImage
                ? (imageTitles[currentIndex] || currentTitle)
                : (repairParts[repairPartIndex] || currentTitle);
            if (typeof loadGuide === 'function') loadGuide(guideKey);
            majBasculeVue();
        }

        // Always hide repair-toggle; show smart button with current component
        if (repairToggleContainer) repairToggleContainer.style.display = 'none';
        if (smartRepairContainer) {
            const rawTitle = isMultiImage ? (imageTitles[currentIndex] || currentTitle) : (repairParts[repairPartIndex] || '');
            const titleForBtn = (componentIconsLarge[rawTitle] || componentIcons[rawTitle]) ? rawTitle : (repairParts[repairPartIndex] || rawTitle);
            const iconPath = componentIconsLarge[titleForBtn] || componentIcons[titleForBtn];
            if (iconPath && titleForBtn) {
                smartRepairContainer.style.display = 'block';
                smartRepairContainer.innerHTML = '';
                smartRepairContainer.appendChild(creerBoutonPiece(titleForBtn, iconPath));
            } else {
                smartRepairContainer.style.display = 'none';
            }
        }

        updateNavIndicators();
    };

    // If the image is the same, just update rotation and labels (no flicker/fade)
    if (currentSrc === newSrc) {
        img.style.transform = `rotate(${currentRotation}deg)`;
        updateSideEffects();
        return;
    }

    // If new image, use the fade transition
    if (img._fadeTimer) clearTimeout(img._fadeTimer);
    img.style.opacity = '0';
    img._fadeTimer = setTimeout(() => {
        img.src = newSrc;
        img.style.transform = `rotate(${currentRotation}deg)`;
        updateSideEffects();
        img.style.opacity = '1';
    }, 150);
}

function cycleRepairPart(dir) {
    if (repairParts.length === 0) return;
    repairPartIndex = (repairPartIndex + dir + repairParts.length) % repairParts.length;
    const name = repairParts[repairPartIndex];
    const title = document.querySelector('.image-title');
    if (title) poserLibelle(title, libellesComposant(name));
    const repairToggleContainer = document.getElementById('repair-toggle-container');
    const smartRepairContainer = document.getElementById('smart-repair-container');
    if (repairToggleContainer) repairToggleContainer.style.display = 'none';
    if (smartRepairContainer) {
        const iconPath = componentIconsLarge[name] || componentIcons[name];
        if (iconPath) {
            smartRepairContainer.style.display = 'block';
            smartRepairContainer.innerHTML = '';
            smartRepairContainer.appendChild(creerBoutonPiece(name, iconPath));
        } else {
            smartRepairContainer.style.display = 'none';
        }
    }
}

document.querySelector('.icon-prev')?.addEventListener('click', () => {
    if (images.length > 1) { currentIndex = (currentIndex - 1 + images.length) % images.length; updateImage(); }
    else cycleRepairPart(-1);
});

document.querySelector('.icon-next')?.addEventListener('click', () => {
    if (images.length > 1) { currentIndex = (currentIndex + 1) % images.length; updateImage(); }
    else cycleRepairPart(1);
});

// Flèches qui encadrent le nom de la pièce (affichées sur iPhone en vue Schéma, à la
// place des flèches de la barre d'outils) : même comportement que la barre.
document.getElementById('prevComponentBtn')?.addEventListener('click', () => {
    if (typeof images === 'undefined' || images.length === 0) return;
    if (images.length > 1) { currentIndex = (currentIndex - 1 + images.length) % images.length; updateImage(); }
    else cycleRepairPart(-1);
});

document.getElementById('nextComponentBtn')?.addEventListener('click', () => {
    if (typeof images === 'undefined' || images.length === 0) return;
    if (images.length > 1) { currentIndex = (currentIndex + 1) % images.length; updateImage(); }
    else cycleRepairPart(1);
});

document.querySelector('.icon-rotate')?.addEventListener('click', () => {
    currentRotation = (currentRotation + 90) % 360;
    const img = document.getElementById('diagramImage');
    if (img) img.style.transform = `rotate(${currentRotation}deg)`;
});

// Indicators
let navDots = [];

function initNavIndicators() {
    const container = document.getElementById('navIndicators');
    if (!container || images.length <= 1) return;
    container.innerHTML = '';
    images.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = 'nav-dot' + (index === currentIndex ? ' active' : '');
        dot.onclick = () => goToImage(index);
        container.appendChild(dot);
    });
    navDots = Array.from(container.querySelectorAll('.nav-dot'));
}

function updateNavIndicators() {
    navDots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
    });
}

function goToImage(index) {
    currentIndex = index;
    updateImage();
}

// Fullscreen
const fullscreenModal = document.getElementById('fullscreenModal');
let fullscreenImage = document.getElementById('fullscreenImage');

function openFullscreen() {
    if (!fullscreenModal || !fullscreenImage) return;
    fullscreenImage.src = images[currentIndex];
    fullscreenImage.style.transform = `rotate(${currentRotation}deg)`;
    fullscreenModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeFullscreen() {
    fullscreenModal?.classList.remove('active');
    document.body.style.overflow = '';
}

document.querySelector('.icon-fullscreen')?.addEventListener('click', openFullscreen);
document.getElementById('closeFullscreen')?.addEventListener('click', closeFullscreen);

// Guide Logic
let currentGuideData = null;
let guideCurrentSection = 0;
let guideCurrentStep = 0;

function openGuidePart(componentName) {
    // Cross-link d'étape: ouvrir le guide du composant (pas le diagramme)
    if (typeof switchView === 'function') switchView('guide');
    if (typeof loadGuide === 'function') loadGuide(componentName);
}

function loadGuide(componentName) {
    const data = window.guideData || guideData;
    if (!data) return;

    let key = componentName;
    
    // Specific Apple Mapping for Database Consistency
    if (key === 'TrueDepth Camera') key = 'Front_Camera';
    if (key === 'Rear System Module') key = 'Rear_System';
    if (key === 'Mid System Module' || key === 'Mid System Board') key = 'Mid_System';

    // Fallback normalization
    if (!data[key]) key = componentName.replace(/ /g, '_');
    if (!data[key]) key = componentName.replace(/_/g, ': ');
    
    if (data[key]) {
        currentGuideData = structuredClone(data[key]);

        // Handle legacy flat array format: wrap in a single Retrait section
        if (Array.isArray(currentGuideData)) {
            currentGuideData = { sections: [{ id: 'retrait', title: 'Retrait', steps: currentGuideData }] };
        }

        guideCurrentSection = 0;
        guideCurrentStep = 0;

        // Update Source Link Visibility and Href
        const sourceLink = document.getElementById('guideSourceLink');
        if (sourceLink) {
            if (currentGuideData.source_url) {
                sourceLink.href = currentGuideData.source_url;
                sourceLink.style.display = 'flex';
            } else {
                sourceLink.style.display = 'none';
            }
        }
        
        initGuide();
    } else {
        currentGuideData = null;
        const sourceLink = document.getElementById('guideSourceLink');
        if (sourceLink) sourceLink.style.display = 'none';
    }
}

function initGuide() {
    const guideContainer = document.getElementById('guideContainer');
    
    if (!currentGuideData) {
        if (guideContainer) guideContainer.style.display = 'none';
        return;
    }

    // Clear any inline 'display: none' that might be present in the HTML template or set previously
    if (guideContainer) guideContainer.style.display = '';

    const viewToggle = document.getElementById('viewToggle');
    if (viewToggle) majBasculeVue();
    
    // Tabs (Retrait / Réassemblage)
    const tabsContainer = document.getElementById('guideSectionTabs');
    if (tabsContainer) {
        tabsContainer.innerHTML = '';
        if (currentGuideData.sections && Array.isArray(currentGuideData.sections)) {
            currentGuideData.sections.forEach((section, idx) => {
                const tab = document.createElement('button');
                tab.className = 'guide-section-tab' + (idx === guideCurrentSection ? ' active' : '');
                tab.innerHTML = `<span class="guide-tab-label">${section.title}</span>`;
                tab.onclick = () => {
                    guideCurrentSection = idx;
                    guideCurrentStep = 0;
                    updateGuideTabs();
                    renderGuideStep();
                };
                tabsContainer.appendChild(tab);
            });
            // Show tabs container if it has content
            tabsContainer.style.display = currentGuideData.sections.length > 1 ? 'flex' : 'none';
        }
    }
    renderGuideStep();
}

function updateGuideTabs() {
    document.querySelectorAll('.guide-section-tab').forEach((tab, idx) => {
        tab.classList.toggle('active', idx === guideCurrentSection);
    });
}

function renderGuideStep() {
    if (!currentGuideData || !currentGuideData.sections) return;
    
    try {
        const section = currentGuideData.sections[guideCurrentSection];
        if (!section) {
            console.warn('renderGuideStep: Section not found');
            return;
        }
        const step = section.steps[guideCurrentStep];
        if (!step) {
            console.warn('renderGuideStep: Step not found');
            return;
        }

        const img = document.getElementById('guideImage');
        const text = document.getElementById('guideText');
        const badge = document.getElementById('guideStepBadge');
        const counter = document.getElementById('guideStepCounter');
        const imgWrapper = document.getElementById('guideSlide');

        // Plusieurs images pour une étape : sélecteur ‹ Image i/n ›
        const listeImages = (Array.isArray(step.images) && step.images.length > 1) ? step.images : null;
        if (guideImageEtape !== step) { guideImageEtape = step; guideImageIndex = 0; }
        majNavImagesGuide(listeImages);
        majChapitreEtLegende(step);

        if (img) {
            const newSrc = listeImages ? listeImages[guideImageIndex] : (step.image && step.image !== 'null' ? step.image : '');
            const currentSrc = img.getAttribute('src') || '';
            
            if (newSrc && newSrc !== '') {
                // Only update src if it has actually changed to prevent GIF reloads
                if (currentSrc !== newSrc) {
                    img.onload = null;
                    img.src = newSrc;
                }
                img.style.display = 'block';
            } else {
                img.onload = null;
                img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                img.style.display = 'none';
            }
        }
        
        if (text) {
            if (step.substeps && step.substeps.length > 0) {
                // Intro/special step: show text as intro label, substeps below
                text.textContent = step.text || '';
            } else {
                text.textContent = step.text || '';
            }
        }
        if (badge) {
            if (step.number === 0) {
                badge.innerHTML = `Important`;
                badge.style.background = '#FF9500'; // Orange for intro
            } else {
                badge.innerHTML = `Étape ${step.number || (guideCurrentStep + 1)}`;
                badge.style.background = ''; // Reset to default blue
            }
        }

        // Handle substeps (blue dot list)
        const substepsList = document.getElementById('guideSubsteps');
        if (substepsList) {
            substepsList.innerHTML = '';
            if (step.substeps && step.substeps.length > 0) {
                step.substeps.forEach(sub => {
                    const li = document.createElement('li');
                    if (sub.link_step !== undefined && sub.link_step !== null) {
                        li.innerHTML = `<span class="substep-text">${sub.text}</span> <a href="javascript:void(0)" class="substep-link" onclick="jumpToGuideStep(${sub.link_step})">${sub.link_label || 'Voir →'}</a>`;
                    } else {
                        li.innerHTML = `<span class="substep-text">${sub.text}</span>`;
                    }
                    substepsList.appendChild(li);
                });
                substepsList.style.display = 'block';
            } else {
                substepsList.style.display = 'none';
            }
        }

        // Handle Cross-Component Links
        const crossLinkContainer = document.getElementById('guideCrossLinkContainer');
        if (crossLinkContainer) {
            if (step.link && !step.link.ignore_closing_steps) {
                let href = step.link.url || 'javascript:void(0)';
                crossLinkContainer.innerHTML = `<a href="${href}" class="guide-cross-link">${step.link.text || 'Voir le guide →'}</a>`;
                crossLinkContainer.style.display = 'block';
            } else {
                crossLinkContainer.style.display = 'none';
            }
        }

        // Handle warning display
        const warningEl = document.getElementById('guideWarning');
        if (warningEl) {
            if (step.warning && step.warning !== 'Important' && step.warning !== 'Attention') {
                warningEl.textContent = step.warning;
                warningEl.style.display = 'block';
            } else {
                warningEl.style.display = 'none';
            }
        }

        // Handle Prerequisites Badge in Header
        const header = document.querySelector('.guide-step-header');
        let prereqBadge = document.getElementById('guidePrereqBadge');
        if (header) {
            const prereqs = section.prerequisites || [];
            if (prereqs.length > 0) {
                if (!prereqBadge) {
                    prereqBadge = document.createElement('button');
                    prereqBadge.id = 'guidePrereqBadge';
                    prereqBadge.className = 'guide-prereq-badge';
                    // Inject before the source link
                    const sourceLink = document.getElementById('guideSourceLink');
                    if (sourceLink) header.insertBefore(prereqBadge, sourceLink);
                }
                prereqBadge.textContent = `${prereqs.length} Prérequis`;
                prereqBadge.onclick = (e) => showPrereqPopover(prereqs, e);
                prereqBadge.style.display = 'flex';
            } else if (prereqBadge) {
                prereqBadge.style.display = 'none';
            }
        }

        // Substep Indicators (Blue Dots)
        const pagination = document.getElementById('guideStepPagination');
        if (pagination) {
            pagination.innerHTML = '';
            const total = step.split_total || 1;
            const current = step.split_current || 1;
            
            if (total > 1) {
                pagination.style.display = 'flex';
                for (let i = 1; i <= total; i++) {
                    const dot = document.createElement('div');
                    dot.className = 'pagination-dot' + (i === current ? ' active' : '');
                    pagination.appendChild(dot);
                }
            } else {
                pagination.style.display = 'none';
            }
        }

        const prevBtn = document.getElementById('guidePrev');
        const nextBtn = document.getElementById('guideNext');
        if (prevBtn) prevBtn.style.opacity = guideCurrentStep === 0 ? '0.3' : '1';
        if (nextBtn) nextBtn.style.opacity = guideCurrentStep === section.steps.length - 1 ? '0.3' : '1';
        
    } catch (err) {
        // Silent catch for unexpected UI states
    }
}

// ---- Guide : sélecteur d'images, pièce en cours (guides enchaînés), provenance de l'image
let guideImageIndex = 0, guideImageEtape = null;
function guideImageSuivante(sens) {
    const sec = currentGuideData && currentGuideData.sections[guideCurrentSection];
    const st = sec && sec.steps[guideCurrentStep];
    if (!st || !Array.isArray(st.images) || st.images.length < 2) return;
    guideImageIndex = (guideImageIndex + sens + st.images.length) % st.images.length;
    renderGuideStep();
}
function majNavImagesGuide(liste) {
    const wrap = document.getElementById('guideImageWrapper');
    if (!wrap) return;
    let nav = document.getElementById('guideImageNav');
    if (!nav) {
        nav = document.createElement('div');
        nav.id = 'guideImageNav';
        nav.className = 'guide-image-nav';
        nav.innerHTML = '<button type="button" class="guide-image-btn" aria-label="Image précédente" onclick="guideImageSuivante(-1)">‹</button>'
            + '<span class="guide-image-compteur" id="guideImageCompteur" aria-live="polite"></span>'
            + '<button type="button" class="guide-image-btn" aria-label="Image suivante" onclick="guideImageSuivante(1)">›</button>';
        wrap.appendChild(nav);
    }
    if (liste) {
        nav.style.display = 'flex';
        document.getElementById('guideImageCompteur').textContent = `Image ${guideImageIndex + 1}/${liste.length}`;
    } else {
        nav.style.display = 'none';
    }
}
function majChapitreEtLegende(step) {
    const zone = document.querySelector('#guideSlide .guide-text-content');
    if (!zone) return;
    let chap = document.getElementById('guideChapitre');
    if (!chap) {
        chap = document.createElement('div');
        chap.id = 'guideChapitre';
        chap.className = 'guide-chapitre';
        zone.insertBefore(chap, zone.firstChild);
    }
    chap.textContent = step.chapitre || '';
    chap.style.display = step.chapitre ? 'block' : 'none';
    let leg = document.getElementById('guideImageSource');
    if (!leg) {
        leg = document.createElement('p');
        leg.id = 'guideImageSource';
        leg.className = 'guide-image-source';
        const wrap = document.getElementById('guideImageWrapper');
        if (wrap) wrap.insertAdjacentElement('afterend', leg);
    }
    const textes = {
        guide: `Illustration du guide « ${step.image_guide || ''} »`,
        similaire: `Pas d’image Apple pour cette étape : illustration de la même opération (guide « ${step.image_guide || ''} »)`,
        etape: `Pas d’image Apple pour cette étape : illustration de l’étape ${step.image_etape || 'voisine'}`,
        schema: 'Pas d’image Apple pour cette étape : schéma des vis de la pièce'
    };
    const t = textes[step.image_source] || '';
    leg.textContent = t;
    leg.style.display = t ? 'block' : 'none';
}

function guideNavigate(direction) {
    if (!currentGuideData) return;
    const section = currentGuideData.sections[guideCurrentSection];
    const newStep = guideCurrentStep + direction;
    if (newStep >= 0 && newStep < section.steps.length) {
        guideCurrentStep = newStep;
        renderGuideStep();
    }
}

function jumpToGuideStep(stepNumber) {
    if (!currentGuideData || !currentGuideData.sections) return;
    const section = currentGuideData.sections[guideCurrentSection];
    if (!section || !section.steps) return;
    
    // Find the step index that matches the target step number
    const targetIndex = section.steps.findIndex(s => s.number === stepNumber);
    if (targetIndex !== -1) {
        guideCurrentStep = targetIndex;
        renderGuideStep();
    }
}

// Tool rows
function closeAllToolRows() {
    document.querySelectorAll('.tools-row').forEach(row => row.classList.remove('active'));
    document.querySelector('.overlay-buttons')?.classList.remove('security-mode', 'tools-mode', 'screws-mode', 'repair-mode');
}


// ---- Langue des cartes de réparation : FR par défaut, choix mémorisé par appareil
const LANGUE_CARTES_CLE = 'mayday-cartes-langue';
function appliquerLangueCartes(langue) {
    const l = langue === 'en' ? 'en' : 'fr';
    document.querySelectorAll('[data-fr][data-en]').forEach(el => {
        el.textContent = l === 'en' ? el.dataset.en : el.dataset.fr;
    });
    // Noms lus par VoiceOver qui suivent la même langue (boutons de pièce)
    document.querySelectorAll('[data-aria-fr][data-aria-en]').forEach(el => {
        el.setAttribute('aria-label', l === 'en' ? el.dataset.ariaEn : el.dataset.ariaFr);
    });
    document.querySelectorAll('#cardsLang [data-lang]').forEach(b => {
        b.classList.toggle('active', b.dataset.lang === l);
        b.setAttribute('aria-pressed', String(b.dataset.lang === l));
    });
    document.documentElement.lang = l;
}
function initLangueCartes() {
    const groupe = document.getElementById('cardsLang');
    if (!groupe) return;
    groupe.querySelectorAll('[data-lang]').forEach(b => {
        b.addEventListener('click', () => {
            appliquerLangueCartes(b.dataset.lang);
            try { localStorage.setItem(LANGUE_CARTES_CLE, b.dataset.lang); } catch (e) {}
        });
    });
    let memorisee = 'fr';
    try { memorisee = localStorage.getItem(LANGUE_CARTES_CLE) || 'fr'; } catch (e) { memorisee = 'fr'; }
    appliquerLangueCartes(memorisee);
}
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangueCartes);
} else {
    initLangueCartes();
}


// ==== Libellés, clavier et VoiceOver (audit Impeccable du 27/11/2026) ====
// Règle : le libellé visible suit la langue des cartes (français par défaut) ;
// la clé technique anglaise reste dans data-en, data-key, les alt et selectRepairPart.

function langueActive() {
    return document.documentElement.lang === 'en' ? 'en' : 'fr';
}

function echapperHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Paire { fr, en } d'une clé technique : titre de la carte (data-en = clé → data-fr),
// puis name_fr de window.repairDependencyData, puis le dictionnaire commun, sinon la clé.
function libellesComposant(cle) {
    if (!cle) return { fr: '', en: '' };
    const k = String(cle).trim();
    const kl = k.toLowerCase();
    const titre = Array.from(document.querySelectorAll('.component-card-title[data-en]'))
        .find(t => (t.dataset.en || '').trim().toLowerCase() === kl);
    if (titre) return { fr: titre.dataset.fr || k, en: titre.dataset.en || k };
    const icone = Array.from(document.querySelectorAll('.component-card img[alt]'))
        .find(i => i.alt.trim().toLowerCase() === kl);
    if (icone) {
        const t = icone.closest('.component-card').querySelector('.component-card-title');
        if (t && t.dataset.fr) return { fr: t.dataset.fr, en: k };
    }
    const dep = (window.repairDependencyData || {})[k];
    if (dep && dep.name_fr) return { fr: dep.name_fr, en: k };
    if (typeof componentLabelsFr !== 'undefined' && componentLabelsFr[k]) return { fr: componentLabelsFr[k], en: k };
    return { fr: k, en: k };
}

function libelleDeCarte(carte) {
    const t = carte && carte.querySelector('.component-card-title');
    if (!t) return null;
    const texte = t.textContent.trim();
    return { fr: t.dataset.fr || texte, en: t.dataset.en || texte };
}

// Libellé du schéma n° index : la clé du schéma si une carte la porte, sinon la carte
// qui ouvre ce schéma (#img=index), sinon « Schéma N » pour les anciens modèles.
function libelleImage(index) {
    const titres = imageTitles.length ? imageTitles : (window.injectedTitles || []);
    const cle = titres[index] || '';
    const parCle = libellesComposant(cle);
    if (cle && parCle.fr !== cle) return parCle;
    const carte = Array.from(document.querySelectorAll('.component-card[href]')).find(c => {
        const m = (c.getAttribute('href') || '').match(/#img=(\d+)/);
        return m && parseInt(m[1]) === index;
    });
    const parCarte = libelleDeCarte(carte);
    if (parCarte) return parCarte;
    const m = cle.match(/Diagram\s+(\d+)\s*$/i);
    if (m) return { fr: 'Schéma ' + m[1], en: cle };
    return parCle;
}

function poserLibelle(el, paire) {
    if (!el || !paire) return;
    el.dataset.fr = paire.fr;
    el.dataset.en = paire.en;
    el.textContent = paire[langueActive()] || paire.fr;
}

function poserNomAccessible(el, fr, en) {
    el.dataset.ariaFr = fr;
    el.dataset.ariaEn = en;
    el.setAttribute('aria-label', langueActive() === 'en' ? en : fr);
}

function puceComposant(cle) {
    const p = libellesComposant(cle);
    return `<span class="prereq-message" data-key="${echapperHtml(cle)}" data-fr="${echapperHtml(p.fr)}" data-en="${echapperHtml(p.en)}">${echapperHtml(p[langueActive()] || p.fr)}</span>`;
}

function creerBoutonPiece(cle, iconPath) {
    const p = libellesComposant(cle);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'overlay-button toggle-mode-btn smart-repair-btn';
    b.dataset.key = cle;
    b.innerHTML = `<img src="${iconPath}" alt="${echapperHtml(cle)}" class="repair-toggle-icon"><span class="tool-btn-label"></span>`;
    poserLibelle(b.querySelector('.tool-btn-label'), p);
    poserNomAccessible(b, 'Prérequis : ' + p.fr, 'Prerequisites: ' + p.en);
    b.onclick = (e) => { e.stopPropagation(); selectRepairPart(cle); };
    return b;
}

function initBoutonsPieces() {
    document.querySelectorAll('.repair-btn').forEach(b => {
        const cle = b.dataset.key || b.getAttribute('aria-label');
        if (!cle) return;
        b.dataset.key = cle;
        const p = libellesComposant(cle);
        const label = b.querySelector('.tool-btn-label');
        if (label) poserLibelle(label, p);
        poserNomAccessible(b, p.fr, p.en);
    });
}

// Bascule Schéma / Guide : sans guide pour la pièce (ou sans onglet Guide sur la
// page, cas des anciens modèles), « Schéma » seul n'a aucune action → masquée.
function majBasculeVue() {
    const bascule = document.getElementById('viewToggle');
    if (!bascule) return;
    const guideBtn = document.getElementById('guideBtn');
    const visible = currentView !== 'grid' && !!guideBtn &&
        (currentView === 'guide' || !!currentGuideData);
    bascule.style.display = visible ? 'flex' : 'none';
}

// --- Menu des modèles : inerte quand il est fermé, focus géré à l'ouverture
let menuElementOrigine = null;
function definirMenuModeles(ouvert, deplacerFocus) {
    const menu = document.getElementById('hamburgerMenu');
    const voile = document.getElementById('menuOverlay');
    const bouton = document.getElementById('hamburgerButton');
    if (!menu) return;
    menu.classList.toggle('open', ouvert);
    if (voile) voile.classList.toggle('open', ouvert);
    document.body.classList.toggle('menu-open', ouvert);
    if (ouvert) {
        menu.removeAttribute('inert');
        menu.removeAttribute('aria-hidden');
    } else {
        menu.setAttribute('inert', '');
        menu.setAttribute('aria-hidden', 'true');
    }
    if (bouton) bouton.setAttribute('aria-expanded', String(ouvert));
    if (!deplacerFocus) return;
    if (ouvert) {
        menuElementOrigine = document.activeElement;
        const fermer = document.getElementById('closeMenu');
        setTimeout(() => { (fermer || menu).focus({ preventScroll: true }); }, 0);
    } else {
        const cible = (menuElementOrigine && document.contains(menuElementOrigine) && !menu.contains(menuElementOrigine))
            ? menuElementOrigine : bouton;
        menuElementOrigine = null;
        if (cible) cible.focus({ preventScroll: true });
    }
}

// --- En-tête : trois boutons distincts et nommés, utilisables au clavier
function initAccessibiliteEntete() {
    const menu = document.getElementById('hamburgerMenu');
    if (menu && !menu.hasAttribute('aria-label')) menu.setAttribute('aria-label', "Tous les modèles d'iPhone");

    const liste = document.getElementById('headerDropdown');
    const titre = liste && liste.querySelector('.header-dropdown-title');
    if (liste && titre) {
        if (!titre.hasAttribute('role')) titre.setAttribute('role', 'button');
        if (!titre.hasAttribute('tabindex')) titre.tabIndex = 0;
        titre.setAttribute('aria-haspopup', 'true');
        const synchro = () => titre.setAttribute('aria-expanded', String(liste.classList.contains('active')));
        synchro();
        liste.addEventListener('click', synchro);
        document.addEventListener('click', synchro);
        titre.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                e.preventDefault();
                titre.click();
                if (liste.classList.contains('active')) {
                    // la liste devient visible au début de sa transition : focus juste après
                    const premier = liste.querySelector('.header-dropdown-item.current') || liste.querySelector('.header-dropdown-item');
                    const essayer = (n) => {
                        if (!liste.classList.contains('active')) return;
                        premier.focus({ preventScroll: true });
                        if (document.activeElement !== premier && n > 0) setTimeout(() => essayer(n - 1), 40);
                    };
                    if (premier) essayer(10);
                }
            }
        });
    }

    // Bouton ☰ de la barre commune (injecté par shared-app.js) : il ouvre
    // confidentialité et thème — le nommer pour ne plus le confondre avec les deux autres.
    const reglages = document.querySelector('.global-floating-nav .actions-trigger');
    if (reglages) {
        if (!reglages.hasAttribute('aria-label')) reglages.setAttribute('aria-label', 'Confidentialité et thème');
        if (!reglages.getAttribute('title') || reglages.getAttribute('title') === 'Menu') reglages.setAttribute('title', 'Confidentialité et thème');
        const icone = reglages.querySelector('i');
        if (icone) icone.setAttribute('aria-hidden', 'true');
        const pilule = reglages.parentElement;
        const synchroReglages = () => reglages.setAttribute('aria-expanded', String(!!(pilule && pilule.classList.contains('open'))));
        synchroReglages();
        reglages.addEventListener('click', () => setTimeout(synchroReglages, 0));
    }
}

// --- Clavier : Échap ferme (Notes, plein écran, plateau, menus) ; Tab reste dans
// la fenêtre Notes ou le menu ouverts.
function elementsFocusables(racine) {
    return Array.from(racine.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter(el => !el.disabled && !el.closest('[inert]') && el.offsetParent !== null);
}

document.addEventListener('keydown', (e) => {
    const notes = document.getElementById('notesModal');
    const notesOuverte = notes && notes.classList.contains('active');
    const menu = document.getElementById('hamburgerMenu');
    const menuOuvert = menu && menu.classList.contains('open');

    if (e.key === 'Escape' || e.key === 'Esc') {
        const plein = document.getElementById('fullscreenModal');
        const plateau = document.getElementById('plateauModal');
        const liste = document.getElementById('headerDropdown');
        const pilule = document.querySelector('.global-floating-nav .header-actions.open');
        if (notesOuverte) { closeNotesModal(); }
        else if (plein && plein.classList.contains('active')) { closeFullscreen(); document.querySelector('.icon-fullscreen')?.focus({ preventScroll: true }); }
        else if (plateau && plateau.classList.contains('active')) { document.getElementById('closePlateau')?.click(); document.querySelector('.icon-custom')?.focus({ preventScroll: true }); }
        else if (menuOuvert) { definirMenuModeles(false, true); }
        else if (liste && liste.classList.contains('active')) {
            liste.classList.remove('active');
            const t = liste.querySelector('.header-dropdown-title');
            if (t) { t.setAttribute('aria-expanded', 'false'); t.focus({ preventScroll: true }); }
        }
        else if (pilule) { pilule.classList.remove('open'); pilule.querySelector('.actions-trigger')?.focus({ preventScroll: true }); }
        else {
            ['prereq-container', 'prereq-popover'].forEach(id => {
                const c = document.getElementById(id);
                if (c && c.style.display && c.style.display !== 'none') { c.style.display = 'none'; if (id === 'prereq-container') activePrereqPart = null; }
            });
            return;
        }
        e.preventDefault();
        return;
    }

    if (e.key === 'Tab' && (notesOuverte || menuOuvert)) {
        const racine = notesOuverte ? (notes.querySelector('[role="dialog"]') || notes) : menu;
        const f = elementsFocusables(racine);
        if (!f.length) return;
        const premier = f[0], dernier = f[f.length - 1];
        if (!racine.contains(document.activeElement)) { e.preventDefault(); premier.focus(); }
        else if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
    }
});

/* Préchargement par modèle (dette du conseil 18/12) : une fois le guide chargé,
   on demande au service worker de mettre au chaud, dans le cache hors ligne,
   les fichiers de CETTE page (feuilles, scripts, icônes, données). Une fois
   par onglet, silencieux si le SW n'est pas encore actif. */
(() => {
    if (!('caches' in window) || !navigator.serviceWorker || !navigator.serviceWorker.controller) return;
    const cle = 'precache:' + location.pathname;
    if (sessionStorage.getItem(cle)) return;
    const urls = new Set([location.href]);
    const ajoute = (v) => {
        if (!v) return;
        try {
            const u = new URL(v, location.href);
            if (u.origin === location.origin) urls.add(u.href);
        } catch (_) {}
    };
    document.querySelectorAll('link[href], script[src], img[src]').forEach((el) => {
        ajoute(el.getAttribute('href') || el.getAttribute('src'));
    });
    ajoute('data/guide_data.json');
    sessionStorage.setItem(cle, '1');
    navigator.serviceWorker.controller.postMessage({ type: 'precache', urls: Array.from(urls) });
})();
