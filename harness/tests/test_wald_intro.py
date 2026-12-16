"""Keep the rescued intro's illustrative map consistent with its public dataset."""

import ast
import csv
import json
import math
import re

from harness.config import ROOT


def test_wald_intro_uses_returned_aircraft_data_and_geometry() -> None:
    data = ROOT / "casos/data/wald-bombers"
    source = (ROOT / "site/casos/1-1/escenas.js").read_text(encoding="utf-8")
    params = json.loads((data / "parametros.json").read_text(encoding="utf-8"))
    with (data / "regresaron.csv").open(encoding="utf-8", newline="") as handle:
        rows = list(csv.DictReader(handle))
    totals = {section["pixel"]: sum(int(row[section["id"]]) for row in rows)
              for section in params["secciones"]}
    plane = ast.literal_eval(re.search(r"var AVION = (\[.*?\]);", source, re.S)[1])
    points = dict((key, int(value)) for key, value in re.findall(
        r"([ECFWT]): (\d+)", re.search(r"var PUNTOS = \{(.*?)\};", source)[1]))
    assert plane == params["avion"]["filas"]
    assert points == {key: math.floor(value / 10 + 0.5) for key, value in totals.items()}
    assert f"AGUJEROS: {sum(totals.values()):,}" in source
    assert f"sd = {params['semilla']}" in source
    assert "no son cifras históricas" in source


def test_wald_intro_only_publishes_the_hook() -> None:
    intro = ROOT / "site/casos/1-1"
    # La intro es el gancho; el caso en la página (caso.html y sus datos) vive al lado (docs/CASO_EN_PAGINA.md).
    # voz/ es la narración de la intro (un audio por línea, harness/voz.py), no material del caso.
    # medios/ solo lleva el material de archivo que declara medios.json (la recreación del Memphis Belle).
    media = json.loads((intro / "medios.json").read_text(encoding="utf-8"))
    assert media["caso"] == "1.1"
    declarados = {item["archivo"] for item in media["items"] if item.get("archivo")}
    assert {p.relative_to(intro).as_posix() for p in intro.rglob("*")
            if p.is_file() and "voz" not in p.relative_to(intro).parts} == {
        "index.html", "escenas.js", "medios.json", "caso.html", "caso-escenas.js", "datos.js", "sim.js"} | declarados
    for item in media["items"]:
        assert item["spoiler"]
        assert item["estado"] == "listo" or media["pendiente"]
