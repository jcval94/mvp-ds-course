# Datos del caso 5.8 (E15) · «Scared Straight» y las visitas a la prisión · cifras reales publicadas

Tres tablas pequeñas con **cifras reales publicadas**. No hay datos simulados ni datos de personas: son conteos y
porcentajes agregados que imprimen los estudios. Consultadas el 19 dic 2026.

| Archivo | Qué es | Fuente |
| --- | --- | --- |
| `estudios.csv` | Los siete ensayos que sortearon (o intentaron sortear) quién iba a una visita a la prisión y quién no, con lo que contó cada uno y el porcentaje de cada grupo con un delito nuevo en el primer seguimiento | Petrosino, Turpin-Petrosino, Hollis-Peel y Lavenberg (2013), *Campbell Systematic Reviews* 2013:5, DOI 10.4073/csr.2013.5 (sección de resultados por estudio) |
| `nueva_jersey.csv` | El estudio de Rahway: 46 jóvenes que fueron a la visita y 35 que no, cuántos tuvieron un delito nuevo registrado en al menos seis meses y cuántos no tenían antecedentes | Finckenauer, J. O. (1979), *Juvenile Awareness Project: Evaluation Report No. 2*, 18 de abril de 1979, NCJ 58618 |
| `costos_wsipp.csv` | Estimación de costos y beneficios por participante (dólares de 2023), por quién los recibe | Washington State Institute for Public Policy, «Juvenile awareness programs (such as Scared Straight)», benefit-cost, métodos de dic 2024 (programa archivado en jun 2026) |

Enlaces:

- Petrosino et al. (2013): <https://publikationen.uni-tuebingen.de/xmlui/bitstream/10900/64695/1/Petrosino_Scared_Straight_Update.pdf>
  (registro en PubMed: <https://pubmed.ncbi.nlm.nih.gov/23862186/>).
- Finckenauer (1979): <https://www.ncjrs.gov/pdffiles1/Digitization/58618NCJRS.pdf>
- WSIPP: <https://wsipp.wa.gov/BenefitCost/Program/114>

## Cómo leer cada tabla

- `pct_fueron` y `pct_no_fueron`: porcentaje del grupo con el resultado de la columna `que_se_conto` en el primer
  seguimiento, tal como lo da la revisión (redondeado a enteros, salvo Nueva Jersey, que viene de Finckenauer: 19 de 46 y
  4 de 35). Las medidas no son iguales entre estudios: por eso la tabla dice qué contó cada uno.
- Michigan 1979 (JOLT) no reporta porcentajes: da el promedio de delitos por joven (0.69 contra 0.47).
- Texas tuvo cuatro grupos; la fila usa la visita sola contra el grupo sin programa (36 % contra 28 %), que es la
  comparación que reproduce la razón de momios de la revisión (1.476). Los otros dos grupos van en `nota`.
- Nueva Jersey: el informe de 1979 dice que la asignación «no fue puramente al azar en todas las agencias». La revisión lo
  incluye y hace un análisis sin él.
- `costos_wsipp.csv`: valores negativos son daños esperados (beneficios perdidos). «Otras personas» son quienes no son ni el
  participante ni los contribuyentes; en el renglón de delitos, sobre todo quienes los sufren. Es una estimación de un
  modelo: WSIPP da 4 % de probabilidad de que los beneficios superen los costos.

## Licencia

Datos factuales citados de publicaciones (ver fuentes). Las tablas, tal como están aquí, se ofrecen bajo CC0 1.0.

SHA-256 de `estudios.csv`: ver `dataset.sha256` en `casos/staging/scared-straight.json`.
