# Datos del caso 9.7 (S21) · Más lentos con IA, y convencidos de ir más rápido · cifras reales

**Son cifras reales, no simulaciones.** Hay dos clases de renglón en `cifras.csv` (columna `tipo`):

- `publicada`: la escribió METR en su artículo o en sus publicaciones, con la ubicación en `ubicacion`.
- `calculada`: la calculamos nosotros con la tabla pública de METR (`data_complete.csv`, 246 tareas), con
  `calcular.py`, siguiendo el tiempo total que usa METR en su `regression.py`. Cada una se puede rehacer.

| Archivo | Contenido | Licencia |
| --- | --- | --- |
| `cifras.csv` | 37 cifras con fuente por renglón: el diseño del estudio, lo que esperaban y lo que creyeron, lo que se midió con su intervalo, el seguimiento de 2026 y los promedios por grupo que usa el caso | CC0 1.0 (compilación de cifras; las publicadas son de sus autores, citados en cada renglón) |
| `calcular.py` | Recalcula los promedios del caso y la regresión de METR (0.188) desde `data_complete.csv`, sin dependencias | CC0 1.0 |

## Fuentes

- Becker, J., Rush, N., Barnes, E. y Rein, D. (2025). «Measuring the Impact of Early-2025 AI on Experienced Open-Source
  Developer Productivity». arXiv:2507.09089 (v1 del 12 de julio de 2025, v2 del 25 de julio de 2025), licencia CC BY 4.0:
  <https://arxiv.org/abs/2507.09089>.
- METR (10 de julio de 2025). Publicación del estudio:
  <https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/>.
- METR (24 de febrero de 2026). Actualización con el segundo estudio y el intervalo de confianza del primero:
  <https://metr.org/blog/2026-02-24-uplift-update/>.
- METR (11 de mayo de 2026). Encuesta sobre el impacto de la IA que reportan los propios trabajadores técnicos (no es una
  medición): <https://metr.org/blog/2026-05-11-ai-usage-survey/>.
- Tabla y regresión de METR: <https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs> (`data_complete.csv`,
  SHA-256 `1493fc46dc379b15d2c39273fa7a7ee98767ff0d90dea113f300d7338f165746`, descargada el 26 de diciembre de 2026;
  `regression.py`). La copia de la Universidad Carnegie Mellon describe las mismas columnas:
  <https://cmustatistics.github.io/data-repository/technology/metr-ai.html>.

## Por qué no copiamos las 246 filas

El repositorio de METR no declara licencia (no tiene archivo LICENSE ni campo de licencia), y la página de Carnegie
Mellon tampoco da una. Como en el caso 7.10, el caso trabaja con promedios calculados y no copia la tabla al
repositorio público. Si METR publica una licencia abierta o el autor obtiene permiso, la página podría mostrar las
tareas de un desarrollador, una por una.

## Cómo se calcula cada promedio

`calcular.py` reproduce lo que hace `regression.py` de METR:

1. Tiempo total de una tarea = minutos hasta abrir la solicitud de cambios (`initial_implementation_time`) más minutos de
   correcciones después de la revisión (`post_review_implementation_time`). En 16 tareas falta el segundo dato y se usa el
   promedio de su grupo (14.9 minutos con IA, 9.7 sin IA), como hace METR.
2. Promedio del tiempo total por grupo: 134.5 minutos con IA permitida (136 tareas) y 100.6 sin IA (110 tareas). Su
   razón coincide con la razón cruda que da el artículo en su nota al pie 12.
3. La estimación previa sin IA (`predicted_time_no_ai`, hecha antes de la moneda) promedia 116.1 minutos en las tareas
   que tocaron con IA y 106.2 en las que tocaron sin IA: por azar, al grupo con IA le tocaron tareas que se veían más
   grandes.
4. Real entre estimado de cada grupo (minutos reales promedio entre minutos estimados sin IA promedio) y, después, la
   razón entre los dos grupos. Es la cuenta a mano del caso; los resultados son claves de retos y viven en el backend
   privado (`calcular.py` los imprime).
5. La regresión de METR hace la misma idea con logaritmos (log del tiempo total contra la moneda y el log de la
   estimación previa) y da 0.188: 19 % más tiempo. `calcular.py` la reproduce.
6. El promedio de las dos columnas de estimación en las 246 tareas da 85.2 minutos con IA y 111.6 sin IA. No son
   tiempos medidos: son los pronósticos de los desarrolladores, hechos antes del sorteo.

## Cuentas propias que el caso marca

- «19 % más tiempo» no es «19 % más lento»: con 1.19 veces el tiempo se terminan 1 ÷ 1.19 = 0.84 tareas por hora,
  cerca de 16 % menos. Es una cuenta nuestra con la cifra de METR, y el caso la presenta así.
- La cuenta a mano con promedios no es la cifra del estudio: es una aproximación. La cifra del estudio (19 %, con su
  intervalo de +2 % a +39 %) aparece en la revelación.
