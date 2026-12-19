# Datos del caso 7.10 (D04) · La cuarta oportunidad en el futbol americano · cifras reales publicadas

**Son cifras reales, no simulaciones**, pero no son jugadas sueltas: son los resultados que publicó David Romer con los
datos jugada por jugada de las temporadas 1998, 1999 y 2000 de la NFL, más tres cifras de la Associated Press sobre la
temporada 2025. Cada renglón de `cifras.csv` trae su fuente y su página.

| Archivo | Contenido | Licencia |
| --- | --- | --- |
| `cifras.csv` | 31 cifras con fuente por renglón: los puntos y la probabilidad de la cuarta y gol desde la yarda 2, lo que vale recibir una patada de salida, cuántas veces los equipos patearon cuando convenía ir, las distancias críticas por zona del campo, la ganancia estimada y los intentos de 2017 y 2025 | CC0 1.0 (compilación de cifras publicadas; las cifras son de sus autores, citados en cada renglón) |

## Fuentes

- Romer, D. (2006). «Do Firms Maximize? Evidence from Professional Football». *Journal of Political Economy* 114(2):
  340-365. Versión del autor: <https://eml.berkeley.edu/~dromer/papers/JPE_April06.pdf>; ficha:
  <https://ideas.repec.org/a/ucp/jpolec/v114y2006i2p340-365.html>. Las páginas de cada renglón son las de la revista.
- Associated Press (31 de diciembre de 2025). «NFL's fourth-down revolution and new rules lead to record-low punts in
  2025», en FOX Sports: <https://www.foxsports.com/articles/nfl/nfls-fourthdown-revolution-and-new-rules-lead-to-recordlow-punts-in-2025>.

## Por qué no hay jugadas sueltas

Los datos jugada por jugada abiertos más usados (nflverse / nflfastR) no tienen una licencia abierta para los datos: el
código del paquete `nflreadr` es MIT, pero su página dice «NFL data accessed by this package belong to their respective
owners, and are governed by their terms of use» (<https://github.com/nflverse/nflreadr>), y la página de la descarga
(<https://github.com/nflverse/nflverse-data/releases/tag/pbp>) no declara licencia. Por eso el caso trabaja con las
cifras publicadas y no copia jugadas al repositorio. Si el autor consigue un permiso o una fuente con licencia abierta,
se abre la opción de un tramo en Colab para estimar las probabilidades desde las jugadas (`docs/PAGINA_O_COLAB.md`).

## La única cifra deducida

`valor_fallar_deducido` (1.5) no la escribe Romer: es lo que vale en promedio, para el equipo que falla, que el rival
reciba el balón cerca de su propia yarda 2. Se deduce de sus cifras de dos formas que coinciden:

- Con su umbral: ir y patear dan lo mismo cuando la probabilidad es 18 %. Patear vale 3 − 0.62 = 2.38 (los 3 puntos menos
  la patada de salida que recibe el rival); anotar vale 6.984 − 0.62 = 6.364. Entonces 0.18 × 6.364 + 0.82 × F = 2.38
  da F = 1.51.
- Con su valor de ir: 0.45 × 6.364 + 0.55 × F = 3.7 da F = 1.52.

Las dos cuentas coinciden porque las cifras de Romer son coherentes entre sí; no son pruebas independientes, y por eso
la raya «cerca de 18» que el alumno encuentra con 1.5 reproduce el 18 % de Romer por construcción (la revelación lo dice).
Una pista aparte, del mismo artículo (p. 346): «The estimated value of a first and 10 on one's 1-yard line is 1.6
points» (en el texto extraído no se lee el signo; por la frase que sigue, los valores suben desde la 1 hasta cero cerca
de la 15, así que es en contra de quien tiene el balón). Un valor cercano a 1.5 a favor de quien falla en la yarda 2 es
de ese orden; el caso no usa el 1.6.

Es positiva porque el rival que arranca pegado a su propia portería suele terminar entregando puntos o buena posición
(Romer, p. 346: los valores «rise fairly steeply from the 1, reaching zero at about the 15»). El caso la muestra como
«cerca de 1.5» y dice que es una cuenta hecha con las cifras de Romer.

## Lo que el caso no usa

- Las probabilidades de cuarta oportunidad de otras distancias ni de otras zonas: Romer no las publica una por una y el
  caso no las inventa. El laboratorio solo dibuja las distancias críticas que el artículo sí da (yardas 45, 33, 21 y 5
  del rival, y la propia mitad).
