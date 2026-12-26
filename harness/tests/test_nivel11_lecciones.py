"""Lecciones del Nivel 11: módulo, ruta de clases, bits declarados, fuente y paleta del curso."""

from __future__ import annotations

import re
from pathlib import Path

from harness.config import ROOT

LECCIONES = sorted((ROOT / "lecciones" / "nivel-11").glob("t*/index.html"))
ESTRUCTURA = (ROOT / "docs" / "ESTRUCTURA_GENERACION_1.md").read_text(encoding="utf-8")


def _titulos_de_clase() -> dict[int, str]:
    filas = re.findall(r"^\| (\d+) · [^|]+\| \*\*(.+?)\*\* \|", ESTRUCTURA, flags=re.M)
    return {int(numero): titulo for numero, titulo in filas}


def test_hay_cuatro_lecciones():
    assert len(LECCIONES) == 4


def test_encabezado_dice_el_modulo_del_nivel():
    assert "Nivel 11 · Análisis responsable" in ESTRUCTURA
    for path in LECCIONES:
        html = path.read_text(encoding="utf-8")
        assert '<section class="hero">\n    <p class="eyebrow">Módulo 10 · Firmar la decisión</p>' in html, path


def test_ruta_usa_el_titulo_de_cada_clase():
    titulos = _titulos_de_clase()
    for path in LECCIONES:
        html = path.read_text(encoding="utf-8")
        clases = re.findall(r'<span class="when clase">CLASE (\d+)</span><span class="what"><b>([^<]+)</b><span>([^<]+)</span>', html)
        assert clases, path
        for numero, titulo, linea in clases:
            assert titulo == titulos[int(numero)], (path, numero, titulo)
            assert "2027" not in linea and " · " in linea, (path, linea)


def test_terminar_declara_los_bits_que_promete():
    for path in LECCIONES:
        html = path.read_text(encoding="utf-8")
        botones = re.findall(r"<button[^>]*data-terminar[^>]*>Terminar · \+\d+ bits", html)
        assert botones, path
        for boton in botones:
            declarado = re.search(r'data-bits="(\d+)"', boton)
            prometido = re.search(r"\+(\d+) bits", boton)
            assert declarado and declarado.group(1) == prometido.group(1), (path, boton)


def test_sin_verde_azulado_ni_inter_en_graficas():
    for path in LECCIONES:
        for archivo in (path, path.with_name("arcade.js")):
            texto = archivo.read_text(encoding="utf-8")
            assert "teal-pix" not in texto and "--tq-teal" not in texto and 'T("teal")' not in texto, archivo
            assert '"font-family": "Inter"' not in texto and "svg text{font-family:Inter" not in texto, archivo


def test_concepto_de_equidad_en_espanol():
    html = (ROOT / "lecciones" / "nivel-11" / "t1-etica-y-sesgo" / "index.html").read_text(encoding="utf-8")
    assert "<b>Fairness</b>" not in html and ">Fairness</span>" not in html and "<h3>Fairness</h3>" not in html
    generador = (ROOT / "scripts" / "generate_level11.py").read_text(encoding="utf-8")
    assert '"Fairness"' not in generador and "fairness, daño" not in generador
