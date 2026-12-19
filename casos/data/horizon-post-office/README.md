# Datos del caso 6.11 · Horizon: cuando el sistema acusó a cientos (Reino Unido) · reales, con partes ilustrativas

Caso de «el costo del error» de la clase 13 (E56 del temario). **Cifras reales** con su fuente por fila y **registros
reconstruidos** del día de Dalmellington (octubre de 2015) para el ejercicio de la página: el monto de la bolsa, que el
sistema lo registró cuatro veces y el déficit de 24,000 libras son reales; las referencias, las operaciones con clientes y
el efectivo al abrir y al cierre son ilustrativos. Las bolsas del mes de la sección del asistente son **inventadas**. Todo
lo ilustrativo se avisa en la pantalla donde aparece.

| Archivo | Tipo | Contenido |
| --- | --- | --- |
| `cifras.csv` | Real | Cifras sueltas, cada una con su fuente: la bolsa de Dalmellington, las bolsas duplicadas que contó Fujitsu, las condenas anuladas y el volumen 1 del informe de la investigación pública |
| `dia_sistema.csv` | Reconstruido | Lo que registró el sistema en el servicio de extensión ese día: cuatro remesas de 8,000 con la misma bolsa (reales) y cuatro operaciones con clientes (ilustrativas) |
| `dia_persona.csv` | Reconstruido | Los comprobantes que guarda la persona: la hoja de la remesa (8,000, real) y las mismas cuatro operaciones (ilustrativas) |
| `caja_dia.csv` | **Ilustrativo** | Efectivo al abrir (650) y contado al cierre (8,351), que cuadra con los comprobantes de la persona |
| `remesas_ilustrativas.csv` | **Ilustrativo** | Doce bolsas de un mes entre otra sucursal principal y su extensión; en la extensión, la bolsa 5107 aparece dos veces |

SHA-256 de `cifras.csv`: `44a91ee547c9ffb7af7459c47274fd74078e91a01af658f6ba87cf82894aa64d` (debe coincidir con
`dataset.sha256` en `casos/staging/horizon-post-office.json`).

`site/casos/6-11/datos.js` es una copia de los cinco archivos; si cambias uno, cambia el otro.

## Procedencia

- **Fujitsu, «Duplicate Remittances»** (Gareth Jenkins, 19 nov 2015), documento FUJ00085882 publicado por la Post Office
  Horizon IT Inquiry: <https://www.postofficehorizoninquiry.org.uk/evidence/fuj00085882-report-gareth-jenkins-duplicate-remittances>.
  La bolsa de 8,000 libras, que el sistema repitió tres veces la entrada (32,000 en total), el déficit de 24,000, la búsqueda
  de varias remesas con el mismo número de bolsa y que esos números debían ser únicos.
- **Fujitsu, correo del 11 jul 2016**, FUJ00085967:
  <https://www.postofficehorizoninquiry.org.uk/evidence/fuj00085967-email-trail-newsome-pete-bansal-steve-bra01-bell-gavin-cc-dunford-carol>.
  Las 112 ocurrencias de bolsas duplicadas en cinco años de Horizon Online y las 63 de 2010.
- **Bates and Others v Post Office Ltd (No 6) «Horizon Issues»** [2019] EWHC 3408 (QB), 16 dic 2019, apéndice 2:
  <https://www.judiciary.uk/wp-content/uploads/2019/12/bates-v-post-office-appendix-2.pdf> (29 elementos numerados).
- **Hamilton & Others v Post Office Ltd** [2021] EWCA Crim 577, resumen del 23 abr 2021:
  <https://www.judiciary.uk/wp-content/uploads/2022/07/Hamilton-Others-v-Post-Office-summary-230421.pdf> (42 y 39).
- **Ministerio de Justicia**, seguimiento de la ley de 2024, 24 sep 2026 (datos al 15 sep 2026):
  <https://www.gov.uk/government/publications/post-office-horizon-system-offences-act-2024-quashed-convictions-management-information/quashed-convictions-management-information-24-september-2026>
  (611 personas, 2,229 condenas y 101 personas con condenas ya anuladas por los tribunales). Open Government Licence v3.0.
- **Post Office Horizon IT Inquiry**, informe final, volumen 1 (HC 1119, 8 jul 2025), párr. 3.11 y 3.12:
  <https://www.postofficehorizoninquiry.org.uk/volume-1-post-office-horizon-it-inquirys-final-report> (13 y 59).

## Licencia

Las cifras vienen de documentos públicos citados arriba; las de GOV.UK se publican con la Open Government Licence v3.0. La
transcripción y las partes ilustrativas de esta carpeta: CC0.
