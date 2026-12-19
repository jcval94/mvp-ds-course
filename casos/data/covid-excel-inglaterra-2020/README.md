# Datos del caso 13.3 · Los casos de COVID que no llegaron (Inglaterra, 2020) · reales, con una parte ilustrativa

**Datos reales** en tres archivos (cifras oficiales publicadas y límites documentados por Microsoft) y **un archivo
ilustrativo** (`archivos_ilustrativos.csv`) para los ejercicios de la página. El ilustrativo se avisa en la sección del
caso donde aparece.

| Archivo | Tipo | Contenido |
| --- | --- | --- |
| `casos_no_reportados.csv` | Real | Casos positivos que no entraron a las cifras diarias, por día de registro y día en que debieron publicarse (25 sep a 2 oct de 2020). Suman 15,841 |
| `rastreo_semanal.csv` | Real | Inglaterra, por semana: personas con positivo por primera vez, personas que pasaron al sistema de rastreo de contactos y personas alcanzadas por el rastreo |
| `limites_formato.csv` | Real | Filas por hoja de cálculo en los formatos `.xls` (Excel 97-2003) y `.xlsx` |
| `archivos_ilustrativos.csv` | **Ilustrativo** | Cinco laboratorios inventados (A a E): registros en el archivo que mandan y registros que quedaron cargados en una noche |

SHA-256 de `casos_no_reportados.csv`: `61d9457644d7fcf6efe14168ad4ce22c5d56c48317b017b2fef3569546a4788e`
(debe coincidir con `dataset.sha256` en `casos/staging/covid-excel-inglaterra-2020.json`).

`site/casos/13-3/datos.js` es una copia de los cuatro archivos; si cambias uno, cambia el otro (lo comprueba la prueba del
caso en `harness/tests/test_caso_pagina.py`, una vez que se integra).

## Procedencia

- **`casos_no_reportados.csv`:** Public Health England, «PHE statement on delayed reporting of COVID-19 cases», GOV.UK,
  publicado el 4 de octubre de 2020 y actualizado el 5 de octubre de 2020,
  <https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases>. Tabla de casos no incluidos
  por fecha de registro y fecha de reporte esperada (pruebas del Pillar 2). Transcrita tal cual; la suma da 15,841, la
  cifra del comunicado, y las tres últimas filas suman 11,968 («más del 75 %», según el comunicado).
- **`rastreo_semanal.csv`:** Department of Health and Social Care, «Weekly statistics for NHS Test and Trace (England) and
  coronavirus testing (UK): 24 September to 30 September», GOV.UK, publicado el 8 de octubre de 2020,
  <https://www.gov.uk/government/publications/nhs-test-and-trace-england-and-coronavirus-testing-uk-statistics-24-september-to-30-september-2020/weekly-statistics-for-nhs-test-and-trace-england-and-coronavirus-testing-uk-24-september-to-30-september>.
  Las dos semanas salen del **mismo informe** (resumen, tabla 2 y tabla 1 del anexo): 32,932 y 51,475 positivos por
  primera vez; 29,037 y 34,494 transferidos al sistema de rastreo; 21,675 y 25,531 alcanzados. Los informes posteriores
  revisaron algunas cifras (el de 1 a 7 de octubre da 54,775 positivos para la semana del 24 al 30 de septiembre); el
  caso usa las del informe del 8 de octubre para no mezclar versiones. Ese informe dice que unos 11,000 positivos que
  debieron entrar al rastreo esa semana no entraron hasta la siguiente.
- **`limites_formato.csv`:** Microsoft, «What to do if a data set is too large for the Excel grid»
  (<https://support.microsoft.com/en-us/office/what-to-do-if-a-data-set-is-too-large-for-the-excel-grid-976e6a34-9756-48f4-828c-ca80b3d0e15c>):
  65,536 filas por hoja en `.xls` y 1,048,576 en `.xlsx`. Confirmado en «Excel specifications and limits»
  (<https://support.microsoft.com/en-us/excel/excel-specifications-and-limits>) y, para Excel 2003, en
  <https://learn.microsoft.com/en-us/sql/reporting-services/report-builder/work-around-the-excel-2003-row-limitation?view=sql-server-ver16>.
- **`archivos_ilustrativos.csv`:** inventado para el ejercicio. Los tamaños reales de los archivos de cada laboratorio no
  son públicos. Solo conserva del caso real el mecanismo: un archivo con más filas que una hoja `.xls` se corta sin que
  la suma de lo cargado lo delate.

## Licencia

Las dos tablas oficiales vienen de GOV.UK, cuyo pie de página dice «All content is available under the Open Government
Licence v3.0, except where otherwise stated»; se citan con su fuente. Los límites de filas son hechos técnicos. La
transcripción y el archivo ilustrativo se publican como CC0.
