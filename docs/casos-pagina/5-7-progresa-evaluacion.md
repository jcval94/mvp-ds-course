# Caso 5.7 en la página · «Progresa: quién entra primero» (México, 1997-2000)

**Estado:** construido el 19 dic 2026 como propuesta para el autor (sitio: `site/casos/5-7/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo, como `docs/casos-pagina/6-3-salario-minimo-nj-1992.md`. Lo privado (claves
de los retos, rúbricas, plan docente y el bloque de `casos/caso_5_7.py`) vive en
`docs/casos-pagina/5-7-progresa-evaluacion-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **ID provisional:** 5.7 es el caso S06 de `docs/ESTRUCTURA_GENERACION_1.md`. El backend pide un ID «módulo.caso»; si el
  autor confirma otro, cambian la carpeta `site/casos/5-7/`, los ids de `escenas.js` y `caso-escenas.js` y el `.py`.
- **Ficha:** `casos/staging/progresa-evaluacion.json` (estado `candidate`; falta la revisión independiente).
- **Datos:** `casos/data/progresa-evaluacion/cifras.csv` con las cifras **reales** publicadas de la evaluación (IFPRI,
  Schultz 2001, J-PAL, Parker y Vogl 2018), con fuente por fila; `comunidades_ilustrativas.csv` con 506 comunidades
  **simuladas** (`generar.py`, CC0) para el sorteo, la comparación «las más marginadas primero», el informe del asistente y
  el laboratorio de tamaño de muestra. No hay datos por comunidad con licencia abierta: el depósito de la UK Data Service da
  acceso abierto solo al cuestionario. Cada sección con comunidades simuladas lo avisa en pantalla; las secciones con
  cifras reales dicen «Datos reales».
- **Clase:** 9 (Módulo 5 «¿Funcionó?», «El sorteo que convenció al mundo»), caso principal.
- **Hábito:** `comparar` (¿contra qué lo comparo?). **Nivel:** 9. **Peldaño:** 4, una comparación justa: un sorteo, una
  prueba de balance y dos restas; no hace falta un modelo.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** restar con signo y usar la calculadora 8 bits; leer una tabla; el caso 6.3 (restar dos veces).
- **Objetivo observable:** ante la decisión de quién recibe primero un programa que no alcanza para todos, el alumno ve que
  elegir a los más necesitados deja dos grupos distintos desde el primer día, sortea el orden y comprueba que los grupos
  quedan parecidos, encuentra el error del asistente (comparar contra un promedio que incluye al propio grupo), calcula con
  datos reales cuánto cambió el paso a secundaria, mide cuántas comunidades hacen falta para que el azar no fabrique el
  efecto y firma su recomendación.
- **Herramienta (se usa antes de nombrarse):** asignación aleatoria con entrada escalonada y prueba de balance. Se nombra
  en la sección `sorteo`, después del reto 3. Efecto promedio se nombra en `escuelas`, después del reto 5; tamaño de
  muestra y poder, en `muestra`, después del reto 6.
- **Trabajo con IA (nivel 9):** encargo al asistente en cuatro partes, informe con error plantado (compara contra el
  promedio general de la lista, que incluye a las comunidades que entran primero) y mesa de verificación con cuatro
  comprobaciones.
- **Sin cambios en el motor:** el plano de comunidades y el histograma del laboratorio son del caso (`plano()` y el
  laboratorio en `caso-escenas.js`).

## 1. Cuidado con el tema

Es un caso de política social con familias pobres reales. El caso no juzga a las familias ni al programa: pregunta cómo
decidir un orden cuando no alcanza para todos y contra qué se compara. Sin víctimas; la opción con humor de oficina del
reto 4 apunta a la confianza ciega en el asistente, nunca a las familias. El papel del alumno (en el equipo que pone en
marcha el programa en 1997 y, en la firma, asesor de un gobierno nuevo en 2000) es inventado y la página lo dice.

## 2. Recorrido · «¿Quién entra primero?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Agosto de 1997: la lista de 506 comunidades, el calendario (320 ahora, 186 después) y el informe del asistente con sello BORRADOR; qué es el paso a secundaria; avisos de datos reales y simulados y de personas reales | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Una mesa con la lista y dos charolas, AHORA y DESPUES | Elegir cómo se escogen las 320 y por qué |
| 3 | LAS MAS POBRES PRIMERO (`necesidad`) | Las 506 comunidades simuladas en un plano (marginación contra paso a secundaria) | Dar el programa a las 320 más marginadas y ver los dos grupos. **Reto 1** (★): la brecha antes del programa. Tarjeta de fricción. **Reto 2** (★): por qué no sirve comparar después |
| 4 | EL SORTEO (`sorteo`) | El mismo plano; cada sorteo revuelve los colores y anota en la libreta la diferencia antes del programa | Sortear al menos tres veces. **Reto 3** (★): qué deja el sorteo. Tarjeta que nombra la herramienta |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | Encargo en cuatro partes; el informe que compara las dos propuestas contra una «referencia»; mesa de verificación | Escribir el encargo; comprobar (contar, comparar con el reto 1, caso inventado, leer la recomendación); **reto 4** (★★, error plantado) |
| 6 | EN LAS ESCUELAS (`escuelas`) | Datos reales (Schultz, 2001, tabla 3): diferencia de inscripción entre comunidades que entraron primero y las que esperaron, antes y después, todos, niñas y niños | **Reto 5** (★★): la diferencia de después menos la de antes. Tarjeta del efecto promedio |
| 7 | CUANTAS COMUNIDADES (`muestra`) | Laboratorio: 10, 30, 100 o 506 comunidades, mil sorteos sin programa, histograma y conteo de diferencias de 9 puntos o más | **Reto 6** (★★★): el número más chico de comunidades. Tarjeta de tamaño de muestra y poder. Verificación con dos comprobaciones |
| 8 | FIRMA TU DECISION (`firma`) | Año 2000: un gobierno nuevo revisa el programa | Recomendación, número en una frase, certeza, lo que no sé, qué me haría cambiar, contra qué comparé |
| 9 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. Cómo se eligió (al azar, 60 y 40), el balance (Behrman y Todd), lo que midieron (IFPRI, Schultz), la presión política, lo que pasó después (Oportunidades, Prospera, más de 60 países), lo que no se sabe, mitos | Comparar su apuesta y su firma |
| 10 | TU PROPIA DECISION (`cierre`) | La taquería: días sorteados con salsa nueva (números inventados); **reto 7** (★) | Mi decisión: qué estreno, quién va primero y contra qué lo comparo |

**Criterio en una frase** (propuesta): «¿Contra qué lo comparo? Si no puedes llegar a todos a la vez, sortea quién va
primero, revisa que los grupos queden parecidos y deja que los que esperan sean tu comparación.»

**Biblioteca:** la tarjeta que nombra la herramienta no enlaza ningún laboratorio. Ya existe uno de nivel 9 sobre asignación
aleatoria (`labs/level-9/ab-testing.html`; 5.8 enlaza `labs/level-9/experimentacion.html`): enlazarlo es decisión del autor
(cambia `nombrar()` en `caso-escenas.js` y `BIBLIOTECA` en el `.py`).
**Siguiente caso:** E15 Scared Straight (`../5-8/`, carpeta provisional de la otra tanda; confirmar).

## 3. Intro (5 escenas, ~1 min) · «320 DE 506»

Un pueblo del campo al amanecer (tocar la escuela y la clínica: las dos condiciones) · la encuesta casa por casa, con el
encabezado redibujado del cuestionario de 1997 (tocar cada casa) · el mapa de las 506 comunidades de siete estados (tocar
el mapa: cascada y contador) · la camioneta del programa y dos marcadores, PRIMERO y DESPUES (~18 MESES) (tocar los dos:
320 y 186) · expediente «SIN RESOLVER»: «¿Cuáles eliges, y cómo sabrás después si el programa funcionó?». Prueba de
spoiler: no dice cómo se eligió a las 320, no nombra el sorteo ni las herramientas (`herramientasOcultas: 3`) y no dice
qué pasó en las escuelas; las fuentes de la ficha no adelantan el diseño.

Material real: el encabezado del cuestionario de la Encuesta de Características Socioeconómicas de los Hogares de 1997,
redibujado en 8 bits (`medios/encaseh-1997.webp`, `listo`), con licencia CC BY 4.0 del depósito de UK Data Service
ReShare (colección 852305).

## 4. Pendiente para el autor

- Aprobar los textos visibles (título «320 DE 506», líneas de la intro, `despues`, avisos, papel inventado, opciones de la
  apuesta, de los retos 2, 3, 4 y 6 y de la firma, criterio en una frase).
- Confirmar el ID definitivo (5.7 es provisional) y la carpeta del siguiente caso (E15).
- Generar la voz de la intro con el flujo «Voz de intros» (sin ella, `python -m harness all` falla en `site/casos/5-7/voz`).
- Decidir si se busca una foto real de una comunidad rural de los siete estados para la escena 1.
