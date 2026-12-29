"""Lit les flux de robot/sources.json et écrit fil.json : titre, lien, média, heure. Aucun texte ni photo."""
import html, json, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime

PAR_SOURCE = 20
nom = lambda e: e.tag.rsplit("}", 1)[-1]


def date(txt):
    try:
        d = parsedate_to_datetime(txt)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat(txt.replace("Z", "+00:00"))
        except ValueError:
            return None
    return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)


def lire(xml, source, maintenant):
    infos = []
    for e in ET.fromstring(xml).iter():
        if nom(e) not in ("item", "entry"):
            continue
        titre = lien = d = None
        for c in e:
            n, t = nom(c), " ".join("".join(c.itertext()).split())
            if n == "title" and not titre:
                titre = html.unescape(t)
            elif n == "link" and not lien and c.get("rel", "alternate") == "alternate":
                lien = c.get("href") or t
            elif n in ("pubDate", "published", "date") and not d and t:
                d = date(t)
        if titre and d and lien and lien.startswith(("https://", "http://")) and d < maintenant + timedelta(minutes=10):
            infos.append({"titre": titre[:300], "lien": lien, "media": source["nom"], "date": d.strftime("%Y-%m-%dT%H:%M:%SZ")})
    return sorted(infos, key=lambda i: i["date"], reverse=True)[:PAR_SOURCE]


def main():
    sources = json.load(open("robot/sources.json", encoding="utf-8"))
    maintenant, infos, vus = datetime.now(timezone.utc), [], set()
    for s in sources:
        try:
            r = urllib.request.Request(s["flux"], headers={"User-Agent": "CorbeauIndependant/1.0 (lecteur de flux RSS)"})
            with urllib.request.urlopen(r, timeout=30) as f:
                l = lire(f.read(8_000_000), s, maintenant)
            print(s["nom"], ":", len(l), "titres")
            for i in l:
                if i["lien"] not in vus:
                    vus.add(i["lien"])
                    infos.append(i)
        except Exception as x:
            print(s["nom"], ": échec,", x)
    if not infos:
        sys.exit("Aucun flux lisible : l'ancien fil est gardé.")
    infos.sort(key=lambda i: i["date"], reverse=True)
    json.dump({"maj": maintenant.strftime("%Y-%m-%dT%H:%M:%SZ"), "sources": [{"nom": s["nom"], "site": s["site"]} for s in sources], "infos": infos},
              open("fil.json", "w", encoding="utf-8"), ensure_ascii=False)


if __name__ == "__main__":
    main()
