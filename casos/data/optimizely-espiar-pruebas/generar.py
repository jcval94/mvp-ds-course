"""Datos SIMULADOS del caso 5.6 (Optimizely y el problema de espiar las pruebas). Solo biblioteca estándar. CC0 1.0.

Produce dos tablas que la página del caso muestra (site/casos/5-6/datos.js) y que el cuaderno del backend copia:

- boton.csv: una prueba A/B de 14 días con conteos acumulados por día y la «confianza» que mostraría un tablero.
- espejo.csv: 20 pruebas «espejo» de 14 días (la versión B es una copia exacta de la A) con la confianza de cada día.

En las 21 pruebas la versión B es idéntica a la A: las dos convierten 5 de cada 100 visitas. Cada día llegan 800
visitas y una moneda decide si ven A o B. La confianza es la del tablero clásico: (1 − p) × 100 de la prueba z de dos
proporciones con varianza común, a dos colas, con un decimal. No son datos de Optimizely ni de ninguna empresa.

Las semillas se eligieron para que la historia de la página se lea clara: el botón pasa de 95 el día 4 (y no antes); en
las pruebas espejo, varias pasan de 95 algún día y una el día 14; ninguna confianza cae entre 94.5 y 95.5 (así nadie
duda si «tocó» la línea). Uso:  python3 generar.py   (reescribe los dos CSV junto a este archivo).
"""
import csv
import math
import os
import random

DIAS, VISITAS_DIA, TASA = 14, 800, 0.05
AQUI = os.path.dirname(os.path.abspath(__file__))


def confianza(va, ca, vb, cb):
    p = (ca + cb) / (va + vb)
    ee = math.sqrt(p * (1 - p) * (1 / va + 1 / vb))
    z = 0.0 if ee == 0 else (cb / vb - ca / va) / ee
    return round(math.erf(abs(z) / math.sqrt(2)) * 100, 1)


def prueba(rng):
    """Una prueba de 14 días con A y B iguales: [(dia, va, ca, vb, cb, confianza)] acumulados."""
    va = ca = vb = cb = 0
    filas = []
    for d in range(1, DIAS + 1):
        for _ in range(VISITAS_DIA):
            conv = rng.random() < TASA
            if rng.random() < 0.5:
                va += 1; ca += conv
            else:
                vb += 1; cb += conv
        filas.append((d, va, ca, vb, cb, confianza(va, ca, vb, cb)))
    return filas


def sin_dudas(filas):
    return all(not (94.5 <= f[5] < 95.5) for f in filas)


def boton_bueno(filas):
    c = [f[5] for f in filas]
    d4 = filas[3]
    return (sin_dudas(filas) and all(x < 95 for x in c[:3]) and c[3] >= 95.5 and d4[4] / d4[3] > d4[2] / d4[1]
            and all(x < 95 for x in c[4:]) and c[-1] < 60)


def espejo_bueno(pruebas):
    if not all(sin_dudas(p) for p in pruebas):
        return False
    alguna = sum(any(f[5] >= 95 for f in p) for p in pruebas)
    final = sum(p[-1][5] >= 95 for p in pruebas)
    primeros = sorted(next(f[0] for f in p if f[5] >= 95) for p in pruebas if any(f[5] >= 95 for f in p))
    # Varias cruzan, una sola el día 14, y cruzan en días distintos (no todas al principio).
    return alguna == 5 and final == 1 and len(set(primeros)) >= 4


def buscar(bueno, armar, desde):
    s = desde
    while True:
        datos = armar(random.Random(s))
        if bueno(datos):
            return s, datos
        s += 1


def main():
    sb, boton = buscar(boton_bueno, prueba, 2015)
    se, espejo = buscar(espejo_bueno, lambda r: [prueba(r) for _ in range(20)], 1969)
    with open(os.path.join(AQUI, "boton.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["dia", "visitas_a", "conversiones_a", "visitas_b", "conversiones_b", "confianza"])
        w.writerows(boton)
    with open(os.path.join(AQUI, "espejo.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["prueba", "dia", "visitas_a", "conversiones_a", "visitas_b", "conversiones_b", "confianza"])
        for i, p in enumerate(espejo, 1):
            for fila in p:
                w.writerow([i] + list(fila))
    print("semilla del botón:", sb, "· semilla de las pruebas espejo:", se)


if __name__ == "__main__":
    main()
