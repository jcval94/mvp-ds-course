"""Arreglos comunes de los laboratorios publicados (revisión de los 13 niveles, 27 dic 2026)."""

from __future__ import annotations

import importlib
import sys

from harness.config import ROOT

sys.path.insert(0, str(ROOT / "scripts"))
student_publication = importlib.import_module("student_publication")
build_pages = importlib.import_module("build_pages")


def _leccion() -> dict:
    return {
        "id": "true-positive", "title": "TP", "action": "Comparar estados de tp",
        "visual": {"states": [{
            "markers": ["true-positive", "matriz_confusion@L7.3"],
            "marks": [{"evidenceId": "tp-1", "label": "Antes de decidir", "value": "true-positive · matriz_confusion@L7.3"}],
            "bars": [{"label": "Valor A", "value": 48, "display": "48.000"},
                     {"label": "Valor B", "value": -2.2e-16, "display": "-0.000"},
                     {"label": "Valor C", "value": 0.25, "display": "0.250"}],
        }]},
        "practiceStory": {"cases": [{"context": "Paco evalúa", "pressure": "merma y faltantes cuestan"}]},
        "accessibleSummary": "TP: celda resaltada. celda real alta, p. ej. una noche",
    }


def test_limpia_etiquetas_internas_siglas_mayusculas_y_decimales():
    datos = {"modules": {"m": {"id": "m", "title": "Matriz", "lessons": [_leccion()]}}}
    student_publication.clean_visible_text(datos)
    leccion = datos["modules"]["m"]["lessons"][0]
    estado = leccion["visual"]["states"][0]
    assert estado["markers"] == ["TP"]
    assert estado["marks"][0]["value"] == "TP"
    assert estado["marks"][0]["evidenceId"] == "tp-1"
    assert [b["display"] for b in estado["bars"]] == ["48", "0", "0.250"]
    assert leccion["action"] == "Comparar estados de TP"
    assert leccion["id"] == "true-positive"
    assert leccion["practiceStory"]["cases"][0]["pressure"] == "Merma y faltantes cuestan"
    assert leccion["accessibleSummary"] == "TP: celda resaltada. Celda real alta, p. ej. una noche"


def test_laboratorios_publicados_sin_etiquetas_internas_ni_conteos_con_decimales():
    build_pages.main()
    for nivel in (3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14):
        assets = build_pages.BUILD / "labs" / f"level-{nivel}" / "assets"
        curriculo = (assets / "curriculum.js").read_text(encoding="utf-8")
        assert "@L" not in curriculo, nivel
        assert build_pages.RENDERER_2X2_OLD not in (assets / "renderers.js").read_text(encoding="utf-8"), nivel
        portada = (build_pages.BUILD / "labs" / f"level-{nivel}" / "index.html").read_text(encoding="utf-8")
        assert '<header class="app-header portada-cab">' in portada, nivel
        assert portada.count("Abrir laboratorio →") == portada.count('<a class="card" '), nivel


def test_barra_de_portada_una_sola_vez():
    html = ('<body><main class="home"><h1>Nivel 7 · Evaluación</h1><div class="cards">'
            '<a class="card" href="a.html"><b>A</b><span>4 conceptos</span></a></div></main></body>')
    una = build_pages.studio_home_bar(html, "Marca")
    assert una.count("portada-cab") == 1 and "Nivel 7 · Evaluación</div>" in una
    assert '<span>4 conceptos</span><span class="card-abrir">Abrir laboratorio →</span></a>' in una
    assert build_pages.studio_home_bar(una, "Marca") == una
