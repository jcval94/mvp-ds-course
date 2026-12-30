"""Fondos de la Calle del puesto (plan del autor, 29 dic 2026): hasta cuatro escenas por nivel y Canaca al arranque."""
import importlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
FONDOS = ROOT / "site" / "labs-calle-fondos.js"


def _slugs_por_nivel():
    niveles = {}
    for manifest in sorted((ROOT / "generated").glob("*-level-*/manifest.json")):
        datos = json.loads(manifest.read_text(encoding="utf-8"))
        niveles[int(datos["level"])] = [b["href"].split("?")[0].removesuffix(".html") for b in datos.get("blocks", [])]
    return niveles


def test_los_fondos_cargan_antes_de_la_calle():
    sys.path.insert(0, str(ROOT / "scripts"))
    build_pages = importlib.import_module("build_pages")
    script = build_pages.LAB_STREET_SCRIPT
    assert script.index("labs-calle-fondos.js") < script.index("labs-calle.js\"")


def test_los_fondos_solo_dibujan_con_la_paleta():
    texto = FONDOS.read_text(encoding="utf-8")
    assert "localStorage" not in texto and "sessionStorage" not in texto
    assert not re.search(r"#[0-9a-fA-F]{3,6}\b|rgba?\(", texto)
    assert "green" not in texto


@pytest.mark.skipif(shutil.which("node") is None, reason="sin node")
def test_hasta_cuatro_escenas_por_nivel_y_cada_una_en_un_tema_real():
    codigo = (
        "global.window = {};"
        f"eval(require('fs').readFileSync({json.dumps(str(FONDOS))}, 'utf8'));"
        "const F = window.TADS_CALLE_FONDOS;"
        "const out = {};"
        "for (const [n, temas] of Object.entries(F.temas)) out[n] = Object.fromEntries(Object.entries(temas).map(([s, e]) => {"
        "  const svg = e.frente(40) + (e.cielo ? e.cielo(40) : '');"
        "  return [s, { w: e.w, ok: typeof svg === 'string' && !svg.includes('undefined') && !svg.includes('NaN') }];"
        "}));"
        "out.arranque = Object.keys(F.arranque);"
        "process.stdout.write(JSON.stringify(out));"
    )
    datos = json.loads(subprocess.run(["node", "-e", codigo], check=True, capture_output=True, text=True).stdout)
    assert datos.pop("arranque") == ["1"]
    slugs = _slugs_por_nivel()
    for nivel, escenas in datos.items():
        extras = 2 if nivel == "1" else 0
        assert len(escenas) + extras <= 4, f"N{nivel} tiene más de 4 escenas"
        for slug, escena in escenas.items():
            assert slug in slugs[int(nivel)], f"N{nivel} {slug} no es un tema del nivel"
            assert escena["ok"], f"N{nivel} {slug} dibuja undefined o NaN"
            assert 0 < escena["w"] <= 60
