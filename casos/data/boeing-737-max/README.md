# Datos del caso 10.8 · Boeing 737 MAX: un solo sensor · reales

Caso de «el costo del error» de la clase 22 (E61 del temario; el ID 10.8 es provisional). **Todo es real**: cifras sueltas
y un registro de decisiones, cada fila con su fuente. No hay datos simulados.

| Archivo | Tipo | Contenido |
| --- | --- | --- |
| `cifras.csv` | Real | Cifras sueltas, cada una con su fuente y la página o el hallazgo donde aparece |
| `cadena.csv` | Real (transcripción) | Ocho decisiones sobre el MCAS y el 737-8, de 2012 a 2018: cuándo, qué se decidió, quién lo decidió o lo supo y si llegó a la FAA, con su fuente. Es una transcripción en español de lo que dicen los informes, no una cita textual |

SHA-256 de `cifras.csv`: `3f9feb4308a4832e92707b3464f2a4a522802c7db0281b066867ca048e25ac00` (debe coincidir con
`dataset.sha256` en `casos/staging/boeing-737-max.json`).

`site/casos/10-8/datos.js` es una copia de los dos archivos; si cambias uno, cambia el otro
(`harness/tests/test_caso_pagina.py` lo comprueba).

## Procedencia

- **Comité de Transporte e Infraestructura de la Cámara de Representantes de EE. UU.**, *Final Committee Report: The Design,
  Development & Certification of the Boeing 737 MAX* (septiembre de 2020):
  <https://democrats-transportation.house.gov/imo/media/doc/final_boeing_737_max_report.pdf>. Muertes (pp. 5-6), certificado
  del 8 mar 2017 (p. 5), representantes autorizados (pp. 14-16, 25), simulador de 2012 y guía de 4 segundos (pp. 14, 24),
  la pregunta de 2015 y el cambio de marzo de 2016 (p. 20), la alerta de desacuerdo (pp. 22-23), la encuesta de 2016 (p. 15).
- **Joint Authorities Technical Review (JATR)**, *Boeing 737 MAX Flight Control System: Observations, Findings, and
  Recommendations* (11 oct 2019), presidida por Christopher A. Hart, con la FAA, la NASA y nueve autoridades de otros países:
  <https://www.faa.gov/sites/faa.gov/files/2021-08/Final_JATR_Submittal_to_FAA_Oct_2019.pdf>. Hallazgos F5.1-A (documentos
  de seguridad del MCAS retenidos y después delegados), O5.1-A (40 % de los planes), O5.2-B y F5.2-A (1,500, 45 y 24).
- **Komite Nasional Keselamatan Transportasi (KNKT), Indonesia**, informe final KNKT.18.10.35.04 sobre PK-LQP (Lion Air 610),
  octubre de 2019. Leído en una copia del informe oficial:
  <https://asianaviation.com/wp-content/uploads/2018-035-PK-LQP-Final-Report.pdf>. Sinopsis (sesgo de 21° no detectado en la
  prueba de instalación), sección 1.2 (189 personas), sección 1.6.5 (dos sensores; el MCAS usa el de la computadora al
  mando) y la alerta ligada a un indicador opcional.
- **Aircraft Accident Investigation Bureau (AIB) de Etiopía**, informe AI-01/19 sobre ET-AVJ (Ethiopian 302), publicado el
  23 dic 2022, servido por el BEA de Francia:
  <https://bea.aero/fileadmin/user_upload/ET_302__B737-8MAX_ACCIDENT_FINAL_REPORT.pdf> (157 personas).
- **FAA**, directiva de emergencia AD 2018-23-51 (7 nov 2018), publicada como regla final en el Federal Register el 6 dic 2018:
  <https://www.govinfo.gov/content/pkg/FR-2018-12-06/html/2018-26365.htm> (45 aviones de EE. UU.).
- **FAA**, *Summary of the FAA's Review of the Boeing 737 MAX* (18 nov 2020):
  <https://www.faa.gov/sites/faa.gov/files/2022-08/737_RTS_Summary.pdf>. La prohibición del 13 mar 2019 (p. 7), el MCAS nuevo
  (pp. 10, 24) y que la FAA retuvo todas las aprobaciones de los cambios del MCAS (pp. 5, 12).

## Licencia

El informe de la Cámara, la directiva y el resumen de la FAA son obras del gobierno federal de EE. UU. (dominio público,
17 U.S.C. § 105). De la JATR y de los informes del KNKT y del AIB de Etiopía solo se toman cifras y hechos, citados. La transcripción en español de esta carpeta: CC0.
