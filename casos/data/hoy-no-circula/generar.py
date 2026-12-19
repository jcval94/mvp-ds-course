"""Serie ILUSTRATIVA (simulada) del monóxido de carbono semanal en la Ciudad de México, 1986-1993.

No son mediciones de la red de monitoreo. Es una serie hecha a mano para el caso Hoy No Circula (sitio,
site/casos/4-9/) que respeta solo lo que publicó Davis (2008, Journal of Political Economy 116(1)):
- media de 4.78 ppm para 1986-1993 (tabla 1: todas las horas y estaciones);
- peor calidad del aire en invierno por las inversiones térmicas (nota 10);
- el monóxido sube durante 1990 y baja en 1992 y 1993 (texto de la figura 3);
- ningún salto en la fecha de inicio del programa, el lunes 20 de noviembre de 1989 (tabla 3: la regresión
  discontinua no encuentra evidencia de mejora).
La amplitud de la temporada, la forma exacta de la tendencia y el ruido son supuestos del caso, no datos.

Determinista, solo biblioteca estándar:  python casos/data/hoy-no-circula/generar.py
"""
import csv
import datetime as dt
import math
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
INICIO, FIN = dt.date(1986, 1, 6), dt.date(1993, 12, 27)    # lunes
CORTE = dt.date(1989, 11, 20)                                # lunes: empieza el programa
MEDIA = 4.78                                                 # ppm, Davis (2008), tabla 1
AMPLITUD, PICO = 0.22, 10                                    # temporada: máximo hacia el 10 de enero (supuesto)
# Nivel de fondo a mitad de cada año (supuesto con la forma que describe Davis: sube en 1990, baja en 1992-93).
ANCLAS = [(1986.5, 4.30), (1987.5, 4.42), (1988.5, 4.55), (1989.5, 4.70), (1990.5, 5.40), (1991.5, 5.65),
          (1992.5, 5.00), (1993.5, 4.25)]
RUIDO, SEMILLA = 0.045, 1989


def anio_decimal(d):
    return d.year + (d.timetuple().tm_yday - 1) / 365.25


def fondo(x):
    if x <= ANCLAS[0][0]:
        return ANCLAS[0][1]
    for (x0, y0), (x1, y1) in zip(ANCLAS, ANCLAS[1:]):
        if x <= x1:
            k = (x - x0) / (x1 - x0)
            k = (1 - math.cos(math.pi * k)) / 2                # interpolación suave
            return y0 + (y1 - y0) * k
    return ANCLAS[-1][1]


def azar():
    estado = SEMILLA
    while True:
        estado = (1103515245 * estado + 12345) % 2 ** 31
        yield estado / 2 ** 31


def serie():
    u, filas, d = azar(), [], INICIO
    while d <= FIN:
        mitad = d + dt.timedelta(days=3)
        temporada = 1 + AMPLITUD * math.cos(2 * math.pi * (mitad.timetuple().tm_yday - PICO) / 365.25)
        z = sum(next(u) for _ in range(12)) - 6               # aproximadamente normal(0, 1)
        filas.append([d, fondo(anio_decimal(mitad)) * temporada * math.exp(RUIDO * z)])
        d += dt.timedelta(days=7)
    escala = MEDIA / (sum(v for _, v in filas) / len(filas))
    return [(d.isoformat(), round(v * escala, 2), int(d >= CORTE)) for d, v in filas]


if __name__ == "__main__":
    with open(os.path.join(AQUI, "co_semanal.csv"), "w", encoding="utf-8", newline="\n") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["semana", "co_ppm", "regla"])
        w.writerows(serie())
