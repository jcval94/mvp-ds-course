# Caso 9.1 · «Lo que sabe la tarjeta» (Tesco, 1994-1999) · caso mixto: página y cuaderno corto

**Estado:** construido el 26 dic 2026 como propuesta para el autor (sitio: `site/casos/9-1/`). Caso **mixto**
(`docs/PAGINA_O_COLAB.md`, fila de 9.1: agrupar necesita ejecutar el algoritmo; modelo, 13.8): la página lleva intro,
expediente, apuesta, la libreta de una taquería y la fricción (mover centros con el dedo), y termina con una sola estafeta de
ida a un cuaderno corto de Colab (~20 min) que se genera en el backend. Lo privado (claves de los retos, rúbricas, plan
docente, el cuaderno y el bloque de `casos/caso_9_1.py`) vive en `docs/casos-pagina/9-1-tesco-clubcard-1995-privado.md` de
`agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Id:** 9.1, el del temario («9.1 Tesco Clubcard»). Carpeta `site/casos/9-1/`. En el backend `MODULO = 8` y
  `MODULO_CATALOGO = 9`.
- **Ficha:** `casos/staging/tesco-clubcard-1995.json` (estado `candidate`; falta la revisión independiente).
- **Datos:** reales las cifras de Tesco (informe anual de 1999, Computer Weekly 2025, Marketing Week 1995, Supermarket News
  1997, Decision Marketing 2025), en `casos/data/tesco-clubcard-1995/cifras.csv`. **Simulados** los 24 clientes de la
  tarjeta de puntos de Tacos Don Juan de la página (`clientes_tarjeta.csv`) y los 1,240 del cuaderno: los datos de compra de
  la Clubcard son privados. Se avisa en el expediente, en la libreta y en el cuaderno.
- **Clase:** 17 (Módulo 8 «Patrones y futuro», vie 23 abr 2027, «Encontrar lo raro»), caso principal y ancla del Nivel 8.
- **Hábito:** `decision` (¿qué decisión cambia con esto?). **Nivel:** 8 (aprendizaje no supervisado). **Peldaño:** 5, un
  modelo simple (agrupar con centros), justificado contra el peldaño 2 (mirar el promedio, que no le queda a nadie) y
  acotado por la decisión: se queda con los grupos que cambian qué volante se manda.
- **Tipo:** mixto · intro de 5 escenas (~1 min), página (~15 min) y cuaderno corto (~20 min).
- **Prerrequisitos:** promedio de una columna; leer una gráfica de puntos; haber ejecutado celdas en Colab.
- **Objetivo observable:** el alumno calcula el cliente promedio y ve que no se parece a nadie; agrupa 24 clientes moviendo
  tres centros hasta que nadie cambia de color; prueba un cuarto centro y ve que no cambia ningún volante; en Colab agrupa
  a 1,240 clientes con cuatro columnas puestas en la misma escala, revisa los grupos de un asistente con el perfil por grupo
  y un cliente a mano, y firma qué volante va a cada grupo.
- **Herramienta (se usa antes de nombrarse):** agrupar con centros que se mueven al promedio de su grupo (k-means). Se usa
  con las manos en la página y se nombra en el cuaderno, después del reto 4. Su nombre no aparece en la página ni en la
  intro.
- **Trabajo con IA (nivel 8):** encargo al asistente en cuatro partes y revisión de sus grupos (error plantado en el
  cuaderno), con dos comprobaciones registradas.
- **Para no repetir el otro caso de la clase (9.2 Markopolos y Madoff, `verificar`):** aquí no hay series de tiempo ni se
  cuentan meses malos; el núcleo es agrupar clientes y decidir qué acción recibe cada grupo.

## 1. Recorrido

Página (`caso.html`, guarda con la sesión como los casos de la página):

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Tesco, 1994: la prueba en unas pocas tiendas (las fuentes no coinciden en cuántas), los tres meses de compras que revisó dunnhumby, el costo de los vales y que en 1995 la tarjeta pasó a todas las tiendas; la tarjeta de puntos de Don Juan con 24 clientes y tres volantes; aviso de datos reales y simulados; «¿Qué es una tarjeta de lealtad?»; fuentes | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Una tarjeta y los tres volantes (V1 décima visita gratis, V2 agua de litro en cuentas de más de $300, V3 2x1 si vuelves antes de 15 días) | Elegir cómo decidiría qué volante mandar y por qué |
| 3 | LA LIBRETA DE LA TARJETA (`libreta`) | La nube de los 24 clientes (visitas al mes contra pesos por visita) y la libreta en tabla; calculadora | **Reto 1** (★): visitas al mes del cliente promedio. Después aparece el cliente promedio en la gráfica, en un hueco: nadie se le parece |
| 4 | MOVER LOS CENTROS (`centros`) | Componente propio: tres centros A, B y C que se arrastran (o se mueven con botones y flechas); cada cliente toma el color y la forma del centro más cercano; «marcar el medio» pone una cruz en el promedio de cada color y el centro se asienta en ella si se suelta cerca | Mover hasta que nadie cambie de color. **Reto 2** (★): clientes del grupo que viene más seguido. Un cuarto centro D que el alumno pone dentro del grupo que quiera partir. **Reto 3** (★★): ¿cambia algún volante con cuatro grupos? Tarjetas de cuántos grupos y de la escala (1,240 clientes con cuatro columnas, simulados) y **la estafeta** a Colab |

Cuaderno corto (backend, `cuadernos/caso_9_1_lo_que_sabe_la_tarjeta.ipynb`, ~20 min; no repite la intro ni la apuesta):

| # | Sección (id) | Qué hace el alumno |
| --- | --- | --- |
| 5 | TODOS LOS CLIENTES (`todos`) | Ve la tabla, pone las cuatro columnas en la misma escala, agrupa con la misma receta de los centros (rondas animadas), mira el perfil de los grupos; reto 4; tarjeta que nombra la herramienta y lo que no decide por él (escala, inicio, cuántos grupos) |
| 6 | LOS GRUPOS DEL ASISTENTE (`asistente`) | Escribe el encargo; recibe los grupos y la recomendación del asistente; los revisa con el perfil (mínimo y máximo) y un cliente a mano; reto del error plantado; anota su verificación |
| 7 | FIRMA TU DECISION (`firma`) | Firma para Don Juan: qué volante va a cada grupo (o a cuál nada), con qué cifras, certeza, lo que no sabe y qué la cambiaría |
| 8 | LA REVELACION (`revelacion`) | Lo que pasó en Tesco: la frase de Lord MacLaurin (repetida por la prensa; no hay acta), 1995 y su matiz causal, 1997, el informe de 1999 (10 millones de miembros y un envío con 80,000 variaciones; reto), y quién hizo qué |
| 9 | TU PROPIA DECISION (`cierre`) | Mi decisión: qué grupos de su trabajo cambian una decisión y cuáles no; «CASO 9.1 RESUELTO» |

**Criterio en una frase** (propuesta): «¿Qué decisión cambia con esto? Antes de partir a tus clientes en grupos, pregunta
qué harías distinto con cada uno: un grupo que recibe lo mismo que otro no es un grupo para esa decisión.»

## 2. Intro (5 escenas, ~1 min)

El supermercado al anochecer (tocar a tres clientes: cada carrito se llena distinto) · la caja con la tarjeta de prueba
(tocar el lector tres veces: cada ticket vuela a la caja de DATOS) · la oficina que revisa tres meses de compras (tocar las
tres pilas de tickets: se llenan hojas con barras y un «?») · el informe: en 1995 la tarjeta llega a todas las tiendas, se
clava el gráfico de vales del informe de Tesco de 1999 y se tocan dos marcadores (12 millones de libras en mayo de 1995,
496 en febrero de 1999; cae «CASI 500») · expediente «SIN RESOLVER»: «¿Qué harías tú con lo que sabe la tarjeta?».
Prueba de spoiler: no dice qué hizo Tesco con los datos ni cómo se agrupa, no anima ningún reparto de clientes (eso lo hace
el alumno en el caso), no nombra la herramienta y no cita fuentes cuyo título cuente el desenlace (esas van en el
cuaderno). Material real: el gráfico de vales redibujado (cita breve, `listo`).

## 3. Lo que cambia en archivos compartidos (lo integra quien encargó el caso)

- `harness/tests/test_caso_pagina.py`: `RECORRIDO["9-1"]` con las cuatro secciones y los tres retos de la página,
  `MIXTOS["9-1"]` con los nombres de la herramienta y una prueba de datos (`test_tarjeta_usa_la_libreta_simulada`).
- `site/alumno.js`: `INTROS` y `EN_PAGINA`. El enlace del cuaderno, cuando exista, va en la constante `CUADERNO_URL` de
  `caso-escenas.js`.
- `site/tiempos.json` y `docs/MAPA_CASOS_G1.md`: la fila del caso.
- Opcional: una transición propia del caso en `motor.js` (hoy usa `barrido` al entrar a la escena 2).

## 4. Pendiente para el autor

- Aprobar los textos visibles (título, líneas de la intro, `despues`, avisos, volantes, opciones de la apuesta y de los
  retos, criterio en una frase).
- Publicar el cuaderno en Drive (no se subió) y poner su enlace en `CUADERNO_URL` de `caso-escenas.js` y del backend.
- Generar la voz de la intro (flujo «Voz de intros»).
- Conseguir una foto con licencia verificada de una tienda o una caja de Tesco de los años noventa (`medios.json`,
  `pendiente`).
- Probar en el navegador (390 x 844 y escritorio) el arrastre de los centros con el dedo; en este entorno no hubo
  navegador.
