# Datos del caso 10.6 (E66) · Sweeney y el expediente del gobernador (Massachusetts, 1997) · reales, con una lista ilustrativa

El ID 10.6 es **provisional** y corresponde a **E66** del temario.

**Datos reales** en `cifras.csv`: las cifras publicadas por Latanya Sweeney (1997, 2000, 2002), Philippe Golle (2006) y
Daniel Barth-Jones (2012), cada una con su fuente. **Datos ilustrativos** en `padron_ilustrativo.csv` y
`registros_ilustrativos.csv`: inventados para los ejercicios de la página, porque la lista de votantes y el archivo de la
comisión reales son datos personales. La página lo avisa en cada sección donde aparecen.

| Archivo | Tipo | Contenido |
| --- | --- | --- |
| `cifras.csv` | Real | Las cifras del caso, cada una con su clave de fuente (sección «Procedencia») |
| `padron_ilustrativo.csv` | **Ilustrativo** | 750 votantes inventados, todos nacidos en 1951: número, código postal, fecha de nacimiento y sexo (sin nombres ni domicilios) |
| `registros_ilustrativos.csv` | **Ilustrativo** | 8 registros inventados de un archivo sin nombres: código postal, fecha de nacimiento y sexo (sin ningún dato médico) |
| `generar.py` | Programa | Genera los dos archivos ilustrativos y `site/casos/10-6/datos.js` (semilla 66) |

SHA-256 de `cifras.csv`: `9fe3407d0cf9bb21a110016ee7c4573c7c6ac92a41d058a87a5c45f69eb3ad9b` (debe coincidir con `dataset.sha256` en
`casos/staging/sweeney-gobernador-1997.json`).

`site/casos/10-6/datos.js` es una copia de los tres CSV hecha por `generar.py`; si cambias uno, vuelve a correrlo:
`python casos/data/sweeney-gobernador-1997/generar.py`.

## Procedencia

- `jlme-1997`: Sweeney, L. (1997). «Weaving Technology and Policy Together to Maintain Confidentiality». *Journal of
  Law, Medicine & Ethics* 25 (2-3): 98-110, <https://latanyasweeney.org/JLME.pdf>. La Group Insurance Commission (GIC)
  compra el seguro médico de los empleados del estado y tenía datos sin identificar de unas 135,000 personas
  (empleados y familias); dio una copia a un investigador; la mayoría de las ciudades vende su lista de votantes, que trae
  fecha de nacimiento, nombre y domicilio; la lista de Cambridge de 1997 tenía 54,805 votantes. Tabla 3 (unicidad en esa
  lista): solo con la fecha de nacimiento, 12 %; fecha y sexo, 29 %; fecha y código postal de 5 dígitos, 69 %; fecha y
  código postal completo, 97 % (53,033 votantes).
- `sweeney-2000`: Sweeney, L. (2000). «Simple Demographics Often Identify People Uniquely». Carnegie Mellon University,
  Data Privacy Working Paper 3, <https://dataprivacylab.org/projects/identifiability/paper1.pdf>. Sección 2.1: compró la
  lista de votantes de Cambridge por 20 dólares, en dos disquetes, con nombre, domicilio, código postal, fecha de
  nacimiento y sexo; en la lista había 2 valores de sexo, 5 códigos postales de cinco dígitos y fechas de nacimiento en un
  rango de 365 días por 100 años: 365,000 valores posibles para 54,805 votantes. Resumen: con el censo de 1990, 87 % de
  la población de EE. UU. (216 de 248 millones) probablemente única con código postal de 5 dígitos, sexo y fecha de
  nacimiento; 53 % con lugar (el cuerpo del texto da 58.4 %) y 18 % con condado.
- `k-anon-2002`: Sweeney, L. (2002). «k-anonymity: a model for protecting privacy». *International Journal of
  Uncertainty, Fuzziness and Knowledge-Based Systems* 10 (5): 557-570, copia en
  <https://www.cs.ubc.ca/~laks/cpsc504/kanonymity.pdf>. La GIC tenía datos de unas 135,000 personas con casi cien datos
  por atención; como se creían anónimos, dio una copia a investigadores y vendió otra a la industria. William Weld era el
  gobernador, vivía en Cambridge y su expediente estaba en los datos; en la lista, 6 personas tenían su fecha de
  nacimiento, 3 eran hombres y él era el único en su código postal de 5 dígitos. La lista se fecha en febrero de 1997 en
  las referencias.
- `golle-2006`: Golle, P. (2006). «Revisiting the Uniqueness of Simple Demographics in the US Population». WPES'06,
  Alexandria, Virginia, <https://crypto.stanford.edu/~pgolle/papers/census.html>: con el censo de 2000, 63 % de la
  población de EE. UU. única con sexo, código postal y fecha de nacimiento completa.
- `barth-jones-2012`: Barth-Jones, D. C. (julio de 2012). «The "Re-Identification" of Governor William Weld's Medical
  Information: A Critical Re-Examination of Health Data Identification Risks and Privacy Protections, Then and Now».
  Columbia University, copia en <https://fpf.org/wp-content/uploads/2025/05/DBJ_Weld_Re-Identification.pdf>: población
  estimada de Cambridge en 1996-97, 99,435; fuera de la lista de votantes, unas 44,630 (45 %); probabilidad estimada de
  que el cruce con el gobernador fuera correcto, 62 a 66 %.
- La vía «safe harbor» de HIPAA se cita en el caso desde la guía del Departamento de Salud de EE. UU.,
  <https://www.hhs.gov/hipaa/for-professionals/special-topics/de-identification/index.html> (fechas: solo el año;
  código postal: solo los tres primeros dígitos y solo si esa zona tiene más de 20,000 personas).

## Lo ilustrativo

`padron_ilustrativo.csv` y `registros_ilustrativos.csv` son inventados por `generar.py` con reglas fijas, para que los
ejercicios funcionen y se parezcan al caso real:

- El registro R-0417 reproduce los conteos que Sweeney (2002) publicó para el gobernador: 6 personas con su fecha de
  nacimiento, 3 del mismo sexo y 1 en su código postal (en el ejemplo es una mujer, para no recrear a la persona real).
- Los códigos postales son los cinco de Cambridge (02138 a 02142), pero las personas y las fechas son inventadas: nadie
  de la lista existe.
- Las demás reglas fijas del generador (cuántas personas deja cada registro con cada combinación de filtros) son las
  claves de los retos de la página: están en `valida()` de `generar.py` y, explicadas, solo en el documento privado del
  backend (`docs/casos-pagina/10-6-sweeney-gobernador-1997-privado.md`).

## Licencia

Las cifras son hechos tomados de artículos publicados, citados con su fuente; la transcripción (`cifras.csv`) y los datos
ilustrativos se publican como CC0. El encabezado redibujado del artículo de 1997 que usa la intro es una cita breve
(© 1997 American Society of Law, Medicine & Ethics).
