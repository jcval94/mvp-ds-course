"""Capa «vivo» de laboratorios y niveles (pedido del autor, 25 dic 2026)."""
import importlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _build_pages():
    sys.path.insert(0, str(ROOT / "scripts"))
    return importlib.import_module("build_pages")


def test_cada_pagina_con_tema_lleva_la_capa_vivo(tmp_path):
    build_pages = _build_pages()
    destino = tmp_path / "level-3"
    (destino / "assets").mkdir(parents=True)
    (destino / "index.html").write_text("<html><head></head><body><main class=\"home\"></main></body></html>", encoding="utf-8")
    themes = {"brand": "The Agentic D. Scientist", "themes": [{"stylesheet": "themes/level-estudio.css", "levels": [3]}]}
    assert build_pages.apply_course_theme(destino, 3, themes)
    html = (destino / "index.html").read_text(encoding="utf-8")
    assert f"../../design/{build_pages.LAB_LIVE_STYLE}" in html
    assert f"{build_pages.LAB_LIVE_SCRIPT}</body>" in html


def test_los_bits_de_laboratorio_no_tocan_los_de_las_lecciones():
    script = (ROOT / "site" / "labs-vivo.js").read_text(encoding="utf-8")
    assert '"tads-labs-v1"' in script
    # Las lecciones (y el Top 5) solo se leen: nunca se escriben desde los laboratorios.
    assert "setItem(CLAVE_LECCIONES" not in script
    estilos = (ROOT / "design" / "themes" / "vivo.css").read_text(encoding="utf-8")
    assert "prefers-reduced-motion" in estilos
