# Caso 7.1 en la página · «Moneyball y los Oakland Athletics» (2001-2002)

**Estado:** construido el 19 dic 2026 como propuesta para el autor (sitio: `site/casos/7-1/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo, como `docs/casos-pagina/6-3-salario-minimo-nj-1992.md`. Lo privado
(claves de los retos, rúbricas, plan docente y el bloque de `casos/caso_7_1.py`) vive en
`docs/casos-pagina/7-1-moneyball-oakland-2002-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/moneyball-oakland-2002.json` (estado `candidate`; falta la revisión independiente).
- **Datos reales:** `casos/data/moneyball-oakland-2002/equipos.csv`, los conteos por equipo y temporada del Lahman
  Baseball Database (CC BY-SA 3.0) para 1999 a 2003 y 2021 a 2025, cotejados con Baseball-Reference; `cifras.csv` con
  las nóminas de 2002 (Associated Press), los récords de Oakland y los coeficientes de Hakes y Sauer (2006). Los únicos
  números inventados son los de la taquería del cierre, y el caso lo dice en pantalla.
- **Clase:** 11 (Módulo 5 «¿Funcionó?», «La métrica que mentía»), caso principal.
- **Hábito:** `mide` (¿qué mide realmente este número?). **Nivel:** 10 (métricas de decisión). **Peldaño:** 2 a 4:
  mirar la tabla, una regla simple (leer la definición del número) y una comparación justa (qué número sigue más de
  cerca a las carreras, en los mismos 30 equipos). No hace falta un modelo; el de Hakes y Sauer aparece solo en la
  revelación, como lo que hicieron los economistas.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** sumar, restar y dividir con la calculadora 8 bits; leer una tabla y una gráfica de puntos.
- **Objetivo observable:** ante el número que todos miran (el promedio de bateo), el alumno nota que un equipo con mejor
  promedio anotó muchas menos carreras, lee cómo se calcula y qué deja fuera, calcula a mano el porcentaje de embase de
  Oakland, compara qué número sigue más de cerca a las carreras, encuentra el error plantado en el informe del
  asistente, sube de carreras a victorias con la diferencia de carreras y firma qué número miraría primero.
- **Herramienta (se usa antes de nombrarse):** porcentaje de embase, indicador sustituto y correlación. Se nombran en
  la sección `embase`, después del reto 4. La métrica norte se nombra en `meta`, después del reto 6.
- **Trabajo con IA (nivel 10):** encargo al asistente (qué quiero, con qué datos, cómo sabré que está bien, qué no debe
  hacer), verificación de su informe con cuatro comprobaciones y error plantado (dónde está y la clave viven solo en el backend).
- **Sin cambios en el motor:** la gráfica de puntos (`nube()`) y su panel con selector de equipo son del caso, en
  `caso-escenas.js`. Si otro caso necesita la misma gráfica, conviene pasarla a `piezas.js`.

## 1. Cuidado con el tema

Sin víctimas. El reto del informe lleva una opción con humor de oficina sobre la confianza ciega en el asistente. El
papel del alumno (en la oficina de Oakland en el invierno de 2001) es inventado y la página lo dice. El caso no usa el
libro ni la película: ninguna cifra ni frase sale de ellos y no hay diálogos de personas reales. Los nombres de
jugadores (Giambi, Damon, Isringhausen, Hatteberg) aparecen solo con hechos de los registros (a qué equipo fueron, qué
hicieron en 2002).

## 2. Recorrido · «¿Qué número compra victorias?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Invierno de 2001: tres piezas (las salidas, la tabla de la liga, el informe del asistente con sello BORRADOR); cómo se gana un partido; aviso de datos reales | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Un bateador frente a un tablero apagado | Elegir qué número va más de la mano con las carreras y por qué |
| 3 | EL PROMEDIO (`promedio`) | La tabla de los 30 equipos de 2001 ordenada por promedio; qué es cada columna; gráfica de puntos promedio contra carreras con Oakland y Kansas City resaltados | **Reto 1** (★): cuántas carreras más anotó Oakland. Tarjeta de fricción: mejor promedio, menos carreras. **Reto 2** (★): qué mide realmente el promedio |
| 4 | LO QUE NO SE CONTO (`embase`) | Oakland y Kansas City: hits, bases por bolas, golpeados, turnos y elevados de sacrificio | **Reto 3** (★★★): la fracción de visitas en que Oakland llegó a base, a mano. Gráfica con cinco números para elegir. **Reto 4** (★★): cuál sigue más de cerca a las carreras. Tarjeta que nombra la herramienta |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | Encargo en cuatro partes; el informe con sello BORRADOR (tabla de ocho equipos y Kansas City, conclusión y recomendación); mesa de verificación | Escribir el encargo; comprobar (su reto 3, rehacer Kansas City, el rango, cómo lo calculó); **reto 5** (★★, error plantado) |
| 6 | LA META (`meta`) | Seattle y Colorado anotan casi lo mismo y ganan muy distinto; gráfica carreras contra partidos ganados | **Reto 6** (★): la diferencia de carreras de Colorado. El eje cambia a anotadas menos permitidas; tarjeta que nombra la métrica norte. Verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | El número que la dirección mira primero para contratar | Número, frase, certeza, lo que no sé, qué me haría cambiar, qué no mide mi número |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. Oakland 2002 (nómina, 103 victorias, la racha, la eliminación), Hatteberg, Hakes y Sauer, el precio del embase de 2000 a 2004 en barras, lo que no se sabe, mitos | Comparar su apuesta y su firma |
| 9 | LABORATORIO (`laboratorio`) | Temporadas (2001, 1999 a 2003, 2021 a 2025), cinco números y una mezcla de embase y slugging con un control de peso | Ver si lo de 2001 se sostiene y qué peso del embase sigue mejor a las carreras |
| 10 | TU PROPIA DECISION (`cierre`) | La taquería: tacos servidos contra tacos cobrados por turno (números inventados); **reto 7** (★) | Mi decisión: el número, lo que deja fuera y la meta contra la que lo reviso |

**Criterio en una frase** (propuesta): «¿Qué mide realmente este número? Antes de pagar por un número, lee cómo se
calcula, qué deja fuera y qué tan de cerca sigue a la meta.»

**Biblioteca:** no hay laboratorio de nivel 10 todavía; la tarjeta que nombra la herramienta no enlaza ninguno.
**Siguiente caso:** E19 Volkswagen. El cierre no lo enlaza todavía porque su carpeta no existe; cuando exista, se agrega
`siguiente` en `ctx.cierre` de `caso-escenas.js`.

**Lo que se protege en pantalla:** la gráfica de la sección 4 no muestra la cifra de Oakland en embase hasta el primer
intento del reto 3, y la de la sección 6 no ofrece el eje de diferencia de carreras hasta el reto 6.

## 3. Intro (5 escenas, ~1 min)

El estacionamiento del estadio de noche (tocar a los tres jugadores que se van: Nueva York, Boston, San Luis) · las
nóminas de 2002 en pantalla VS (tocar cada columna de monedas: 39.7 contra 125.9 millones; titular de la AP clavado
sobre la escena) · la oficina (tocar la impresora: la tabla de los 30 equipos) · el marcador del estadio (tocar: 102 de
162 partidos en 2001) · expediente «SIN RESOLVER»: «¿En qué número de esa tabla apostarías tu poco dinero?».

Prueba de spoiler: la intro no muestra ninguna estadística de bateo, no dice qué número miró Oakland ni qué pasó en
2002, no nombra el libro, la película ni las herramientas (`herramientasOcultas: 3`). El título es «Menos de 40
millones» (la nómina de 39.7 redondeada hacia arriba en palabras, nunca «40»). Las fuentes de la ficha son la nota de
la AP (titular sobre salarios) y el Lahman.

Material real: `titular-ap-2002` (`listo`), el titular de la Associated Press en ESPN.com del 3 de abril de 2002,
redibujado como cita breve, sin el cuerpo de la nota. Transiciones: mosaico, barrido, iris y título (no hay una propia
del caso: `motor.js` es compartido; ver el reporte del PR).

## 4. Pendiente para el autor

- Aprobar los textos visibles (título, líneas de la intro y `despues`, avisos, papel inventado, opciones de la apuesta,
  de los retos 2, 4 y 5 con su opción irónica y de la firma, criterio en una frase).
- Generar la voz de la intro con el flujo «Voz de intros» (sin ella el harness falla).
- Confirmar el módulo del caso en la base (la clase 11 está en el Módulo 5 de `ESTRUCTURA_GENERACION_1.md`).
- Si quiere una foto del Coliseo de Oakland en la escena 1, buscar una en Wikimedia Commons con licencia verificada en
  la página del archivo (el entorno de construcción no llegó a Commons).
