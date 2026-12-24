"""Fail-closed gallery package boundary. A human verifies approval evidence in the PR."""
from __future__ import annotations
import hashlib
import json
import math
import re
import unicodedata
from datetime import date
from pathlib import Path

from .config import ROOT

SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
SHA = re.compile(r"[a-f0-9]{64}")
COMMIT = re.compile(r"[a-f0-9]{40}")
LICENSES = {"CC0-1.0", "CC-BY-4.0", "CC-BY-SA-4.0"}
FILES = {"index.html", "gallery.css", "gallery.js", "catalog.json"}
CINEMA_FILES = {"cinema/index.html", "cinema/cinema.js", "cinema/cinema.css", "cinema/links.json"}
MOTIFS = {"arboles","montanas","lagos","rios","mar","nieve","cascadas","estructuras","nubes","rocas","sol","flores"}

def _text(value):
    return isinstance(value, str) and 0 < len(value.strip()) <= 2000

def _cinema_payload(payload, e, base):
    if set(payload) != {"status","variant","source_commit","dataset_sha256","source_license","components","points"} or payload["status"] != "MEASURED_PENDING_REVIEW" or payload["variant"] != "familias_estandarizado_381" or payload["source_commit"] != e["source"]["revision"] or not SHA.fullmatch(payload["dataset_sha256"]):
        raise ValueError("contrato científico exploratorio inválido")
    comps=payload["components"]
    if len(comps)!=2 or [c["id"] for c in comps]!=["PC1","PC2"]:
        raise ValueError("componentes inválidos")
    for c in comps:
        if set(c)!={"id","ratio","weights"} or not 0<c["ratio"]<1 or set(c["weights"])!=MOTIFS or any(type(x) not in (int,float) or not math.isfinite(x) for x in c["weights"].values()):
            raise ValueError("pesos o varianza inválidos")
    if comps[0]["ratio"]<comps[1]["ratio"] or sum(c["ratio"] for c in comps)>1:
        raise ValueError("varianza inconsistente")
    records=payload["points"]
    if len(records)!=381 or any(set(p)!={"id","label","season","x","y","motifs"} or not re.fullmatch(r"S(?:0[1-9]|[12][0-9]|3[01])E(?:0[1-9]|1[0-3])",p["id"]) or type(p["season"]) is not int or p["season"]!=int(p["id"][1:3]) or not isinstance(p["motifs"],list) or set(p["motifs"])-MOTIFS for p in records):
        raise ValueError("fichas o motivos inválidos")
    # Verify the stored axes describe the same centered, orthogonal plane and the ratio of eigenvalues.
    n=len(records); mx=sum(p["x"] for p in records)/n; my=sum(p["y"] for p in records)/n
    v1=sum((p["x"]-mx)**2 for p in records);v2=sum((p["y"]-my)**2 for p in records)
    cross=sum((p["x"]-mx)*(p["y"]-my) for p in records)
    if abs(mx)>1e-8 or abs(my)>1e-8 or v2<=0 or abs(cross)>1e-7 or abs(v1/v2-comps[0]["ratio"]/comps[1]["ratio"])>1e-7:
        raise ValueError("geometría y varianza no coinciden")
    index=json.loads((base/"cinema/links.json").read_text(encoding="utf-8"))
    if set(index)!={"source","source_sha256","links"} or not re.fullmatch(r"https://github.com/jwilber/Bob_Ross_Paintings/blob/[a-f0-9]{40}/data/bob_ross_paintings.csv",index["source"]) or not SHA.fullmatch(index["source_sha256"]) or set(index["links"])!={p["id"] for p in records}:
        raise ValueError("índice de referencias externas inválido")
    labels={p["id"]:p["label"] for p in records}
    def normalize(s):
        return re.sub("[^a-z0-9]", "", unicodedata.normalize("NFKD",s).lower())
    for ident,value in index["links"].items():
        if set(value)!={"url","catalog_title","match"} or not re.fullmatch(r"https://www\.twoinchbrush\.com/images/painting[0-9]+\.webp",value["url"]) or not _text(value["catalog_title"]) or value["match"] not in {"id_title","id_only_title_differs"}:
            raise ValueError("referencia externa inválida")
        expected="id_title" if normalize(labels[ident])==normalize(value["catalog_title"]) else "id_only_title_differs"
        if expected!=value["match"]:
            raise ValueError("estado de correspondencia de título inválido")

def validate_gallery(root: Path = ROOT) -> list[str]:
    base = root / "site" / "visualizaciones"
    if not base.exists():
        return []
    try:
        manifest = json.loads((base / "catalog.json").read_text(encoding="utf-8"))
        if set(manifest) != {"version", "entries"} or manifest["version"] != 1 or not isinstance(manifest["entries"], list):
            raise ValueError("catálogo inválido")
        ids, listed = set(), set()
        cinema = False
        for e in manifest["entries"]:
            if set(e) != {"id","episode","title","concept","question","kind","renderer","data","sha256","source","limits","approval"}:
                raise ValueError("campos del registro inválidos")
            if not SLUG.fullmatch(e["id"]) or e["id"] in ids:
                raise ValueError("ID inválido/duplicado")
            ids.add(e["id"])
            if e["data"] != f"data/{e['id']}.json" or not SHA.fullmatch(e["sha256"]):
                raise ValueError("ruta o hash inválidos")
            if not all(_text(e[k]) for k in ("episode","title","concept","question","limits")) or e["renderer"] not in {"pca-rotation-v1","pca-cinema-v1"}:
                raise ValueError("metadatos o renderer inválidos")
            if e["renderer"] == "pca-cinema-v1":
                if e["id"] != "ross-pca" or e["kind"] != "episode" or cinema:
                    raise ValueError("renderer de Ross requiere episodio aprobado único")
                cinema=True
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
            if (e["renderer"] == "pca-rotation-v1" and set(payload) != {"points"}) or not isinstance(payload["points"], list) or not 3 <= len(payload["points"]) <= 1000:
                raise ValueError("puntos inválidos")
            records = payload["points"]
            seen = set()
            for p in records:
                if (e["renderer"] == "pca-rotation-v1" and set(p) != {"id","label","x","y"}) or not _text(p["label"]) or not _text(p["id"]) or p["id"] in seen:
                    raise ValueError("punto inválido/duplicado")
                seen.add(p["id"])
                if any(type(p[k]) not in (int,float) or not math.isfinite(p[k]) or abs(p[k]) > 1e6 for k in ("x","y")):
                    raise ValueError("coordenada inválida")
            if len({(p["x"], p["y"]) for p in records}) < 2:
                raise ValueError("sin variación")
            if e["renderer"] == "pca-cinema-v1":
                _cinema_payload(payload,e,base)
            listed.add(e["data"])
        actual = {p.relative_to(base).as_posix() for p in base.rglob("*") if p.is_file() or p.is_symlink()}
        if actual != FILES | listed | (CINEMA_FILES if cinema else set()) or any(p.is_symlink() for p in base.rglob("*")):
            raise ValueError("archivos no registrados o faltantes en galería")
    except (OSError, ValueError, TypeError, KeyError, OverflowError) as error:
        return [f"visualizaciones: {error}"]
    return []
