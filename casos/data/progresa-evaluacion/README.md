# Datos del caso 5.7 (S06) · Progresa: quién entra primero · cifras reales y comunidades ilustrativas

Dos archivos de naturaleza distinta. El caso lo dice en pantalla en cada sección donde aparecen.

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `cifras.csv` | **Cifras reales publicadas** de la evaluación de Progresa (1997-2000): comunidades, reparto, espera, paso a secundaria antes del programa y las diferencias entre los dos grupos que publicó T. Paul Schultz (2001), con su fuente por fila | Datos factuales citados de informes y artículos (ver fuentes); la tabla se ofrece bajo CC0 1.0 |
| `comunidades_ilustrativas.csv` | **506 comunidades simuladas** (marginación inventada de 0 a 100 y paso a secundaria antes del programa). **No son las comunidades de la evaluación** | CC0 1.0 (creación propia) |
| `generar.py` | Script determinista (semilla 1997, solo biblioteca estándar) que produce `comunidades_ilustrativas.csv` | CC0 1.0 |

SHA-256 de `cifras.csv`: `68808f22b97eb9f069b94434503f6e3d911983908757fcae3da473ef7c1db810`.
SHA-256 de `comunidades_ilustrativas.csv`: `7179dc724590932d1942065483e8c3806ffb7ca0fdfdf6a846cd92d57a95a582`
(debe coincidir con `dataset.sha256` en `casos/staging/progresa-evaluacion.json`).

## Por qué las comunidades son ilustrativas

Los microdatos de la evaluación (encuestas ENCASEH 1997 y ENCEL 1998-1999) existen, pero no se encontró una copia con
licencia abierta que el sitio pueda publicar: el depósito de la UK Data Service que los usa
(<https://reshare.ukdataservice.ac.uk/852305/>) da acceso abierto (CC BY 4.0) solo al cuestionario; los datos son para
usuarios registrados con la licencia de usuario final de la UK Data Service. Este entorno tampoco llega a los
repositorios de IFPRI para bajar archivos. Por eso el sorteo del caso se practica con comunidades simuladas.

Qué conservan del caso real: 506 comunidades, el reparto de 320 que entran primero y 186 que esperan, y un paso a
secundaria promedio cercano al real antes del programa (58.1 en la simulación; 57.7 de cada 100 en Schultz, 2001,
tabla 2). Qué es inventado: el índice de marginación (escala de 0 a 100 hecha para el ejercicio), la relación entre
marginación y paso a secundaria (supuesta: las más marginadas, más abajo) y la dispersión entre comunidades.

## Procedencia de las cifras reales

| Cifra | Fuente | Qué tan firme |
| --- | --- | --- |
| 506 comunidades en siete estados, 320 y 186, unos 24,000 hogares, transferencias a las madres ligadas a la escuela y a la clínica, 2.6 millones de familias a fines de 1999 | Skoufias, E. (2005). *PROGRESA and its impacts on the welfare of rural households in Mexico*. IFPRI Research Report 139 (<https://ageconsearch.umn.edu/record/37891/files/rr139.pdf>) | Publicada |
| Asignación al azar por localidad con probabilidad de 60 % y 40 %; igualdad de los grupos a nivel de localidad; diferencias significativas en algunas variables a nivel de hogar | Behrman, J. R. y Todd, P. E. «Aleatoriedad en las muestras experimentales del Programa de Educación, Salud y Alimentación (Progresa)», IFPRI (<https://cgspace.cgiar.org/server/api/core/bitstreams/40d1913a-87e7-40a0-b4c7-55d8538ada72/content>) | Publicada; el texto consultado no trae fecha (las citas la ubican en 1999) |
| Asignación al azar de 506 comunidades; 320 tratadas | Coady, D. y Parker, S. (2002). IFPRI FCND Discussion Paper 127 (<https://ageconsearch.umn.edu/record/16406/files/fc020127.pdf>) | Publicada |
| El grupo de comparación recibió el programa 18 meses después | J-PAL, resumen del estudio de Gertler, Martínez y Rubio-Codina (<https://www.povertyactionlab.org/es/evaluation/invirtiendo-en-transferencias-monetarias-para-mejorar-la-calidad-de-vida-en-el-largo>) | Resumen secundario; Skoufias (2005) dice «hacia diciembre de 1999» y Parker y Vogl (2018), «en 2000» |
| Paso a secundaria antes del programa (0.577) y diferencias entre grupos de la fila «terminaron sexto» de la tabla 3, antes y después, por sexo; 495 localidades (314 y 181); 0.66 años más de escolaridad | Schultz, T. P. (2001). *School Subsidies for the Poor: Evaluating the Mexican Progresa Poverty Program*. Yale Economic Growth Center Discussion Paper 834 (<http://www.econ.yale.edu/growth_pdf/cdp834.pdf>); versión publicada en *Journal of Development Economics* 74(1): 199-250 (2004) | Publicada (documento de trabajo). No se cotejó contra la versión de la revista |
| Seis millones de familias en su máxima cobertura, más de 60 países con programas parecidos, fin del programa en 2019 | Parker, S. W. y Vogl, T. (2018). NBER Working Paper 24303 (<https://www.nber.org/system/files/working_papers/w24303/w24303.pdf>) | Publicada |

Las diferencias de la tabla 3 de Schultz son proporciones (por ejemplo, .111); aquí se escriben en puntos porcentuales
(11.1). La diferencia de las diferencias no se copia: es lo que el alumno calcula en el caso.
