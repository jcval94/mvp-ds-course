# Datos del caso 3.3 · La búsqueda del vuelo 447 de Air France (2009-2011) · reconstruidos

**Reconstrucción simplificada, no los mapas originales.** Los mapas de probabilidad de Metron para el BEA son figuras
en color dentro de un informe; no se publicaron como tabla. Este directorio rehace el **mapa previo** en una cuadrícula
de 5 x 5 celdas con los **parámetros publicados** (pesos de la mezcla, radio del círculo, desviación estándar y
probabilidades de detección). La forma de la zona de deriva, el tamaño de las celdas y qué celdas cubrió cada búsqueda
son una simplificación propia, declarada abajo y en el caso. El alumno lo lee en el caso («Datos reconstruidos»).
Licencia de la reconstrucción: CC0 1.0.

| Archivo | Contenido |
| --- | --- |
| `parametros.json` | Cuadrícula, círculo, pesos y forma de cada ingrediente del mapa previo, y las tres búsquedas con su probabilidad de detección y sus celdas |
| `generar.py` | Integra cada ingrediente en cada celda (80 x 80 subceldas) y escribe `mapa.csv`. Solo biblioteca estándar; determinista |
| `mapa.csv` | `celda` (A1 a E5; columnas A a E de oeste a este, filas 1 a 5 de norte a sur), `fila`, `columna`, `x_nm` y `y_nm` (centro de la celda en millas náuticas desde el último punto conocido; x al este, y al norte), `previo_pct` (mapa previo, en %, suma 100.0), `uniforme_pct`, `normal_pct` y `deriva_pct` (cada ingrediente por separado, cada uno suma 100.0), `acustica`, `sonar_2009` y `sonar_2010` (1 si la búsqueda cubrió la celda en esta simplificación) |

SHA-256 de `mapa.csv`: `8072a1582dda9bfc3b7f5a46129f733f47a2329137767d9b27c51a53307a10e8`
(debe coincidir con `dataset.sha256` en `casos/staging/af447-busqueda.json`).

`mapa.csv` no trae ningún mapa actualizado: las cuentas después de cada búsqueda las hace el alumno en el caso.

## Procedencia de los parámetros

- **Stone, Keller, Kratzke y Strumpfer (2014),** «Search for the Wreckage of Air France Flight AF 447», *Statistical
  Science* 29 (1), 2014, doi:10.1214/13-STS420, <https://arxiv.org/abs/1405.4720> (consultado en <https://arxiv.org/html/1405.4720> y
  <https://ar5iv.labs.arxiv.org/html/1405.4720> el 17 dic 2026):
  - último punto conocido 2.98 N, 30.59 W, a las 02:10:34 UTC del 1 de junio de 2009; círculo de 40 millas náuticas;
  - mapa previo: 0.35 uniforme en el círculo, 0.35 normal circular centrada en el último punto conocido con desviación
    estándar de 8 millas, truncada en el círculo, y 0.30 de deriva inversa de los restos;
  - escucha de las balizas desde el 10 de junio, 31 días; cada baliza sobrevive con probabilidad 0.8 y se detecta con
    0.9; con las dos totalmente dependientes, 0.72; ponderando 0.25 el caso independiente y 0.75 el
    dependiente, 0.77 (el valor del caso independiente es la respuesta de un reto y no se escribe aquí);
  - sonar de agosto de 2009 en un rectángulo al sur, y de abril y mayo de 2010, con probabilidad de detección 0.9;
  - regla de actualización: multiplicar cada celda por (1 − probabilidad de detección) y volver a repartir para que sume 1.
- **Stone et al. (2011),** informe de Metron al BEA, «Search Analysis for the Location of the AF447 Underwater
  Wreckage», 20 ene 2011, <https://bea.aero/fileadmin/uploads/tx_elyextendttnews/metron.search.analysis_01.pdf>:
  da los mismos pesos escritos de otra forma (70 % para la zona del último punto, mitad uniforme y mitad normal, y 30 %
  para la deriva) y la probabilidad de detección del sonar. También rebaja la de la escucha a 0.385 después del 1 de
  julio de 2009; el caso usa 0.77 para toda la escucha (simplificación).

## Simplificaciones (declaradas en el caso)

- **Cuadrícula.** 25 celdas de 16 x 16 millas náuticas centradas en el último punto conocido; las de las esquinas quedan
  en parte fuera del círculo de 40 millas y por eso tienen poca probabilidad. Los mapas de Metron usan celdas mucho
  más finas.
- **Deriva inversa.** En el original es una nube calculada con modelos de corrientes hacia atrás desde los restos
  hallados en superficie. Aquí es uniforme en la parte del círculo al norte (y > 8 millas) y al oeste (x < 8 millas) del
  último punto conocido, que es donde el artículo sitúa el rectángulo de la deriva («al norte y al oeste»).
- **Escucha de las balizas.** Las trayectorias reales siguieron la ruta prevista del avión; aquí cubren las 9 celdas
  centrales (B2 a D4) con probabilidad de detección 0.77.
- **Sonar de 2009.** El rectángulo al sur del último punto conocido se simplifica en la celda C5.
- **Sonar de 2010.** El rectángulo de la deriva se simplifica en las celdas A1, B1, C1, A2, B2 y C2.
- **Búsqueda en superficie.** No se modela como búsqueda del fondo; el artículo la usa solo para la deriva.

## Reproducir

```bash
python casos/data/af447-busqueda/generar.py
```

Imprime el SHA-256 de `mapa.csv`. `site/casos/3-3/datos.js` copia `mapa.csv` y las probabilidades de detección de
`parametros.json`; la prueba `test_af447_usa_los_datos` del harness compara las dos copias.
