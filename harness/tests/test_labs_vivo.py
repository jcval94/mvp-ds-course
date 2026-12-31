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
    assert f"../../design/{build_pages.LAB_TASKS_STYLE}" in html
    assert f"../../design/{build_pages.LAB_STREET_STYLE}" in html
    assert f"{build_pages.LAB_LIVE_SCRIPT}{build_pages.LAB_TASKS_SCRIPT}{build_pages.LAB_STREET_SCRIPT}</body>" in html


def test_los_bits_de_laboratorio_no_tocan_los_de_las_lecciones():
    script = (ROOT / "site" / "labs-vivo.js").read_text(encoding="utf-8")
    assert '"tads-labs-v1"' in script
    # Las lecciones (y el Top 5) solo se leen: nunca se escriben desde los laboratorios.
    assert "setItem(CLAVE_LECCIONES" not in script
    estilos = (ROOT / "design" / "themes" / "vivo.css").read_text(encoding="utf-8")
    assert "prefers-reduced-motion" in estilos


def test_los_encargos_solo_cambian_la_forma_de_responder():
    """Encargos con asistente (25 dic 2026): las propuestas son las opciones del laboratorio y al firmar
    se responde en el laboratorio original; el script no guarda progreso propio."""
    script = (ROOT / "site" / "labs-encargos.js").read_text(encoding="utf-8")
    assert "setItem(" not in script
    for plantilla in ("DCF_MODULES", "data-correct", "DCF_LEVEL"):
        assert plantilla in script
    for fase in ("Delegar", "Verificar", "Firmar"):
        assert fase in script
    estilos = (ROOT / "design" / "themes" / "encargos.css").read_text(encoding="utf-8")
    assert "prefers-reduced-motion" in estilos
    # La auditoría de accesibilidad mide el contraste al cargar: nada se desvanece.
    assert "opacity" not in estilos


def test_la_calle_del_puesto_solo_dibuja_el_avance():
    """Calle del puesto (25 dic 2026): marco visual encima de los encargos. Lee el avance de los
    laboratorios, no lo escribe, y no cambia respuestas, bits ni medallas."""
    script = (ROOT / "site" / "labs-calle.js").read_text(encoding="utf-8")
    assert "localStorage.setItem(" not in script
    assert '"tads-labs-v1"' in script
    assert "tads-lecciones-v1" not in script
    estilos = (ROOT / "design" / "themes" / "calle.css").read_text(encoding="utf-8")
    assert "prefers-reduced-motion" in estilos
    assert "green" not in estilos


def test_aviso_de_tiempo_en_la_barra_y_calle_fija():
    """Pedido del autor (29 dic 2026): el aviso «Este bloque ≈ …» va en la barra de arriba de la página, no
    como bloque encima del contenido, y la calle de faroles queda fija arriba al bajar."""
    aviso = (ROOT / "site" / "tiempos-lab.js").read_text(encoding="utf-8")
    assert "en-cabecera" in aviso and "header-actions" in aviso
    estilos = (ROOT / "design" / "themes" / "calle.css").read_text(encoding="utf-8")
    assert "position: sticky" in estilos and "--calle-top" in estilos
    # Un contenedor con overflow: hidden impide que la calle se pegue arriba; clip recorta igual sin impedirlo.
    assert "overflow-x: clip" in estilos
    script = (ROOT / "site" / "labs-calle.js").read_text(encoding="utf-8")
    assert "scrollPaddingTop" in script


def test_calle_se_encoge_a_solo_faroles_al_bajar():
    """Elección del autor (29 dic 2026, «Solo faroles»): al bajar, la calle fija se vuelve una tira con los faroles
    numerados, que abren la misma parada, y vuelve a ser la calle completa al regresar."""
    script = (ROOT / "site" / "labs-calle.js").read_text(encoding="utf-8")
    assert "calle-chica" in script and "calle-tira" in script and "calle-tf" in script
    estilos = (ROOT / "design" / "themes" / "calle.css").read_text(encoding="utf-8")
    assert ".calle-chica .calle-tira { display: flex; }" in estilos
    # Sin movimiento cuando la persona lo pide: la calle tampoco anima su cambio de alto.
    assert ".calle, .calle *, .calle-cam" in estilos


def test_portada_separa_laboratorios_y_casos():
    """Pedido del autor (30 dic 2026): laboratorios y casos en dos zonas, los casos a la derecha o abajo, y la
    bandeja de encargos en una fila por tema. Las capas vivo y calle leen las filas nuevas."""
    script = (ROOT / "site" / "labs-encargos.js").read_text(encoding="utf-8")
    assert "portada-dos" in script and "zona-labs" in script and "zona-casos" in script
    # Laboratorios primero en el HTML: en una sola columna, los casos quedan abajo.
    assert script.index("zona-labs") < script.index("zona-casos")
    estilos = (ROOT / "design" / "themes" / "encargos.css").read_text(encoding="utf-8")
    assert ".portada-dos" in estilos and ".enc-fila" in estilos
    for capa in ("labs-vivo.js", "labs-calle.js"):
        assert ".enc-fila" in (ROOT / "site" / capa).read_text(encoding="utf-8"), capa


def test_al_firmar_sube_avanza_y_felicita_al_cerrar_el_modulo():
    """Pedido del autor (30 dic 2026): al firmar bien, la pantalla sube y Paco pasa al siguiente concepto; al firmar el
    último concepto del módulo, una felicitación con lo aprendido y el paso al siguiente módulo."""
    script = (ROOT / "site" / "labs-encargos.js").read_text(encoding="utf-8")
    assert "despuesDeFirmar" in script and "scrollTo" in script
    assert "felicitar" in script and "showModal" in script and "objective" in script
    # Sin movimiento cuando la persona lo pide.
    assert 'behavior: reducir ? "auto" : "smooth"' in script


def test_casos_bloqueados_hasta_que_paco_llega():
    """Notas del autor (31 dic 2026): en la portada se dice «casos», empiezan bloqueados y se abren conforme Paco
    avanza; «Quedarme aquí» es la salida chica de la felicitación."""
    script = (ROOT / "site" / "labs-encargos.js").read_text(encoding="utf-8")
    assert "bloquearCasos" in script and "caso-bloqueado" in script and 'aria-disabled' in script
    build = (ROOT / "scripts" / "build_pages.py").read_text(encoding="utf-8")
    assert "<h2>Empieza por los casos</h2>" in build and "Empieza por las lecciones" not in build
    estilos = (ROOT / "design" / "themes" / "encargos.css").read_text(encoding="utf-8")
    assert ".caso-bloqueado" in estilos and "text-decoration: underline" in estilos
