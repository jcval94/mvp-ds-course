"""Mapa previo reconstruido del caso 3.3 (búsqueda del AF 447): cuadrícula de 5 x 5 celdas de 16 millas náuticas.

Mezcla los tres ingredientes del mapa previo de Stone, Keller, Kratzke y Strumpfer (Statistical Science, 2014):
0.35 uniforme en el círculo de 40 NM, 0.35 normal circular de 8 NM centrada en el último punto conocido y truncada en
40 NM, y 0.30 de deriva inversa. La forma de la deriva es una simplificación propia (ver README.md). Solo biblioteca
estándar; determinista. Escribe mapa.csv (sin resultados de ninguna actualización) e imprime su SHA-256.

Uso:  python casos/data/af447-busqueda/generar.py
"""
import csv
import hashlib
import json
import math
from pathlib import Path

AQUI = Path(__file__).resolve().parent


def decimas(valores: list[float]) -> list[int]:
    """Décimas de punto porcentual que suman exactamente 100.0 (método del mayor residuo)."""
    crudo = [1000 * v / sum(valores) for v in valores]
    base = [math.floor(v) for v in crudo]
    for k in sorted(range(len(crudo)), key=lambda k: crudo[k] - base[k], reverse=True)[: 1000 - sum(base)]:
        base[k] += 1
    return base


def main() -> None:
    p = json.loads((AQUI / "parametros.json").read_text(encoding="utf-8"))
    n, lado, sub = p["cuadricula"]["celdas_por_lado"], p["cuadricula"]["lado_celda_nm"], p["cuadricula"]["submuestreo"]
    radio, sigma = p["circulo"]["radio_nm"], p["previo"]["normal"]["sigma_nm"]
    cols, filas = p["cuadricula"]["columnas"], p["cuadricula"]["filas"]
    masas = {"uniforme": [], "normal": [], "deriva": []}
    for f in range(n):
        for c in range(n):
            x0, y0 = (c - n / 2) * lado, (n / 2 - f) * lado      # esquina noroeste; x al este, y al norte
            u = g = d = 0.0
            for i in range(sub):
                for j in range(sub):
                    x, y = x0 + (i + 0.5) * lado / sub, y0 - (j + 0.5) * lado / sub
                    if x * x + y * y <= radio * radio:
                        u += 1
                        g += math.exp(-(x * x + y * y) / (2 * sigma * sigma))
                        if y > 8 and x < 8:
                            d += 1
            masas["uniforme"].append(u); masas["normal"].append(g); masas["deriva"].append(d)
    pesos = {k: p["previo"][k]["peso"] for k in masas}
    partes = {k: [v / sum(m) for v in m] for k, m in masas.items()}             # cada ingrediente suma 1
    mezcla = [sum(pesos[k] * partes[k][i] for k in masas) for i in range(n * n)]
    columnas = {k: decimas(partes[k]) for k in masas}
    columnas["previo"] = decimas(mezcla)
    marcas = {b["id"]: set(b["celdas"]) for b in p["busquedas"]}
    ruta = AQUI / "mapa.csv"
    with ruta.open("w", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh, lineterminator="\n")
        w.writerow(["celda", "fila", "columna", "x_nm", "y_nm", "previo_pct", "uniforme_pct", "normal_pct", "deriva_pct",
                    "acustica", "sonar_2009", "sonar_2010"])
        for k in range(n * n):
            f, c = divmod(k, n)
            nombre = cols[c] + filas[f]
            pct = ["%.1f" % (columnas[col][k] / 10) for col in ("previo", "uniforme", "normal", "deriva")]
            buscada = [int(nombre in marcas[b]) for b in ("acustica", "sonar_2009", "sonar_2010")]
            w.writerow([nombre, f + 1, c + 1, int((c - (n - 1) / 2) * lado), int(((n - 1) / 2 - f) * lado)] + pct + buscada)
    print("mapa.csv", hashlib.sha256(ruta.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
