"""Comunidades ILUSTRATIVAS del caso 5.7 (S06 Progresa). No son datos de la evaluación real.

La evaluación de Progresa (1997-2000) tuvo 506 comunidades: 320 entraron primero y 186 después. No hay datos por
comunidad con licencia abierta que el sitio pueda publicar, así que este script simula 506 comunidades para que el
alumno practique el sorteo y la comparación «las más pobres primero». Conserva del caso real: el número de comunidades
(506), el reparto (320 y 186) y el paso a secundaria promedio antes del programa (58 de cada 100 niños que terminaban
sexto; Schultz, 2001, tabla 2). Lo demás es inventado: el índice de marginación es una escala de 0 a 100 hecha para el
ejercicio y la relación entre marginación y paso a secundaria es supuesta.

Uso: python generar.py   (escribe comunidades_ilustrativas.csv junto a este archivo). Licencia: CC0.
"""
import csv
import math
import random
from pathlib import Path

N = 506
SEMILLA = 1997
MEDIA_PASO = 57.7      # Schultz (2001), tabla 2: 0.577 de los niños que terminaron sexto seguían inscritos
PENDIENTE = 6.0        # puntos de paso a secundaria por cada desviación de marginación (supuesto)
RUIDO = 9.0            # desviación del paso a secundaria que no explica la marginación (supuesto)


def normal(r):
    u1, u2 = r.random(), r.random()
    return math.sqrt(-2.0 * math.log(1.0 - u1)) * math.cos(2.0 * math.pi * u2)


def main():
    r = random.Random(SEMILLA)
    filas = []
    for i in range(N):
        z = normal(r)
        paso = MEDIA_PASO - PENDIENTE * z + RUIDO * normal(r)
        marg = 50 + 15 * z
        filas.append((i + 1, round(min(99, max(1, marg))), round(min(95, max(15, paso)))))
    destino = Path(__file__).with_name("comunidades_ilustrativas.csv")
    with destino.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["comunidad", "marginacion", "paso_secundaria"])
        w.writerows(filas)
    print("escrito", destino, "promedio paso", round(sum(x[2] for x in filas) / N, 2))


if __name__ == "__main__":
    main()
