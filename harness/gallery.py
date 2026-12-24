"""Fail-closed gallery package boundary. A human verifies approval evidence in the PR."""
from __future__ import annotations
import hashlib
import json
import math
import re
from datetime import date
from pathlib import Path

from .config import ROOT

SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
SHA = re.compile(r"[a-f0-9]{64}")
COMMIT = re.compile(r"[a-f0-9]{40}")
LICENSES = {"CC0-1.0", "CC-BY-4.0", "CC-BY-SA-4.0"}
FILES = {"index.html", "gallery.css", "gallery.js", "catalog.json"}

def _text(value):
    return isinstance(value, str) and 0 < len(value.strip()) <= 2000

def validate_gallery(root: Path = ROOT) -> list[str]:
    base = root / "site" / "visualizaciones"
    if not base.exists():
        return []
    try:
        manifest = json.loads((base / "catalog.json").read_text(encoding="utf-8"))
        if set(manifest) != {"version", "entries"} or manifest["version"] != 1 or not isinstance(manifest["entries"], list):
            raise ValueError("catálogo inválido")
        ids, listed = set(), set()
        for e in manifest["entries"]:
            if set(e) != {"id","episode","title","concept","question","kind","renderer","data","sha256","source","limits","approval"}:
                raise ValueError("campos del registro inválidos")
            if not SLUG.fullmatch(e["id"]) or e["id"] in ids:
                raise ValueError("ID inválido/duplicado")
            ids.add(e["id"])
            if e["data"] != f"data/{e['id']}.json" or not SHA.fullmatch(e["sha256"]):
                raise ValueError("ruta o hash inválidos")
            if not all(_text(e[k]) for k in ("episode","title","concept","question","limits")) or e["renderer"] != "pca-rotation-v1":
                raise ValueError("metadatos o renderer inválidos")
            src = e["source"]
            if set(src) != {"description","license","revision","url"} or not _text(src["description"]) or src["license"] not in LICENSES:
                raise ValueError("fuente/licencia inválida")
            if e["kind"] == "synthetic":
                if src["url"] is not None or e["approval"] is not None or not e["episode"].startswith("Demostración sintética") or not SLUG.fullmatch(src["revision"]):
                    raise ValueError("demo sin etiqueta o con aprobación impropia")
            elif e["kind"] == "episode":
                a = e["approval"]
                if not isinstance(a, dict) or set(a) != {"status","date","research_commit","data_sha256","evidence"}:
                    raise ValueError("episodio sin aprobación de publicación")
                if (not isinstance(src["url"], str) or not re.fullmatch(r"https://github.com/jcval94/[A-Za-z0-9_.-]+/blob/"+src["revision"]+r"/[A-Za-z0-9_./-]+", src["url"]) or
                    a["status"] != "PUBLICATION_APPROVED" or not COMMIT.fullmatch(src["revision"]) or
                    a["research_commit"] != src["revision"] or a["data_sha256"] != e["sha256"] or
                    not re.fullmatch(r"https://github.com/jcval94/[A-Za-z0-9_.-]+/(?:issues|pull)/\d+#issuecomment-\d+", a["evidence"]) or
                    date.fromisoformat(a["date"]).isoformat() != a["date"]):
                    raise ValueError("aprobación no vinculada a revisión/datos/evidencia pública")
            else:
                raise ValueError("tipo no publicable")
            path = base / e["data"]
            if path.is_symlink():
                raise ValueError("symlink prohibido")
            raw = path.read_bytes()
            if len(raw) > 512_000 or hashlib.sha256(raw).hexdigest() != e["sha256"]:
                raise ValueError("datos demasiado grandes o hash incorrecto")
            payload = json.loads(raw)
            if set(payload) != {"points"} or not isinstance(payload["points"], list) or not 3 <= len(payload["points"]) <= 1000:
                raise ValueError("puntos inválidos")
            records = payload["points"]
            seen = set()
            for p in records:
                if set(p) != {"id","label","x","y"} or not _text(p["label"]) or not _text(p["id"]) or p["id"] in seen:
                    raise ValueError("punto inválido/duplicado")
                seen.add(p["id"])
                if any(type(p[k]) not in (int,float) or not math.isfinite(p[k]) or abs(p[k]) > 1e6 for k in ("x","y")):
                    raise ValueError("coordenada inválida")
            if len({(p["x"], p["y"]) for p in records}) < 2:
                raise ValueError("sin variación")
            listed.add(e["data"])
        actual = {p.relative_to(base).as_posix() for p in base.rglob("*") if p.is_file() or p.is_symlink()}
        if actual != FILES | listed or any(p.is_symlink() for p in base.rglob("*")):
            raise ValueError("archivos no registrados o faltantes en galería")
    except (OSError, ValueError, TypeError, KeyError, OverflowError) as error:
        return [f"visualizaciones: {error}"]
    return []
