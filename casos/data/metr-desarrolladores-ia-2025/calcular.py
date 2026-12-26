"""Recalcula los promedios del caso 9.7 (S21) con la tabla pública de METR.

La tabla no se copia en este repositorio (su repositorio no declara licencia). Descárgala de
https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs (data_complete.csv) y corre:

    python calcular.py ruta/a/data_complete.csv

Sigue el tiempo total de METR (regression.py): tiempo hasta abrir la solicitud de cambios más el tiempo de correcciones
después de la revisión; donde falta el segundo (16 tareas), se usa el promedio de su grupo (con IA o sin IA).
Sin dependencias: solo la biblioteca estándar.
"""
import csv
import hashlib
import math
import sys

SHA256_ESPERADO = "1493fc46dc379b15d2c39273fa7a7ee98767ff0d90dea113f300d7338f165746"


def main(ruta):
    with open(ruta, "rb") as f:
        sha = hashlib.sha256(f.read()).hexdigest()
    print("sha256", sha, "(coincide)" if sha == SHA256_ESPERADO else "(NO coincide con el usado en el caso)")
    with open(ruta, encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    num = lambda x: float(x) if x not in ("", None) else None
    for r in filas:
        for k in list(r):
            r[k] = num(r[k])
    grupos = {t: [r for r in filas if r["ai_treatment"] == t] for t in (0.0, 1.0)}
    rev = {t: [r["post_review_implementation_time"] for r in g if r["post_review_implementation_time"] is not None]
           for t, g in grupos.items()}
    for t, g in grupos.items():
        m = sum(rev[t]) / len(rev[t])
        for r in g:
            r["total"] = r["initial_implementation_time"] + (r["post_review_implementation_time"]
                                                             if r["post_review_implementation_time"] is not None else m)
    media = lambda xs: sum(xs) / len(xs)
    con, sin = grupos[1.0], grupos[0.0]
    t_con, t_sin = media([r["total"] for r in con]), media([r["total"] for r in sin])
    e_con, e_sin = media([r["predicted_time_no_ai"] for r in con]), media([r["predicted_time_no_ai"] for r in sin])
    print("tareas", len(filas), "con IA", len(con), "sin IA", len(sin), "desarrolladores", len({r["dev_id"] for r in filas}))
    print("sin dato de correcciones", sum(1 for r in filas if r["post_review_implementation_time"] is None))
    print("tiempo total promedio (min): con IA %.1f, sin IA %.1f; diferencia cruda %+.1f %%" % (t_con, t_sin, 100 * (t_con / t_sin - 1)))
    print("estimación previa sin IA (min): grupo con IA %.1f, grupo sin IA %.1f" % (e_con, e_sin))
    print("real / estimado: con IA %.3f, sin IA %.3f; contra su estimación %+.1f %%" % (t_con / e_con, t_sin / e_sin,
                                                                                    100 * ((t_con / e_con) / (t_sin / e_sin) - 1)))
    pa, pn = media([r["predicted_time_ai_allowed"] for r in filas]), media([r["predicted_time_no_ai"] for r in filas])
    print("promedio de las dos columnas de estimación, todas las tareas: con IA %.1f, sin IA %.1f (%+.1f %%)" % (pa, pn, 100 * (pa / pn - 1)))
    # La regresión de METR: log(tiempo total) ~ con IA + log(estimación sin IA), por mínimos cuadrados.
    y = [math.log(r["total"]) for r in filas]
    x1 = [r["ai_treatment"] for r in filas]
    x2 = [math.log(r["predicted_time_no_ai"]) for r in filas]
    n = len(y)
    X = [[1.0, a, b] for a, b in zip(x1, x2)]
    xtx = [[sum(X[k][i] * X[k][j] for k in range(n)) for j in range(3)] for i in range(3)]
    xty = [sum(X[k][i] * y[k] for k in range(n)) for i in range(3)]
    beta = resolver(xtx, xty)
    print("regresión de METR: %+.3f (artículo: 0.188)" % (math.exp(beta[1]) - 1))


def resolver(a, b):
    """Eliminación de Gauss para un sistema de 3 x 3."""
    m = [fila[:] + [v] for fila, v in zip(a, b)]
    for i in range(3):
        p = max(range(i, 3), key=lambda r: abs(m[r][i]))
        m[i], m[p] = m[p], m[i]
        for r in range(3):
            if r != i:
                k = m[r][i] / m[i][i]
                m[r] = [x - k * y for x, y in zip(m[r], m[i])]
    return [m[i][3] / m[i][i] for i in range(3)]


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data_complete.csv")
