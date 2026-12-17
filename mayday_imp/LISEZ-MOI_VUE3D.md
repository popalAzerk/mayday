# Aperçu mayday_imp — Vue 3D interactive iPhone Duo (17/12/2026)

Cet aperçu est une **copie complète du site de production actuel** avec UNE addition :
la vue 3D interactive de l'iPhone Duo (modèle 134 pièces / 66 vis, modèle de José
exporté du Claude Mac), adaptée à l'esthétique Mayday. La production à la racine
n'est pas modifiée par ce commit.

## Où consulter (avec les identifiants du gate)
- Schémas : https://mayday.popalazerk.com/mayday_imp/iPhone/guides/iphone_duo_screw
  → première carte « Vue 3D interactive »
- Page 3D directe : https://mayday.popalazerk.com/mayday_imp/iPhone/guides/iphone_duo_3d

## Contenu de l'ajout (sous mayday_imp/ uniquement)
- iPhone/guides/iphone_duo_3d.html — page 3D restylée Mayday (palette, SF Pro, bleu action,
  rouge avertissements, thème clair/sombre canonique, pill de navigation)
- iPhone/models/iPhone_Duo/3d/ — model.json (5,3 Mo) + three.r128.min.js local (aucun CDN)
- iPhone/icons_repair/square/Duo_3D.png — icône line-art de la carte d'entrée
- iPhone/guides/iphone_duo_screw.html — carte « Vue 3D interactive » ajoutée en tête de grille
- iPhone/offline-manifest.json — régénéré (43,4 Mo, les 4 fichiers 3D inclus)

## Limitation connue (identique au précédent aperçu)
Le bouton « Télécharger hors ligne » de l'aperçu liste des chemins absolus (/iPhone/…) :
il mettrait en cache la **production**, pas la copie d'aperçu. Ne pas l'utiliser ici.

## Fichiers partagés non modifiés
app.js, styles.css, shared-theme.css, shared-app.js — aucune modification (pas de bump ?v= à faire).
