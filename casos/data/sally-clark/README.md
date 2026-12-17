# Datos del caso 3.1 · El caso Sally Clark (Chester, 1999) · cifras publicadas

**Son cifras publicadas, no simulaciones.** El caso no tiene una tabla de datos: trabaja con las cifras que se dijeron
en el juicio, las que dieron los estadísticos después y dos cifras **ilustrativas** de Dawid, marcadas como tales en
`tipo`. La compilación (este CSV) se publica como CC0 1.0; las sentencias y los artículos citados conservan sus
derechos y aquí solo se transcriben cifras.

Caso con víctimas: dos bebés murieron y su madre fue condenada y después absuelta. Sin nombres de los bebés, sin fotos de
la familia y sin detalles de las muertes (`docs/GUIA_CASOS.md`).

| Archivo | Contenido |
| --- | --- |
| `cifras.csv` | Cifras sueltas con fuente por fila: la frecuencia de muerte súbita que usó el experto (1 en 8,543) y la de todas las familias (1 en 1,303), la cifra del juicio, los nacimientos al año, el intervalo de Dawid, el riesgo de un hijo siguiente, el factor de los hermanos (Hill), las dos cifras ilustrativas de Dawid, el veredicto, las fechas y lo que publicó el BMJ en 2007 |

`tipo` dice qué tan firme es cada cifra: `publicada` (en un estudio, una sentencia o una revista), `testimonio` (lo que
se dijo en el juicio, según la sentencia de 2003) o `ilustrativa` (Dawid la propone para explicar el razonamiento y
avisa que no es evidencia).

## Procedencia

| Cifra | Fuente | Qué tan firme |
| --- | --- | --- |
| 1 en 8,543 y 1 en 73 millones | R v Clark [2003] EWCA Crim 1020, párr. 96 (copia leída: <https://www.marcellodibello.com/mathtrial/resources/SallyClarkSecondAppeal2003.pdf>); declaración de Dawid (<https://sta240-f25.github.io/readings/dawid-clark-statement.pdf>) | Publicada en el estudio CESDI SUDI; el cuadrado es del testimonio. 8,543 × 8,543 = 72,982,849 |
| 700,000 nacimientos y «una vez cada cien años» | R v Clark [2003], párr. 97 | Testimonio |
| 1 en 1,303 (todas las familias) | Joyce, H. (2002). «Beyond reasonable doubt». *Plus Magazine* (<https://plus.maths.org/comment/2808>) | Publicada; leída en una fuente secundaria seria |
| Intervalo de 0.04 a 0.32 por cada 1,000 | Declaración de Dawid | Publicada (estimación del autor) |
| Hijo siguiente: de 1 en 214 (con los tres factores) a 1 en 8,543 (sin ninguno) | Declaración de Dawid, citando el informe SUDI, p. 92 | Publicada; no se leyó el informe SUDI directamente. Son las mismas cifras que para un primer hijo: no miden cuánto más probable es una segunda muerte en la misma familia |
| Hermanos: de 10 a 22 veces más | Hill, citado en Joyce (2002) | Publicada; el artículo de Hill (2004, *Paediatric and Perinatal Epidemiology* 18: 320-326) no se pudo leer completo |
| Dos muertes súbitas 1 en 5 millones; dos asesinatos 1 en 15 millones | Declaración de Dawid | **Ilustrativas**: el propio Dawid dice que no son parte de su evidencia |
| Veredicto, fechas, edades | R v Clark [2003], párrs. 1, 5 y 14 | Sentencia |
| Declaración de la Royal Statistical Society | <https://rss.org.uk/RSS/media/File-library/Membership/Sections/2020/Sally-Clark-RSS-statement-2001.pdf> | Fuente primaria |
| Tres años en prisión; murió a los 42 años | Dyer, C. (2007). *BMJ* 334: 602-603 (<https://pmc.ncbi.nlm.nih.gov/articles/PMC1832002>) | Revista médica |

## Lo que no se usa

- La condena impuesta: la sentencia de 2003 no la detalla y no se verificó en una fuente primaria.
- La causa de su muerte en 2007.
- Las estimaciones de Hill (2004) que circulan en fuentes secundarias sobre cuántas veces es más probable una
  explicación que la otra: no se pudieron leer en el artículo.
- Los nombres de los bebés.

El SHA-256 de `cifras.csv` está en `dataset.sha256` de `casos/staging/sally-clark.json`.
