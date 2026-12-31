"""HOME de los laboratorios: lleva a Mi avance, abierto en el nivel de donde viene (pedido del autor, 30 dic 2026)."""

from __future__ import annotations

import importlib
import re
import sys

from harness.config import ROOT

sys.path.insert(0, str(ROOT / "scripts"))
build_pages = importlib.import_module("build_pages")

NIVELES = (1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14)
HOME_HTML = re.compile(r'<a[^>]*href="([^"]+)"[^>]*>HOME</a>')
HOME_JS = re.compile(r'homeHref = \(\) =>\s*location\.pathname\.includes\("/labs/level-"\)\s*\?\s*"([^"]+)"')


def test_home_de_cada_nivel_lleva_a_mi_avance():
    build_pages.main()
    for nivel in NIVELES:
        carpeta = build_pages.BUILD / "labs" / f"level-{nivel}"
        destino = f"../../alumno.html#lecciones-n{nivel}"
        portada = (carpeta / "index.html").read_text(encoding="utf-8")
        assert HOME_HTML.findall(portada) == [destino], nivel
        app = (carpeta / "assets" / "app.js").read_text(encoding="utf-8")
        assert HOME_JS.findall(app) == [destino], nivel
        for pagina in carpeta.glob("*.html"):
            assert set(HOME_HTML.findall(pagina.read_text(encoding="utf-8"))) <= {destino}, pagina
    # Mi avance lee ese ancla para abrir el nivel y bajar a la lista de niveles.
    assert "#lecciones(?:-n(\\d+))?$" in (ROOT / "site" / "alumno.js").read_text(encoding="utf-8")


def test_build_docente_conserva_home_a_la_portada():
    assert build_pages.lab_home_href(4, True) == "../../index.html"
    html = '<body><main class="home"><h1>Nivel 4</h1><div class="cards"></div></main></body>'
    assert 'class="portada-home" href="../../index.html"' in build_pages.studio_home_bar(html, "Marca")
    assert ('class="portada-home" href="../../alumno.html#lecciones-n4"'
            in build_pages.studio_home_bar(html, "Marca", build_pages.lab_home_href(4, False)))
