#!/usr/bin/env python3
# Descarga el leaderboard publico de DEADLOCK (top 1000 por region) a data/deadlock/.
# Fuente: api.deadlock-api.com (datos del leaderboard oficial de Valve). Solo libreria estandar.
import json, os, time, urllib.request

BASE = "https://api.deadlock-api.com/v1/leaderboard/"
REGIONES = [("Europe", "Europa"), ("NAmerica", "Norteamérica"), ("SAmerica", "Sudamérica"), ("Asia", "Asia"), ("Oceania", "Oceanía")]
CARPETA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "deadlock")
os.makedirs(CARPETA, exist_ok=True)


def bajar(url):
    req = urllib.request.Request(url, headers={"User-Agent": "CruelTracker/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


# Nombres de heroes (opcional: si falla, la tabla sale sin heroes)
heroes = {}
try:
    for h in bajar("https://assets.deadlock-api.com/v2/heroes?only_active=true"):
        heroes[str(h["id"])] = h.get("name", "")
    print("heroes:", len(heroes))
except Exception as e:
    print("sin nombres de heroes:", e)

indice = []
for id_, nombre in REGIONES:
    try:
        filas = [{"rank": e.get("rank"), "name": e.get("account_name", ""), "heroes": e.get("top_hero_ids", [])}
                 for e in bajar(BASE + id_).get("entries", [])]
        with open(os.path.join(CARPETA, id_.lower() + ".js"), "w", encoding="utf-8") as f:
            f.write("window.DEADLOCK_DATA=window.DEADLOCK_DATA||{};window.DEADLOCK_DATA[%s]=%s;" %
                    (json.dumps(id_.lower()), json.dumps(filas, ensure_ascii=False, separators=(",", ":"))))
        indice.append({"id": id_.lower(), "region": nombre})
        print("ok", id_, len(filas))
        time.sleep(1)
    except Exception as e:
        print("FALLO", id_, e)

if indice:
    with open(os.path.join(CARPETA, "index.js"), "w", encoding="utf-8") as f:
        f.write("window.DEADLOCK_INDEX=%s;window.DEADLOCK_HEROES=%s;window.DEADLOCK_UPDATED=%s;" %
                (json.dumps(indice, ensure_ascii=False), json.dumps(heroes, ensure_ascii=False), json.dumps(time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime()))))
print("Listo:", len(indice), "regiones")
