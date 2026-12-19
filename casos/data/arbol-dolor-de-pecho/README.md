# Datos del caso 8.1 · El árbol del dolor de pecho · pacientes reales (anónimos)

**Datos reales.** Son los 303 pacientes de la base de Cleveland del conjunto «Heart Disease» del UCI Machine Learning
Repository. A todos se les hizo un cateterismo (angiografía coronaria); el resultado dice si alguna arteria del corazón
estaba estrechada en más de la mitad de su diámetro. La UCI dice que los nombres y números de seguridad social se quitaron
y se reemplazaron por valores ficticios; este archivo no trae ni esos campos.

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `pacientes.csv` | Los 303 pacientes: `paciente` (número de fila del archivo original, 1 a 303), `edad` (años), `sexo` (hombre, mujer), `dolor` (`angina_tipica`, `angina_atipica`, `no_anginoso`, `asintomatico`), `presion` (presión arterial en reposo, mm Hg), `colesterol` (mg/dl), `azucar_alta` (glucosa en ayunas mayor de 120 mg/dl: si, no), `fc_max` (frecuencia cardiaca máxima alcanzada), `angina_esfuerzo` (angina inducida por ejercicio: si, no), `arteria_estrechada` (diagnóstico por angiografía: si, no) y `grupo` (`abierto` o `sellado`) | CC BY 4.0 |
| `convertir.py` | El script que hizo `pacientes.csv` a partir de la copia de Rdatasets | CC0 1.0 (creación propia) |

SHA-256 de `pacientes.csv`: `ccc3580220bf93efea35e23824d2200c27c93ca8b6d5ce03aebd63014fedfd06`
(debe coincidir con `dataset.sha256` en `casos/staging/arbol-dolor-de-pecho.json`).

## Fuente y licencia

- **Conjunto:** Janosi, A., Steinbrunn, W., Pfisterer, M. y Detrano, R. (1989). *Heart Disease* [conjunto de datos]. UCI
  Machine Learning Repository. <https://doi.org/10.24432/C52P4X>. Página: <https://archive.ics.uci.edu/dataset/45/heart-disease>.
  **Licencia: Creative Commons Attribution 4.0 International (CC BY 4.0)**, según esa página (consultada el 19 dic 2026).
- **Artículo de presentación:** Detrano, R. et al. (1989). «International application of a new probability algorithm for
  the diagnosis of coronary artery disease». *American Journal of Cardiology* 64(5): 304-310.
  <https://doi.org/10.1016/0002-9149(89)90524-9>.
- **Copia leída:** el entorno de trabajo no pudo descargar el archivo de la UCI (su sitio rechazó la conexión directa). Se
  usó la copia de Rdatasets: paquete CardioDataSets, conjunto `heartdisease_tbl_df` (303 pacientes, 9 variables; su
  documentación dice que viene del paquete cheese 0.1.2, tomado de la UCI, y que el contenido no se modificó):
  <https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/CardioDataSets/heartdisease_tbl_df.csv>
  (SHA-256 de la copia leída el 19 dic 2026: `b560d33839292b05147b4bad78ab3095e9c111797136ef025a44f822ab8c735b`).
  Conteos de la copia: 164 pacientes sin enfermedad y 139 con ella; 206 hombres y 97 mujeres.
- **Cotejo de la revisión independiente (19 dic 2026):** la UCI siguió sin descargar desde el entorno. Se leyó la copia
  ARFF del archivo procesado de Cleveland en mldata (TU Berlín, instantánea de la UCI del 11 ene 2007):
  <https://mldata-static.ml.tu-berlin.de/repository/data/download/arff/uci-20070111-cleveland/index.html>. Su distribución
  de clases (164 sin enfermedad; 55, 36, 35 y 13 con grados 1 a 4) coincide, y las filas 1, 2, 9, 10, 92, 153, 176, 246,
  300 y 303 coinciden en las 9 variables. Además, `convertir.py` sobre la copia de Rdatasets (mismo SHA-256 de arriba)
  reproduce `pacientes.csv` byte por byte. No se cotejaron las 303 filas.

## Qué se cambió (atribución CC BY 4.0)

- Nombres de columnas y etiquetas al español; ningún valor numérico se tocó.
- Columna nueva `grupo`: 100 pacientes van al **sobre sellado** y 203 quedan **abiertos**, con un sorteo fijo
  (`random.Random(1984).shuffle` sobre los números de fila; 1984 es el año del libro de Breiman y colegas). La página del
  caso (`site/casos/8-1/datos.js`) muestra solo los 203 abiertos; el cuaderno del caso abre el sobre.
- No se usan las otras variables del archivo procesado de Cleveland (por ejemplo, la depresión del segmento ST o el número
  de vasos vistos en la fluoroscopia): la copia de Rdatasets no las trae.

## Cuidado al usarlos

- No es consejo médico. Son pacientes enviados a un cateterismo, no la población general: una proporción de esta muestra
  no se puede llevar a otras personas.
- El archivo no dice por qué se mandó a cada paciente al estudio ni en qué años. Que quienes llegaron «sin dolor de pecho»
  (asintomáticos) tengan más arterias estrechadas es un hecho de esta muestra; su causa no está documentada aquí.
- La variable de dolor conserva las cuatro categorías de la copia leída (Typical angina, Atypical angina, Non-anginal
  pain y Asymptomatic), traducidas.
