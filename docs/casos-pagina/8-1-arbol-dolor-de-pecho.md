# Caso 8.1 · «El árbol del dolor de pecho» · caso mixto: página y cuaderno corto

**Estado:** construido el 19 dic 2026 como propuesta para el autor (sitio: `site/casos/8-1/`). Caso **mixto**
(`docs/PAGINA_O_COLAB.md`, reglas 2d y 2e: el primer modelo del curso): la página lleva intro, expediente, apuesta, las
fichas y las tres preguntas armadas a mano, y termina con una sola estafeta de ida a un cuaderno corto de Colab (~20 min)
que se genera en el backend. Lo privado (claves de los retos, rúbricas, plan docente, el cuaderno y el bloque de
`casos/caso_8_1.py`) vive en `docs/casos-pagina/8-1-arbol-dolor-de-pecho-privado.md` de `agentic-ds-backen`. Aquí no hay
respuestas ni rúbricas.

- **Id:** 8.1 (temario). Carpeta `site/casos/8-1/`. En el backend, `MODULO = 7` y `MODULO_CATALOGO = 8`.
- **Ficha:** `casos/staging/arbol-dolor-de-pecho.json` (estado `candidate`; falta la revisión independiente).
- **Datos reales y anónimos:** `casos/data/arbol-dolor-de-pecho/` (303 pacientes de la base de Cleveland del conjunto
  Heart Disease de la UCI, CC BY 4.0, con su atribución y los cambios hechos). La página trae las 203 fichas abiertas
  (`datos.js`); las 100 del sobre sellado se abren en el cuaderno. La unidad de cardiología con su lista de espera es una
  situación de práctica, y se avisa al abrir el expediente.
- **Clase:** 14 (sáb 10 abr 2027, Módulo 7 «¿Hace falta un modelo?»), caso principal, ancla del Nivel 6. El otro caso de la
  clase, E23 (`mide`), trabaja la etiqueta: este no la toca.
- **Hábito:** `simple` (¿alcanza con algo simple?). **Nivel:** 6. **Peldaños:** 3 (una regla de pocas preguntas, a mano) y 4
  (la comparación justa en el sobre), contra 5 y 6 (un modelo con las ocho medidas).
- **Tipo:** mixto · intro de 5 escenas (~1 min), página (~15 min) y cuaderno corto (~20 min).
- **Prerrequisitos:** contar y sacar proporciones en una tabla; haber ejecutado celdas en Colab.
- **Objetivo observable:** el alumno arma a mano una regla de tres preguntas de sí o no con fichas reales y cuenta sus
  aciertos; ve que un árbol con más preguntas acierta todas las fichas que ya vio; en Colab encarga un modelo, revisa lo
  que le entrega el asistente, compara modelo y regla con fichas que ninguno vio, firma qué regla usaría la unidad y lo
  confronta con lo que pasó en los hospitales de verdad.
- **Herramienta (se usa antes de nombrarse):** se nombra en el cuaderno, en la sección del sobre sellado, después de su
  reto. Su nombre no aparece en la página ni en la intro (lo comprueba `harness/tests/test_caso_pagina.py`, `MIXTOS`).
- **Trabajo con IA (nivel 6):** encargo al asistente en cuatro partes y revisión de su modelo, con un error plantado (en
  el cuaderno).
- **Caso de salud:** aviso de que no es consejo médico (intro, expediente y cuaderno), sin fotos de pacientes (solo
  figuras de pixel; la cama de la escena 4 está vacía), sin humor ni opciones irónicas.

## 1. Recorrido

Página (`caso.html`, guarda con la sesión como los casos de la página):

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | La unidad con más pacientes que turnos de cateterismo; las 303 fichas, el sobre sellado y el encargo; aviso de datos reales y de que no es consejo médico; qué es un cateterismo; los ocho datos; fuentes | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | La lista de espera en la pared | Elegir qué funcionará mejor con pacientes nuevos y por qué |
| 3 | LAS FICHAS (`fichas`) | Las 203 fichas en tabla desplazable; un cuadro por paciente según el tipo de dolor; tabla de conteos | **Reto 1** (★): en qué tipo de dolor es más alta la proporción de arterias estrechadas. Tarjeta: la primera intuición falla |
| 4 | TRES PREGUNTAS (`arbol`) | Cuatro preguntas de sí o no para probar, cada una con sus dos lados contados; el árbol de tres preguntas con sus cuatro hojas; un control que le agrega preguntas a un árbol hecho con las ocho medidas y la gráfica de sus errores con las 203 | Probar cada pregunta y contar la minoría de cada lado. **Reto 2** (★★): con qué pregunta empezar. Marcar la decisión de cada hoja. **Reto 3** (★): cuántas fichas clasifica bien el árbol. Mover el control hasta no dejar ninguna ficha mal. **La estafeta** a Colab |

Cuaderno corto (backend, `cuadernos/caso_8_1_arbol_dolor_de_pecho.ipynb`, ~20 min; no repite la intro ni la apuesta):

| # | Sección (id) | Qué hace el alumno |
| --- | --- | --- |
| 5 | EL MODELO DEL ASISTENTE (`modelo`) | Escribe el encargo; recibe el modelo del asistente con su resultado; revisa las fichas que entran y salen; reto del error plantado |
| 6 | EL SOBRE SELLADO (`sobre`) | Abre las 100 fichas que nadie vio; compara las decisiones del modelo y de sus tres preguntas; reto; tarjeta que nombra la herramienta; gráfica dentro y fuera del sobre; anota su verificación |
| 7 | FIRMA TU DECISION (`firma`) | Firma qué regla usa la unidad: decisión, certeza, lo que no sabe y qué la cambiaría |
| 8 | LA REVELACION (`revelacion`) | 200 sorteos distintos del sobre, con un competidor nuevo; reto; la historia de Goldman (1982 y 1988), Breiman y colegas (1984) y el hospital del condado de Cook (2002) |
| 9 | TU PROPIA DECISION (`cierre`) | Mi decisión: un modelo que nadie comparó con una regla simple, en su trabajo o en la taquería; «CASO 8.1 RESUELTO» |

**Criterio en una frase** (propuesta): «¿Alcanza con algo simple? Antes de creerle a un modelo, ponlo a competir con la
regla más simple que tengas, en datos que ninguno vio: si no gana por algo que importe, quédate con la regla.»

## 2. Intro (5 escenas, ~1 min)

La entrada de urgencias de noche (tocar la puerta: entran dos pacientes más) · el pasillo con la unidad coronaria y piso o
casa, quien está de guardia y un paciente con «?» (tocar cada puerta) · el archivo de 1988 con dos marcadores (4,770
pacientes y 6 hospitales) y el encabezado del artículo de Goldman et al. en el *New England Journal of Medicine* · San
Diego: un monitor con 19 casillas iguales que se encienden al tocarlo (solo «edad» y «presión» llevan rótulo, las dos que nombra la fuente), junto a una cama vacía · expediente «SIN RESOLVER»: «¿Cómo
decidirías tú, y cómo sabrías que decides bien?».

Prueba de spoiler: la intro no dice si el protocolo de 1988 acertó más o menos que los médicos, ni cuántas de las 19
medidas usó la regla de San Diego, ni nombra la herramienta; el resumen del artículo va tapado. Material real: el
encabezado redibujado (cita breve, `listo`). Transiciones: `puerta` (escena 2), `mosaico`, `iris` y `titulo`.

## 3. Lo que cambia en archivos compartidos (lo integra quien encargó el caso)

- `harness/tests/test_caso_pagina.py`: `RECORRIDO["8-1"]` con las cuatro secciones de la página y sus tres retos, y
  `MIXTOS["8-1"]` con los nombres de la herramienta. Fragmentos en el reporte del encargo.
- `site/alumno.js`: `INTROS` y `EN_PAGINA`. `site/tiempos.json`: la entrada del caso. `docs/MAPA_CASOS_G1.md`: la fila.

## 4. Pendiente para el autor

- Aprobar los textos visibles (título de la intro y de la página, líneas de la intro, `despues`, avisos, opciones de la
  apuesta y de los retos, criterio en una frase).
- Publicar el cuaderno en Drive (no se subió) y poner su enlace en `CUADERNO_URL` de `caso-escenas.js` y en el backend.
- Generar la voz de la intro (flujo «Voz de intros»).
- Si quiere las 13 variables del archivo original de Cleveland, bajarlo de la UCI (el entorno no pudo) y comparar.
