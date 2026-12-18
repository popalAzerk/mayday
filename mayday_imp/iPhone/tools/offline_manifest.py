#!/usr/bin/env python3
"""Génère iPhone/offline-manifest.json : la liste des fichiers du pack « hors ligne » des Screw Diagrams.
À relancer après tout ajout de modèle / image / page (python3 iPhone/tools/offline_manifest.py depuis la racine).
Les photos des guides hébergées par Apple (cdsassets.apple.com, ~5 Go) ne sont PAS incluses."""
import hashlib, json, os, urllib.parse

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
EXT = {".html", ".css", ".js", ".json", ".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".woff2"}
EXCLUS = {"iPhone/tools", "iPhone/offline-manifest.json", "iPhone/sw.js"}

def fichiers():
    out = []
    for d in ["iPhone"]:
        for dp, dn, fn in os.walk(os.path.join(RACINE, d)):
            rel_dir = os.path.relpath(dp, RACINE)
            if any(rel_dir == e or rel_dir.startswith(e + "/") for e in EXCLUS): continue
            dn[:] = [x for x in dn if not x.startswith(".")]
            for f in fn:
                rel = os.path.join(rel_dir, f)
                if rel in EXCLUS or f.startswith(".") or os.path.splitext(f)[1].lower() not in EXT: continue
                out.append(rel)
    for rel in ["assets/css/shared-theme.css", "assets/js/shared-app.js", "Mac/assets/css/fontawesome.min.css"]:
        out.append(rel)
    for f in sorted(os.listdir(os.path.join(RACINE, "Mac/assets/webfonts"))):
        if f.endswith(".woff2"): out.append("Mac/assets/webfonts/" + f)
    return sorted(set(out))

if __name__ == "__main__":
    h = hashlib.sha256(); total = 0; liste = []
    for rel in fichiers():
        p = os.path.join(RACINE, rel); data = open(p, "rb").read()
        h.update(rel.encode()); h.update(data); total += len(data)
        liste.append(["/" + urllib.parse.quote(rel), len(data)])
    man = {"version": h.hexdigest()[:12], "octets": total, "fichiers": liste}
    json.dump(man, open(os.path.join(RACINE, "iPhone/offline-manifest.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"{len(liste)} fichiers, {total/1048576:.1f} Mo, version {man['version']}")
