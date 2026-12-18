#!/usr/bin/env python3
"""Verrou d'accessibilité du générateur JSON→HTML (dette du conseil 18/12).

À exécuter APRÈS toute régénération de guides, AVANT le push — si ce script
échoue, le push est bloqué. Règles statiques, sans dépendance, sur les pages
de iPhone/guides/ : invariants qui ont fugué trois fois par le passé.

  1. <html lang="fr">
  2. favicon <link rel="icon">
  3. meta viewport
  4. gris #86868b interdit (contraste 3,33:1 — la valeur du site est #6c6c70)
  5. aucune police en px < 12 (texte illisible, défaut n°1 des 106)

Sortie : 0 si tout passe, 1 avec le décompte. Le décompte de référence du
détecteur Impeccable complet (exécuté à la main, mesures fines, cibles
tactiles…) est 57 au 18/12 ; le verrou ne remplace pas cette mesure, il
empêche la RÉGRESSION des invariants.
"""
import glob, os, re, sys

RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
VIOL = []

def violations(t):
    n = []
    if not re.search(r'<html[^>]*lang="fr"', t): n.append('lang="fr" manquant')
    if 'rel="icon"' not in t and 'favicon' not in t: n.append('favicon manquante')
    if 'name="viewport"' not in t: n.append('meta viewport manquante')
    if re.search(r'#86868b', t, re.I): n.append('gris #86868b interdit (contraste 3,33:1) — remplacer par #6c6c70')
    for taille in re.findall(r'font-size:\s*([0-9.]+)px', t):
        if float(taille) < 12: n.append(f'police {taille}px < 12px (interdit)')
    return n

pages = sorted(glob.glob(os.path.join(RACINE, 'iPhone', 'guides', '*.html')))
if not pages:
    print('verif_accessibilite : aucune page guide trouvée — vérifier la racine'); sys.exit(2)
for p in pages:
    n = violations(open(p, encoding='utf-8', errors='replace').read())
    if n: VIOL.append((os.path.relpath(p, RACINE), n))

total = sum(len(x[1]) for x in VIOL)
if total:
    print(f'VERROU DÉCLENCHÉ : {total} violation(s) sur {len(VIOL)} page(s) — PUSH BLOQUÉ :')
    for chemin, n in VIOL[:12]:
        for x in n[:3]:
            print(f'  {chemin} : {x}')
    if len(VIOL) > 12: print(f'  … et {len(VIOL) - 12} autres pages')
    sys.exit(1)
print(f'verif_accessibilite : OK — {len(pages)} pages, tous les invariants tiennent.')
