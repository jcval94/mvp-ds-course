"""Genera la lista ILUSTRATIVA del caso 10.6 (E66) y su copia en site/casos/10-6/datos.js.

La lista de votantes real no se publica aquí (son datos personales). Este programa inventa 750 votantes nacidos en
1951 (un «tramo» de un año de una lista de ejemplo) y ocho registros de un archivo de ejemplo sin nombre, con reglas
fijas para que el ejercicio funcione:

- El registro R-0417 reproduce los conteos que Sweeney (2002) publicó para el caso real: 6 personas con esa fecha de
  nacimiento, 3 de ellas del mismo sexo y 1 sola con el mismo código postal.
- Las demás reglas (cuántas personas deja cada registro con cada combinación de filtros) son las claves de los retos
  de la página: viven en valida() y, explicadas, solo en docs/casos-pagina/10-6-sweeney-gobernador-1997-privado.md del
  backend. Este repositorio es público: no las escribas en prosa aquí ni en el README.

Uso: python casos/data/sweeney-gobernador-1997/generar.py (desde la raíz del repo). Semilla 66.
"""
import csv
import json
import random
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]
ANIO = 1951
N = 750
CPS = ["02138", "02139", "02140", "02141", "02142"]
PESOS = [0.24, 0.26, 0.2, 0.18, 0.12]
DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
# (registro, mes, día, sexo, código postal) y las personas de la lista con esa misma fecha: (sexo, código postal)
REGISTROS = [
    ("R-0088", 1, 9, "H", "02138", [("H", "02138"), ("M", "02140")]),
    ("R-0911", 2, 21, "M", "02142", [("M", "02142"), ("H", "02141"), ("M", "02140")]),
    ("R-0417", 3, 14, "M", "02139", [("M", "02139"), ("M", "02140"), ("M", "02141"), ("H", "02139"), ("H", "02138"), ("H", "02142")]),
    ("R-0236", 4, 27, "M", "02140", [("M", "02140"), ("M", "02139"), ("H", "02140")]),
    ("R-0391", 6, 5, "H", "02142", [("H", "02142"), ("H", "02138"), ("M", "02142")]),
    ("R-0522", 8, 18, "M", "02141", [("M", "02141"), ("H", "02141"), ("M", "02139"), ("H", "02140")]),
    ("R-0647", 9, 30, "H", "02139", [("H", "02139"), ("H", "02139"), ("H", "02139"), ("M", "02138"), ("M", "02139")]),
    ("R-0705", 11, 11, "M", "02138", [("M", "02138"), ("H", "02138")]),
]


def cuenta(lista, r, fecha="dia", cp=5, sexo=True):
    def igual(p):
        if fecha == "dia" and (p[2], p[3]) != (r[1], r[2]):
            return False
        if fecha == "mes" and p[2] != r[1]:
            return False
        if cp == 5 and p[1] != r[4]:
            return False
        if cp == 3 and p[1][:3] != r[4][:3]:
            return False
        return not sexo or p[4] == r[3]
    return sum(1 for p in lista if igual(p))


def generar(semilla):
    rnd = random.Random(semilla)
    fijas = {(r[1], r[2]) for r in REGISTROS}
    personas = []
    for r in REGISTROS:
        for s, cp in r[5]:
            personas.append([0, cp, r[1], r[2], s])
    while len(personas) < N:
        mes = rnd.randint(1, 12)
        dia = rnd.randint(1, DIAS_MES[mes - 1])
        if (mes, dia) in fijas:
            continue
        personas.append([0, rnd.choices(CPS, PESOS)[0], mes, dia, rnd.choice("HM")])
    rnd.shuffle(personas)
    for i, p in enumerate(personas, 1):
        p[0] = i
    return personas


def valida(lista):
    unicos = sum(1 for r in REGISTROS if cuenta(lista, r) == 1)
    solo_fecha = min(cuenta(lista, r, sexo=False, cp=0) for r in REGISTROS)
    r417 = next(r for r in REGISTROS if r[0] == "R-0417")
    mes_falla = sum(1 for r in REGISTROS if cuenta(lista, r, fecha="mes") < 5)
    anio_ok = all(cuenta(lista, r, fecha="anio", cp=3) >= 5 for r in REGISTROS)
    return (unicos == 7 and solo_fecha == 2 and mes_falla >= 1 and anio_ok
            and (cuenta(lista, r417, cp=0, sexo=False), cuenta(lista, r417, cp=0), cuenta(lista, r417)) == (6, 3, 1))


def main():
    semilla = 66
    while True:
        lista = generar(semilla)
        if valida(lista):
            break
        semilla += 1000
    with (AQUI / "padron_ilustrativo.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["votante", "codigo_postal", "anio", "mes", "dia", "sexo"])
        for p in lista:
            w.writerow([p[0], p[1], ANIO, p[2], p[3], p[4]])
    with (AQUI / "registros_ilustrativos.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["registro", "codigo_postal", "anio", "mes", "dia", "sexo"])
        for r in REGISTROS:
            w.writerow([r[0], r[4], ANIO, r[1], r[2], r[3]])
    with (AQUI / "cifras.csv").open(encoding="utf-8", newline="") as f:
        cifras = {r["id"]: r["valor"] for r in csv.DictReader(f)}
    datos = {"anio": ANIO, "padron": [[p[0], p[1], p[2], p[3], p[4]] for p in lista],
             "registros": [[r[0], r[4], r[1], r[2], r[3]] for r in REGISTROS], "cifras": cifras}
    cabeza = ("/* Datos del caso 10.6 (E66). Reales: cifras (casos/data/sweeney-gobernador-1997/cifras.csv, cada una con su fuente).\n"
              "   ILUSTRATIVO: padron (750 votantes inventados, nacidos en %d) y registros (8 registros inventados de un archivo sin\n"
              "   nombre); se avisa en pantalla. Generado por casos/data/sweeney-gobernador-1997/generar.py (semilla %d): no editar a mano.\n"
              "   padron: [votante, código postal, mes, día, sexo]; registros: [registro, código postal, mes, día, sexo]. */\n" % (ANIO, semilla))
    (RAIZ / "site/casos/10-6/datos.js").write_text(cabeza + "window.Sweeney = " + json.dumps(datos, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("semilla", semilla)
    for r in REGISTROS:
        print(r[0], "fecha", cuenta(lista, r, cp=0, sexo=False), "cp", cuenta(lista, r, fecha=None, sexo=False),
              "sexo", cuenta(lista, r, fecha=None, cp=0), "3", cuenta(lista, r), "A", cuenta(lista, r, sexo=False),
              "B", cuenta(lista, r, fecha="mes"), "C", cuenta(lista, r, fecha="anio", cp=3), "D", cuenta(lista, r, cp=0))


if __name__ == "__main__":
    main()
