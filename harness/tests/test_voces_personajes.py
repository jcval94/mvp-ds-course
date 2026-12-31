"""La skill de voces de personajes: registro válido, motor y validador con la misma receta, página de prueba armada."""
import json
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SKILL = RAIZ / ".claude" / "skills" / "voces-personajes"
sys.path.insert(0, str(SKILL / "scripts"))
import voces  # noqa: E402


def test_registro_valido():
    assert voces.errores(voces.leer()) == []


def test_motor_y_validador_usan_la_misma_receta(tmp_path):
    casos = [{"timbre": t, "hz": h, "ms": 50, "vr": 0} for t in voces.TIMBRES for h in (60, 190, 330, 540, 900)]
    js = (
        "const v=require(process.argv[1]);"
        "console.log(JSON.stringify(JSON.parse(process.argv[2]).map(p=>v.pico(p))))"
    )
    out = subprocess.run(["node", "-e", js, str(SKILL / "scripts" / "voces.js"), json.dumps(casos)],
                         capture_output=True, text=True, check=True).stdout
    for p, pj in zip(casos, json.loads(out)):
        assert abs(voces.pico(p) - pj) < 1e-9, p
        assert pj <= voces.PICO_MAX


def test_pagina_de_prueba(tmp_path):
    assert voces.main(["pagina", "-o", str(tmp_path)]) == 0
    html = (tmp_path / "index.html").read_text(encoding="utf-8")
    assert "/*MOTOR*/" not in html and "/*PERSONAJES*/" not in html
    assert "VocesPersonajes.crear" in html and 'db.doc("notas/"' in html
    for p in voces.leer()["personajes"]:
        assert p["linea"] in html


def test_rechaza_voz_fuera_de_rango():
    datos = voces.leer()
    datos["personajes"].append({"id": "x", "nombre": "X", "linea": "Hola.", "timbre": "square", "hz": 2000, "ms": 50, "vr": 0})
    assert any("hz fuera" in e for e in voces.errores(datos))
