#!/usr/bin/env python3
"""Voces de personajes del curso: pitidos por letra.

Uso (desde la raíz del repo; solo biblioteca estándar, sin red):
  python .claude/skills/voces-personajes/scripts/voces.py validar
  python .claude/skills/voces-personajes/scripts/voces.py agregar --id rosa --nombre "Doña Rosa" \
      --linea "¿Y eso cuánto me cuesta?" --timbre sine --hz 360 --ms 52 --vr 6 --color "#2f8f83"
  python .claude/skills/voces-personajes/scripts/voces.py pagina -o /tmp/voces
"""
import argparse
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
REGISTRO = RAIZ / "personajes.json"
MOTOR = RAIZ / "scripts" / "voces.js"
PLANTILLA = RAIZ / "plantilla" / "prueba.html"

TIMBRES = ("sine", "triangle", "square", "sawtooth")
LIMITES = {"hz": (60, 900), "ms": (20, 120), "vr": (0, 30)}
# Misma receta que voces.js: el pico de cada pitido, antes del volumen general.
FUERZA = {"sine": 1.0, "triangle": 0.75, "square": 0.32, "sawtooth": 0.38}
PICO_MAX = 0.25  # ningún pitido pasa de aquí: con más, el autor dijo que lastimaba el oído
ID = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
COLOR = re.compile(r"^#[0-9a-fA-F]{6}$")


def pico(p):
    return 0.22 * FUERZA[p["timbre"]] * min(1.1, max(0.55, 260 / p["hz"]))


def leer():
    return json.loads(REGISTRO.read_text(encoding="utf-8"))


def errores(datos):
    out = []
    vol = datos.get("volumen")
    if not isinstance(vol, (int, float)) or not 0.2 <= vol <= 0.8:
        out.append("volumen debe estar entre 0.2 y 0.8 (aprobado: 0.6)")
    vistos = set()
    for i, p in enumerate(datos.get("personajes", [])):
        nombre = p.get("id", f"#{i}")
        if not ID.match(str(p.get("id", ""))):
            out.append(f"{nombre}: id en minúsculas con guiones")
        if p.get("id") in vistos:
            out.append(f"{nombre}: id repetido")
        vistos.add(p.get("id"))
        for campo in ("nombre", "linea"):
            if not str(p.get(campo, "")).strip():
                out.append(f"{nombre}: falta {campo}")
        if p.get("timbre") not in TIMBRES:
            out.append(f"{nombre}: timbre debe ser uno de {', '.join(TIMBRES)}")
            continue
        for k, (lo, hi) in LIMITES.items():
            v = p.get(k)
            if not isinstance(v, (int, float)) or not lo <= v <= hi:
                out.append(f"{nombre}: {k} fuera de {lo}-{hi}")
        if "color" in p and not COLOR.match(str(p["color"])):
            out.append(f"{nombre}: color como #rrggbb")
        if not out and pico(p) > PICO_MAX:
            out.append(f"{nombre}: suena demasiado fuerte (pico {pico(p):.3f} > {PICO_MAX})")
    if not datos.get("personajes"):
        out.append("no hay personajes")
    return out


def cmd_validar(_):
    errs = errores(leer())
    for e in errs:
        print("✗", e)
    if errs:
        return 1
    d = leer()
    print(f"✓ {len(d['personajes'])} personajes válidos (volumen {d['volumen']})")
    return 0


def cmd_agregar(a):
    datos = leer()
    nuevo = {"id": a.id, "nombre": a.nombre, "linea": a.linea, "timbre": a.timbre,
             "hz": a.hz, "ms": a.ms, "vr": a.vr}
    if a.color:
        nuevo["color"] = a.color
    datos["personajes"] = [p for p in datos["personajes"] if p["id"] != a.id] + [nuevo]
    errs = errores(datos)
    if errs:
        for e in errs:
            print("✗", e)
        return 1
    REGISTRO.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"✓ {a.nombre} guardado en personajes.json")
    return 0


def cmd_pagina(a):
    datos = leer()
    errs = errores(datos)
    if errs:
        for e in errs:
            print("✗", e)
        return 1
    if a.solo:
        quiero = set(a.solo.split(","))
        datos["personajes"] = [p for p in datos["personajes"] if p["id"] in quiero]
    html = PLANTILLA.read_text(encoding="utf-8")
    json_seguro = json.dumps(datos, ensure_ascii=False).replace("<", "\\u003c")
    html = html.replace("/*MOTOR*/", MOTOR.read_text(encoding="utf-8")).replace("/*PERSONAJES*/", json_seguro)
    dest = Path(a.o)
    dest.mkdir(parents=True, exist_ok=True)
    (dest / "index.html").write_text(html, encoding="utf-8")
    print(f"✓ página de prueba en {dest / 'index.html'} ({len(datos['personajes'])} personajes)")
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("validar", help="revisa personajes.json")
    ag = sub.add_parser("agregar", help="agrega o reemplaza un personaje")
    ag.add_argument("--id", required=True)
    ag.add_argument("--nombre", required=True)
    ag.add_argument("--linea", required=True, help="frase de prueba, sacada del curso")
    ag.add_argument("--timbre", default="triangle", choices=TIMBRES)
    ag.add_argument("--hz", type=float, required=True)
    ag.add_argument("--ms", type=float, default=50)
    ag.add_argument("--vr", type=float, default=5)
    ag.add_argument("--color")
    pg = sub.add_parser("pagina", help="arma la página de prueba con todos los personajes")
    pg.add_argument("-o", required=True, help="carpeta de salida")
    pg.add_argument("--solo", help="ids separados por coma")
    a = ap.parse_args(argv)
    return {"validar": cmd_validar, "agregar": cmd_agregar, "pagina": cmd_pagina}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
