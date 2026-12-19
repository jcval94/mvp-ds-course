# Datos del caso 4.9 (E16) · Hoy No Circula (Ciudad de México, 1989) · cifras reales y serie ilustrativa

Dos archivos de naturaleza distinta. El caso lo dice en pantalla al abrir el expediente.

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `cifras.csv` | **Cifras reales publicadas**: el programa (inicio, vehículos, horario) y los resultados de Davis (2008, 2017), con página | Datos factuales citados de artículos (ver fuentes); la tabla se ofrece bajo CC0 1.0 |
| `co_semanal.csv` | **Serie ilustrativa (simulada)** del monóxido de carbono semana a semana, 1986-1993. **No son mediciones de la red de monitoreo** | CC0 1.0 (creación propia) |
| `generar.py` | Script determinista que produce `co_semanal.csv` (solo biblioteca estándar) | CC0 1.0 |

SHA-256 de `co_semanal.csv`: `1cf2acfac124462b8123ace8e12ff99f0cb7da8d65270849f6e3bbd126e5c2ca`
(debe coincidir con `dataset.sha256` en `casos/staging/hoy-no-circula.json`).
SHA-256 de `cifras.csv`: `ae7a47f3ed21b981b3a29ec82d491d22fc2b35d7b8e70d7240becdf60ae5ca6d`.

## Por qué la serie es ilustrativa

Las mediciones horarias reales existen: la Red Automática de Monitoreo Atmosférico (RAMA) de la Ciudad de México opera
desde 1986 (Davis 2008, p. 41) y el sitio del Sistema de Monitoreo Atmosférico ofrece un archivo por año desde 1986
(<https://www.aire.cdmx.gob.mx/rama.php>). Pero esa página y la de datos (<https://www.aire.cdmx.gob.mx/datos.php>) no
declaran ninguna licencia de uso ni de datos abiertos (solo «Derechos reservados» al pie), la descarga se genera con un
formulario y este entorno no pudo bajar los archivos ni el PDF del artículo para comprobar cifras por año. Davis (2008) no
publica promedios por año ni archivos de réplica en el artículo. Sin licencia clara no se versionan aquí.

Si el autor confirma con la SEDEMA que los históricos pueden reutilizarse (o encuentra un conjunto con licencia abierta
en datos.cdmx.gob.mx), esta serie se reemplaza por promedios semanales reales de monóxido de carbono, el caso cambia el
aviso a «datos reales» y los retos numéricos se recalculan en el backend.

## Qué respeta la serie (y qué no)

Respeta, con fuente consultada el 17 dic 2026:

- Media de **4.78 ppm** de monóxido de carbono para 1986-1993, todas las horas y estaciones (Davis 2008, tabla 1, p. 45).
- **Invierno peor**: las inversiones térmicas de invierno empeoran la calidad del aire en esos meses (Davis 2008, nota 10).
- **El monóxido sube durante 1990 y baja en 1992 y 1993** (Davis 2008, descripción de la figura 3).
- **Ningún salto** en el lunes 20 de noviembre de 1989: la regresión discontinua no encuentra evidencia de mejora; para el
  monóxido estima +0.048 en logaritmos con error estándar de 0.100 (Davis 2008, tabla 3). La serie no lleva salto.

Supuestos del caso (no son datos): la amplitud de la temporada (±22 % alrededor del nivel, con máximo hacia el 10 de
enero), el nivel de fondo de cada año (`ANCLAS` en `generar.py`), el ruido semanal (≈4.5 %) y la semilla 1989. Ninguna
cifra de la serie debe citarse como medición.

Columnas de `co_semanal.csv`: `semana` (lunes de la semana, AAAA-MM-DD; 417 semanas del 6 ene 1986 al 27 dic 1993),
`co_ppm` (promedio semanal ilustrativo, dos decimales), `regla` (1 desde la semana del 20 nov 1989).

## Fuentes de `cifras.csv`

- Lucas W. Davis, «The Effect of Driving Restrictions on Air Quality in Mexico City», *Journal of Political Economy*
  116 (1), 38-81, 2008, <https://faculty.haas.berkeley.edu/ldavis/Davis%20JPE%202008.pdf> (copia del autor). Páginas
  en la columna `pagina`.
- Lucas W. Davis, «Saturday Driving Restrictions Fail to Improve Air Quality in Mexico City», *Scientific Reports* 7,
  41652, 2017, doi:10.1038/srep41652, CC BY 4.0, <https://pmc.ncbi.nlm.nih.gov/articles/PMC5289101>.

Los coeficientes en «log» son cambios en logaritmos: para valores chicos se leen como un cambio porcentual aproximado
(0.048 ≈ +5 %). Davis advierte que el de mínimos cuadrados del monóxido, «tomado literalmente», implicaría un aumento de
cerca de 30 % asociado al programa (p. 50); no lo interpreta como efecto causal.

## Reproducir

```bash
python casos/data/hoy-no-circula/generar.py
sha256sum casos/data/hoy-no-circula/co_semanal.csv
```
