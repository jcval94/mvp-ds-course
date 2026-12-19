# Datos del caso 5.10 (E19) · Dos mediciones del mismo auto · reales

**Datos reales.** Lo que midieron en el laboratorio y en la carretera tres autos diésel certificados a la norma
Tier 2 Bin 5 de EE. UU. (informe de West Virginia University para el ICCT, 2014), cómo es la prueba de ciudad del
laboratorio (fueleconomy.gov) y lo que costó después (EPA, CARB, Departamento de Justicia de EE. UU. y el propio
fabricante). No hay nada simulado: el «asistente» del caso es una pieza didáctica con un error plantado y se avisa en la
página. Los autos se llaman A, B y C, como en el informe original; sus modelos solo aparecen en la revelación.

| Archivo | Contenido |
| --- | --- |
| `cifras.csv` | `id`, `valor`, `unidad`, `que` (qué es la cifra) y `fuente` (documento que la respalda) |

SHA-256 de `cifras.csv`: `2fc7bba44c57550a1d597d1290ca2afe2fa5a49e214cad5755221a8e0fac6e4d`
(debe coincidir con `dataset.sha256` en `casos/staging/volkswagen-diesel-2015.json`). `site/casos/5-10/datos.js` copia
`id`, `valor` y `unidad`; `harness/tests/test_caso_pagina.py` comprueba que coincidan.

## Procedencia (consultadas el 19 de diciembre de 2026)

- **WVU 2014:** Thompson, G. J., Carder, D. K., Besch, M. C., Thiruvengadam, A. y Kappanna, H. K., *In-Use Emissions
  Testing of Light-Duty Diesel Vehicles in the United States*, informe final de CAFEE, West Virginia University, para el
  ICCT, 15 de mayo de 2014, <https://theicct.org/wp-content/uploads/2021/06/WVU_LDDV_in-use_ICCT_Report_Final_may2014.pdf>
  (ficha: <https://theicct.org/publication/in-use-emissions-testing-of-light-duty-diesel-vehicles-in-the-u-s/>).
- **ICCT 2015:** declaración de prensa del 18 de septiembre de 2015, que dice qué modelos eran los autos A, B y C,
  <https://theicct.org/news/epas-notice-violation-clean-air-act-volkswagen-press-statement>.
- **fueleconomy.gov:** *Detailed Test Information* (EPA y Departamento de Energía de EE. UU.),
  <https://fueleconomy.gov/Feg/fe_test_schedules.shtml>; las curvas de velocidad de cada ciclo se publican en
  <https://epa.gov/vehicle-and-fuel-emissions-testing/dynamometer-drive-schedules>.
- **EPA 2015:** testimonio de Christopher Grundler y Phillip Brooks ante el Congreso, 8 de octubre de 2015,
  <https://www.epa.gov/sites/production/files/2015-10/documents/epa-grundler-brooks-testimony-_oct_8_hec_oversight_hearing_-vw.pdf>;
  página del caso: <https://epa.gov/vw/learn-about-volkswagen-violations>.
- **CARB 2015:** comunicado del 18 de septiembre de 2015,
  <https://ww2.arb.ca.gov/news/epa-california-notify-volkswagen-clean-air-act-violations>.
- **Volkswagen AG 2015:** comunicado ad hoc del 22 de septiembre de 2015,
  <https://www.globenewswire.com/news-release/2015/09/22/769954/0/en/DGAP-Adhoc-VOLKSWAGEN-AG-Volkswagen-AG-has-issued-the-following-information.html>.
- **DOJ 2016:** comunicado del 28 de junio de 2016,
  <https://www.justice.gov/opa/pr/volkswagen-spend-147-billion-settle-allegations-cheating-emissions-tests-and-deceiving>.
- **DOJ 2017:** comunicado del 11 de enero de 2017,
  <https://www.justice.gov/opa/pr/volkswagen-ag-agrees-plead-guilty-and-pay-43-billion-criminal-and-civil-penalties-six>,
  y el acuerdo de culpabilidad con su anexo 2 (hechos), caso 16-CR-20394, Distrito Este de Michigan,
  <https://www.justice.gov/opa/press-release/file/924436/dl>.

## Notas

- **Unidades:** el límite está en gramos por milla (0.07 g/mi); las mediciones del informe, en gramos por kilómetro. El
  curso usa 0.043 g/km (0.07 ÷ 1.609344 = 0.0435). El informe escribe «0.04 g/km» al redondear.
- **Rangos:** «15 a 35» y «5 a 20 veces la norma» son los rangos del resumen del informe sobre las cinco rutas; la tabla
  4.3 con el promedio de cada ruta no se pudo leer en esta sesión, así que el caso no da cifras por ruta.
- **El auto C:** el resumen dice que quedó «en la norma o debajo» y que solo la superó en la ruta rural de subidas y
  bajadas, por un factor de ~10. No se probó en el laboratorio.
- **Laboratorio contra carretera:** la prueba de laboratorio incluye un arranque en frío; la universidad midió en carretera
  con el motor y el sistema de escape ya calientes (resumen del informe).
- **Cuántos autos:** el testimonio de la EPA y el comunicado de CARB dicen «roughly 482,000»; la copia archivada del
  comunicado de la EPA dice «roughly 499,000». El caso usa 482,000 (el testimonio, firmado por la EPA) y lo anota.
- **Cuántas veces:** el aviso y los acuerdos dicen «hasta 40 veces»; el informe de 2014, de 15 a 35 (auto A) y de 5 a
  20 (auto B) según la ruta; el anexo 2 del acuerdo de culpabilidad dice «a veces 35 veces».
- **Licencia:** cifras de documentos públicos, citadas con su fuente. Este CSV es una transcripción del curso.
