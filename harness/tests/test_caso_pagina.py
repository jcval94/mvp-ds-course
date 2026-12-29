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
               "5-7": ("sorteo", ["asignacion aleatoria", "prueba de balance", "entrada escalonada"]),
               "5-8": ("control", ["grupo de control", "efecto del programa", "asignacion al azar"]),
               "5-9": ("azar", ["prueba a/b", "prueba ab", "prueba a/a", "error estandar", "grupo de control"]),
               "7-1": ("embase", ["porcentaje de embase", "indicador sustituto", "indicadores sustitutos", "metrica sustituta",
                                 "correlacion", "metrica norte"]),
               "5-10": ("ruta", ["auditar una medicion", "auditoria de la medicion", "ley de goodhart", "goodhart"]),
               "13-3": ("semanas", ["total de control", "totales de control", "conciliacion de conteos", "conciliar los conteos"]),
               "6-11": ("lineas", ["conciliacion linea por linea", "conciliar linea por linea", "cotejo de registros", "anti join"]),
               "7-9": ("grafica", ["etiqueta proxy", "variable sustituta", "sesgo de la etiqueta", "sesgo de etiqueta"]),
               "8-6": ("despues", ["validacion fuera de muestra", "fuera de muestra", "sobreajuste", "overfitting",
                                   "mineria de datos a ciegas", "data snooping"]),
               "7-10": ("valor", ["valor esperado", "punto de equilibrio", "umbral de decision", "analisis de sensibilidad"]),
               "8-8": ("grupos", ["falsos positivos", "falso positivo", "tasa de falsos positivos", "matriz de confusion",
                                  "equidad de los errores"]),
               "9-2": ("contraste", ["deteccion de anomalias", "punto de referencia", "benchmark", "correlacion"]),
               "8-10": ("fechas", ["retraso de notificacion", "fecha de inicio de sintomas", "fecha de reporte", "nowcasting",
                                   "pronosticar el presente"]),
               "9-6": ("prueba", ["frontera tecnologica irregular", "frontera irregular", "dentro de la frontera",
                                  "fuera de la frontera", "caso dorado", "casos dorados"]),
               "12-7": ("registro", ["fuente primaria", "verificacion independiente"]),
               "9-7": ("esperado", ["razon observado entre esperado", "observado entre esperado", "ajustar por una covariable",
                                    "covariable"]),
               "15-4": ("permisos", ["minimo privilegio", "menor privilegio", "privilegio minimo", "separacion de entornos",
                                     "punto de aprobacion"]),
               "14-1": ("balanza", ["proporcion de base", "tasa base", "paridad predictiva", "calibracion",
                                    "equilibrio de los errores", "equilibrio de errores", "teorema de imposibilidad",
                                    "imposibilidad"]),
               "10-6": ("cruce", ["reidentificacion", "ataque de enlace", "cuasi-identificador", "cuasi-identificadores",
                                  "k-anonimato", "generalizacion"]),
               "10-7": ("pasos", ["lista de verificacion", "listas de verificacion", "checklist", "punto de pausa",
                                  "puntos de pausa", "pasos criticos"]),
               "10-8": ("cadena", ["punto unico de falla", "revision independiente", "redundancia"]),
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
             "5-7": (["preparacion", "apuesta", "necesidad", "sorteo", "asistente", "escuelas", "muestra", "firma", "revelacion",
                      "cierre"],
                     ["reto_brecha_marginadas", "reto_por_que_no_sirve", "reto_que_deja_el_sorteo", "reto_error_referencia",
                      "reto_diferencia_neta", "reto_cuantas_comunidades", "reto_taqueria_salsa"]),
             "5-8": (["preparacion", "apuesta", "fueron", "control", "asistente", "quien", "firma", "revelacion", "cierre"],
                     ["reto_sin_delito_fueron", "reto_diferencia_control", "reto_error_informe", "reto_cuantos_pagan"]),
             "5-9": (["preparacion", "apuesta", "pagos", "azar", "asistente", "simple", "firma", "revelacion", "cierre"],
                     ["reto_puntos_carta_c", "reto_azar_carta_c", "reto_error_todas_las_cartas", "reto_personas_mas",
                      "reto_cambia_decision", "reto_taqueria_mensaje"]),
             # 5-6 y 6-10 son mixtos: aquí solo las secciones y los retos de la página; los del cuaderno viven en el backend.
             "5-6": (["preparacion", "apuesta", "tablero", "espejo"],
                     ["reto_tasa_b", "reto_que_dice_95", "reto_aa_cada_dia", "reto_aa_dia_14"]),
             "7-1": (["preparacion", "apuesta", "promedio", "embase", "asistente", "meta", "firma", "revelacion",
                      "laboratorio", "cierre"],
                     ["reto_carreras_kc", "reto_que_mide", "reto_embase_oak", "reto_mejor_acompana", "reto_error_denominador",
                      "reto_diferencia_col", "reto_taqueria_cobrados"]),
             "5-10": (["preparacion", "apuesta", "mediciones", "ruta", "asistente", "firma", "revelacion", "cierre"],
                      ["reto_veces_carretera", "reto_auto_c", "reto_otra_ruta", "reto_error_unidades"]),
             "6-10": (["preparacion", "apuesta", "libreta", "friccion"], ["reto_ultimo_mes", "reto_quien_sigue", "reto_corte_ocho"]),
             "13-3": (["preparacion", "apuesta", "semanas", "archivo", "asistente", "firma", "revelacion", "cierre"],
                      ["reto_porcentaje_rastreo", "reto_por_que_cae", "reto_faltan_semana", "reto_filas_fuera", "reto_error_consulta"]),
             "13-8": (["preparacion", "apuesta", "tarjetas", "friccion"], ["reto_contar_solo", "reto_juntar_distintas", "reto_juntar_listas"]),
             "6-11": (["preparacion", "apuesta", "cuenta", "lineas", "asistente", "firma", "revelacion", "cierre"],
                      ["reto_debe_haber", "reto_que_afirmas", "reto_sin_pareja", "reto_que_tienen", "reto_error_cotejo"]),
             "8-1": (["preparacion", "apuesta", "fichas", "arbol"], ["reto_dolor_mas_alto", "reto_primera_pregunta", "reto_aciertos_arbol"]),
             "7-9": (["preparacion", "apuesta", "grafica", "lista", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_grupos_gasto", "reto_grupos_enfermedades", "reto_que_predice", "reto_fuera_mas_enfermos", "reto_error_asistente"]),
             "8-4": (["preparacion", "apuesta", "calificaciones", "tapadas"], ["reto_promedio_ocho", "reto_error_cuatro", "reto_que_reportas"]),
             "8-6": (["preparacion", "apuesta", "busqueda", "despues", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_menos_de_diez", "reto_calendario", "reto_falla_1999", "reto_error_informe"]),
             "7-10": (["preparacion", "apuesta", "premios", "valor", "asistente", "despues", "firma", "revelacion",
                       "laboratorio", "cierre"],
                      ["reto_sin_puntos", "reto_que_falta", "reto_puntos_ir", "reto_desde_cuanto", "reto_error_punto_extra",
                       "reto_diferencia_completa", "reto_que_cambia", "reto_taqueria_domingo"]),
             "8-8": (["preparacion", "apuesta", "muestra", "grupos", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_bien_clasificadas", "reto_senaladas_b", "reto_veces_mas", "reto_mover_umbral", "reto_error_auditoria"]),
             "9-1": (["preparacion", "apuesta", "libreta", "centros"], ["reto_promedio_visitas", "reto_grupo_diario", "reto_cuarto_centro"]),
             "9-2": (["preparacion", "apuesta", "serie", "contraste", "asistente", "firma", "revelacion", "cierre"],
                     ["reto_meses_fondo", "reto_meses_mercado", "reto_gano_en_caidas", "reto_que_esperar", "reto_error_reporte"]),
             "8-10": (["preparacion", "apuesta", "partes", "fechas", "asistente", "reabrir", "firma", "revelacion",
                       "laboratorio", "cierre"],
                      ["reto_sospechosos_por_confirmado", "reto_tres_dias", "reto_regla_cien", "reto_cola_baja",
                       "reto_error_informe", "reto_dato_reabrir", "reto_taqueria_pedidos"]),
             "10-3": (["preparacion", "apuesta", "curva", "regla"], ["reto_semanas_antes", "reto_que_dice_prueba", "reto_error_pico"]),
             "9-6": (["preparacion", "apuesta", "calzado", "marcas", "prueba", "semana", "firma", "revelacion", "cierre"],
                     ["reto_calidad_calzado", "reto_puntos_menos", "reto_se_ve_mejor", "reto_sucursal", "reto_que_la_saca",
                      "reto_error_calificacion", "reto_taqueria_sabados"]),
             "12-7": (["preparacion", "apuesta", "escrito", "registro", "asistente", "firma", "revelacion", "cierre"],
                      ["reto_federales", "reto_que_afirmas", "reto_tal_cual", "reto_zicherman", "reto_error_informe"]),
             "9-7": (["preparacion", "apuesta", "reloj", "esperado", "asistente", "creyeron", "firma", "revelacion",
                      "laboratorio", "cierre"],
                     ["reto_mas_tiempo", "reto_que_mide_crudo", "reto_razon_con_ia", "reto_contra_estimacion", "reto_error_informe",
                      "reto_que_mide_creencia", "reto_taqueria_reloj"]),
             "15-4": (["preparacion", "apuesta", "bitacora", "permisos", "asistente", "firma", "revelacion", "cierre"],
                      ["reto_que_separaba", "reto_reales_una_base", "reto_reales_separada", "reto_donde_firma", "reto_error_tabla"]),
             "14-1": (["preparacion", "apuesta", "marca", "errores", "balanza", "asistente", "firma", "revelacion", "cierre"],
                      ["reto_vuelven_blancas", "reto_senaladas_negras", "reto_emparejar", "reto_por_que_no_ambas",
                       "reto_error_regla", "reto_regla_blancas"]),
             "10-6": (["preparacion", "apuesta", "lista", "cruce", "asistente", "firma", "revelacion", "cierre"],
                      ["reto_solo_fecha", "reto_ocho_registros", "reto_cajas_por_votante", "reto_version_archivo",
                       "reto_error_memo"]),
             "10-7": (["preparacion", "apuesta", "informe", "pasos", "asistente", "prueba", "firma", "revelacion",
                       "laboratorio", "cierre"],
                      ["reto_mas_practica", "reto_todas_las_formas", "reto_por_que_tres", "reto_error_controles",
                       "reto_simple_o_rediseno", "reto_taqueria_pausa"]),
             "10-8": (["preparacion", "apuesta", "sistema", "cadena", "asistente", "firma", "revelacion", "cierre"],
                      ["reto_sensores_bastan", "reto_personas_por_ingeniero", "reto_donde_reviso_faa", "reto_error_resumen"]),
             "13-11": (["preparacion", "apuesta", "cuentas", "asistente", "kilos", "firma", "revelacion", "cierre"],
                       ["reto_litros_total", "reto_error_factor", "reto_kilos_reales"])}
# Casos mixtos (docs/PAGINA_O_COLAB.md, regla 3): la página termina en la fricción y una sola estafeta a un cuaderno corto;
# la herramienta, la firma y la revelación viven en el cuaderno. Los nombres de la herramienta no aparecen en la página.
MIXTOS = {"5-6": ["pruebas de significancia repetidas", "significancia repetida", "error tipo i", "tasa de falsos positivos",
                  "prueba secuencial", "pruebas secuenciales", "tamano de muestra fijo"],
          "6-10": ["regla del hiato", "hiato"],
          "13-8": ["mapreduce", "map reduce", "map/reduce", "funcion map", "funcion reduce", "combinador", "combiner"],
          "8-1": ["linea base", "fuera de muestra"],
          "8-4": ["conjunto de prueba", "entrenamiento y prueba", "fuera de muestra", "validacion temporal",
                  "validacion fuera de muestra"],
          "9-1": ["k-means", "k medias", "kmeans", "k-medias", "clustering", "centroide", "segmentacion", "algoritmo de lloyd"],
          "10-3": ["prueba hacia atras", "backtesting", "backtest", "linea base ingenua", "linea base", "pronostico ingenuo",
                   "deriva"]}
# El único lugar de un caso mixto donde puede ir el enlace de Colab: la constante de su estafeta.
CUADERNO_MIXTO = re.compile(r"var CUADERNO_URL = '(?:https://colab\.research\.google\.com/drive/[\w-]+)?';")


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
    if carpeta.name in MIXTOS:
        for archivo in ("escenas.js", "caso-escenas.js", "index.html", "caso.html"):
            texto = _norm((carpeta / archivo).read_text(encoding="utf-8"))
            nombrados = [n for n in MIXTOS[carpeta.name] if _norm(n) in texto]
            assert not nombrados, "un caso mixto nombra su herramienta en el cuaderno, no en %s: %s" % (archivo, nombrados)
        return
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
    mixto = carpeta.name in MIXTOS
    for archivo in ("caso.html", "caso-escenas.js"):
        texto = (carpeta / archivo).read_text(encoding="utf-8")
        if mixto and archivo == "caso-escenas.js":
            assert len(CUADERNO_MIXTO.findall(texto)) == 1, "un caso mixto declara una sola estafeta: var CUADERNO_URL = '…';"
            texto = CUADERNO_MIXTO.sub("", texto)
        assert "colab.research.google.com" not in texto
        assert not re.search(r"respuesta\s*:\s*['\"]|tolerancia|r[uú]brica", texto, re.I), archivo
    assert "colab.research.google.com" not in (carpeta / "index.html").read_text(encoding="utf-8")
    assert "resolver: 'caso.html'" in (carpeta / "escenas.js").read_text(encoding="utf-8")
    caso = (carpeta / "caso-escenas.js").read_text(encoding="utf-8")
    if mixto:  # la firma y la revelación viven en el cuaderno: la página no tiene puerta ni firma
        assert "puerta:" not in caso and "responder('firma'" not in caso and "ctx.cierre(" not in caso
    else:
        assert "puerta: function (S) { return !!S.respuestas.firma; }" in caso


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


def test_progresa_usa_los_mismos_datos() -> None:
    import csv
    d = _datos_js("5-7")
    base = ROOT / "casos/data/progresa-evaluacion"
    with (base / "comunidades_ilustrativas.csv").open(encoding="utf-8", newline="") as f:
        com = [[int(r["marginacion"]), int(r["paso_secundaria"])] for r in csv.DictReader(f)]
    assert d["comunidades"] == com and len(com) == 506
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    assert set(d["cifras"]) == set(cifras)
    for k, v in d["cifras"].items():
        assert str(v) == cifras[k] or float(v) == float(cifras[k]), k
    assert (d["cifras"]["comunidades_primero"], d["cifras"]["comunidades_despues"]) == (320, 186)
    caso = (ROOT / "site/casos/5-7/caso-escenas.js").read_text(encoding="utf-8")
    assert caso.count("Comunidades simuladas") >= 1 and "AVISO_SIM" in caso
    for prohibido in ("10.8", "8.7"):
        assert prohibido not in caso + (ROOT / "site/casos/5-7/datos.js").read_text(encoding="utf-8") + (base / "cifras.csv").read_text(encoding="utf-8"), prohibido


def test_scared_straight_usa_los_datos_reales() -> None:
    import csv
    d = _datos_js("5-8")
    base = ROOT / "casos/data/scared-straight"
    with (base / "estudios.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert [e["id"] for e in d["estudios"]] == [r["id"] for r in filas]
    for e, r in zip(d["estudios"], filas):
        for k, v in r.items():
            assert (e[k] is None and v == "") or str(e[k]) == v or float(e[k]) == float(v), (r["id"], k)
    with (base / "nueva_jersey.csv").open(encoding="utf-8", newline="") as f:
        nj = {r["grupo"]: {k: int(v) for k, v in r.items() if k != "grupo"} for r in csv.DictReader(f)}
    assert d["nj"] == nj and nj["fueron"]["jovenes"] == 46 and nj["no_fueron"]["jovenes"] == 35
    with (base / "costos_wsipp.csv").open(encoding="utf-8", newline="") as f:
        assert d["wsipp"] == {r["quien"]: int(r["dolares_2023"]) for r in csv.DictReader(f)}
    caso = (ROOT / "site/casos/5-8/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("58.7", "88.6", "29.9", "41.3", "11.4", "973", "974"):
        assert prohibido not in caso, prohibido
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/5-8/escenas.js").read_text(encoding="utf-8")


def test_cartas_del_fisco_usan_las_cifras_publicadas() -> None:
    import csv
    d = _datos_js("5-9")
    base = ROOT / "casos/data/hmrc-cartas-2011"
    with (base / "grupos.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert [g["grupo"] for g in d["grupos"]] == [r["grupo"] for r in filas]
    for g, r in zip(d["grupos"], filas):
        assert (g["letra"], g["frase"], g["cartas"], g["pagaron"]) == (r["letra"], r["frase_original"], int(r["cartas"]),
                                                                       int(r["pagaron_23d_reconstruido"]))
        for k, c in (("edad", "edad_media"), ("hombres", "pct_hombres"), ("deuda_media", "deuda_media_gbp"),
                     ("ajustado", "efecto_23d_ajustado_pp"), ("d48", "efecto_48d_pp"), ("d70", "efecto_70d_pp")):
            assert g[k] == float(r[c]), (r["grupo"], k)
        assert g["pagaron"] == round(g["cartas"] * (35.8 + float(r["efecto_23d_pp"])) / 100), r["grupo"]
    assert sum(g["cartas"] for g in d["grupos"]) == d["cifras"]["personas_exp1"] == 101471
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    assert {k: str(v) for k, v in d["cifras"].items()} == cifras
    caso = (ROOT / "site/casos/5-9/caso-escenas.js").read_text(encoding="utf-8")
    texto = (ROOT / "site/casos/5-9/datos.js").read_text(encoding="utf-8")
    for prohibido in ("3.8", "628", "627.6"):
        assert not re.search(r"(?<![\d.,])%s(?![\d])" % re.escape(prohibido), caso + texto), prohibido


def test_optimizely_usa_los_datos_simulados() -> None:
    import csv
    d = _datos_js("5-6")
    base = ROOT / "casos/data/optimizely-espiar-pruebas"
    with (base / "boton.csv").open(encoding="utf-8", newline="") as f:
        boton = [{k: float(v) if k == "confianza" else int(v) for k, v in r.items()} for r in csv.DictReader(f)]
    assert d["boton"] == boton[:4], "la página muestra solo los días 1 a 4 del botón"
    with (base / "espejo.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert d["espejo"] == [[float(r["confianza"]) for r in filas if int(r["prueba"]) == p] for p in range(1, 21)]
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    for k, v in d["cifras"].items():
        assert float(v) == float(cifras[k]), k
    caso = (ROOT / "site/casos/5-6/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("6.1", "26.1", "57", "4.4", "21.8"):
        assert not re.search(r"(?<![\d.])%s(?![\d])" % re.escape(prohibido), caso), prohibido
    assert caso.count("Datos simulados") + caso.count("simulada") + caso.count("simuladas") >= 3


def test_moneyball_usa_los_datos_reales() -> None:
    import csv
    d = _datos_js("7-1")
    base = ROOT / "casos/data/moneyball-oakland-2002"
    with (base / "equipos.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert len(filas) == len(d["equipos"]) == 300
    for fila, r in zip(d["equipos"], filas):
        assert dict(zip(d["campos"], fila)) == {k: (r[k] if k in ("equipo", "nombre") else int(r[k])) for k in d["campos"]}, r["anio"] + r["equipo"]
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    for k, v in d["cifras"].items():
        assert float(v) == float(cifras[k]), k
    caso = (ROOT / "site/casos/7-1/caso-escenas.js").read_text(encoding="utf-8")
    datos = (ROOT / "site/casos/7-1/datos.js").read_text(encoding="utf-8")
    assert not re.search(r"(?<![\d])0?\.345(?!\d)", caso + datos)
    assert not re.search(r"(?<![\d.,])155(?![\d])", caso)


def test_dos_mediciones_usa_las_cifras_reales() -> None:
    import csv
    texto = (ROOT / "site/casos/5-10/datos.js").read_text(encoding="utf-8")
    d = _datos_js("5-10")
    with (ROOT / "casos/data/volkswagen-diesel-2015/cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: {"valor": float(r["valor"]), "unidad": r["unidad"]} for r in csv.DictReader(f)}
    assert {k: {"valor": float(x["valor"]), "unidad": x["unidad"]} for k, x in d["cifras"].items()} == cifras
    caso = (ROOT / "site/casos/5-10/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("16.25", "16.3", "16.2"):
        assert prohibido not in caso + texto, prohibido
    antes = caso[: caso.index("id: 'revelacion'")]
    intro = (ROOT / "site/casos/5-10/escenas.js").read_text(encoding="utf-8") + (ROOT / "site/casos/5-10/index.html").read_text(encoding="utf-8")
    for marca in ("volkswagen", "jetta", "passat", "bmw", "dispositivo de desactivacion"):
        assert marca not in _norm(antes + intro + texto), marca


def test_sigue_siendo_cliente_usa_la_libreta() -> None:
    import csv
    d = _datos_js("6-10")
    with (ROOT / "casos/data/sigue-siendo-cliente/libreta_doce.csv").open(encoding="utf-8", newline="") as f:
        filas = [(r["cliente"], int(r["dias_antes_del_corte"]), r["fecha"]) for r in csv.DictReader(f)]
    assert [(c["nombre"], x) for c in d["clientes"] for x in c["dias"]] == [(c, x) for c, x, _ in filas]
    assert sum(len(c["dias"]) for c in d["clientes"]) == len(filas) and d["corte"] == "2026-06-28"
    assert all(0 <= x <= d["ventana_dias"] for _, x, _ in filas)
    assert "simulad" in (ROOT / "site/casos/6-10/caso-escenas.js").read_text(encoding="utf-8").lower()


def test_covid_excel_usa_los_datos() -> None:
    import csv
    texto = (ROOT / "site/casos/13-3/datos.js").read_text(encoding="utf-8")
    d = _datos_js("13-3")
    base = ROOT / "casos/data/covid-excel-inglaterra-2020"
    with (base / "casos_no_reportados.csv").open(encoding="utf-8", newline="") as f:
        dias = [(r["fecha_reporte_esperada"], int(r["casos_no_incluidos"])) for r in csv.DictReader(f)]
    assert [(x["fecha_reporte_esperada"], x["casos_no_incluidos"]) for x in d["no_reportados"]] == dias
    assert sum(n for _, n in dias) == 15841
    with (base / "rastreo_semanal.csv").open(encoding="utf-8", newline="") as f:
        sem = [(int(r["positivos_primera_vez"]), int(r["pasaron_al_rastreo"]), int(r["alcanzados"])) for r in csv.DictReader(f)]
    assert [(x["positivos_primera_vez"], x["pasaron_al_rastreo"], x["alcanzados"]) for x in d["semanas"]] == sem
    with (base / "limites_formato.csv").open(encoding="utf-8", newline="") as f:
        assert {r["formato"]: int(r["filas_por_hoja"]) for r in csv.DictReader(f)} == {x["formato"]: x["filas_por_hoja"] for x in d["limites"]}
    with (base / "archivos_ilustrativos.csv").open(encoding="utf-8", newline="") as f:
        arch = [(r["laboratorio"], int(r["registros_en_archivo"]), int(r["registros_cargados"])) for r in csv.DictReader(f)]
    assert [(x["laboratorio"], x["registros_en_archivo"], x["registros_cargados"]) for x in d["archivos"]] == arch
    caso = (ROOT / "site/casos/13-3/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("67.0", "10,900", "10900", "4,677", "4677"):
        assert prohibido not in caso + texto, prohibido
    assert "Aviso de contenido" in caso and "Ilustrativo" in caso


def test_contar_la_web_usa_el_texto_real() -> None:
    import csv
    datos = (ROOT / "site/casos/13-8/datos.js").read_text(encoding="utf-8")
    d = json.loads(datos[datos.index("=") + 1: datos.rindex(";")])
    with (ROOT / "casos/data/google-contar-la-web-2004/tarjetas.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert d["tarjetas"] == [r["texto"] for r in filas] and len(filas) == 12
    caso = (ROOT / "site/casos/13-8/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("91241", "91,241", "396,212"):
        assert prohibido not in caso + datos
    assert "simulad" in caso.lower()


def test_horizon_usa_los_datos() -> None:
    import csv
    texto = (ROOT / "site/casos/6-11/datos.js").read_text(encoding="utf-8")
    d = _datos_js("6-11")
    base = ROOT / "casos/data/horizon-post-office"
    def leer(nombre):
        with (base / nombre).open(encoding="utf-8", newline="") as f:
            return list(csv.DictReader(f))
    assert d["cifras"] == {r["id"]: int(r["valor"]) for r in leer("cifras.csv")}
    assert d["sistema"] == [{"orden": int(r["orden"]), "operacion": r["operacion"], "referencia": r["referencia"],
                             "monto": int(r["monto"])} for r in leer("dia_sistema.csv")]
    assert d["persona"] == [{"orden": int(r["orden"]), "documento": r["documento"], "referencia": r["referencia"],
                             "monto": int(r["monto"])} for r in leer("dia_persona.csv")]
    assert d["caja"] == {r["concepto"]: int(r["monto"]) for r in leer("caja_dia.csv")}
    rem = leer("remesas_ilustrativas.csv")
    for t in ("salidas_principal", "entradas_extension"):
        assert d["remesas"][t] == [{"bolsa": int(r["bolsa"]), "dia": int(r["dia"]), "monto": int(r["monto"])} for r in rem if r["tabla"] == t]
    c = d["cifras"]
    bolsa = [x for x in d["sistema"] if x["monto"] == c["remesa_bolsa"]]
    assert len(bolsa) == c["registros_de_la_bolsa"] and sum(x["monto"] for x in bolsa) == c["total_registrado"]
    esperado = d["caja"]["efectivo_al_abrir"] + sum(x["monto"] for x in d["sistema"])
    assert d["caja"]["efectivo_al_abrir"] + sum(x["monto"] for x in d["persona"]) == d["caja"]["efectivo_contado_al_cierre"]
    assert esperado - d["caja"]["efectivo_contado_al_cierre"] == c["faltante_aparente"] == 24000
    caso = (ROOT / "site/casos/6-11/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("32351", "32,351"):
        assert prohibido not in caso + texto, prohibido
    assert "Aviso de contenido" in caso and "Ilustrativo" in caso
    assert "aviso:" in (ROOT / "site/casos/6-11/escenas.js").read_text(encoding="utf-8")


def test_arbol_dolor_de_pecho_usa_los_datos_reales() -> None:
    import csv
    d = _datos_js("8-1")
    with (ROOT / "casos/data/arbol-dolor-de-pecho/pacientes.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert len(filas) == 303 and sum(r["grupo"] == "sellado" for r in filas) == 100
    enteros = ("paciente", "edad", "presion", "colesterol", "fc_max")
    abiertas = [[int(r[c]) if c in enteros else r[c] for c in d["columnas"]] for r in filas if r["grupo"] == "abierto"]
    assert d["abiertos"] == abiertas and d["sellados"] == 100
    assert d["curva"][0] == sum(r[-1] == "si" for r in abiertas) and d["curva"][-1] == 0
    assert all(a >= b for a, b in zip(d["curva"], d["curva"][1:]))
    caso = (ROOT / "site/casos/8-1/caso-escenas.js").read_text(encoding="utf-8")
    assert "consejo médico" in caso and "Datos reales" in caso
    assert "consejo médico" in (ROOT / "site/casos/8-1/escenas.js").read_text(encoding="utf-8")


def test_netflix_usa_los_datos_reales() -> None:
    import csv
    texto = (ROOT / "site/casos/8-4/datos.js").read_text(encoding="utf-8")
    d = json.loads(texto[texto.index("{", texto.index("window.DatosNetflix")): texto.rindex("}") + 1])
    base = ROOT / "casos/data/netflix-prize"
    with (base / "the_martian_primeras_12.csv").open(encoding="utf-8") as f:
        filas = [(int(r["orden"]), r["fecha_hora_utc"], int(r["calificacion"]), r["tramo"]) for r in csv.DictReader(f)]
    assert [(c["orden"], c["fecha"], c["c"], c["tramo"]) for c in d["calificaciones"]] == filas and len(filas) == 12
    with (base / "cifras.csv").open(encoding="utf-8") as f:
        cifras = {r["id"]: float(r["valor"]) for r in csv.DictReader(f)}
    assert {k: float(v) for k, v in d["cifras"].items()} == cifras
    intro = (ROOT / "site/casos/8-4/escenas.js").read_text(encoding="utf-8")
    for k in ("cinematch_test", "meta_test", "mejora_ganador"):
        assert str(d["cifras"][k]) in intro, k
    assert "100,480,507" in intro and "480,189" in intro and "40,000" in intro and "186" in intro


def test_mantequilla_usa_las_series_reales() -> None:
    import csv
    d = _datos_js("8-6")
    base = ROOT / "casos/data/mantequilla-bangladesh-bolsa"
    with (base / "series.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert d["anios"] == [int(r["anio"]) for r in filas] == list(range(1983, 2004))
    for col, vals in d["series"].items():
        assert vals == [float(r[col]) for r in filas], col
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: {"valor": float(r["valor"]), "unidad": r["unidad"]} for r in csv.DictReader(f)}
    assert {k: {"valor": float(x["valor"]), "unidad": x["unidad"]} for k, x in d["cifras"].items()} == cifras
    sp, anios = d["series"]["sp500_dic"], d["anios"]
    busq, desp = [k for k, a in enumerate(anios) if a <= 1993], [k for k, a in enumerate(anios) if a > 1993]
    def recta(x):
        n = len(busq); mx = sum(x[k] for k in busq) / n; my = sum(sp[k] for k in busq) / n
        b = sum((x[k] - mx) * (sp[k] - my) for k in busq) / sum((x[k] - mx) ** 2 for k in busq)
        return [my - b * mx + b * v for v in x]
    def error(p, ks):
        return round(100 * sum(abs(p[k] - sp[k]) / sp[k] for k in ks) / len(ks), 1)
    for col in [c for c in d["series"] if c != "sp500_dic"] + ["calendario"]:
        p = recta([float(a) for a in anios] if col == "calendario" else d["series"][col])
        assert error(p, busq) == cifras["error_busqueda_" + col]["valor"], col
        assert error(p, desp) == cifras["error_despues_" + col]["valor"], col
    ingenua = [None] + sp[:-1]
    assert error(ingenua, desp) == cifras["error_despues_ingenua"]["valor"]
    assert error(ingenua, busq[1:]) == cifras["error_busqueda_ingenua"]["valor"]
    assert round(recta(d["series"]["pob_usa"])[anios.index(1999)]) == cifras["pred_1999_pob_usa"]["valor"]
    caso = (ROOT / "site/casos/8-6/caso-escenas.js").read_text(encoding="utf-8")
    texto = (ROOT / "site/casos/8-6/datos.js").read_text(encoding="utf-8")
    for prohibido in ("50.9", "50.8", "50,9"):
        assert prohibido not in caso + texto, prohibido
    assert "no se pudo descargar" in caso


def test_subsidios_usa_los_datos_reales() -> None:
    import csv
    texto = (ROOT / "site/casos/8-8/datos.js").read_text(encoding="utf-8")
    d = json.loads(texto[texto.index("=") + 1: texto.rindex(";")])
    base = ROOT / "casos/data/subsidios-paises-bajos"
    with (base / "solicitudes_ilustrativas.csv").open(encoding="utf-8", newline="") as f:
        sol = [{"id": int(r["id"]), "grupo": r["grupo"], "derecho": r["con_derecho"] == "si", "puntaje": float(r["puntaje"])}
               for r in csv.DictReader(f)]
    assert d["solicitudes"] == sol and len(sol) == 200
    assert [sum(1 for s in sol if s["grupo"] == g and not s["derecho"]) for g in "AB"] == [6, 2]
    assert all(round(s["puntaje"] * 100) % 5 for s in sol)
    with (base / "cbs_composicion.csv").open(encoding="utf-8", newline="") as f:
        cbs = [{"tabla": r["tabla"], "caracteristica": r["caracteristica"], "categoria": r["categoria"],
                "gedupeerd": int(r["gedupeerd_pct"]), "niet_gedupeerd": int(r["niet_gedupeerd_pct"])} for r in csv.DictReader(f)]
    assert d["cbs"] == cbs
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        assert d["cifras"] == {r["id"]: r["valor"] for r in csv.DictReader(f)}
    caso = (ROOT / "site/casos/8-8/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("91.5", "25.0", "12.0"):
        assert prohibido not in caso + texto
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/8-8/escenas.js").read_text(encoding="utf-8")


def test_algoritmo_salud_usa_los_agregados_sinteticos() -> None:
    import csv
    d = _datos_js("7-9")
    base = ROOT / "casos/data/algoritmo-salud-obermeyer-2019"
    with (base / "grupos_puntaje.csv").open(encoding="utf-8", newline="") as f:
        filas = [(int(r["grupo_puntaje"]), r["pacientes"], int(r["registros"]), int(r["gasto_medio_usd"]), float(r["enfermedades_cronicas_medias"]))
                 for r in csv.DictReader(f)]
    assert [(x["grupo"], x["pacientes"], x["registros"], x["gasto"], x["enfermedades"]) for x in d["grupos"]] == filas
    assert sum(n for _, _, n, _, _ in filas) == 48784
    with (base / "entrada_programa.csv").open(encoding="utf-8", newline="") as f:
        ent = [(r["orden"], r["pacientes"], int(r["registros_que_entran"]), float(r["enfermedades_cronicas_medias"])) for r in csv.DictReader(f)]
    assert [(x["orden"], x["pacientes"], x["entran"], x["enfermedades"]) for x in d["entrada"]] == ent
    with (base / "bajo_la_linea.csv").open(encoding="utf-8", newline="") as f:
        bajo = [(r["pacientes"], r["enfermedades_cronicas"], int(r["registros"])) for r in csv.DictReader(f)]
    assert [(x["pacientes"], x["enfermedades"], x["registros"]) for x in d["bajo_la_linea"]] == bajo
    with (base / "totales.csv").open(encoding="utf-8", newline="") as f:
        assert {r["pacientes"]: int(r["registros"]) for r in csv.DictReader(f)} == {x["pacientes"]: x["registros"] for x in d["totales"]}
    # La lista del programa coincide con la cifra publicada por los autores (results/figure1b.csv, percentil 97: 0.1841).
    neg, bla = (x["entran"] for x in d["entrada"] if x["orden"] == "puntaje")
    assert round(neg / (neg + bla), 4) == 0.1841
    caso = (ROOT / "site/casos/7-9/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("536",):
        assert prohibido not in caso, prohibido
    assert "Aviso de contenido" in caso and "sintétic" in caso


def test_sweeney_usa_las_cifras_y_la_lista() -> None:
    import csv
    d = _datos_js("10-6")
    base = ROOT / "casos/data/sweeney-gobernador-1997"
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        assert d["cifras"] == {r["id"]: r["valor"] for r in csv.DictReader(f)}
    with (base / "padron_ilustrativo.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    assert d["padron"] == [[int(r["votante"]), r["codigo_postal"], int(r["mes"]), int(r["dia"]), r["sexo"]] for r in filas]
    assert {r["anio"] for r in filas} == {str(d["anio"])} and len(filas) == 750
    with (base / "registros_ilustrativos.csv").open(encoding="utf-8", newline="") as f:
        regs = [[r["registro"], r["codigo_postal"], int(r["mes"]), int(r["dia"]), r["sexo"]] for r in csv.DictReader(f)]
    assert d["registros"] == regs and len(regs) == 8
    # El registro R-0417 reproduce los conteos publicados para el caso real: 6, 3 y 1.
    r = next(x for x in regs if x[0] == "R-0417")
    fecha = [p for p in d["padron"] if (p[2], p[3]) == (r[2], r[3])]
    assert [len(fecha), sum(p[4] == r[4] for p in fecha), sum(p[4] == r[4] and p[1] == r[1] for p in fecha)] == \
        [int(d["cifras"][k]) for k in ("gobernador_misma_fecha", "gobernador_mismo_sexo", "gobernador_mismo_cp")]
    caso = (ROOT / "site/casos/10-6/caso-escenas.js").read_text(encoding="utf-8")
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/10-6/escenas.js").read_text(encoding="utf-8")
    for prohibido in ("6.66", "6.7", "365000", "365,000"):
        assert prohibido not in caso, prohibido


def test_replit_usa_las_citas_publicadas() -> None:
    import csv
    import hashlib
    texto = (ROOT / "site/casos/15-4/datos.js").read_text(encoding="utf-8")
    d = json.loads(texto[texto.index("=") + 1: texto.rindex(";")])
    base = ROOT / "casos/data/replit-agente-2025"
    with (base / "cronologia.csv").open(encoding="utf-8", newline="") as f:
        cron = [dict(r, orden=int(r["orden"])) for r in csv.DictReader(f)]
    assert d["cronologia"] == cron
    with (base / "acciones_ilustrativas.csv").open(encoding="utf-8", newline="") as f:
        acc = [dict(r, id=int(r["id"])) for r in csv.DictReader(f)]
    assert d["acciones"] == acc and len(acc) == 8
    ficha = json.loads((ROOT / "casos/staging/replit-agente-2025.json").read_text(encoding="utf-8"))
    assert ficha["dataset"]["sha256"] == hashlib.sha256((base / "cronologia.csv").read_bytes()).hexdigest()
    assert all(r["original"] and r["traduccion"] and r["fuente"] in {"register-0721", "register-0722", "pcgamer-0721", "saastr-0802"}
               for r in cron)
    partes = [r["parte"] for r in cron]
    assert partes == sorted(partes, key=["bitacora", "revelacion"].index)
    intro = re.sub(r"/\*.*?\*/", "", (ROOT / "site/casos/15-4/escenas.js").read_text(encoding="utf-8"), flags=re.S).lower()
    assert "restaur" not in intro and "separ" not in intro and "rollback" not in intro


def test_avianca_usa_los_datos_reales() -> None:
    import csv
    d = _datos_js("12-7")
    base = ROOT / "casos/data/avianca-precedentes-2023"
    with (base / "citas_escrito.csv").open(encoding="utf-8", newline="") as f:
        esc = [{"n": int(r["n"]), "nombre": r["nombre"], "ref": r["referencia"], "tribunal": r["tribunal_citado"], "anio": int(r["anio_citado"]),
                "porNombre": r["registro_por_nombre"] or None, "enRef": r["registro_en_la_referencia"] or None} for r in csv.DictReader(f)]
    with (base / "citas_copia.csv").open(encoding="utf-8", newline="") as f:
        cop = [{"n": int(r["n"]), "nombre": r["nombre"], "ref": r["referencia"], "tribunal": r["tribunal_citado"], "anio": int(r["anio_citado"]),
                "enRef": r["registro_en_la_referencia"]} for r in csv.DictReader(f)]
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    assert d["escrito"] == esc and len(esc) == 9 and d["copia"] == cop and len(cop) == 11
    assert {k: str(v) for k, v in d["cifras"].items()} == cifras


def test_compas_usa_los_conteos_reales() -> None:
    import csv
    d = _datos_js("14-1")
    base = ROOT / "casos/data/compas-broward-2016"
    with (base / "conteos_por_puntaje.csv").open(encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    for g in ("negras", "blancas"):
        assert d["deciles"][g] == [[int(r["no_volvio"]), int(r["volvio"])] for r in filas if r["grupo"] == g]
    with (base / "regla_dos_datos.csv").open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            assert d["tablas"][r["metodo"]][r["grupo"]][r["senalada"]] == [int(r["no_volvio"]), int(r["volvio"])], r
    t = d["tablas"]["puntaje_5_o_mas"]
    assert (t["negras"]["no"], t["negras"]["si"]) == ([990, 532], [805, 1369])
    assert (t["blancas"]["no"], t["blancas"]["si"]) == ([1139, 461], [349, 505])
    for g in ("negras", "blancas"):
        assert [sum(x[0] for x in d["deciles"][g][4:]), sum(x[1] for x in d["deciles"][g][4:])] == t[g]["si"]
    caso = (ROOT / "site/casos/14-1/caso-escenas.js").read_text(encoding="utf-8")
    texto = (ROOT / "site/casos/14-1/datos.js").read_text(encoding="utf-8")
    for prohibido in ("59.1", "44.8", "28.4"):
        assert prohibido not in caso + texto, prohibido
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/14-1/escenas.js").read_text(encoding="utf-8")


def test_google_flu_usa_los_datos_reales() -> None:
    import csv
    d = _datos_js("10-3")
    base = ROOT / "casos/data/google-flu-trends"
    with (base / "ilinet_dos_inviernos.csv").open(encoding="utf-8", newline="") as f:
        filas = [{"temporada": r["temporada"], "semana": int(r["semana"]), "inicio": r["inicio_semana"], "epi": int(r["semana_epi"]),
                  "v": float(r["ili_ponderado_pct"])} for r in csv.DictReader(f)]
    assert d["inviernos"] == filas and len(filas) == 104
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    assert set(d["cifras"]) == set(cifras)
    for k, v in d["cifras"].items():
        assert str(v) == cifras[k] or float(v) == float(cifras[k]), k
    caso = (ROOT / "site/casos/10-3/caso-escenas.js").read_text(encoding="utf-8")
    texto = (ROOT / "site/casos/10-3/datos.js").read_text(encoding="utf-8")
    assert "10.555" not in texto and "7.904" not in texto
    for prohibido in ("2.62", "7 semanas"):
        assert prohibido not in caso + texto, prohibido


def test_tarjeta_usa_la_libreta_simulada() -> None:
    import csv
    d = _datos_js("9-1")
    with (ROOT / "casos/data/tesco-clubcard-1995/clientes_tarjeta.csv").open(encoding="utf-8", newline="") as f:
        filas = [[r["cliente"], int(r["visitas_mes"]), int(r["gasto_visita"])] for r in csv.DictReader(f)]
    assert d["clientes"] == filas and len(filas) == 24
    assert sum(r[1] for r in filas) == 228 and sum(r[2] for r in filas) == 4680
    with (ROOT / "casos/data/tesco-clubcard-1995/cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: float(r["valor"]) for r in csv.DictReader(f)}
    assert d["tesco"]["vales_1995"] == cifras["vales_acumulados_may_1995"] and d["tesco"]["vales_1999"] == cifras["vales_acumulados_feb_1999"]
    caso = (ROOT / "site/casos/9-1/caso-escenas.js").read_text(encoding="utf-8")
    for prohibido in ("36.3", "80,000", "80000", "MacLaurin"):
        assert prohibido not in caso + (ROOT / "site/casos/9-1/datos.js").read_text(encoding="utf-8"), prohibido
    assert "simulad" in caso.lower()


def test_boeing_737_max_usa_los_datos_reales() -> None:
    import csv
    d = _datos_js("10-8")
    base = ROOT / "casos/data/boeing-737-max"
    with (base / "cadena.csv").open(encoding="utf-8", newline="") as f:
        cad = [{"orden": int(r["orden"]), "cuando": r["cuando"], "que": r["que_se_decidio"], "quien": r["quien"],
                "faa": r["llego_a_la_faa"], "fuente": r["fuente"]} for r in csv.DictReader(f)]
    assert d["cadena"] == cad and len(cad) == 8
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    assert set(d["cifras"]) == set(cifras)
    for k, v in d["cifras"].items():
        assert float(v) == float(cifras[k]), k
    caso = (ROOT / "site/casos/10-8/caso-escenas.js").read_text(encoding="utf-8")
    texto = (ROOT / "site/casos/10-8/datos.js").read_text(encoding="utf-8")
    assert "62.5" not in caso + texto
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/10-8/escenas.js").read_text(encoding="utf-8")


def test_influenza_usa_los_partes_reales() -> None:
    import csv
    datos = (ROOT / "site/casos/8-10/datos.js").read_text(encoding="utf-8")
    partes = json.loads(datos[datos.index("D08_PARTES =") + len("D08_PARTES ="): datos.rindex(";")])
    filas = list(csv.DictReader((ROOT / "casos/data/influenza-mexico-2009/partes.csv").open(encoding="utf-8")))
    assert [p["f"] for p in partes] == [f["fecha_parte"] for f in filas]
    assert [p["c"] for p in partes] == [int(f["confirmados_oms"]) for f in filas]
    assert [p.get("s") for p in partes] == [int(f["sospechosos"]) if f["sospechosos"] else None for f in filas]
    assert all("muert" not in json.dumps(p, ensure_ascii=False).lower() for p in partes)


def test_boeing_299_usa_los_hechos() -> None:
    import csv
    base = ROOT / "casos/data/boeing-299-wright-field-1935"
    with (base / "hechos.csv").open(encoding="utf-8", newline="") as f:
        hechos = {r["id"]: r for r in csv.DictReader(f)}
    assert all(r["fuente"].startswith("https://") for r in hechos.values())
    caso = (ROOT / "site/casos/10-7/caso-escenas.js").read_text(encoding="utf-8")
    intro = (ROOT / "site/casos/10-7/escenas.js").read_text(encoding="utf-8")
    assert (hechos["murieron"]["valor"], hechos["pedidos_b18"]["valor"], hechos["pedidos_yb17"]["valor"]) == ("2", "133", "13")
    assert "valores: [133, 13]" in caso and "2,100" in intro and "1918" in intro
    with (base / "lista_b17f_extracto.csv").open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            assert r["paso_es"].split(":")[0].lower() in caso.lower(), r["paso_original"]
    assert "Aviso de contenido" in caso and "aviso:" in intro
    assert "too much airplane" not in (caso + intro).lower()


def test_markopolos_usa_la_tabla_real() -> None:
    import csv
    texto = (ROOT / "site/casos/9-2/datos.js").read_text(encoding="utf-8")
    d = json.loads(texto[texto.index("=") + 1: texto.rindex(";")])
    base = ROOT / "casos/data/markopolos-madoff-2001"
    with (base / "serie_mensual.csv").open(encoding="utf-8", newline="") as f:
        filas = [{"fila": int(r["fila"]), "mes": r["mes"], "fondo": float(r["fondo"]), "estado_fondo": r["estado_fondo"],
                  "sp500": float(r["sp500"]) if r["sp500"] else None, "estado_sp500": r["estado_sp500"]} for r in csv.DictReader(f)]
    assert d["meses"] == filas and len(filas) == 87
    with (base / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: float(r["valor"]) for r in csv.DictReader(f) if r["unidad"] == "%"}
    # Los 12 meses de cada año, compuestos, dan el total que imprime la tabla (y el que muestra la intro).
    for a in d["anual"]:
        p = 1.0
        for x in filas:
            if x["mes"].startswith(str(a["anio"])):
                p *= 1 + x["fondo"] / 100
        assert abs((p - 1) * 100 - a["fondo"]) < 0.02 and a["fondo"] == cifras["anual_fondo_%d" % a["anio"]]
        assert a["sp500"] == cifras["anual_sp500_%d" % a["anio"]]
    assert d["promedio"] == {"fondo": cifras["rend_anual_prom_fondo"], "sp500": cifras["rend_anual_prom_sp500"]}
    caso = (ROOT / "site/casos/9-2/caso-escenas.js").read_text(encoding="utf-8")
    assert "Aviso de contenido" in caso and "aviso:" in (ROOT / "site/casos/9-2/escenas.js").read_text(encoding="utf-8")
    # El fondo no se nombra antes de la revelación.
    antes = caso[: caso.index("id: 'revelacion'")]
    assert "madoff" not in antes.lower() and "markopolos" not in antes.lower()
    for archivo in ("escenas.js", "index.html", "caso.html", "medios.json", "datos.js"):
        t = (ROOT / "site/casos/9-2" / archivo).read_text(encoding="utf-8")
        assert "madoff" not in t.lower() and "markopolos" not in t.lower(), archivo
