# Datos del caso 7.9 · La lista de ayuda extra (Estados Unidos, estudio de 2019) · agregados de datos sintéticos

**Sintéticos.** Los datos del hospital del estudio son privados. Los autores publicaron una copia sintética
(`data/data_new.csv` del repositorio `labsysmed/dissecting-bias` de GitLab) que «imita de cerca» los datos originales:
48,784 registros (cada registro es un paciente en un año), hechos con el paquete `synthpop` de R. **Este folder no
copia ese archivo:** guarda solo promedios y conteos que este curso calculó sobre él. La página lo avisa al abrir el
expediente y en cada tabla.

| Archivo | Contenido |
| --- | --- |
| `grupos_puntaje.csv` | Por grupo de puntaje (deciles 1 a 10 del puntaje de riesgo) y por pacientes negros y blancos: registros, gasto médico promedio del año (dólares, redondeado) y enfermedades crónicas activas en promedio (2 decimales) |
| `entrada_programa.csv` | Registros que entran solos al programa y sus enfermedades crónicas en promedio, por pacientes negros y blancos, con dos órdenes: por el puntaje (percentil 97 o más) y por enfermedades crónicas (los mismos 1,950 lugares para los registros con más enfermedades; a empate, decide el puntaje) |
| `bajo_la_linea.csv` | Registros por debajo del percentil 97 del puntaje, por número de enfermedades crónicas activas (0 a 9 y «10 o mas»), por pacientes negros y blancos |
| `totales.csv` | Registros de pacientes negros y blancos en toda la copia sintética |

SHA-256 de `grupos_puntaje.csv`: `0ad4154a6996216fca21f9e6ef3ab0f965b3c261a8aa457a5274d715257cfbb9` (debe coincidir con
`dataset.sha256` en `casos/staging/algoritmo-salud-obermeyer-2019.json`).

`site/casos/7-9/datos.js` es una copia de los cuatro archivos; si cambias uno, cambia el otro.

## Procedencia

- **Fuente:** Ziad Obermeyer, Brian Powers, Christine Vogeli y Sendhil Mullainathan, «Dissecting racial bias in an algorithm
  used to manage the health of populations», *Science* 366(6464): 447-453, 25 de octubre de 2019,
  <https://doi.org/10.1126/science.aax2342>. Datos sintéticos y código de los autores:
  <https://gitlab.com/labsysmed/dissecting-bias> (último cambio: 3 de septiembre de 2022, commit `f7a3b4d8`).
- **Archivo de origen:** `data/data_new.csv`, 17,799,880 bytes, SHA-256
  `5341f90f3a1d330557620af1c734e552abe0ad57053055dd13dbccc6d8384d74`, descargado el 19 de diciembre de 2026.
  Columnas usadas: `risk_score_t` (puntaje del algoritmo comercial), `race` (`black` o `white`), `cost_t` (gasto médico
  total del año, redondeado a 100) y `gagne_sum_t` (número de enfermedades crónicas activas). Según el diccionario de datos
  del repositorio (`data/data_dictionary.md`).
- **Cómo se calcularon** (los mismos cortes que el código de los autores, `plot0_0.1.tar.gz` y `code/figure1/figure1b.R`):
  1. Deciles y percentiles del puntaje con los cuantiles tipo 7 de R sobre toda la copia, intervalos cerrados a la derecha
     y el mínimo en el primer grupo (`cut(..., unique(quantile(...)), include.lowest = TRUE, labels = FALSE)`).
  2. Promedios de `cost_t` y `gagne_sum_t` por decil y por `race`.
  3. Entrada automática: percentil 97 o más (`risk_pctile >= 97`, como en `figure1b.R`). Da 359 de 1,950 registros de
     pacientes negros (0.1841), la misma cifra que publican los autores en `results/figure1b.csv` para el percentil 97.
  4. Orden por enfermedades: los 1,950 registros con más `gagne_sum_t`; a empate, el puntaje más alto primero.
  5. Bajo la línea: registros con percentil menor a 97, contados por `gagne_sum_t` (10 o más en un solo renglón).

**Revisión independiente (19 dic 2026):** se volvió a descargar `data/data_new.csv` (mismo SHA-256) y se recalcularon
los cuatro archivos con los cortes descritos arriba (cuantiles tipo 7, intervalos cerrados a la derecha): todas las
cifras coinciden. La API de GitLab sigue sin reportar licencia.

## Licencia (pendiente de decisión del autor)

El repositorio de GitLab **no declara licencia** (no tiene archivo `LICENSE`, la API de GitLab no reporta ninguna y el
README no dice nada). Por eso este folder no redistribuye el CSV sintético ni su código: publica solo agregados (promedios
y conteos) que calculó este curso, con su procedencia. Que esos agregados puedan publicarse en el sitio es una decisión
del autor del curso; la alternativa es pedir permiso por escrito a los autores.

Las cifras del artículo de *Science* que cita el caso (4.8 y 3.8 enfermedades crónicas, $5,147 y $4,995, $1,801, 17.7 y
46.5 de cada 100, 84 %) son del artículo publicado y no salen de estos archivos. La cifra corregida de 59 de cada 100 es
de la nota de los autores en el README de su repositorio (septiembre de 2022).
