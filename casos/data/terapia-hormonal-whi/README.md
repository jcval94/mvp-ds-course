# Datos del caso 6.2 · La terapia hormonal en la menopausia · reales

**Datos reales.** Cifras publicadas de dos estudios sobre estrógeno con progestina después de la menopausia y del
reanálisis que comparó a quienes empezaban la terapia con quienes no. Son cifras resumidas (medias, porcentajes, razones
de riesgo y conteos de eventos), no datos individuales. No hay nada simulado ni reconstruido.

| Archivo | Contenido |
| --- | --- |
| `estudios.csv` | Una fila por estudio: diseño, mujeres, comparación, desenlace coronario, medida (`RR ajustado` o `HR`), valor e intervalo de confianza del 95 % |
| `grupos.csv` | Quién estaba en cada grupo, rasgo por rasgo: `estudio` (`nhs` o `whi`), `rasgo`, `unidad`, `con_terapia`, `sin_terapia` |
| `whi_desenlaces.csv` | Ensayo WHI (estrógeno con progestina frente a placebo): eventos por grupo, porcentaje anual, HR con IC 95 % y diferencia por cada 10,000 mujeres al año |

SHA-256 de `grupos.csv`: `b2f09b1393376031d926876185691f89468121799076c63d7972d39f82e3db3a`
(debe coincidir con `dataset.sha256` en `casos/staging/terapia-hormonal-whi.json`).

`site/casos/6-2/datos.js` es una copia de los tres archivos; si cambias uno, cambia el otro.

## Procedencia

- **`estudios.csv`, fila `nhs_1996`:** F. Grodstein et al., «Postmenopausal Estrogen and Progestin Use and the Risk of
  Cardiovascular Disease», *N Engl J Med* 1996;335(7):453–461 (15 ago 1996), DOI 10.1056/NEJM199608153350701. Resumen
  consultado en <https://scilit.com/publications/1d6c5a2792782e9c38f2125230cdddab> y
  <https://profiles.wustl.edu/en/publications/postmenopausal-estrogen-and-progestin-use-and-the-risk-of-cardiov/>:
  59,337 enfermeras de 30 a 55 años al inicio, hasta 16 años de seguimiento; estrógeno con progestina frente a no
  usuarias, riesgo relativo ajustado (multivariado) de enfermedad coronaria mayor 0.39 (IC 95 %: 0.19 a 0.78).
- **`estudios.csv`, fila `whi_2002`, y `whi_desenlaces.csv`:** Writing Group for the Women's Health Initiative
  Investigators, «Risks and Benefits of Estrogen Plus Progestin in Healthy Postmenopausal Women», *JAMA*
  2002;288(3):321–333 (PubMed 12117397), tablas 2 y 3 y resumen. Leído en la copia en PDF del curso de J. Hanley (McGill):
  <https://jhanley.biostat.mcgill.ca/c609/material/hrtJama2002.pdf>. 16,608 mujeres de 50 a 79 años con útero; 8,506
  con terapia y 8,102 con placebo; seguimiento medio de 5.2 años. Las diferencias por cada 10,000 mujeres al año son las
  del resumen del artículo; los porcentajes anuales de cáncer colorrectal y de fractura de cadera se dejaron vacíos
  porque no se transcribieron.
- **`grupos.csv`, filas `whi`:** misma fuente, tabla 1 (características al inicio): edad media, fumadoras actuales,
  hipertensión tratada o presión de 140/90 o más, diabetes tratada e índice de masa corporal de 30 o más.
- **`grupos.csv`, filas `nhs`:** M. A. Hernán et al., «Observational Studies Analyzed Like Randomized Experiments: An
  Application to Postmenopausal Hormone Therapy and Coronary Heart Disease», *Epidemiology* 2008;19(6):766–779,
  tabla 2, <https://pmc.ncbi.nlm.nih.gov/articles/PMC3731075/>. Compara a las enfermeras que **empezaban** estrógeno con
  progestina (7,258) con las que no la empezaban (141,002) en cada ciclo de cuestionario entre 1982 y 2000. Una misma
  mujer puede contar en varios ciclos, así que los totales son registros, no mujeres distintas (inferencia de los
  números; el artículo menciona 34,575 mujeres elegibles). Edad en años (media); lo demás, porcentajes: fumadoras
  actuales, presión alta, diabetes e IMC de 30 o más.
- **Fecha de consulta:** 17 de diciembre de 2026.

## Lo que hay que saber al usarlos

- Los rasgos se comparan **dentro de cada estudio** (con terapia frente a sin terapia), no de un estudio al otro: las
  definiciones no son idénticas (por ejemplo, «presión alta» en el NHS es lo que reportaban las enfermeras; en el WHI es
  hipertensión tratada o presión de 140/90 o más) y las mujeres del WHI eran mayores.
- La fila `nhs_1996` (RR 0.39) y las filas `nhs` de `grupos.csv` vienen de artículos distintos sobre la misma cohorte:
  el de 1996 compara usuarias con no usuarias; el reanálisis de 2008, a quienes empiezan con quienes no empiezan.
- En la página, el reto del ensayo pide los eventos coronarios por cada 1,000 mujeres del grupo con terapia en todo el
  seguimiento; el resultado no está escrito en ningún archivo público.

## Licencia

Cifras de artículos científicos (hechos, sin la expresión del artículo), transcritas por The Agentic Data Scientist;
la transcripción se publica con CC0. Citar las fuentes de arriba al usarlas.
