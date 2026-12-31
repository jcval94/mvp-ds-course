#!/usr/bin/env python3
"""Build the GitHub Pages artifact from approved manifests."""

from __future__ import annotations

import argparse
import json
from html import escape
from datetime import date
import os
from pathlib import Path
import re
import shutil
import stat
import unicodedata

from student_publication import studentize_level

ROOT = Path(__file__).resolve().parents[1]
BUILD = (ROOT / "_site").resolve()
SITE_SOURCE = ROOT / "site"
LEVEL_PATHS = [
    ROOT / "generated" / "data-class-foundations-level-1",
    ROOT / "generated" / "data-class-description-level-2",
    ROOT / "generated" / "data-class-probability-level-3",
    ROOT / "generated" / "data-class-relationships-level-4",
    ROOT / "generated" / "data-class-sql-level-5",
    ROOT / "generated" / "data-class-modeling-level-6",
    ROOT / "generated" / "data-class-evaluation-level-7",
    ROOT / "generated" / "data-class-unsupervised-level-8",
    ROOT / "generated" / "data-class-temporal-experiments-level-9",
    ROOT / "generated" / "data-class-responsible-level-11",
    ROOT / "generated" / "data-class-product-engineering-level-12",
    ROOT / "generated" / "data-class-ai-systems-level-13",
    ROOT / "generated" / "data-class-operations-level-14",
]


def load_approved(path: Path) -> tuple[dict[str, object], dict[str, object]]:
    manifest = json.loads((path / "manifest.json").read_text(encoding="utf-8"))
    validation = json.loads((path / manifest["validation"]).read_text(encoding="utf-8"))
    if (
        manifest["status"] != "published"
        or validation["status"] != "passed"
        or validation["average"] < 4
        or validation["minimum_dimension"] <= 1
        or validation["blockers"]
    ):
        raise SystemExit(f"El nivel {path.name} no cumple el gate de publicación")
    return manifest, validation


def reset_build() -> None:
    expected_parent = ROOT.resolve()
    if BUILD.parent != expected_parent or BUILD.name not in {"_site", "_site_docente"}:
        raise SystemExit(f"Ruta de build insegura: {BUILD}")
    if BUILD.exists():
        def remove_readonly(function, path, error_info):
            del error_info
            os.chmod(path, stat.S_IWRITE)
            function(path)
        shutil.rmtree(BUILD, onerror=remove_readonly)
    BUILD.mkdir()


def format_spanish_date(value: str) -> str:
    parsed = date.fromisoformat(value)
    months = [
        "enero",
        "febrero",
        "marzo",
        "abril",
        "mayo",
        "junio",
        "julio",
        "agosto",
        "septiembre",
        "octubre",
        "noviembre",
        "diciembre",
    ]
    return f"{parsed.day} de {months[parsed.month - 1]} de {parsed.year}"


def add_timing_script(path: Path) -> None:
    """Agrega a cada página de bloque el aviso de tiempo estimado (site/tiempos-lab.js)."""
    tag = '<script src="../../tiempos-lab.js" defer></script>'
    for html in path.glob("*.html"):
        text = html.read_text(encoding="utf-8")
        if "data-module=" not in text or tag in text:
            continue
        html.write_text(text.replace("</body>", tag + "</body>", 1), encoding="utf-8")


def apply_timing(levels: list[dict[str, object]], timing: dict[str, object]) -> dict[str, object]:
    """Calcula minutos por bloque, nivel y curso a partir de site/tiempos.json (estimaciones)."""
    per = timing["modelo"]["min_por_concepto"]
    transfer_from = int(timing["modelo"]["transferencia_desde_nivel"])
    mission_default = int(timing["modelo"]["mision_ancla_min"])
    cases = timing["casos"]
    total = {"conceptos": 0, "misiones": 0}
    for level in levels:
        number = int(level["level"])
        has_transfer = number >= transfer_from
        per_concept = per["aprender"] + per["ejercicio_guiado"] + per["repaso"] + (per["transferencia"] if has_transfer else 0)
        concept_minutes = 0
        for block in level["blocks"]:
            block["exercise_count"] = block.get("exercise_count") or block["concept_count"] * (2 if has_transfer else 1)
            block["minutes"] = block["concept_count"] * per_concept
            concept_minutes += block["minutes"]
        plan = timing["niveles"].get(str(number))
        mission_minutes = 0
        if plan:
            anchor_id = plan["ancla"]
            anchor = cases.get(anchor_id, {})
            mission_minutes = int(anchor.get("min", mission_default))
            level["case"] = {
                "id": anchor_id,
                "title": anchor.get("titulo"),
                "status": anchor.get("estado", "planeado"),
                "minutes": mission_minutes,
                "bank": plan["banco"],
            }
        level["minutes"] = {
            "per_concept": per_concept,
            "concepts": concept_minutes,
            "mission": mission_minutes,
            "total": concept_minutes + mission_minutes,
        }
        total["conceptos"] += concept_minutes
        total["misiones"] += mission_minutes
    return {
        "total": total["conceptos"] + total["misiones"],
        "per_concept": per,
        "transfer_from_level": transfer_from,
        "live_class": timing["clase_en_vivo"],
        "live_total": int(timing["clase_en_vivo"]["sesiones"]) * int(timing["clase_en_vivo"]["duracion_min"]),
        "note": timing["nota"],
    }


# HOME de los laboratorios: lleva a Mi avance con la lista de niveles abierta en el nivel de donde viene
# (site/alumno.js lee #lecciones-nN). Ahí se ven todos los niveles, los de pago con su candado. Pedido del autor el
# 30 dic 2026. El build docente conserva el HOME a la portada.
LAB_HOME_STUDENT = "../../alumno.html#lecciones-n{level}"
LAB_HOME_PORTAL = "../../index.html"
# homeHref() de assets/app.js: en la copia publicada (/labs/level-N/) usa la primera rama.
LAB_HOME_JS = re.compile(r'\?(\s*)"\.\./\.\./index\.html"(\s*):(\s*)"\.\./\.\./site/index\.html"')


def lab_home_href(level: int, docente: bool) -> str:
    return LAB_HOME_PORTAL if docente else LAB_HOME_STUDENT.format(level=level)


def normalize_lab_home_links(path: Path, level: int, *, docente: bool = False) -> None:
    """Point source-friendly HOME links to Mi avance (or to the portal in the teacher build)."""
    home = lab_home_href(level, docente)
    for html in path.rglob("*.html"):
        text = html.read_text(encoding="utf-8")
        updated = text.replace('data-home-link href="../../site/index.html"', f'data-home-link href="{home}"')
        updated = updated.replace('href="../../site/index.html"', 'href="../../index.html"')
        if updated != text:
            html.write_text(updated, encoding="utf-8")
    app = path / "assets" / "app.js"
    if app.is_file():
        text = app.read_text(encoding="utf-8")
        if "homeHref" in text:
            updated, cambios = LAB_HOME_JS.subn(lambda m: f'?{m[1]}"{home}"{m[2]}:{m[3]}"../../site/index.html"', text)
            if cambios != 1:
                raise SystemExit(f"{app}: no encuentro el destino de homeHref() para el HOME")
            app.write_text(updated, encoding="utf-8")


# Capa «vivo» de todos los laboratorios con tema: movimiento, bits y medallas (design/themes/vivo.css
# y site/labs-vivo.js). Pedido del autor el 25 dic 2026.
LAB_LIVE_STYLE = "themes/vivo.css"
LAB_LIVE_SCRIPT = '<script src="../../labs-vivo.js"></script>'
# Encargos con asistente: cada pregunta se vuelve un encargo (Delegar · Verificar · Firmar) y la portada del
# nivel, una bandeja de encargos (design/themes/encargos.css y site/labs-encargos.js). Elegido el 25 dic 2026.
LAB_TASKS_STYLE = "themes/encargos.css"
LAB_TASKS_SCRIPT = '<script src="../../labs-encargos.js"></script>'
# Calle del puesto: marco visual 8 bits encima de los encargos, un farol por concepto en el laboratorio y uno
# por tema en la portada del nivel (design/themes/calle.css y site/labs-calle.js). Elegida el 25 dic 2026.
LAB_STREET_STYLE = "themes/calle.css"
# Fondos de la calle (cultura mexicana y latina, plan del 29 dic 2026): se cargan antes de la calle.
# Calle jugable (31 dic 2026): Paco camina con el teclado y los personajes hablan (design/themes/calle-juego.css,
# site/labs-calle-dialogos.js, site/labs-calle-explica.js y site/labs-calle-juego.js). Se carga antes de la calle para oír «calle:armada».
LAB_STREET_GAME_STYLE = "themes/calle-juego.css"
LAB_STREET_SCRIPT = (
    '<script src="../../labs-calle-fondos.js"></script><script src="../../labs-calle-dialogos.js"></script>'
    '<script src="../../labs-calle-explica.js"></script><script src="../../labs-calle-juego.js"></script>'
    '<script src="../../labs-calle.js"></script>'
)


RENDERER_2X2_OLD = 'Number(v).toFixed(2),"value-label")'
RENDERER_2X2_NEW = '(Number.isInteger(Number(v))?String(Number(v)):Number(v).toFixed(2)),"value-label")'


# Portadas de los Niveles 3 a 14 (shell de estudio): no traían la barra de marca ni el «Abrir laboratorio» que
# sí tienen los Niveles 1 y 2. Revisión de los 13 niveles, 27 dic 2026.
STUDIO_HOME = '<main class="home">'
STUDIO_HOME_TITLE = re.compile(r'<main class="home"><h1>([^<]+)</h1>')
STUDIO_CARD_END = re.compile(r'(<a class="card" [^>]*>.*?)(</a>)', re.S)


def studio_home_bar(text: str, brand: str, home: str = LAB_HOME_PORTAL) -> str:
    """Barra de marca arriba y «Abrir laboratorio →» en cada tarjeta de la portada del shell de estudio."""
    if STUDIO_HOME not in text or 'class="app-header' in text:
        return text
    match = STUDIO_HOME_TITLE.search(text)
    nivel = escape(match.group(1)) if match else ""
    bar = (
        '<header class="app-header portada-cab">'
        f'<a class="brand" href="../../index.html"><span>{escape(brand)}</span></a>'
        f'<div class="portada-nivel">{nivel}</div>'
        f'<a class="portada-home" href="{escape(home, quote=True)}">HOME</a></header>'
    )
    text = text.replace(STUDIO_HOME, bar + STUDIO_HOME, 1)
    return STUDIO_CARD_END.sub(r'\1<span class="card-abrir">Abrir laboratorio →</span>\2', text)


def apply_course_theme(destination: Path, level_number: int, themes: dict[str, object], *,
                       docente: bool = False) -> bool:
    """Publish a level with the course visual system when design/themes/levels.json lists it.

    Only the published copy changes: generated/ stays as approved. The level keeps its own
    stylesheet; tokens and the theme load after it and remap its variables.
    """
    stylesheet = next(
        (theme["stylesheet"] for theme in themes["themes"] if level_number in theme["levels"]),
        None,
    )
    if stylesheet is None:
        return False
    links = (
        '<link rel="stylesheet" href="../../design/tokens/tokens.css">'
        f'<link rel="stylesheet" href="../../design/{stylesheet}">'
        f'<link rel="stylesheet" href="../../design/{LAB_LIVE_STYLE}">'
        f'<link rel="stylesheet" href="../../design/{LAB_TASKS_STYLE}">'
        f'<link rel="stylesheet" href="../../design/{LAB_STREET_STYLE}">'
        f'<link rel="stylesheet" href="../../design/{LAB_STREET_GAME_STYLE}">'
    )
    brand = str(themes["brand"])
    for html in destination.glob("*.html"):
        text = html.read_text(encoding="utf-8")
        if "</head>" not in text:
            raise SystemExit(f"{html} no tiene </head>; no se puede aplicar el tema")
        text = text.replace("</head>", links + "</head>", 1).replace("DataClass Forge", brand)
        if html.name == "index.html":
            text = studio_home_bar(text, brand, lab_home_href(level_number, docente))
        if text.count("</body>") != 1:
            raise SystemExit(f"{html} debe tener un solo </body> para la capa vivo")
        text = text.replace("</body>", f"{LAB_LIVE_SCRIPT}{LAB_TASKS_SCRIPT}{LAB_STREET_SCRIPT}</body>", 1)
        html.write_text(text, encoding="utf-8")
    app = destination / "assets" / "app.js"
    if app.exists():
        app.write_text(app.read_text(encoding="utf-8").replace("DataClass Forge", brand), encoding="utf-8")
    renderers = destination / "assets" / "renderers.js"
    if renderers.exists():
        # Los conteos de la tabla 2×2 se dibujaban como «8.00». Ya está corregido en
        # scripts/assets/educational_svg_registry.js; las copias generadas antes lo traen así.
        text = renderers.read_text(encoding="utf-8")
        renderers.write_text(text.replace(RENDERER_2X2_OLD, RENDERER_2X2_NEW), encoding="utf-8")
    shutil.copy2(SITE_SOURCE / "favicon.svg", destination / "assets" / "favicon.svg")
    return True


def add_level2_provenance(destination: Path, manifest: dict, registry: dict) -> None:
    """Append the approved public snapshot provenance to every level 2 page."""
    datasets = {item["id"]: item for item in registry["datasets"]}
    entries = []
    for dataset_id in manifest["datasets"]:
        item = datasets[dataset_id]
        entries.append(
            f'<li><a href="{escape(item["source_page"], quote=True)}">{escape(item["name"])}</a> · '
            f'Licencia: <a href="{escape(item["license_url"], quote=True)}">{escape(item["license"])}</a> · '
            f'SHA-256: <code>{escape(item["sha256"])}</code></li>'
        )
    footer = ('<footer aria-label="Procedencia de los datos" '
              'style="padding:2rem;overflow-wrap:anywhere"><h2>Procedencia de los datos</h2><ul>'
              + ''.join(entries) + '</ul></footer>')
    for html in destination.glob("*.html"):
        text = html.read_text(encoding="utf-8")
        if text.count("</body>") != 1:
            raise ValueError(f"{html}: se esperaba un cierre de body")
        html.write_text(text.replace("</body>", footer + "</body>", 1), encoding="utf-8")


def add_level2_block_counts(destination: Path, manifest: dict) -> None:
    """Portada del Nivel 2: «N conceptos» en cada tarjeta, como dicen las de los demás niveles.

    Las capas vivo, encargos y calle (site/labs-*.js) leen ese número para la barra de avance,
    el estado de la bandeja y los faroles de la calle. generated/ no cambia.
    """
    index = destination / "index.html"
    text = index.read_text(encoding="utf-8")
    for block in manifest["blocks"]:
        anchor = f'<a href="{block["href"]}">'
        start = text.find(anchor)
        cut = text.rfind("</p></div>", 0, start)
        if start < 0 or cut < 0 or text.count(anchor) != 1:
            raise SystemExit(f"{index}: no encuentro la tarjeta de {block['href']}")
        count = int(block["concept_count"])
        meta = f'</p><span class="block-meta">{count} {"concepto" if count == 1 else "conceptos"}</span></div>'
        text = text[:cut] + meta + text[cut + len("</p></div>"):]
    index.write_text(text, encoding="utf-8")


def strip_catalog_hashes(value: object) -> None:
    """Omit hashes from the public catalog; level dataset provenance stays intact."""
    if isinstance(value, dict):
        for key in tuple(value):
            if key.lower().endswith("sha256"):
                del value[key]
        for child in value.values():
            strip_catalog_hashes(child)
    elif isinstance(value, list):
        for child in value:
            strip_catalog_hashes(child)


LESSONS = ROOT / "lecciones"
LESSON_STAMP = "<style data-student-layout></style>"
# La ruta de cada lección enlaza sus clases en vivo como <a ... aria-label="Clase 4, sábado 27 de febrero">.
LESSON_CLASS = re.compile(r'aria-label="Clase (\d+),')
# Sistema visual del curso en cada lección publicada (design/themes/lecciones.css) y un caso a la vez
# (site/lecciones-casos.js). La lección vive en labs/level-N/lecciones/tK-*/: cuatro niveles bajo la raíz.
LESSON_THEME = (
    '<link rel="icon" href="../../../../favicon.svg" type="image/svg+xml">'
    '<link rel="stylesheet" href="../../../../design/tokens/tokens.css">'
    '<link rel="stylesheet" href="../../../../design/themes/lecciones.css">'
)
LESSON_SCRIPT = '<script src="../../../../lecciones-casos.js"></script>'
# Regreso desde cada lección (pedido del autor el 26 dic 2026): a Mi avance, abierta en las lecciones de su
# nivel (site/alumno.js lee #lecciones-nN), y a la portada del nivel. Va al inicio y al final de <main>.
LESSON_MAIN = '<main class="wrap">'
LESSON_BACK = (
    '<nav class="leccion-regreso{extra}" aria-label="{etiqueta}">'
    '<a class="leccion-regreso-avance" href="../../../../alumno.html#lecciones-n{nivel}">'
    '<span aria-hidden="true">←</span> Mi avance</a>'
    '<a class="leccion-regreso-nivel" href="../../">{nivel_texto}</a></nav>'
)


def lesson_back_links(text: str, level: int, level_title: str | None, carpeta: str) -> str:
    """Pone el regreso a Mi avance y al nivel al inicio y al final del contenido de la lección."""
    if text.count(LESSON_MAIN) != 1 or text.count("</main>") != 1:
        raise SystemExit(f"{carpeta}: index.html debe tener un solo {LESSON_MAIN} y un solo </main>")
    nivel_texto = escape(f"Nivel {level} · {level_title}" if level_title else f"Nivel {level}")
    arriba = LESSON_BACK.format(extra="", etiqueta="Regresar", nivel=level, nivel_texto=nivel_texto)
    abajo = LESSON_BACK.format(extra=" leccion-regreso-fin", etiqueta="Al terminar la lección", nivel=level,
                               nivel_texto=nivel_texto)
    return text.replace(LESSON_MAIN, LESSON_MAIN + arriba, 1).replace("</main>", abajo + "</main>", 1)
# Portadas de nivel: dónde va la lista de lecciones (antes de la lista de laboratorios de cada shell).
LEVEL_INDEX_ANCHORS = ('<section class="module-list">', '<section class="block-list">', '<div class="cards">')


def celebration_tag(text: str, lesson: dict, todas: list[dict]) -> str:
    """Carga lecciones/comun/celebracion.js con el tema, su nombre, lo que sigue y los temas del nivel."""
    nivel, tema = int(lesson["nivel"]), int(lesson["tema"])
    del_nivel = sorted((l for l in todas if int(l["nivel"]) == nivel), key=lambda l: int(l["tema"]))
    siguiente = next((l for l in del_nivel if int(l["tema"]) == tema + 1), None)
    niveles = sorted({int(l["nivel"]) for l in todas})
    nivel_sig = next((n for n in niveles if n > nivel), None)
    sig = siguiente["titulo"] if siguiente else (f"Nivel {nivel_sig}" if nivel_sig else "Mi avance")
    temas = ",".join(f"N{nivel}·T{int(l['tema'])}" for l in del_nivel)
    tag = (f'<script src="../../../../celebracion.js" data-tema="N{nivel}·T{tema}" data-nombre="{escape(str(lesson["titulo"]))}" '
           f'data-sig="{escape(sig)}" data-temas="{temas}" data-nivel-sig="{nivel_sig or ""}"></script>')
    if text.count("</body>") != 1:
        raise SystemExit(f"{lesson['carpeta']}: index.html debe tener un solo </body>")
    return text.replace("</body>", tag + "</body>", 1)


def publish_lessons(level_titles: dict[int, str] | None = None) -> int:
    """Lecciones del formato nuevo: lecciones/nivel-NN/tK-*/ → labs/level-N/lecciones/tK-*/.

    Viven bajo labs/level-N para que la puerta de pago de Cloudflare (niveles 3+) las cubra
    igual que al resto del nivel. celebracion.js tiene una sola copia en lecciones/comun/ y
    se copia junto a cada lección que la carga, así la ruta relativa de la lección no cambia.

    También escribe lecciones.json en la raíz del build: el índice público que Mi avance
    (site/alumno.js) usa para enlazarlas por nivel. Solo lleva título, nivel, enlace y los
    números de clase que la propia lección enlaza; la fecha la pone Mi avance con las clases
    del grupo del alumno, así no hay un segundo calendario que mantener.
    """
    index = json.loads((LESSONS / "lecciones.json").read_text(encoding="utf-8"))
    shared = LESSONS / "comun" / "celebracion.js"
    public: list[dict[str, object]] = []
    for lesson in index["lecciones"]:
        source = LESSONS / lesson["carpeta"]
        destination = BUILD / "labs" / f"level-{lesson['nivel']}" / "lecciones" / source.name
        if destination.exists():
            raise SystemExit(f"La lección {lesson['carpeta']} chocaría con {destination}")
        shutil.copytree(source, destination)
        page = destination / "index.html"
        text = page.read_text(encoding="utf-8")
        if "</head>" not in text:
            raise SystemExit(f"{lesson['carpeta']}: index.html sin </head>")
        if text.count("</body>") != 1:
            raise SystemExit(f"{lesson['carpeta']}: index.html debe tener un solo </body>")
        level = int(lesson["nivel"])
        publicada = lesson_back_links(text, level, (level_titles or {}).get(level), lesson["carpeta"])
        page.write_text(
            publicada.replace("</head>", f"{LESSON_STAMP}{LESSON_THEME}</head>", 1)
            .replace("</body>", f"{LESSON_SCRIPT}</body>", 1),
            encoding="utf-8",
        )
        # Bits y medallas en todas las lecciones (antes solo N1 y N2). Las de N1 y N2 traen su propia etiqueta
        # (lecciones.json celebracion: true); en las demás la pone el build con los datos del tema.
        # Una sola copia compartida en la raíz para esas, como lecciones-casos.js.
        if lesson["celebracion"]:
            shutil.copy2(shared, destination / "celebracion.js")
        else:
            page.write_text(celebration_tag(page.read_text(encoding="utf-8"), lesson, index["lecciones"]),
                            encoding="utf-8")
            shutil.copy2(shared, BUILD / "celebracion.js")
        public.append({
            "nivel": level,
            "nivel_titulo": (level_titles or {}).get(level),
            "tema": int(lesson["tema"]),
            "titulo": lesson["titulo"],
            "href": f"labs/level-{level}/lecciones/{source.name}/",
            "clases": sorted({int(n) for n in LESSON_CLASS.findall(text)}),
        })
    public.sort(key=lambda item: (item["nivel"], item["tema"]))
    (BUILD / "lecciones.json").write_text(
        json.dumps({"schema_version": 1, "lecciones": public}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return len(index["lecciones"])


def _clave(texto: str) -> str:
    """Título comparable: sin acentos, mayúsculas ni signos."""
    plano = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", " ", plano.lower()).strip()


def link_lessons(levels: list[dict[str, object]]) -> None:
    """La lección nueva es la entrada de cada tema.

    - En catalog.json, cada bloque cuyo título coincide con una lección lleva `leccion` (enlace desde
      la raíz); la portada (site/app.js) abre la lección y deja el laboratorio para la clase.
    - En la portada de cada nivel publicado se agrega, antes de los laboratorios, la lista de sus
      lecciones. generated/ no cambia.
    """
    public = json.loads((BUILD / "lecciones.json").read_text(encoding="utf-8"))["lecciones"]
    por_nivel: dict[int, list[dict[str, object]]] = {}
    for item in public:
        por_nivel.setdefault(int(item["nivel"]), []).append(item)
    for level in levels:
        numero = int(level["level"])
        lecciones = por_nivel.get(numero, [])
        por_titulo = {_clave(str(item["titulo"])): item for item in lecciones}
        en_orden = sorted(lecciones, key=lambda item: int(item["tema"]))
        mismo_orden = len(en_orden) == len(level["blocks"])
        for posicion, block in enumerate(level["blocks"]):
            # Por título; si el nivel titula distinto sus bloques (Nivel 5), por el orden de los temas.
            item = por_titulo.get(_clave(str(block["title"]))) or (en_orden[posicion] if mismo_orden else None)
            if item:
                block["leccion"] = item["href"]
        indice = BUILD / "labs" / f"level-{numero}" / "index.html"
        if not lecciones or not indice.is_file():
            continue
        prefijo = f"labs/level-{numero}/"
        enlaces = "".join(
            f'<li><a href="{escape(str(item["href"])[len(prefijo):], quote=True)}">'
            f'Tema {int(item["tema"])} · {escape(str(item["titulo"]))}</a></li>'
            for item in lecciones
        )
        # En la portada se llaman casos (pedido del autor, 31 dic 2026): cada lección se arma con casos reales.
        bloque = (f'<nav class="lecciones-nivel" aria-label="Casos del nivel">'
                  f'<h2>Empieza por los casos</h2><ol>{enlaces}</ol></nav>')
        text = indice.read_text(encoding="utf-8")
        ancla = next((a for a in LEVEL_INDEX_ANCHORS if a in text), None)
        if ancla is None:
            raise SystemExit(f"{indice}: no encuentro dónde poner la lista de lecciones")
        indice.write_text(text.replace(ancla, bloque + ancla, 1), encoding="utf-8")


def main(*, docente: bool = False) -> None:
    global BUILD
    BUILD = (ROOT / ("_site_docente" if docente else "_site")).resolve()
    reset_build()
    shutil.copytree(SITE_SOURCE, BUILD, dirs_exist_ok=True)
    # El portal usa los tokens del sistema visual; se publican junto a él.
    shutil.copytree(ROOT / "design", BUILD / "design", ignore=shutil.ignore_patterns("*.md"))
    registry = json.loads((ROOT / "datasets" / "registry.json").read_text(encoding="utf-8"))
    themes = json.loads((ROOT / "design" / "themes" / "levels.json").read_text(encoding="utf-8"))
    levels: list[dict[str, object]] = []
    validations: list[dict[str, object]] = []

    for path in LEVEL_PATHS:
        manifest, validation = load_approved(path)
        destination = BUILD / "labs" / f"level-{manifest['level']}"
        shutil.copytree(path, destination)
        normalize_lab_home_links(destination, int(manifest["level"]), docente=docente)
        add_timing_script(destination)
        apply_course_theme(destination, int(manifest["level"]), themes, docente=docente)
        if not docente:
            studentize_level(destination, int(manifest["level"]))
        if int(manifest["level"]) == 2:
            add_level2_provenance(destination, manifest, registry)
            add_level2_block_counts(destination, manifest)
        level = {
            **manifest,
            "entrypoint": f"labs/level-{manifest['level']}/{manifest['entrypoint']}",
            "blocks": [
                {
                    **block,
                    "href": f"labs/level-{manifest['level']}/{block['href']}",
                }
                for block in manifest["blocks"]
            ],
        }
        if not docente:
            # Validation stays a build gate, but its file and internal hashes do not ship.
            level.pop("validation", None)
        levels.append(level)
        validations.append(validation)

    publish_lessons({int(level["level"]): str(level["title"]) for level in levels})
    link_lessons(levels)

    # Piloto UX: experiencia narrativa alternativa, sin reemplazar el Nivel 1 clásico.
    # Se publica como una ruta independiente tanto en Cloudflare como en GitHub Pages.
    experience = ROOT / "experiences" / "level-1-v2"
    if not (experience / "index.html").is_file():
        raise SystemExit("Falta el punto de entrada de experiences/level-1-v2")
    shutil.copytree(
        experience,
        BUILD / "labs" / "level-1-v2",
        ignore=shutil.ignore_patterns("README.md"),
    )

    shutil.copytree(ROOT / "datasets", BUILD / "datasets", ignore=shutil.ignore_patterns("_downloads"))
    methodology = BUILD / "methodology"
    methodology.mkdir()
    shutil.copy2(ROOT / "docs" / "VALIDATION_REPORT.md", methodology / "VALIDATION_REPORT.md")
    shutil.copytree(ROOT / "evals", methodology / "evals")
    shutil.copytree(ROOT / "docs" / "placement", BUILD / "placement")

    timing = apply_timing(levels, json.loads((SITE_SOURCE / "tiempos.json").read_text(encoding="utf-8")))
    totals = {
        "concepts": sum(level["concept_count"] for level in levels),
        "exercises": sum(level["exercise_count"] for level in levels),
        "prompts": sum(level["prompt_count"] for level in levels),
    }
    catalog = {
        "schema_version": 1,
        "updated_at": format_spanish_date(
            max(level["updated_at"] for level in levels)
        ),
        "totals": totals,
        "timing": timing,
        "levels": levels,
        "datasets": registry["datasets"],
        "validation": {
            "average": min(item["average"] for item in validations),
            "minimum_dimension": min(item["minimum_dimension"] for item in validations),
        },
    }
    if not docente:
        strip_catalog_hashes(catalog)
    (BUILD / "catalog.json").write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (BUILD / ".nojekyll").write_text("", encoding="ascii")
    print(
        f"GitHub Pages construido en {BUILD}: "
        f"{totals['concepts']} conceptos y {totals['exercises']} ejercicios."
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build de alumno o docente sin editar generated/")
    parser.add_argument("--docente", action="store_true", help="Build local con material docente en _site_docente/")
    main(docente=parser.parse_args().docente)
