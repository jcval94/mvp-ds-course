# Datos del caso 5.9 · Las cartas del fisco británico (2011) · cifras publicadas y conteos reconstruidos

**Las cifras de base son publicadas; los conteos de pagos por carta son una reconstrucción y el caso lo dice en
pantalla.** Vienen del experimento 1 de Hallsworth, M., List, J. A., Metcalfe, R. D. y Vlaev, I. (2017), «The
behavioralist as tax collector: Using natural field experiments to enhance tax compliance», *Journal of Public
Economics* 148: 14-31 (DOI 10.1016/j.jpubeco.2017.02.003), leído en la versión aceptada del repositorio de la
Universidad de Warwick: <https://wrap.warwick.ac.uk/88777/>. Son cifras publicadas (hechos), no los registros de cada
contribuyente, que son confidenciales. Esta compilación se publica como CC0 1.0.

| Archivo | Contenido |
| --- | --- |
| `grupos.csv` | Una fila por carta del experimento 1 (agosto de 2011): la frase de prueba tal como se imprimió (en inglés), cuántas cartas se mandaron, la deuda total y promedio, la edad promedio y el porcentaje de hombres (tabla 1); el efecto estimado a 23 días en puntos porcentuales contra la carta de siempre y su error estándar (tabla 4, columna I), el mismo efecto con edad, sexo y deuda como covariables (columna II) y a 48 y 70 días (columnas IV y V, estimadas con las mismas 96,354 personas que la columna II; el artículo no dice con qué covariables). Las dos últimas columnas son la reconstrucción: tasa a 23 días = 35.8 % + efecto, y pagadores = cartas × tasa, redondeado |
| `cifras.csv` | Cifras sueltas con fuente por fila: fechas, rangos de deuda, tasas de la carta de siempre a 23, 48 y 70 días, dinero adelantado, el experimento 2 de 2012 y la cifra del informe del gobierno de febrero de 2012 |

El sitio (`site/casos/5-9/datos.js`) copia estas filas tal cual. Las tasas y las diferencias las calcula el alumno
dividiendo los pagadores reconstruidos entre las cartas enviadas.

## Por qué hay conteos reconstruidos

El artículo publica, para el experimento 1, cuántas cartas recibió cada versión (tabla 1), la tasa de pago de la carta
de siempre a 23 días (0.358, tabla 4) y el efecto estimado de cada frase (tabla 4), pero **no** publica cuántas personas
pagaron con cada carta. Para que el alumno haga la división, el caso reconstruye ese conteo: (35.8 % + efecto de la
columna I) × cartas, redondeado al entero. La reconstrucción reproduce las tasas y las diferencias publicadas con un
decimal, no los conteos reales: el artículo estima la columna I con 98,748 personas (no con las 101,471 de la tabla 1) y
con un modelo logístico, y redondea a tres decimales. Por eso los conteos llevan «≈» en pantalla y un aviso.

## Procedencia y qué tan firme es cada cifra

| Cifra | Fuente | Qué tan firme |
| --- | --- | --- |
| Cartas por versión, frases, deuda, edad y sexo (tabla 1) | Versión aceptada del artículo (WRAP, Warwick) | Publicada |
| Tasa de la carta de siempre a 23 días (35.8 %) y efectos de la tabla 4 | Versión aceptada (WRAP) | Publicada. La columna I da 3.8 puntos para la frase de la minoría; el texto del artículo cita 5.1, que es la columna II (con edad, sexo y deuda como covariables); el artículo no reconcilia las dos |
| Experimento 2 (2012): 119,527 personas, 13 frases, 33.6 %, +4.7 y +5.0 | Versión aceptada (WRAP), tabla 8 | Publicada |
| Dinero adelantado en 23 días: 4.9 millones de libras (2011) y 9.3 millones (2012) | Versión aceptada (WRAP) | Publicada |
| «Unos 15 puntos» en una prueba con 140,000 contribuyentes | Cabinet Office y Behavioural Insights Team (2012), <https://www.gov.uk/government/publications/fraud-error-and-debt-behavioural-insights-team-paper> | Publicada en un informe del gobierno; el informe no da los conteos por grupo ni la fecha de la prueba |
| Tasas y pagadores por carta | Reconstrucción descrita arriba | Reconstruida, no medida |

El documento de trabajo previo (NBER w20007, 2014, <https://www.nber.org/papers/w20007>) trae cifras algo distintas
(por ejemplo, 3.2 millones de libras y efectos de 1.2, 1.7 y 4.9 puntos); el caso usa solo la versión publicada.

## Lo que no se usa o no se pudo obtener

- Los registros de cada contribuyente son del fisco británico y no son públicos.
- La versión final de la editorial (ScienceDirect) no se consultó; se usó la versión aceptada del repositorio
  institucional.
- El SHA-256 de `grupos.csv` está en `dataset.sha256` de `casos/staging/hmrc-cartas-2011.json`.
