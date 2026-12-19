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
    assert "<style data-student-layout></style></head>" in pagina.read_text(encoding="utf-8")
    assert (pagina.parent / "celebracion.js").is_file()
    assert not (destino / "labs" / "level-3" / "lecciones" / "t3-muestreo" / "celebracion.js").exists()
