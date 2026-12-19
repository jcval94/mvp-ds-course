# Datos del caso 6.3 · El salario mínimo en Nueva Jersey (1992) · reales

**Son cifras publicadas, no simulaciones.** Vienen de la tabla 3 de Card, D. y Krueger, A. B. (1994), «Minimum Wages
and Employment: A Case Study of the Fast-Food Industry in New Jersey and Pennsylvania», *American Economic Review*
84(4): 772-793: el empleo promedio por tienda, en equivalentes de tiempo completo, antes y después del aumento del
salario mínimo de Nueva Jersey, con su error estándar. Son promedios publicados (hechos), no los microdatos de la
encuesta. Esta compilación se publica como CC0 1.0.

| Archivo | Contenido |
| --- | --- |
| `tabla3.csv` | Los niveles de la tabla 3: empleo equivalente de tiempo completo por tienda antes (ronda 1, febrero-marzo de 1992) y después (ronda 2, noviembre-diciembre de 1992), para Pensilvania, Nueva Jersey y los tres grupos de Nueva Jersey según su salario inicial en la ronda 1, con sus errores estándar (`ee_*`; entre paréntesis en el original). Las columnas de cambio y las filas de diferencias del artículo no se copian: son lo que el alumno calcula en el caso |
| `cifras.csv` | Cifras sueltas con fuente por fila: salarios, fechas de las rondas, tiendas entrevistadas, salarios iniciales (tabla 2), el efecto relativo (13 %) y las cifras de la réplica de Neumark y Wascher |

El sitio (`site/casos/6-3/datos.js`) copia estos niveles tal cual: los cambios y las diferencias los calcula el
alumno en el caso.

**Empleo equivalente de tiempo completo (FTE):** empleados de tiempo completo, con los gerentes, más 0.5 por cada
empleado de medio tiempo (Card y Krueger, 1994).

## Procedencia y qué tan firme es cada cifra

| Cifra | Fuente | Qué tan firme |
| --- | --- | --- |
| Niveles de la tabla 3 para Pensilvania y Nueva Jersey, con sus errores estándar | Copia del artículo de la AER en <https://fairmodel.econ.yale.edu/ec438/card1.pdf>, cotejada con el documento de trabajo NBER 4509 (<https://www.nber.org/papers/w4509.pdf>) | Publicada; las dos copias coinciden |
| Columnas de los grupos de Nueva Jersey por salario inicial y sus tiendas (101, 140, 73) | NBER 4509, tabla 3; notas de la tabla en la copia de la AER (<https://journalistsresource.org/wp-content/uploads/2013/02/njmin-aer.pdf>) | Publicada |
| Salarios iniciales, porcentajes de tiendas con $4.25 y $5.05, rondas, tiendas entrevistadas | Copia de la AER (fairmodel), tabla 2 y sección I | Publicada |
| Efecto relativo (casi 3 empleados equivalentes, 13 %, t de 2.03) | Copia de la AER (fairmodel) | Publicada |

## Lo que no se usa o no se pudo obtener

- Los microdatos de la encuesta (`njmin.zip`, 410 tiendas) están en <https://davidcard.berkeley.edu/data_sets.html>,
  pero la página no declara licencia ni términos de uso y el entorno de trabajo no alcanza ese sitio. Por eso no se
  copian aquí: el caso usa solo los promedios publicados. Si el autor quiere el cálculo desde la tabla de restaurantes
  (un cuaderno corto), hay que confirmar antes los términos de uso.
- Los datos de nómina de Neumark y Wascher y los del BLS (ES-202) de la respuesta de Card y Krueger (2000) no son
  públicos en esas fuentes; el caso solo cita sus resultados.

El SHA-256 de `tabla3.csv` está en `dataset.sha256` de `casos/staging/salario-minimo-nj-1992.json`.
