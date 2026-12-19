# Caso 13.8 · «La pila que no cabe» (Google, 2003) · caso mixto: página y cuaderno corto

**Estado:** construido el 19 dic 2026 como propuesta para el autor (sitio: `site/casos/13-8/`). Caso **mixto**
(`docs/PAGINA_O_COLAB.md`, reglas 2b y 2c: una tabla que no cabe en pantalla y SQL): la página lleva intro, expediente,
apuesta, las tarjetas y la fricción, y termina con una sola estafeta de ida a un cuaderno corto de Colab (~20 min) que se
genera en el backend. Lo privado (claves de los retos, rúbricas, plan docente, el cuaderno y el bloque de
`casos/caso_13_8.py`) vive en `docs/casos-pagina/13-8-google-contar-la-web-2004-privado.md` de `agentic-ds-backen`. Aquí no
hay respuestas ni rúbricas.

- **Id:** 13.8, el del temario («13.8 Google y MapReduce»). Carpeta `site/casos/13-8/`. En el backend `MODULO = 6` y
  `MODULO_CATALOGO = 13`.
- **Ficha:** `casos/staging/google-contar-la-web-2004.json` (estado `candidate`; falta la revisión independiente).
- **Datos:** reales en la página: el primer párrafo del capítulo I de *Don Quijote* (Cervantes, 1605, dominio público,
  Proyecto Gutenberg) cortado en doce tarjetas, y las cifras de Google del artículo de Dean y Ghemawat (OSDI '04) y de su
  versión de 2008 (CACM), en `casos/data/google-contar-la-web-2004/`. El cuaderno usa la libreta de Tacos Don Juan
  **simulada** (115,697 renglones de comanda de 2025 en cuatro archivos y una tabla de precios), y lo avisa: los datos de
  Google no son públicos y la clase pide practicar agrupar y cruzar a escala.
- **Clase:** 13 (Módulo 6 «Dónde viven los datos», «Cuando el sistema y la persona no coinciden»), caso principal.
- **Hábito:** `simple` (¿alcanza con algo simple?). **Nivel:** 5 (SQL). **Peldaño:** 3, una regla simple: dos piezas
  (contar cada parte y juntar sumando por llave) que sirven para cualquier pregunta de conteo, en lugar de un programa
  especial para cada una; y, en la taquería, un solo GROUP BY en una computadora, sin clúster.
- **Tipo:** mixto · intro de 5 escenas (~1 min), página (~15 min) y cuaderno corto (~20 min).
- **Prerrequisitos:** contar y sumar; haber ejecutado celdas en Colab y leído una consulta SQL (clase 12, caso 6.10).
- **Objetivo observable:** ante una pila que no cabe en una máquina, el alumno cuenta solo, reparte las tarjetas entre tres
  ayudantes, descubre que un reporte (palabras distintas) no se puede sumar y otro (cada palabra con sus veces) sí, y que
  la suma no depende de cómo repartió ni de la máquina que se cayó; en Colab cuenta la libreta de la taquería por
  trimestres con SQL, junta las cuentas, comprueba que dan lo mismo que una sola consulta, verifica el cruce del asistente
  con las filas que entran y salen y un renglón a mano, y firma qué taco sale del menú.
- **Herramienta (se usa antes de nombrarse):** MapReduce: dividir el trabajo en partes que se cuentan por separado (map)
  y juntar sumando por llave (reduce). Se usa con las manos en la página (repartir y juntar tarjetas) y se nombra en el
  cuaderno, después del reto de las partes. Su nombre no aparece en la página ni en la intro.
- **Trabajo con IA (nivel 5):** encargo al asistente en cuatro partes y verificación de su consulta (un cruce con la tabla
  de precios) con un error plantado, en el cuaderno.
- **Para no repetir el otro caso de la clase (E56 Horizon, `verificar`):** el núcleo aquí es repartir y juntar (retos 1 a
  4 y 6); el cruce que duplica filas aparece solo como el error plantado del asistente, que se encuentra con las filas que
  entran y salen (la práctica del Nivel 5), no como conciliación de registros.

## 1. Recorrido

Página (`caso.html`, guarda con la sesión como los casos de la página):

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Google, 2003: la pila, la pregunta (cuántas veces aparece cada palabra) y las doce tarjetas; aviso de datos reales (el texto y las cifras) y de que la taquería del cuaderno es simulada; qué es un terabyte; fuentes | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Una pila de hojas junto a una computadora pequeña | Elegir cómo contarías lo que no cabe y por qué |
| 3 | LAS TARJETAS (`tarjetas`) | Las doce tarjetas del párrafo; cronómetro opcional | **Reto 1** (★): contar tú solo cuántas veces aparece «y». Tarjeta de escala: su tiempo, 217 palabras y «más de 16 mil millones de párrafos como este» (cuenta aproximada) |
| 4 | TRES AYUDANTES (`friccion`) | Repartir las tarjetas entre A, B y C (cada uno al menos una); el primer reporte: palabras distintas de cada ayudante | **Reto 2** (★★): qué da sumar esos tres números. La máquina de B se apaga: el alumno reparte sus tarjetas entre A y C. Las listas de A y de C (cada palabra con sus veces). **Reto 3** (★): juntar las listas para «que». Tarjeta de escala (la libreta de la taquería, simulada) y **la estafeta** a Colab |

Cuaderno corto (backend, `cuadernos/caso_13_8_contar_la_web.ipynb`, ~20 min; no repite la intro ni la apuesta):

| # | Sección (id) | Qué hace el alumno |
| --- | --- | --- |
| 5 | POR PARTES (`partes`) | Abre la libreta en DuckDB (o SQLite si DuckDB no se instala); ejecuta la misma consulta en cada trimestre, junta las cuatro cuentas (reto con los tacos de pastor), compara con una sola consulta de toda la tabla; tarjeta que nombra la herramienta y cómo DuckDB hace lo mismo dentro de una computadora |
| 6 | EL CRUCE DEL ASISTENTE (`asistente`) | Escribe el encargo; recibe la consulta del asistente que cruza con los precios; la verifica con las filas que entran y salen y un renglón a mano; reto del error plantado; anota su verificación |
| 7 | FIRMA TU DECISION (`firma`) | Firma para Don Juan: qué taco sale del menú, con qué cifras, certeza, lo que no sabe y qué la cambiaría |
| 8 | LA REVELACION (`revelacion`) | Lo que pasó en Google: el título del artículo, la fase del índice que pasó de unas 3,800 a unas 700 líneas (reto), la tabla de agosto de 2004 y su crecimiento a 2007; el matiz (la idea viene de Lisp; para lo que cabe en una computadora no hace falta un clúster) |
| 9 | TU PROPIA DECISION (`cierre`) | Mi decisión: qué cuenta grande de su trabajo se puede partir y juntar, y cuál no; «CASO 13.8 RESUELTO» |

**Criterio en una frase** (propuesta): «¿Alcanza con algo simple? Antes de escribir un programa especial o pedir un
clúster, prueba si tu cuenta se puede partir y juntar sumando por llave: casi siempre basta.»

## 2. Intro (5 escenas, ~1 min)

El pasillo de los gabinetes (tocar tres: sus focos se encienden y sale una página) · la oficina de los programas (tocar a
los dos programadores: crece la pila de código; por la ventana, una máquina falla) · la pila contra una máquina (tocar los
tres marcadores: más de 20 TB, 2-4 GB por máquina, unas 1,800 máquinas; cae «NO CABE») · Dean y Ghemawat frente al
pizarrón (tocar el pizarrón y el calendario: «?» y «FEB 2003»; el encabezado del artículo con el título tapado) ·
expediente «SIN RESOLVER»: «¿Cómo cuentas algo que no cabe en una sola computadora?». Prueba de spoiler: no dice cómo lo
resolvieron, no anima ningún reparto (eso lo hace el alumno en el caso) y no nombra la herramienta; las fuentes citan el
artículo sin su título. Material real: el encabezado redibujado (cita breve, `listo`).

## 3. Lo que cambia en archivos compartidos (lo integra quien encargó el caso)

- `harness/tests/test_caso_pagina.py`: `RECORRIDO["13-8"]` con las cuatro secciones y los tres retos de la página, y
  `MIXTOS["13-8"]` con los nombres de la herramienta.
- `site/alumno.js`: `INTROS` y `EN_PAGINA`. El enlace del cuaderno, cuando exista, va en la constante `CUADERNO_URL` de
  `caso-escenas.js`.
- `site/tiempos.json` y `docs/MAPA_CASOS_G1.md`: la fila del caso.

## 4. Pendiente para el autor

- Aprobar los textos visibles (título, líneas de la intro, `despues`, avisos, opciones de la apuesta y de los retos,
  criterio en una frase).
- Publicar el cuaderno en Drive (no se subió) y poner su enlace en `CUADERNO_URL` de `caso-escenas.js` y del backend.
- Generar la voz de la intro (flujo «Voz de intros»).
- Conseguir una foto con licencia verificada de un gabinete de servidores de Google para la escena 1 (`medios.json`,
  `pendiente`).
