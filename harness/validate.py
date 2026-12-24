"""Contract validation: schemas, cross-references, design tokens and repo hygiene."""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator, FormatChecker

from .voz import validate_case_voice
from .gallery import validate_gallery
from .config import (
    FORBIDDEN_TRACKED_PREFIXES,
    FORBIDDEN_TRACKED_SUFFIXES,
    ROOT,
    HarnessError,
    load_cases,
    load_course,
    load_json,
    load_missions,
    load_schema,
)

MB = 1024 * 1024
LISTED_STATES = {"ready", "published"}


def _schema_errors(instance: Any, schema_name: str, label: str) -> list[str]:
    validator = Draft202012Validator(load_schema(schema_name), format_checker=FormatChecker())
    errors = []
    for error in sorted(validator.iter_errors(instance), key=lambda item: list(item.absolute_path)):
        location = "/".join(str(part) for part in error.absolute_path) or "(raíz)"
        errors.append(f"{label}: {location}: {error.message}")
    return errors


def _dataset_errors(case: dict[str, Any], label: str, root: Path) -> list[str]:
    """A case's dataset must exist, live under casos/data/<case id>/ and match its SHA-256."""
    dataset = case.get("dataset")
    if not isinstance(dataset, dict):
        return []
    case_id = case.get("id", "?")
    path = root / str(dataset.get("path", ""))
    if not str(dataset.get("path", "")).startswith(f"casos/data/{case_id}/"):
        return [f"{label}[{case_id}]: dataset.path debe vivir en casos/data/{case_id}/"]
    if not path.is_file():
        return [f"{label}[{case_id}]: no existe {dataset.get('path')}"]
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != dataset.get("sha256"):
        return [f"{label}[{case_id}]: el SHA-256 de {dataset.get('path')} es {digest}, no el declarado"]
    return []


def validate_contracts(root: Path = ROOT) -> list[str]:
    errors: list[str] = []
    course = load_course(root)
    errors += _schema_errors(course, "course.schema.json", "course.yaml")
    if errors:
        return errors

    ids = [entry["id"] for entry in course["missions"]]
    duplicates = sorted({item for item in ids if ids.count(item) > 1})
    if duplicates:
        errors.append(f"course.yaml: misiones duplicadas: {', '.join(duplicates)}")

    listed_dirs = {Path(entry["manifest"]).parent.name for entry in course["missions"]}
    for folder in sorted((root / "missions").glob("m*/")):
        if folder.name not in listed_dirs:
            errors.append(f"missions/{folder.name}/ existe pero no está registrada en course.yaml")

    ledger, staging = load_cases(root)
    for case_id, case in ledger.items():
        errors += _schema_errors(case, "case.schema.json", f"casos/cases.jsonl[{case_id}]")
        if case.get("status") == "candidate":
            errors.append(f"casos/cases.jsonl[{case_id}]: un candidato debe vivir en casos/staging/, no en el ledger")
    for case_id, case in staging.items():
        errors += _schema_errors(case, "case.schema.json", f"casos/staging/{case_id}.json")
        if case.get("id") != case_id:
            errors.append(f"casos/staging/{case_id}.json: el id interno ({case.get('id')}) no coincide con el archivo")
    for label, case in [*(("casos/cases.jsonl", c) for c in ledger.values()), *(("casos/staging", c) for c in staging.values())]:
        errors += _dataset_errors(case, label, root)

    capsula_cases = root / "capsulas" / "corporate-data-narrative-lab" / "examples" / "cases"
    for mission in load_missions(course, root):
        label = f"missions/{mission.manifest_path.parent.name}/mission.yaml"
        mission_errors = _schema_errors(mission.data, "mission.schema.json", label)
        errors += mission_errors
        if mission_errors:
            continue
        data = mission.data
        if data["id"] != mission.id or mission.manifest_path.parent.name != mission.id:
            errors.append(f"{label}: el id debe coincidir con course.yaml y con el nombre de la carpeta")
        case_id = data["case"]["id"]
        case = ledger.get(case_id)
        if case is None and case_id not in staging:
            errors.append(f"{label}: el caso '{case_id}' no existe en casos/cases.jsonl ni en casos/staging/")
        if data["status"] in LISTED_STATES:
            if not case or case.get("status") != "approved":
                errors.append(f"{label}: una misión '{data['status']}' exige el caso '{case_id}' aprobado en casos/cases.jsonl")
            if not data.get("kit"):
                errors.append(f"{label}: una misión '{data['status']}' exige un kit")
        kit = data.get("kit")
        if kit and not (root / kit["path"]).exists():
            errors.append(f"{label}: no existe el kit {kit['path']}")
        side_quest = data.get("side_quest")
        if side_quest and not (capsula_cases / f"{side_quest['capsula']}.md").exists():
            errors.append(f"{label}: no existe la cápsula {side_quest['capsula']}")
    return errors


def _kebab(name: str) -> str:
    name = re.sub(r"([a-z])([A-Z])", r"\1-\2", name)
    name = re.sub(r"([a-zA-Z])([0-9])", r"\1-\2", name)
    return name.lower()


def validate_design_tokens(root: Path = ROOT) -> list[str]:
    css_path = root / "design" / "tokens" / "tokens.css"
    json_path = root / "design" / "tokens" / "tokens.json"
    errors: list[str] = []
    css = css_path.read_text(encoding="utf-8")
    block = re.search(r":root\s*\{(.*?)\}", css, re.S)
    if not block:
        return ["design/tokens/tokens.css: falta el bloque :root"]
    css_vars = {name: value.strip().lower() for name, value in re.findall(r"--([\w-]+)\s*:\s*([^;]+);", block.group(1))}
    colors = {_kebab(key): str(value).lower() for key, value in load_json(json_path)["color"].items()}
    for name, value in colors.items():
        if css_vars.get(name) != value:
            errors.append(f"design: --{name} es '{css_vars.get(name)}' en tokens.css y '{value}' en tokens.json")
    for name, value in css_vars.items():
        if re.fullmatch(r"#[0-9a-f]{3,8}", value) and name not in colors:
            errors.append(f"design: --{name} está en tokens.css pero no en tokens.json")
    return errors


# Superficies del portal y de las misiones que deben tomar todo color de design/tokens/.
COLOR_GUARDED_DIRS = ("site", "portal", "missions")
# Excepción documentada: 404.html se sirve desde cualquier ruta y no puede cargar assets relativos.
COLOR_LITERAL_EXCEPTIONS = {"portal/404.html"}
CSS_HEX = re.compile(r"(?:^|[\s:(,])(#[0-9a-fA-F]{3,8})\b")
CSS_NAMED = re.compile(r":\s*(white|black)\s*(?=[;}!])", re.I)
# En JS solo #rrggbb o #rrggbbaa: los de 3 o 4 dígitos chocan con anclas como "#add".
JS_HEX = re.compile(r"[\"'`](#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?)[\"'`]")


def _css_fragments(path: Path, text: str) -> list[str]:
    if path.suffix == ".css":
        return [text]
    if path.suffix == ".html":
        styles = re.findall(r"<style[^>]*>(.*?)</style>", text, re.S | re.I)
        inline = re.findall(r"\sstyle=\"([^\"]*)\"", text, re.I)
        return styles + inline
    return []


def validate_color_literals(root: Path = ROOT) -> list[str]:
    errors: list[str] = []
    for directory in COLOR_GUARDED_DIRS:
        for path in sorted((root / directory).rglob("*")):
            relative = path.relative_to(root).as_posix()
            if not path.is_file() or path.suffix not in {".css", ".html", ".js"} or relative in COLOR_LITERAL_EXCEPTIONS:
                continue
            text = path.read_text(encoding="utf-8")
            found = set()
            for fragment in _css_fragments(path, text):
                found.update(CSS_HEX.findall(fragment))
                found.update(CSS_NAMED.findall(fragment))
            if path.suffix == ".js":
                found.update(JS_HEX.findall(text))
            if found:
                errors.append(f"{relative}: colores literales {sorted(found)}; usa variables de design/tokens/tokens.css")
    return errors


# Material real de las intros de caso (site/casos/<id>/medios.json). Ver site/casos/README.md.
MEDIA_TYPES = {"foto", "grabado", "recorte", "documento", "video", "recreacion"}
MEDIA_STATES = {"listo", "candidato"}
MEDIA_LICENSES = ("Dominio público", "CC0", "CC BY ", "CC BY-SA ", "Permiso escrito", "Cita breve")
MEDIA_IMAGE_SUFFIXES = {".webp", ".jpg", ".jpeg", ".png", ".avif"}
MEDIA_MAX_KB = 400
MEDIA_VIDEO_PREFIX = "https://www.youtube-nocookie.com/embed/"
MEDIA_ID = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def _media_file_errors(case_dir: Path, value: Any, label: str) -> list[str]:
    if not isinstance(value, str) or not value or value.startswith(("/", "http:", "https:")) or ".." in value:
        return [f"{label}: debe ser una ruta local dentro de la carpeta del caso (sin enlaces a otros sitios)"]
    path = case_dir / value
    if path.suffix.lower() not in MEDIA_IMAGE_SUFFIXES:
        return [f"{label}: {value} debe ser {', '.join(sorted(MEDIA_IMAGE_SUFFIXES))}"]
    if not path.is_file():
        return [f"{label}: falta el archivo {value}"]
    size_kb = path.stat().st_size / 1024
    if size_kb > MEDIA_MAX_KB:
        return [f"{label}: {value} pesa {size_kb:.0f} KB (límite {MEDIA_MAX_KB} KB)"]
    return []


def validate_case_media(root: Path = ROOT) -> list[str]:
    """Toda intro de caso declara su material real (fotos, recortes, documentos, video) con crédito y licencia."""
    errors: list[str] = []
    for case_dir in sorted(p.parent for p in (root / "site" / "casos").glob("*/escenas.js")):
        relative = case_dir.relative_to(root).as_posix()
        manifest = case_dir / "medios.json"
        if not manifest.is_file():
            errors.append(f"{relative}: falta medios.json; toda intro lleva material real del caso (site/casos/README.md)")
            continue
        try:
            data = json.loads(manifest.read_text(encoding="utf-8"))
        except json.JSONDecodeError as error:
            errors.append(f"{relative}/medios.json: JSON inválido ({error.msg})")
            continue
        expected_id = case_dir.name.replace("-", ".")
        if data.get("caso") != expected_id:
            errors.append(f"{relative}/medios.json: 'caso' debe ser {expected_id!r}")
        items = data.get("items")
        if not isinstance(items, list):
            errors.append(f"{relative}/medios.json: 'items' debe ser una lista")
            continue
        seen: set[str] = set()
        ready = 0
        for index, item in enumerate(items):
            item_id = item.get("id") if isinstance(item, dict) else None
            label = f"{relative}/medios.json[{item_id or index}]"
            if not isinstance(item, dict):
                errors.append(f"{label}: cada medio es un objeto")
                continue
            if not isinstance(item_id, str) or not MEDIA_ID.match(item_id):
                errors.append(f"{label}: 'id' en minúsculas con guiones")
            elif item_id in seen:
                errors.append(f"{label}: 'id' repetido")
            seen.add(str(item_id))
            if item.get("tipo") not in MEDIA_TYPES:
                errors.append(f"{label}: 'tipo' debe ser uno de {sorted(MEDIA_TYPES)}")
            if item.get("estado") not in MEDIA_STATES:
                errors.append(f"{label}: 'estado' debe ser 'listo' o 'candidato'")
            for field in ("alt", "credito", "spoiler"):
                if not str(item.get(field) or "").strip():
                    errors.append(f"{label}: falta '{field}'")
            license_text = str(item.get("licencia") or "")
            if not license_text.startswith(MEDIA_LICENSES) and license_text not in {x.strip() for x in MEDIA_LICENSES}:
                errors.append(f"{label}: 'licencia' debe ser Dominio público, CC0, CC BY x.x, CC BY-SA x.x, Permiso escrito o Cita breve")
            if license_text == "Cita breve" and not str(item.get("nota") or "").strip():
                errors.append(f"{label}: una cita breve explica en 'nota' qué parte se muestra y por qué")
            if not str(item.get("fuente") or "").startswith("https://"):
                errors.append(f"{label}: 'fuente' debe ser el enlace https de donde sale el medio")
            if item.get("estado") != "listo":
                continue
            ready += 1
            if item.get("tipo") == "video":
                if not str(item.get("video") or "").startswith(MEDIA_VIDEO_PREFIX):
                    errors.append(f"{label}: 'video' debe empezar con {MEDIA_VIDEO_PREFIX} (se carga solo si la persona lo pide)")
                errors += _media_file_errors(case_dir, item.get("poster"), f"{label} 'poster'")
            else:
                errors += _media_file_errors(case_dir, item.get("archivo"), f"{label} 'archivo'")
        if not ready and not str(data.get("pendiente") or "").strip():
            errors.append(f"{relative}/medios.json: sin medios listos; anota en 'pendiente' qué falta para tenerlos")
    return errors


NOTEBOOK_PLACES = ("'colab' de escenas.js", "noscript de index.html", "CUADERNOS de site/alumno.js")
JS_COMMENT = re.compile(r"/\*.*?\*/|(?<![:\w\"'])//[^\n]*", re.S)
JS_PAIR = re.compile(r"""["']([^"']+)["']\s*:\s*["']([^"']*)["']""")
JS_COLAB_FIELD = re.compile(r"""\bcolab\s*:\s*(["'`])(.*?)\1""", re.S)
HTML_NOSCRIPT = re.compile(r"<noscript\b[^>]*>(.*?)</noscript>", re.S | re.I)
HTML_COLAB_HREF = re.compile(r"""href\s*=\s*["']([^"']*\bcolab\.[^"']*)["']""", re.I)


def _js_object(text: str, name: str) -> dict[str, str] | None:
    """Pares "clave": "valor" de `const <name> = { … };`; None si la constante no existe."""
    match = re.search(rf"\bconst\s+{name}\s*=\s*\{{(.*?)\}}\s*;", text, re.S)
    return None if match is None else dict(JS_PAIR.findall(JS_COMMENT.sub("", match.group(1))))


def validate_notebook_links(root: Path = ROOT) -> list[str]:
    """El enlace del cuaderno de Colab de cada caso es el mismo en sus tres lugares, o no está en ninguno.

    Lugares: `colab` de site/casos/<id>/escenas.js, el `noscript` de su index.html y `CUADERNOS` de site/alumno.js.
    Un caso de `EN_PAGINA` (se resuelve en el sitio) no lleva enlace de Colab en ninguno.
    """
    errors: list[str] = []
    cuadernos: dict[str, str] = {}
    en_pagina: dict[str, str] = {}
    alumno = root / "site" / "alumno.js"
    if alumno.is_file():
        text = alumno.read_text(encoding="utf-8")
        for name, target in (("CUADERNOS", cuadernos), ("EN_PAGINA", en_pagina)):
            found = _js_object(text, name)
            if found is None:
                errors.append(f"site/alumno.js: no se encontró la constante {name}; el harness la necesita para comparar el enlace del cuaderno de cada caso")
            else:
                target.update(found)

    case_dirs = {p.parent.name.replace("-", "."): p.parent for p in (root / "site" / "casos").glob("*/escenas.js")}
    for case_id in sorted(set(case_dirs) | set(cuadernos) | set(en_pagina)):
        found: list[str | None] = [None, None, cuadernos.get(case_id) or None]
        checked = [False, False, True]
        case_dir = case_dirs.get(case_id)
        label = f"caso {case_id}"
        if case_dir is not None:
            label += f" ({case_dir.relative_to(root).as_posix()})"
            fields = {m.group(2).strip() for m in JS_COLAB_FIELD.finditer(JS_COMMENT.sub("", (case_dir / "escenas.js").read_text(encoding="utf-8")))}
            links: set[str] = set()
            index = case_dir / "index.html"
            if index.is_file():
                for block in HTML_NOSCRIPT.findall(index.read_text(encoding="utf-8")):
                    links.update(link.strip() for link in HTML_COLAB_HREF.findall(block))
            for place, values in ((0, fields - {""}), (1, links)):
                checked[place] = True
                if len(values) > 1:
                    errors.append(f"{label}: hay más de un enlace de Colab en {NOTEBOOK_PLACES[place]}: {sorted(values)}")
                found[place] = min(values) if values else None
        present = [(NOTEBOOK_PLACES[i], found[i]) for i in range(3) if checked[i]]
        detail = "; ".join(f"{place}: {value or 'sin enlace'}" for place, value in present)
        if case_id in en_pagina:
            if any(value for _, value in present):
                errors.append(f"{label}: se resuelve en la página (EN_PAGINA de site/alumno.js) y no debe tener enlace de Colab. {detail}")
        elif len({value for _, value in present}) > 1:
            errors.append(f"{label}: el enlace del cuaderno de Colab no coincide en sus tres lugares; debe ser el mismo en todos o no estar en ninguno. {detail}")
    return errors


def tracked_files(root: Path = ROOT) -> list[str]:
    try:
        output = subprocess.run(["git", "ls-files", "-z"], cwd=root, check=True, capture_output=True).stdout
    except (OSError, subprocess.CalledProcessError) as error:
        raise HarnessError(f"No se pudo listar archivos con git: {error}") from error
    return [item for item in output.decode("utf-8").split("\0") if item]


def validate_repo_hygiene(course: dict[str, Any], root: Path = ROOT) -> tuple[list[str], dict[str, Any]]:
    budgets = course["build"]["budgets"]
    errors: list[str] = []
    total = 0
    largest: list[tuple[int, str]] = []
    for relative in tracked_files(root):
        path = root / relative
        if relative.startswith(FORBIDDEN_TRACKED_PREFIXES):
            errors.append(f"repo: {relative} es un artefacto regenerable y no debe versionarse")
        if Path(relative).suffix.lower() in FORBIDDEN_TRACKED_SUFFIXES:
            errors.append(f"repo: {relative} es un medio pesado; súbelo a YouTube o a un Release")
        if not path.is_file():
            continue
        size = path.stat().st_size
        total += size
        largest.append((size, relative))
        if size > budgets["repo_max_file_mb"] * MB:
            errors.append(f"repo: {relative} pesa {size / MB:.1f} MB (límite {budgets['repo_max_file_mb']} MB)")
    if total > budgets["repo_max_tracked_mb"] * MB:
        errors.append(f"repo: los archivos versionados suman {total / MB:.1f} MB (límite {budgets['repo_max_tracked_mb']} MB)")
    largest.sort(reverse=True)
    report = {"tracked_mb": round(total / MB, 2), "largest": [(name, round(size / MB, 2)) for size, name in largest[:5]]}
    return errors, report


# Lecciones del formato nuevo (lecciones/). El build las publica en labs/level-N/lecciones/.
LESSON_FOLDER = re.compile(r"^nivel-(\d{2})/t(\d+)-[a-z0-9]+(?:-[a-z0-9]+)*$")


def validate_lessons(root: Path = ROOT) -> list[str]:
    base = root / "lecciones"
    if not base.is_dir():
        return []
    errors: list[str] = []
    index = json.loads((base / "lecciones.json").read_text(encoding="utf-8"))
    listed: set[str] = set()
    for lesson in index["lecciones"]:
        folder = lesson["carpeta"]
        match = LESSON_FOLDER.match(folder)
        if not match or int(match.group(1)) != lesson["nivel"] or int(match.group(2)) != lesson["tema"]:
            errors.append(f"lecciones/{folder}: la carpeta no coincide con nivel {lesson['nivel']} y tema {lesson['tema']}")
            continue
        if folder in listed:
            errors.append(f"lecciones/{folder}: repetida en lecciones.json")
        listed.add(folder)
        page = base / folder / "index.html"
        if not page.is_file() or not (base / folder / "arcade.js").is_file():
            errors.append(f"lecciones/{folder}: faltan index.html o arcade.js")
            continue
        text = page.read_text(encoding="utf-8")
        if f"<title>Nivel {lesson['nivel']} · {lesson['titulo']}</title>" not in text:
            errors.append(f"lecciones/{folder}: el título no es «Nivel {lesson['nivel']} · {lesson['titulo']}»")
        if ('src="celebracion.js"' in text) != lesson["celebracion"]:
            errors.append(f"lecciones/{folder}: el campo celebracion no coincide con la página")
        if lesson["celebracion"] and not (base / "comun" / "celebracion.js").is_file():
            errors.append("lecciones/comun/celebracion.js no existe")
    on_disk = {path.parent.relative_to(base).as_posix() for path in base.glob("nivel-*/*/index.html")}
    for folder in sorted(on_disk - listed):
        errors.append(f"lecciones/{folder}: no está en lecciones.json y no se publicaría")
    return errors


def run(root: Path = ROOT) -> dict[str, Any]:
    course_errors = _schema_errors(load_course(root), "course.schema.json", "course.yaml")
    if course_errors:
        raise HarnessError("Validación fallida:\n- " + "\n- ".join(course_errors))
    errors = validate_contracts(root)
    errors += validate_design_tokens(root)
    errors += validate_color_literals(root)
    errors += validate_case_media(root)
    errors += validate_case_voice(root)
    errors += validate_notebook_links(root)
    errors += validate_lessons(root)
    errors += validate_gallery(root)
    hygiene_errors, report = validate_repo_hygiene(load_course(root), root)
    errors += hygiene_errors
    if errors:
        raise HarnessError("Validación fallida:\n- " + "\n- ".join(errors))
    return report
