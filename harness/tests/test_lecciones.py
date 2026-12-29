"""Lecciones del formato nuevo: carpeta lecciones/ y su publicación en labs/level-N/lecciones/."""

from __future__ import annotations

import json
from pathlib import Path

from harness import validate
from harness.config import ROOT


def _leccion(base: Path, carpeta: str, nivel: int, tema: int, titulo: str, celebracion: bool) -> dict:
    (base / carpeta).mkdir(parents=True)
    script = '<script src="celebracion.js"></script>' if celebracion else ""
    (base / carpeta / "index.html").write_text(
        f"<html><head><title>Nivel {nivel} · {titulo}</title></head><body>{script}</body></html>", encoding="utf-8"
    )
    (base / carpeta / "arcade.js").write_text("", encoding="utf-8")
    return {"nivel": nivel, "tema": tema, "titulo": titulo, "carpeta": carpeta, "celebracion": celebracion}


def test_lecciones_del_repo_son_validas():
    assert validate.validate_lessons() == []


def test_indice_cubre_todas_las_lecciones_y_coincide_con_la_puerta_de_pago():
    index = json.loads((ROOT / "lecciones" / "lecciones.json").read_text(encoding="utf-8"))
    niveles = {leccion["nivel"] for leccion in index["lecciones"]}
    publicados = {int(path.name.rsplit("-", 1)[-1]) for path in (ROOT / "generated").glob("*-level-*")}
    # Cada lección se publica dentro de un nivel que ya existe, para que la puerta de pago la cubra.
    assert niveles <= publicados


def test_detecta_titulo_celebracion_y_carpetas_sin_indice(tmp_path):
    base = tmp_path / "lecciones"
    buena = _leccion(base, "nivel-02/t2-distribuciones", 2, 2, "Distribuciones", True)
    mala = _leccion(base, "nivel-03/t1-probabilidad", 3, 1, "Probabilidad básica", False)
    mala["titulo"] = "Otra cosa"
    _leccion(base, "nivel-04/t1-suelta", 4, 1, "Suelta", False)
    (base / "lecciones.json").write_text(json.dumps({"schema_version": 1, "lecciones": [buena, mala]}), encoding="utf-8")
    errores = validate.validate_lessons(tmp_path)
    assert any("comun/celebracion.js" in e for e in errores)
    assert any("t1-probabilidad" in e and "título" in e for e in errores)
    assert any("t1-suelta" in e and "no está en lecciones.json" in e for e in errores)


def test_build_publica_lecciones_bajo_su_nivel(tmp_path, monkeypatch):
    import importlib
    import sys

    sys.path.insert(0, str(ROOT / "scripts"))
    build_pages = importlib.import_module("build_pages")
    destino = tmp_path / "_site"
    monkeypatch.setattr(build_pages, "BUILD", destino)
    assert build_pages.publish_lessons() == 63
    pagina = destino / "labs" / "level-2" / "lecciones" / "t2-distribuciones" / "index.html"
    texto = pagina.read_text(encoding="utf-8")
    assert f"<style data-student-layout></style>{build_pages.LESSON_THEME}</head>" in texto
    assert f"{build_pages.LESSON_SCRIPT}</body>" in texto
    assert (pagina.parent / "celebracion.js").is_file()
    assert 'rel="icon" href="../../../../favicon.svg"' in texto
    # Desde el Nivel 3 el build pone la celebración (una sola copia en la raíz) con los datos del tema.
    muestreo = (destino / "labs" / "level-3" / "lecciones" / "t3-muestreo" / "index.html").read_text(encoding="utf-8")
    assert not (destino / "labs" / "level-3" / "lecciones" / "t3-muestreo" / "celebracion.js").exists()
    assert (destino / "celebracion.js").is_file()
    assert ('<script src="../../../../celebracion.js" data-tema="N3·T3" data-nombre="Muestreo" '
            'data-sig="Incertidumbre" data-temas="N3·T1,N3·T2,N3·T3,N3·T4,N3·T5" data-nivel-sig="4"></script></body>') in muestreo
    ultima = (destino / "labs" / "level-9" / "lecciones" / "t4-experimentacion" / "index.html").read_text(encoding="utf-8")
    assert 'data-sig="Nivel 11"' in ultima and 'data-nivel-sig="11"' in ultima


def test_build_escribe_el_indice_que_usa_mi_avance(tmp_path, monkeypatch):
    import importlib
    import sys

    sys.path.insert(0, str(ROOT / "scripts"))
    build_pages = importlib.import_module("build_pages")
    destino = tmp_path / "_site"
    monkeypatch.setattr(build_pages, "BUILD", destino)
    build_pages.publish_lessons({1: "Fundamentos", 3: "Probabilidad e inferencia"})
    indice = json.loads((destino / "lecciones.json").read_text(encoding="utf-8"))
    lecciones = indice["lecciones"]
    assert len(lecciones) == 63
    assert [(l["nivel"], l["tema"]) for l in lecciones] == sorted((l["nivel"], l["tema"]) for l in lecciones)
    for leccion in lecciones:
        # Cada enlace apunta a una página publicada, bajo su nivel (la puerta de pago la cubre).
        assert leccion["href"].startswith(f"labs/level-{leccion['nivel']}/lecciones/")
        assert (destino / leccion["href"] / "index.html").is_file()
        assert set(leccion) == {"nivel", "nivel_titulo", "tema", "titulo", "href", "clases"}
    primera = lecciones[0]
    assert (primera["nivel"], primera["tema"], primera["nivel_titulo"]) == (1, 1, "Fundamentos")
    # Los números de clase salen de la ruta de la propia lección; la fecha la pone Mi avance.
    assert primera["clases"] == [1]
    assert next(l for l in lecciones if l["href"].endswith("level-2/lecciones/t2-distribuciones/"))["clases"] == [2, 4]
    assert next(l for l in lecciones if l["nivel"] == 2)["nivel_titulo"] is None


def test_cada_leccion_regresa_a_mi_avance_y_a_su_nivel(tmp_path, monkeypatch):
    import importlib
    import sys

    sys.path.insert(0, str(ROOT / "scripts"))
    build_pages = importlib.import_module("build_pages")
    destino = tmp_path / "_site"
    monkeypatch.setattr(build_pages, "BUILD", destino)
    build_pages.publish_lessons({1: "Fundamentos"})
    paginas = sorted((destino / "labs").glob("level-*/lecciones/*/index.html"))
    assert len(paginas) == 63
    for pagina in paginas:
        nivel = int(pagina.parents[2].name.rsplit("-", 1)[-1])
        texto = pagina.read_text(encoding="utf-8")
        # Arriba y al final del contenido: a Mi avance abierta en su nivel y a la portada del nivel.
        assert texto.count('<nav class="leccion-regreso') == 2, pagina
        assert texto.count(f'href="../../../../alumno.html#lecciones-n{nivel}"') == 2, pagina
        assert texto.count('class="leccion-regreso-nivel" href="../../"') == 2, pagina
        assert texto.index('<main class="wrap"><nav class="leccion-regreso"') < texto.index('class="leccion-regreso leccion-regreso-fin"')
        assert texto.index('class="leccion-regreso leccion-regreso-fin"') < texto.index("</main>")
        # Las rutas relativas llegan a la raíz del build (donde va site/alumno.html) y a la portada del nivel.
        assert (pagina.parent / "../../../..").resolve() == destino.resolve()
        assert (pagina.parent / "../..").resolve() == (destino / "labs" / f"level-{nivel}").resolve()
    assert (ROOT / "site" / "alumno.html").is_file()
    uno = (destino / "labs" / "level-1" / "lecciones" / "t1-alfabetizacion-de-datos" / "index.html").read_text(encoding="utf-8")
    assert ">Nivel 1 · Fundamentos</a>" in uno
    dos = (destino / "labs" / "level-2" / "lecciones" / "t2-distribuciones" / "index.html").read_text(encoding="utf-8")
    assert ">Nivel 2</a>" in dos


def test_regreso_rechaza_una_leccion_sin_main_unico():
    import importlib
    import sys

    import pytest

    sys.path.insert(0, str(ROOT / "scripts"))
    build_pages = importlib.import_module("build_pages")
    with pytest.raises(SystemExit):
        build_pages.lesson_back_links("<body><p>sin main</p></body>", 1, None, "nivel-01/t9-prueba")


def test_la_leccion_es_la_entrada_de_cada_tema(tmp_path, monkeypatch):
    import importlib
    import sys

    sys.path.insert(0, str(ROOT / "scripts"))
    build_pages = importlib.import_module("build_pages")
    destino = tmp_path / "_site"
    monkeypatch.setattr(build_pages, "BUILD", destino)
    build_pages.publish_lessons()
    indice = destino / "labs" / "level-1" / "index.html"
    indice.write_text('<main><section class="module-list"></section></main>', encoding="utf-8")
    niveles = [
        {"level": 1, "blocks": [{"title": "Alfabetización de datos", "href": "labs/level-1/alfabetizacion.html"}]},
        {"level": 5, "blocks": [{"title": f"Bloque {i}", "href": f"labs/level-5/b{i}.html"} for i in range(7)]},
    ]
    build_pages.link_lessons(niveles)
    assert niveles[0]["blocks"][0]["leccion"] == "labs/level-1/lecciones/t1-alfabetizacion-de-datos/"
    # El Nivel 5 titula distinto sus bloques: se enlazan por el orden de los temas.
    assert niveles[1]["blocks"][2]["leccion"] == "labs/level-5/lecciones/t3-joins/"
    html = indice.read_text(encoding="utf-8")
    assert html.index('class="lecciones-nivel"') < html.index('class="module-list"')
    assert 'href="lecciones/t1-alfabetizacion-de-datos/"' in html


def test_un_caso_a_la_vez_se_publica_con_el_sitio():
    script = (ROOT / "site" / "lecciones-casos.js").read_text(encoding="utf-8")
    assert "casos-nav" in script and "un-caso" in script
    tema = (ROOT / "design" / "themes" / "lecciones.css").read_text(encoding="utf-8")
    assert "--lime: var(--accent)" in tema and "--teal: var(--accent-text)" in tema
