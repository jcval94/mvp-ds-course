"""Lecciones del Nivel 5 (lecciones/nivel-05/): coherencia con el curso y con el sistema visual."""

from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

from harness.config import ROOT

NIVEL5 = sorted((ROOT / "lecciones" / "nivel-05").glob("t*"))
# Verdes que el tema de lecciones no reasigna cuando van escritos a mano (lima, verde, verde azulado claro).
VERDES = ("#c8f36a", "#7fe08a", "#e2f2ef", "--tq-lime", "--tq-teal")


def _html(carpeta: Path) -> str:
    return (carpeta / "index.html").read_text(encoding="utf-8")


def test_hay_siete_lecciones():
    assert len(NIVEL5) == 7


def test_modulo_del_curso():
    # docs/ESTRUCTURA_GENERACION_1.md: el Nivel 5 es el Módulo 6 · Dónde viven los datos.
    for carpeta in NIVEL5:
        assert '<p class="eyebrow">Módulo 6 · Dónde viven los datos</p>' in _html(carpeta), carpeta.name


def test_ids_unicos():
    for carpeta in NIVEL5:
        repetidos = [k for k, n in Counter(re.findall(r'\sid="([^"]+)"', _html(carpeta))).items() if n > 1]
        assert repetidos == [], f"{carpeta.name}: {repetidos}"


def test_bits_del_boton_coinciden_con_su_texto():
    for carpeta in NIVEL5:
        botones = re.findall(r"<button[^>]*data-terminar[^>]*>[^<]*</button>", _html(carpeta))
        assert botones, carpeta.name
        for boton in botones:
            bits = re.search(r'data-bits="(\d+)"', boton)
            texto = re.search(r"\+(\d+) bits", boton)
            assert bits and texto and bits.group(1) == texto.group(1), f"{carpeta.name}: {boton}"


def test_clases_con_titulo_y_dia():
    for carpeta in NIVEL5:
        clases = re.findall(r'<span class="when clase">CLASE (\d+)</span><span class="what"><b>([^<]+)</b><span>([^<]+)</span>', _html(carpeta))
        assert clases, carpeta.name
        for numero, titulo, dia in clases:
            assert titulo != f"Clase {numero}" and titulo != "Sesión en vivo", f"{carpeta.name}: clase {numero}"
            assert re.match(r"(Vie|Sáb) \d+ abr · ", dia), f"{carpeta.name}: {dia}"


def test_escenas_sin_verde():
    for carpeta in NIVEL5:
        for archivo in ("arcade.js", "index.html"):
            texto = (carpeta / archivo).read_text(encoding="utf-8")
            # El :root de la lección declara --lime y --teal; el tema los reasigna. Se revisa el resto.
            texto = re.sub(r":root\{.*?\}", "", texto, count=1, flags=re.S)
            assert not [v for v in VERDES if v in texto], f"{carpeta.name}/{archivo}"
