"""Calle jugable (pedido del autor, 31 dic 2026): Paco camina con el teclado y los personajes hablan."""
import importlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "site"
JUEGO = SITE / "labs-calle-juego.js"
DIALOGOS = SITE / "labs-calle-dialogos.js"
CSS = ROOT / "design" / "themes" / "calle-juego.css"


def test_el_juego_carga_despues_de_dialogos_y_antes_de_la_calle():
    sys.path.insert(0, str(ROOT / "scripts"))
    build_pages = importlib.import_module("build_pages")
    script = build_pages.LAB_STREET_SCRIPT
    orden = [script.index(nombre) for nombre in ("labs-calle-fondos.js", "labs-calle-dialogos.js", "labs-calle-juego.js", 'labs-calle.js"')]
    assert orden == sorted(orden)
    assert build_pages.LAB_STREET_GAME_STYLE == "themes/calle-juego.css"


def test_el_juego_solo_dibuja_con_la_paleta_y_no_llama_a_la_red():
    for archivo in (JUEGO, CSS):
        texto = archivo.read_text(encoding="utf-8")
        assert not re.search(r"#[0-9a-fA-F]{3,6}\b|rgba?\(", texto), archivo.name
        assert "green" not in texto, archivo.name
    juego = JUEGO.read_text(encoding="utf-8")
    assert "fetch(" not in juego and "XMLHttpRequest" not in juego
    # Solo guarda los días seguidos de visita; lee el avance y la sesión sin cambiarlos.
    assert re.findall(r'localStorage\.setItem\("([^"]+)"', juego) == ["tads-calle-dias"]


def test_las_flechas_solo_mueven_a_paco_con_la_calle_enfocada():
    juego = JUEGO.read_text(encoding="utf-8")
    assert 'vista.addEventListener("keydown"' in juego
    assert "document.addEventListener(\"keydown\"" not in juego and "window.addEventListener(\"keydown\"" not in juego


@pytest.mark.skipif(shutil.which("node") is None, reason="sin node")
def test_cada_escena_tiene_su_dialogo():
    codigo = (
        "global.window = {};"
        f"eval(require('fs').readFileSync({json.dumps(str(SITE / 'labs-calle-fondos.js'))}, 'utf8'));"
        f"eval(require('fs').readFileSync({json.dumps(str(DIALOGOS))}, 'utf8'));"
        "const F = window.TADS_CALLE_FONDOS, D = window.TADS_CALLE_DIALOGOS;"
        "const ids = F.arranque[1].map((e) => e.id);"
        "for (const temas of Object.values(F.temas)) for (const e of Object.values(temas)) ids.push(e.id);"
        "process.stdout.write(JSON.stringify({ ids, D }));"
    )
    datos = json.loads(subprocess.run(["node", "-e", codigo], check=True, capture_output=True, text=True).stdout)
    dialogos = datos["D"]
    faltan = [i for i in datos["ids"] if i not in dialogos]
    assert not faltan, f"escenas sin diálogo: {faltan}"
    for clave, d in dialogos.items():
        assert d["n"] and d["g"] and d["r"], clave
        assert len(d["f"]) == 2 and all(d["f"]), clave
