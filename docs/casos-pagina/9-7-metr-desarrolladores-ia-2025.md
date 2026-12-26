# Caso 9.7 (S21) en la página · «Más lentos con IA, y convencidos de ir más rápido» (METR, 2025)

**Estado:** construido el 26 dic 2026 como propuesta para el autor (sitio: `site/casos/9-7/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo, como `docs/casos-pagina/7-10-cuarta-oportunidad-nfl.md`. Lo privado
(claves de los retos, rúbricas, plan docente y el bloque de `casos/caso_9_7.py`) vive en
`docs/casos-pagina/9-7-metr-desarrolladores-ia-2025-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni
rúbricas.

- **Id:** 9.7 es provisional; corresponde a S21 del temario (`docs/ESTRUCTURA_GENERACION_1.md`, clase 20). Carpeta
  `site/casos/9-7/`. Si el autor le da otro id, cambian la carpeta, `id` en `escenas.js`, `caso-escenas.js` y
  `medios.json`, y el archivo del backend.
- **Ficha:** `casos/staging/metr-desarrolladores-ia-2025.json` (estado `candidate`; falta la revisión independiente).
- **Cifras reales:** `casos/data/metr-desarrolladores-ia-2025/cifras.csv`, 35 cifras con fuente: las publicadas por
  METR (artículo arXiv:2507.09089, CC BY 4.0, y sus publicaciones del 10 jul 2025 y del 24 feb 2026) y los promedios por
  grupo que calculamos con su tabla pública (`data_complete.csv`, 246 tareas) con `calcular.py`, siguiendo el tiempo
  total de su `regression.py`. La tabla no declara licencia, así que sus filas no se copian (como en 7.10). Los únicos
  números inventados son los de la taquería, y el caso lo dice en pantalla.
- **Clase:** 20 (Módulo 9 «Tu equipo de agentes», «Delegar a un agente sin perder el control»), caso principal.
- **Hábito:** `mide` (¿qué mide realmente este número?). **Nivel:** 13 (ingeniería de sistemas de IA). **Peldaño:** 2 a
  4: mirar los promedios, notar que el sorteo dejó grupos desparejos y hacer una comparación justa contra la
  estimación previa de cada grupo. No hace falta un modelo; la regresión de METR aparece solo en la revelación, como lo
  que hicieron los autores.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** dividir y restar con la calculadora 8 bits; leer una tabla y unas barras.
- **Objetivo observable:** ante tres cifras que se dicen igual («la IA me ahorra tiempo»), el alumno distingue un
  pronóstico, una impresión al terminar y un tiempo anotado; compara los minutos de cada grupo contra lo que se
  esperaba antes del sorteo; encuentra el error plantado en el informe de un agente al que él mismo le escribió el
  encargo, y firma qué cifra lleva a un comité y qué mide.
- **Herramienta (se usa antes de nombrarse):** razón observado entre esperado y ajuste por una covariable (la
  estimación previa), nombradas en la sección `esperado` después del reto 4.
- **Trabajo con IA (nivel 13):** encargo a un agente de análisis (qué quiero, con qué datos, cómo sabré que está bien,
  qué no debe hacer), mesa de verificación con cuatro comprobaciones, error plantado (dónde está y la clave viven solo
  en el backend), dos comprobaciones registradas y firma: la IA no firma.
- **Componentes nuevos, solo del caso** (en `caso-escenas.js`, sin cambios en el motor): la apuesta con un número
  (deslizador de −60 % a +60 %; la base cuenta la franja como hipótesis y el número como control `estimacion`), «tu
  propio reloj» (el alumno estima, hace las cuentas, dice cuánto sintió y mira el reloj; control `mi_reloj`, sin
  calificación), la línea de porcentajes (cada cifra con su punto y su intervalo, tocable) y el laboratorio de sorteo.

## 1. Cuidado con el tema

Sin víctimas. El reto del informe lleva una opción con humor de oficina sobre la confianza ciega en un agente. Nadie
dice en la página frases que no dijo: los programadores de la intro son figuras genéricas, y METR aparece solo con lo
que publicó. El caso no dice que la IA no sirva: dice qué midió un estudio, con qué personas, herramientas y fechas, y
qué pasó cuando quisieron repetirlo. El comité y la empresa del alumno son inventados y la página lo dice.

## 2. Recorrido · «¿Cuánto tiempo ahorra la IA?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | METR y el estudio; tres piezas (el diseño, el registro de minutos, el informe del agente con sello BORRADOR); qué es una tarea y una solicitud de cambios; aviso de cifras reales y de por qué no se copian las filas | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Deslizador de −60 % a +60 % de tiempo con IA y su franja | Poner su número y su razón |
| 3 | EL REGISTRO (`reloj`) | Tabla y barras de minutos promedio por grupo; calculadora | **Reto 1** (★): cuánto más tiempo tomaron con IA, crudo. Tarjeta de fricción: la estimación previa de cada grupo. **Reto 2** (★): qué mide esa diferencia |
| 4 | CONTRA SU PROPIA ESTIMACION (`esperado`) | «Tu propio reloj»; tabla de minutos reales y estimados; calculadora; después, la gráfica con dos formas de mirar | **Reto 3** (★★): minutos reales por minuto estimado en el grupo con IA. **Reto 4** (★★): la comparación de los dos grupos. Tarjeta que nombra la herramienta. Cierre del reloj propio |
| 5 | EL INFORME DEL AGENTE (`asistente`) | Las columnas de la tabla de METR; encargo en cuatro partes; el informe con sello BORRADOR; mesa de verificación | Escribir el encargo; comprobar (filas, el registro, su división, qué columnas usó); **reto 5** (★★, error plantado) |
| 6 | LO QUE DIJERON AL TERMINAR (`creyeron`) | Lo que creyeron al final; la línea con su pronóstico y su impresión; el alumno pone ahí su propia cuenta | **Reto 6** (★★): qué mide ese número. Tarjeta «tres números que se dicen igual». Verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | El comité (inventado) y el asistente para todo el equipo | Decisión, frase, número y qué mide, certeza, lo que no sé, qué me haría cambiar |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. El estudio y su título, lo que midieron con su intervalo, lo que creían (también los expertos), dónde se fue el tiempo, no a todos igual, por qué según los autores, lo que no dice, el seguimiento de 2026 y mitos; todas las cifras en una línea | Comparar su apuesta, su reloj y su firma |
| 9 | TU PROPIO EXPERIMENTO (`laboratorio`) | Cuatro tareas propias con su estimación y un sorteo | Diseñar su medición |
| 10 | TU PROPIA DECISION (`cierre`) | La taquería: la app de entregas que cambió desde cuándo cuenta (números inventados); **reto 7** (★) | Mi decisión: lo que se siente, lo que se mide y cómo lo mediría |

**Criterio en una frase** (propuesta): «¿Qué mide realmente este número? Antes de decidir con una cifra de
productividad, pregunta si sale de lo que la gente siente, de lo que esperaba o de un reloj con una comparación justa.»

**Biblioteca:** no hay laboratorio de nivel 13 enlazado; la tarjeta que nombra la herramienta no enlaza ninguno.
**Siguiente caso:** 15.4 (el agente de Replit) todavía no tiene carpeta; el cierre no lo enlaza hasta que exista.

**Lo que se protege en pantalla:** el reto 4 aparece hasta el intento (o el salto) del reto 3; la gráfica «contra lo
estimado» aparece hasta el reto 4 y no escribe las cifras (dice «más de 1» y «menos de 1»); en la línea de «Lo que
dijeron al terminar» el alumno pone su propio resultado, la página no lo calcula. Ningún texto del sitio escribe la
clave de un reto.

**Diferencia con el otro caso de la clase:** 15.4 (`firmar`) decide qué permisos dar a un agente y dónde va la firma,
con una tabla de permisos. Aquí el trabajo con IA es un encargo de análisis y la revisión de su informe, y la pregunta
es qué mide una cifra de productividad; no hay tabla de permisos.

## 3. Intro (5 escenas, ~1 min)

De noche, una persona entra hasta su escritorio y el encabezado del artículo se clava sobre la escena (tocar la
pantalla: «más de un millón de líneas» en un marcador) · el tablero de tareas (tres programadores caminan hasta él;
tocarlo: 246 notas y un marcador) · la moneda (pulsar LANZAR: 136 con IA y 110 sin IA) · lo que esperaban (tocar la
nube: la barra con IA se encoge de 100 a 76 y cae «−24 %») · expediente «SIN RESOLVER»: «¿Cómo sabrías cuánto tiempo les
cambió la IA, de verdad?».

Prueba de spoiler: la intro no dice qué se midió ni qué creyeron al terminar; muestra solo el pronóstico de antes, que
es la expectativa contra la que apuesta el alumno. El encabezado lleva el resumen tapado (el título del artículo es
neutro, con su traducción en el pie) y la ficha oculta las herramientas (`herramientasOcultas: 2`). El título de la
intro es «246 tareas y una moneda» y el del caso, «¿Cuánto tiempo ahorra la IA?», una pregunta.

Material real: `encabezado-arxiv-2025` (`listo`), el encabezado del artículo redibujado en 8 bits (CC BY 4.0, con
crédito): número de arXiv, fecha, categorías, título, autores y METR; el resumen, tapado. Transiciones: mosaico, iris,
barrido y título (no hay una propia del caso: `motor.js` es compartido).

## 4. Pendiente para el autor

- Aprobar los textos visibles (título, líneas de la intro y `despues`, avisos, papel inventado, opciones de la apuesta,
  de los retos 2, 5, 6 y 7 con su opción irónica, y de la firma, criterio en una frase).
- Generar la voz de la intro con el flujo «Voz de intros» (sin ella el harness falla).
- Decidir el id definitivo (9.7 es provisional para S21).
- Decidir si se pide permiso a METR para mostrar filas de su tabla (por ejemplo, las tareas de un programador).
- Enlazar 15.4 como siguiente caso cuando exista su carpeta.
