"""Casos que se resuelven en la página (docs/CASO_EN_PAGINA.md): reglas que el navegador no puede revisar solo."""

import json
import re
import shutil
import subprocess
import unicodedata
from pathlib import Path

import pytest

from harness.config import ROOT

CASOS = ROOT / "site/casos"
PAGINA = sorted(p.parent for p in CASOS.glob("*/caso.html"))
# Cómo se llama la herramienta de cada caso y en qué sección se nombra por primera vez (después de usarla).
HERRAMIENTA = {"1-1": ("faltantes", ["sesgo de supervivencia", "sesgo de sobrevivencia", "faltantes no aleatorios"]),
               "1-2": ("silencio", ["marco muestral", "no respuesta", "sesgo de no respuesta", "sesgo de seleccion",
                                    "muestra representativa", "poblacion objetivo"]),
               "1-4": ("registro", ["exceso de mortalidad", "muertes en exceso", "exceso de muertes", "definir la variable",
                                    "definicion de la variable"]),
               "2-1": ("sur", ["tasa por poblacion expuesta", "poblacion expuesta", "razon de tasas", "riesgo relativo",
                               "experimento natural", "grupo de comparacion"]),
               "2-2": ("anual", ["tasa anualizada", "anualizar", "anualizada", "estandarizar", "estandarizacion", "misma base"]),
               "2-3": ("vuelos", ["lo que una grafica deja fuera", "lo que la grafica deja fuera", "sesgo de seleccion",
                                  "extrapolar", "extrapolacion"]),
               "2-4": ("acumulado", ["suma acumulada", "grafico de control", "cusum", "observado menos esperado",
                                     "control estadistico", "linea de alarma"]),
               "3-1": ("explicaciones", ["independencia", "probabilidad conjunta", "probabilidad condicional",
                                         "razon de verosimilitud", "falacia del fiscal"]),
               "3-3": ("nada", ["bayes", "actualizacion bayesiana", "probabilidad posterior", "probabilidad previa",
                                "renormalizar", "a posteriori"]),
               "3-9": ("arena", ["periodo de retorno", "periodos de retorno", "evento de cola", "eventos de cola", "extrapolar"]),
               "6-2": ("grupos", ["confusor", "variable de confusion", "sesgo de la usuaria sana", "usuaria sana", "usuario sano",
                                  "ensayo aleatorizado", "aleatorizado", "aleatorizacion"]),
               "6-3": ("vecino", ["diferencias en diferencias", "diferencia en diferencias", "grupo de control", "contrafactual",
                                  "experimento natural", "tendencias paralelas"]),
               "4-9": ("corte", ["regresion discontinua", "discontinuidad", "comparar justo alrededor del corte",
                                 "prueba placebo", "placebo"]),
               "13-11": ("kilos", ["factor de conversion", "factores de conversion", "validar rangos", "validar el rango",
                                   "validacion de rangos", "analisis dimensional", "unidades de medida"])}
# Ids de secciones y de retos, en orden, tal como están registrados en la base del curso.
RECORRIDO = {"1-1": (["preparacion", "apuesta", "registro", "asistente", "faltantes", "verificacion", "firma", "revelacion",
                      "laboratorio", "cierre"], ["reto_menos_area", "reto_error_resumen", "reto_motores_faltan"]),
             "1-2": (["preparacion", "apuesta", "conteo", "silencio", "comparacion", "verificacion", "firma", "revelacion",
                      "laboratorio", "cierre"], ["reto_error_tasa_respuesta", "reto_tasa_real", "reto_silencio", "reto_gallup_dos"]),
             "1-4": (["preparacion", "apuesta", "regla", "registro", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_meses_normales", "reto_octubre_exceso", "reto_error_linea_base"]),
             "2-1": (["preparacion", "apuesta", "calle", "sur", "asistente", "segunda_prueba", "firma", "revelacion",
                      "laboratorio", "cierre"],
                     ["reto_mapa_deja_fuera", "reto_tasa_sv", "reto_cuantas_veces", "reto_error_grafica", "reto_peor_caso",
                      "reto_taqueria_expuestos"]),
             "2-2": (["preparacion", "apuesta", "tabla", "anual", "asistente", "honesta", "firma", "revelacion",
                      "laboratorio", "cierre"],
                     ["reto_enfermedad_heridas", "reto_por_doce", "reto_tasa_marzo", "reto_error_rosa", "reto_radio_honesto",
                      "reto_taqueria_ritmo"]),
             "2-3": (["preparacion", "apuesta", "grafica", "vuelos", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_grafica_patron", "reto_vuelos_calidos", "reto_fuera_de_rango", "reto_error_sin_ceros"]),
             "2-4": (["preparacion", "apuesta", "esperado", "asistente", "acumulado", "firma", "revelacion", "cierre"],
                     ["reto_esperado_1984", "reto_error_reporte", "reto_acumulado_1985"]),
             "3-1": (["preparacion", "apuesta", "cuenta", "segunda", "explicaciones", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_cada_cuantos_anios", "reto_segunda_muerte", "reto_dos_explicaciones", "reto_error_informe"]),
             "3-3": (["preparacion", "apuesta", "mapa", "nada", "asistente", "balizas", "firma", "revelacion",
                      "laboratorio", "cierre"],
                     ["reto_mapa_centro", "reto_centro_actualizado", "reto_error_no_reparte", "reto_dos_balizas",
                      "reto_taqueria_cocina"]),
             "3-9": (["preparacion", "apuesta", "registro", "arena", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_lo_mas_alto", "reto_registro_400", "reto_ausencia", "reto_error_suma"]),
             "6-2": (["preparacion", "apuesta", "resultados", "grupos", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_eventos_por_mil", "reto_fumadoras_puntos", "reto_ensayo_diferencia", "reto_por_que_difieren",
                      "reto_error_columnas"]),
             "6-3": (["preparacion", "apuesta", "antes_despues", "vecino", "asistente", "supuesto", "firma", "revelacion",
                      "laboratorio", "cierre"],
                     ["reto_cambio_nj", "reto_que_falta", "reto_cambio_pa", "reto_efecto", "reto_error_signo", "reto_dentro_nj",
                      "reto_taqueria_sucursal"]),
             "4-9": (["preparacion", "apuesta", "corte", "asistente", "placas", "firma", "revelacion", "cierre"],
                     ["reto_ventana_cuatro", "reto_corte_falso", "reto_error_anios_enteros", "reto_que_mide_placas"]),
             "13-11": (["preparacion", "apuesta", "cuentas", "asistente", "kilos", "firma", "revelacion", "cierre"],
                       ["reto_litros_total", "reto_error_factor", "reto_kilos_reales"])}


def _norm(texto: str) -> str:
    t = unicodedata.normalize("NFKD", texto)
    t = "".join(ch for ch in t if not unicodedata.combining(ch)).lower()
    return " ".join(re.sub(r"[^a-z0-9]+", " ", t).split())


def _lineas_intro(carpeta: Path) -> list[str]:
    fuente = (carpeta / "escenas.js").read_text(encoding="utf-8")
    fuente = re.sub(r"fuentes: \[.*?\n    \]", "", fuente, flags=re.S)  # las fuentes citadas sí se repiten
    # Toda frase de la intro (narración, diálogos y textos alternativos), no solo las líneas t:.
    lineas = re.findall(r"'((?:[^'\\]|\\.)+)'", fuente)
    return [x for x in lineas if len(x.split()) >= 4 and not x.startswith(('var(', '.', '<')) and not re.search(r"[\n;{}=]", x)]


def _secciones(fuente: str) -> list[tuple[str, str]]:
    """(id, código) de cada sección de caso-escenas.js, en orden."""
    partes = list(re.finditer(r"\{ id: '([a-z_]+)', titulo: '[^']*', (?:puerta|render):", fuente))
    return [(m.group(1), fuente[m.start(): partes[i + 1].start() if i + 1 < len(partes) else len(fuente)])
            for i, m in enumerate(partes)]


def test_hay_casos_en_la_pagina() -> None:
    assert PAGINA, "Se esperaba al menos el caso 1.1 en la página"


@pytest.mark.parametrize("carpeta", PAGINA, ids=lambda p: p.name)
def test_el_caso_no_repite_la_intro(carpeta: Path) -> None:
    caso = " " + _norm((carpeta / "caso-escenas.js").read_text(encoding="utf-8")) + " "
    repetidas = [l for l in _lineas_intro(carpeta) if " %s " % _norm(l) in caso]
    assert not repetidas, "El caso repite líneas de la intro: %s" % repetidas


@pytest.mark.parametrize("carpeta", PAGINA, ids=lambda p: p.name)
def test_la_herramienta_se_nombra_despues_de_usarla(carpeta: Path) -> None:
    seccion, nombres = HERRAMIENTA[carpeta.name]
    fuente = (carpeta / "caso-escenas.js").read_text(encoding="utf-8")
    secciones = _secciones(fuente)
    ids = [s for s, _ in secciones]
    assert seccion in ids
    for sid, codigo in secciones[: ids.index(seccion)]:
        for n in nombres:
            assert _norm(n) not in _norm(codigo), "«%s» aparece en %s, antes de %s" % (n, sid, seccion)
    for nombre in nombres:
        assert _norm(nombre) not in _norm((carpeta / "escenas.js").read_text(encoding="utf-8")), "la intro nombra la herramienta"
    # Dentro de su sección, el nombre llega en la tarjeta que aparece después del reto.
    codigo = _norm(dict(secciones)[seccion])
    primero = min(codigo.index(_norm(n)) for n in nombres if _norm(n) in codigo)
    assert codigo.index("reto ") < primero, "la herramienta se nombra antes del reto de su sección"


@pytest.mark.parametrize("carpeta", PAGINA, ids=lambda p: p.name)
def test_mismo_recorrido_que_el_backend(carpeta: Path) -> None:
    fuente = (carpeta / "caso-escenas.js").read_text(encoding="utf-8")
    secciones, retos = RECORRIDO[carpeta.name]
    assert [s for s, _ in _secciones(fuente)] == secciones
    assert re.findall(r"id: '(reto_[a-z0-9_]+)'", fuente) == retos
    assert "version: 'pagina-1.0'" in fuente


@pytest.mark.parametrize("carpeta", PAGINA, ids=lambda p: p.name)
def test_sin_claves_ni_colab(carpeta: Path) -> None:
    for archivo in ("caso.html", "caso-escenas.js"):
        texto = (carpeta / archivo).read_text(encoding="utf-8")
        assert "colab.research.google.com" not in texto
        assert not re.search(r"respuesta\s*:\s*['\"]|tolerancia|r[uú]brica", texto, re.I), archivo
    assert "colab.research.google.com" not in (carpeta / "index.html").read_text(encoding="utf-8")
    assert "resolver: 'caso.html'" in (carpeta / "escenas.js").read_text(encoding="utf-8")
    assert "puerta: function (S) { return !!S.respuestas.firma; }" in (carpeta / "caso-escenas.js").read_text(encoding="utf-8")


def test_wald_usa_los_mismos_datos_y_simulador() -> None:
    datos = (ROOT / "site/casos/1-1/datos.js").read_text(encoding="utf-8")
    params = json.loads(datos[datos.index("=") + 1: datos.rindex(";")])
    assert params == json.loads((ROOT / "casos/data/wald-bombers/parametros.json").read_text(encoding="utf-8"))
    assert (ROOT / "site/casos/1-1/sim.js").read_bytes() == (ROOT / "missions/m01-wald/app/sim.js").read_bytes()


def test_digest_usa_las_cifras_reales() -> None:
    import csv
    datos = (ROOT / "site/casos/1-2/datos.js").read_text(encoding="utf-8")
    cifras = json.loads(re.search(r"window.DigestCifras = (\{.*?\});", datos).group(1))
    with (ROOT / "casos/data/literary-digest-1936/cifras.csv").open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            assert float(cifras[r["id"]]) == float(r["valor"]), r["id"]


def test_puerto_rico_usa_los_datos_reales() -> None:
    import csv
    datos = (ROOT / "site/casos/1-4/datos.js").read_text(encoding="utf-8")
    filas = json.loads(datos[datos.index("=") + 1: datos.rindex(";")])
    with (ROOT / "casos/data/puerto-rico-maria-2017/defunciones_mensuales.csv").open(encoding="utf-8", newline="") as f:
        csvf = [{"anio": int(r["anio"]), "mes": int(r["mes"]), "defunciones": int(r["defunciones"]), "estado": r["estado"]} for r in csv.DictReader(f)]
    assert filas == csvf
    texto = (ROOT / "site/casos/1-4/caso-escenas.js").read_text(encoding="utf-8")
    assert "Aviso de contenido" in texto and "aviso:" in (ROOT / "site/casos/1-4/escenas.js").read_text(encoding="utf-8")


def test_snow_usa_los_datos_reales() -> None:
    import csv
    texto = (ROOT / "site/casos/2-1/datos.js").read_text(encoding="utf-8")
    d = json.loads(texto[texto.index("=") + 1: texto.rindex(";")])
    base = ROOT / "casos/data/john-snow-colera-1854"
    with (base / "companias.csv").open(encoding="utf-8", newline="") as f:
        comp = [{"id": r["id"], "grupo": r["grupo"], **{k: int(r[k]) if r[k] else None for k in ("casas", "personas", "muertes")}}
                for r in csv.DictReader(f)]
    assert d["companias"] == comp
    with (base / "cronologia_broad_street.csv").open(encoding="utf-8", newline="") as f:
        cron = [{"fecha": r["fecha"], "ataques": int(r["ataques_mortales"])} for r in csv.DictReader(f)]
    assert d["cronologia"] == cron and sum(x["ataques"] for x in cron) == d["cifras"]["bs_total_tabla1"] == 616
    # Sin las tasas que imprimió Snow ni las respuestas de los retos.
    for prohibido in ("315", "8.4", "37.5", "138.5", "60.3"):
        assert prohibido not in (ROOT / "site/casos/2-1/caso-escenas.js").read_text(encoding="utf-8") + texto
    assert "Aviso de contenido" in (ROOT / "site/casos/2-1/caso-escenas.js").read_text(encoding="utf-8")


def test_nightingale_usa_los_datos_reales() -> None:
    import csv
    texto = (ROOT / "site/casos/2-2/datos.js").read_text(encoding="utf-8")
    d = json.loads(texto[texto.index("=") + 1: texto.rindex(";")])
    base = ROOT / "casos/data/nightingale-crimea-1854"
    with (base / "meses.csv").open(encoding="utf-8", newline="") as f:
        meses = [{"mes": r["mes"], **{k: int(r[k]) for k in ("tropa", "enfermedad", "heridas", "otras")}} for r in csv.DictReader(f)]
    assert d["meses"] == meses and len(meses) == 24
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    nombres = {"tasa_impresa_ene1855": "ene1855_tasa_enfermedad", "llegada": "llegada_scutari", "enfermeras": "enfermeras",
               "comision_sanitaria": "comision_sanitaria", "comision_real": "comision_real", "civiles_tasa": "civiles_tasa"}
    assert set(d["cifras"]) == set(nombres)
    for k, v in d["cifras"].items():
        assert str(v) == cifras[nombres[k]] or float(v) == float(cifras[nombres[k]]), k
    # Sin las respuestas de los retos (las tasas de marzo y el radio honesto las calcula el alumno).
    caso = (ROOT / "site/casos/2-2/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("480.3", "54.8"):
        assert prohibido not in caso + texto
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/2-2/escenas.js").read_text(encoding="utf-8")


def test_shipman_usa_los_datos_reales() -> None:
    import csv
    texto = (ROOT / "site/casos/2-4/datos.js").read_text(encoding="utf-8")
    d = json.loads(texto[texto.index("=") + 1: texto.rindex(";")])
    base = ROOT / "casos/data/shipman-hyde-1977"
    with (base / "certificados.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert [a["anio"] for a in d["anios"]] == [int(r["anio"]) for r in filas] == list(range(1977, 1999))
    for a, r in zip(d["anios"], filas):
        assert (a["certificados"], a["pacientes"], a["cert_comp"], a["pac_comp"]) == tuple(
            int(r[k]) for k in ("certificados", "pacientes", "certificados_comparacion", "pacientes_comparacion"))
        assert a["diferencia"] == float(r["diferencia_auditoria"]) and a["parcial"] == (r["anio_parcial"] == "si")
        # el caso obtiene lo esperado como certificados menos diferencia: debe dar lo que imprimió la auditoría
        assert round(a["certificados"] - a["diferencia"], 1) == float(r["esperado_auditoria"]), r["anio"]
    assert sum(a["certificados"] for a in d["anios"]) == d["cifras"]["certificados_hyde"] == 499
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    assert {k: str(v) for k, v in d["cifras"].items()} == cifras
    caso = (ROOT / "site/casos/2-4/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("12.8", "88.7"):
        assert prohibido not in caso + texto
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/2-4/escenas.js").read_text(encoding="utf-8")


def test_challenger_usa_los_vuelos_reales() -> None:
    import csv
    datos = (ROOT / "site/casos/2-3/datos.js").read_text(encoding="utf-8")
    filas = json.loads(datos[datos.index("=") + 1: datos.rindex(";")])
    with (ROOT / "casos/data/challenger-1986/vuelos.csv").open(encoding="utf-8", newline="") as f:
        csvf = [{"orden": int(r["orden"]), "vuelo": r["vuelo"], "fecha": r["fecha"], "f": int(r["temperatura_f"]),
                 "c": float(r["temperatura_c"]), "juntas": int(r["juntas_con_dano"])} for r in csv.DictReader(f)]
    assert filas == csvf and len(filas) == 23 and sum(1 for x in filas if x["juntas"]) == 7
    texto = (ROOT / "site/casos/2-3/caso-escenas.js").read_text(encoding="utf-8")
    assert "Aviso de contenido" in texto and "aviso:" in (ROOT / "site/casos/2-3/escenas.js").read_text(encoding="utf-8")


def test_gimli_usa_las_cifras_reales() -> None:
    import csv
    datos = (ROOT / "site/casos/13-11/datos.js").read_text(encoding="utf-8")
    cifras = json.loads(datos[datos.index("=") + 1: datos.rindex(";")])
    with (ROOT / "casos/data/gimli-glider-1983/cifras.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert {r["id"]: {"valor": float(r["valor"]), "unidad": r["unidad"]} for r in filas} == cifras


@pytest.mark.skipif(shutil.which("node") is None, reason="sin node")
def test_wald_simulacion_da_las_cifras_del_material_docente() -> None:
    codigo = """
    const S=require('./site/casos/1-1/sim.js'); const p=require('./casos/data/wald-bombers/parametros.json');
    const n=a=>S.simulate(p,a).filter(x=>x.returned).length; const r=S.simulate(p,[]);
    const m=r.filter(x=>x.returned).reduce((s,x)=>s+x.hits.motor,0), d=r.filter(x=>!x.returned).reduce((s,x)=>s+x.hits.motor,0);
    console.log(JSON.stringify([n([]), n(['alas','cola']), n(['motor','cabina']), m, d]));"""
    salida = subprocess.run(["node", "-e", codigo], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    assert json.loads(salida) == [736, 753, 898, 132, 240]


def test_mi_avance_no_manda_a_colab_los_casos_de_la_pagina() -> None:
    js = (ROOT / "site/alumno.js").read_text(encoding="utf-8")
    en_pagina = re.search(r"const EN_PAGINA = \{(.*?)\};", js).group(1)
    for caso, ruta in re.findall(r'"([\d.]+)": "([^"]+)"', en_pagina):
        assert (ROOT / "site" / ruta).is_file(), ruta
        cuadernos = re.search(r"const CUADERNOS = \{(.*?)\};", js, re.S).group(1)
        assert '"%s"' % caso not in cuadernos, "El caso %s se resuelve en la página: no va en CUADERNOS" % caso
    # La intro va antes que el caso en cada tarjeta.
    assert js.index('"Ver la intro (1 min)"') < js.index('"Resolver el caso"') < js.index('"Abrir en Colab"')


def _datos_js(carpeta: str) -> dict:
    texto = (ROOT / f"site/casos/{carpeta}/datos.js").read_text(encoding="utf-8")
    return json.loads(texto[texto.index("=") + 1: texto.rindex(";")])


def test_clark_usa_las_cifras_reales() -> None:
    import csv
    d = _datos_js("3-1")
    with (ROOT / "casos/data/sally-clark/cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    for k, v in d["cifras"].items():
        assert float(v) == float(cifras[k]), k
    caso = (ROOT / "site/casos/3-1/caso-escenas.js").read_text(encoding="utf-8")
    texto = (ROOT / "site/casos/3-1/datos.js").read_text(encoding="utf-8")
    for prohibido in ("104.3", "7.3"):
        assert prohibido not in caso + texto, prohibido


def test_af447_usa_los_datos() -> None:
    import csv
    texto = (ROOT / "site/casos/3-3/datos.js").read_text(encoding="utf-8")
    d = _datos_js("3-3")
    base = ROOT / "casos/data/af447-busqueda"
    with (base / "mapa.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert [c["celda"] for c in d["celdas"]] == [r["celda"] for r in filas]
    for c, r in zip(d["celdas"], filas):
        for k in ("previo", "uniforme", "normal", "deriva"):
            assert c[k] == float(r[k + "_pct"]), (r["celda"], k)
        for k in ("acustica", "sonar_2009", "sonar_2010"):
            assert c[k] == int(r[k]), (r["celda"], k)
    assert round(sum(c["previo"] for c in d["celdas"]), 6) == 100
    params = json.loads((base / "parametros.json").read_text(encoding="utf-8"))
    assert d["pd"] == {b["id"]: b["pd"] for b in params["busquedas"]}
    assert d["pesos"] == {k: params["previo"][k]["peso"] for k in ("uniforme", "normal", "deriva")}
    for b in params["busquedas"]:
        assert sorted(c["celda"] for c in d["celdas"] if c[b["id"]]) == sorted(b["celdas"]), b["id"]
    caso = (ROOT / "site/casos/3-3/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("63.8", "8.18", "92.2", "92.16"):
        assert prohibido not in caso + texto, prohibido
    assert not re.search(r"(?<![\d.])8\.2(?![\d])", caso + texto)
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/3-3/escenas.js").read_text(encoding="utf-8")


def test_fukushima_usa_las_cifras_reales() -> None:
    import csv
    datos = (ROOT / "site/casos/3-9/datos.js").read_text(encoding="utf-8")
    cifras = _datos_js("3-9")
    with (ROOT / "casos/data/fukushima-tsunami-2011/cifras.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert {r["id"]: {"valor": float(r["valor"]), "unidad": r["unidad"]} for r in filas} == cifras
    caso = (ROOT / "site/casos/3-9/caso-escenas.js").read_text(encoding="utf-8")
    for resuelta in ("32.9", "33.0", "33 %", "63.2", "9.5 %", "3.92", "39.4", "30.5"):
        assert resuelta not in caso and resuelta not in datos, resuelta


def test_terapia_hormonal_usa_los_datos_reales() -> None:
    import csv
    texto = (ROOT / "site/casos/6-2/datos.js").read_text(encoding="utf-8")
    d = _datos_js("6-2")
    base = ROOT / "casos/data/terapia-hormonal-whi"
    with (base / "grupos.csv").open(encoding="utf-8", newline="") as f:
        grupos = [{"estudio": r["estudio"], "rasgo": r["rasgo"], "unidad": r["unidad"], "con_terapia": float(r["con_terapia"]),
                   "sin_terapia": float(r["sin_terapia"])} for r in csv.DictReader(f)]
    assert d["grupos"] == grupos
    with (base / "whi_desenlaces.csv").open(encoding="utf-8", newline="") as f:
        whi = [(r["desenlace"], int(r["eventos_terapia"]), int(r["eventos_placebo"]), float(r["hr"])) for r in csv.DictReader(f)]
    assert [(x["desenlace"], x["eventos_terapia"], x["eventos_placebo"], x["hr"]) for x in d["whi"]] == whi
    with (base / "estudios.csv").open(encoding="utf-8", newline="") as f:
        assert [(r["id"], float(r["valor"])) for r in csv.DictReader(f)] == [(x["id"], x["valor"]) for x in d["estudios"]]
    caso = (ROOT / "site/casos/6-2/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("19.3", "5.8", "0.7 ", "0.7)", "0.7%"):
        assert prohibido not in caso + texto, prohibido
    assert "no es una recomendación sobre tratamientos" in caso.lower()


def test_salario_minimo_usa_los_datos_reales() -> None:
    import csv
    texto = (ROOT / "site/casos/6-3/datos.js").read_text(encoding="utf-8")
    d = _datos_js("6-3")
    base = ROOT / "casos/data/salario-minimo-nj-1992"
    with (base / "tabla3.csv").open(encoding="utf-8", newline="") as f:
        tabla = {r["grupo"]: r for r in csv.DictReader(f)}
    assert set(d["tiendas"]) == set(tabla) == {"pa", "nj", "nj_425", "nj_426_499", "nj_500"}
    for k, v in d["tiendas"].items():
        assert (v["antes"], v["despues"]) == (float(tabla[k]["fte_antes"]), float(tabla[k]["fte_despues"])), k
        if tabla[k]["tiendas"]:
            assert v["tiendas"] == int(tabla[k]["tiendas"]), k
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    for k, v in d["cifras"].items():
        assert str(v) == cifras[k] or float(v) == float(cifras[k]), k
    # Sin los cambios ni las diferencias: son las respuestas de los retos (las calcula el alumno).
    caso = (ROOT / "site/casos/6-3/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("0.59", "2.16", "2.75", "2.76", "3.36"):
        assert prohibido not in caso + texto + (base / "tabla3.csv").read_text(encoding="utf-8"), prohibido


def test_hoy_no_circula_usa_los_mismos_datos() -> None:
    import csv
    d = _datos_js("4-9")
    base = ROOT / "casos/data/hoy-no-circula"
    with (base / "co_semanal.csv").open(encoding="utf-8", newline="") as f:
        serie = [[r["semana"], float(r["co_ppm"])] for r in csv.DictReader(f)]
    assert d["serie"] == serie and len(serie) == 417
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    assert set(d["cifras"]) == set(cifras)
    for k, v in d["cifras"].items():
        assert str(v) == cifras[k] or float(v) == float(cifras[k]), k
    assert "ilustrativa" in (ROOT / "site/casos/4-9/caso-escenas.js").read_text(encoding="utf-8")
