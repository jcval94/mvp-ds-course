# Caso 7.10 (D04) en la página · «La cuarta oportunidad en el futbol americano» (NFL, 1998-2000)

**Estado:** construido el 19 dic 2026 como propuesta para el autor (sitio: `site/casos/7-10/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo, como `docs/casos-pagina/7-1-moneyball-oakland-2002.md`. Lo privado
(claves de los retos, rúbricas, plan docente y el bloque de `casos/caso_7_10.py`) vive en
`docs/casos-pagina/7-10-cuarta-oportunidad-nfl-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Id:** 7.10 es provisional; corresponde a D04 del temario (`docs/ESTRUCTURA_GENERACION_1.md`, clase 16). Carpeta
  `site/casos/7-10/`.
- **Ficha:** `casos/staging/cuarta-oportunidad-nfl.json` (estado `candidate`; falta la revisión independiente).
- **Cifras reales:** `casos/data/cuarta-oportunidad-nfl/cifras.csv`, 31 cifras con fuente y página: las publicadas por
  Romer (2006, *Journal of Political Economy* 114(2)) con los datos jugada por jugada de las temporadas 1998 a 2000 de la
  NFL, y tres de la Associated Press sobre 2017 y 2025. Una sola es cuenta propia con las de Romer (lo que vale fallar,
  cerca de 1.5) y la página lo dice donde aparece. Los únicos números inventados son los de la taquería del cierre, y
  el caso lo dice en pantalla.
- **Por qué no hay jugadas sueltas:** los datos jugada por jugada de nflverse no tienen licencia abierta (el código de
  `nflreadr` es MIT, pero los datos «belong to their respective owners»). El caso trabaja con las cifras publicadas y no
  copia jugadas. Con eso, la opción de un tramo en Colab que `docs/PAGINA_O_COLAB.md` dejaba abierta queda cerrada
  hasta que haya datos con licencia.
- **Clase:** 16 (Módulo 7 «Predecir sin engañarte», «Cuánto cuesta equivocarse»), caso principal.
- **Hábito:** `decision` (¿qué decisión cambia con esto?). **Nivel:** 7 (evaluación). **Peldaño:** 3 a 4: una regla
  simple (lo que vale cada opción por intento, a mano) y una comparación justa (las dos opciones con las mismas
  cuentas, contando lo que sigue). No hace falta un modelo; el de Romer (programación dinámica con todas las jugadas)
  aparece solo en la revelación, como lo que hizo el economista.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** multiplicar, sumar y restar con la calculadora 8 bits; leer una tabla y unas barras.
- **Objetivo observable:** ante la regla de siempre («patea, la jugada falla más de la mitad de las veces»), el alumno
  calcula a mano cuánto vale por intento cada opción, mueve la probabilidad hasta que la decisión cambia, encuentra el
  error plantado en la tarjeta del asistente, agrega lo que pasa después de la jugada y ve que la raya se mueve tanto
  que la decisión deja de depender de afinar la probabilidad; firma qué le dice al entrenador y qué número la cambiaría.
- **Herramienta (se usa antes de nombrarse):** valor esperado y punto de equilibrio (umbral de decisión), nombrados en
  la sección `valor` después del reto 4; análisis de sensibilidad, nombrado en `despues` después del reto 7.
- **Trabajo con IA (nivel 7):** encargo al asistente (qué quiero, con qué datos, cómo sabré que está bien, qué no debe
  hacer), verificación de su tarjeta con cuatro comprobaciones y error plantado (dónde está y la clave viven solo en el
  backend).
- **Componentes nuevos, solo del caso** (en `caso-escenas.js`, sin cambios en el motor): el control de umbral (dos
  barras con la misma escala y un deslizador de probabilidad), el laboratorio con cuatro deslizadores y la tira del
  campo con las distancias críticas de Romer. Si 8.8 o E23 usan un control de umbral parecido, conviene pasarlo a
  `piezas.js`.

## 1. Cuidado con el tema

Sin víctimas. El reto del informe lleva una opción con humor de oficina sobre la confianza ciega en el asistente. El
papel del alumno (en la cabina del equipo) es inventado y la página lo dice. No hay diálogos de personas reales: en la
intro, el entrenador, el pateador y los jugadores son figuras genéricas. Romer aparece solo con lo que escribió, y su
título se lee hasta la revelación.

## 2. Recorrido · «¿Patear o ir por el touchdown?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Primer cuarto, cuarta y gol en la yarda 2: tres piezas (el reglamento, las cifras de esas temporadas, el informe del asistente con sello BORRADOR); cómo se juega; aviso de cifras reales y de por qué no hay jugadas sueltas | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | El balón junto a la línea de gol, los postes al fondo | Elegir qué le recomienda al entrenador y por qué |
| 3 | LAS CIFRAS DE LA YARDA 2 (`premios`) | Tabla: puntos si sale y qué tan seguido sale cada opción | **Reto 1** (★): de 100 intentos, en cuántos se queda sin puntos. Tarjeta de fricción: la que menos falla. **Reto 2** (★): qué deja fuera la regla de elegir la que menos falla |
| 4 | CUANTO VALE CADA OPCION (`valor`) | 100 intentos iguales; calculadora; después, el control de umbral (dos barras y la probabilidad) | **Reto 3** (★★): puntos por intento de ir, a mano. **Reto 4** (★★): mover la probabilidad hasta que la decisión cambie. Tarjeta que nombra la herramienta |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | Encargo en cuatro partes; la tarjeta con sello BORRADOR (tabla y recomendación); mesa de verificación | Escribir el encargo; comprobar (su reto 3, la probabilidad, el gol de campo, cómo lo calculó); **reto 5** (★★, error plantado) |
| 6 | LO QUE SIGUE (`despues`) | La patada de salida (0.62) y el rival en su yarda 2 (cerca de 1.5, cuenta propia avisada); tabla de totales; el control con dos formas de contar | **Reto 6** (★★): cuánto más vale ir por intento, contando lo que sigue. **Reto 7** (★★): qué cambia si el equipo anota 30 de cada 100. Tarjeta que nombra el análisis de sensibilidad. Verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | Lo que le dices al entrenador | Decisión, frase, certeza, lo que no sé, qué me haría cambiar, qué número cambiaría mi decisión y hasta dónde |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. El estudio y su título, las nueve de nueve, 959 de 1,068 y 9 de 1,604 en barras, cuánto valía, por qué (sin resolver), 2017 contra 2025 en barras, lo que no se sabe, mitos | Comparar su apuesta y su firma |
| 9 | LABORATORIO (`laboratorio`) | Cuatro deslizadores (probabilidad y los tres valores) con las dos formas de contar como punto de partida; la tira del campo con las distancias críticas que publica Romer | Ver dónde queda la raya y qué tan lejos está la probabilidad; recorrer las zonas del campo |
| 10 | TU PROPIA DECISION (`cierre`) | La taquería: el puesto del domingo (números inventados); **reto 8** (★) | Mi decisión: la costumbre, la cuenta y el número que la cambiaría |

**Criterio en una frase** (propuesta): «¿Qué decisión cambia con esto? Antes de seguir la costumbre, calcula cuánto vale
cada opción y busca qué número, si cambiara, cambiaría tu decisión.»

**Biblioteca:** no hay laboratorio de nivel 7 enlazado todavía; la tarjeta que nombra la herramienta no enlaza ninguno.
**Siguiente caso:** 8.8 Los subsidios en Países Bajos. El cierre no lo enlaza porque su carpeta no existe todavía;
cuando exista, se agrega `siguiente` en `ctx.cierre` de `caso-escenas.js`.

**Lo que se protege en pantalla:** el control de umbral aparece hasta el primer intento (o el salto) del reto 3 y, si
el reto 3 se saltó, la barra de ir queda oculta en 45 de cada 100; el control con «lo que sigue» aparece hasta el reto 6.
Ningún texto del sitio escribe la clave de un reto.

**Diferencia con el otro caso de la clase:** 8.8 (`quien`) mueve un umbral de un puntaje de riesgo y cuenta a quién
le cae el error por grupo. Aquí el umbral es una probabilidad contra el valor de dos opciones y la pregunta es qué
número cambia la decisión; no hay conteo por grupo.

## 3. Intro (5 escenas, ~1 min)

El estadio de noche y el balón a dos yardas (tocar el balón: «4A Y GOL · YARDA 2») · la banca (el pateador camina a la
red y el equipo espera en el campo; tocar a cada uno: PATEAR, IR) · pantalla VS (tocar cada lado: 3 puntos y CASI
SEGURO; 7 puntos y 45 cuadros de 100) · la oficina de noche, con el encabezado del artículo clavado sobre la escena
(tocar la pila de hojas: 732 primeros cuartos) · expediente «SIN RESOLVER»: «¿Qué le dirías al entrenador, y qué dato
te haría cambiar de opinión?».

Prueba de spoiler: la intro no dice qué hacían los equipos ni qué conviene, no muestra el título del artículo (tapado
con barras en el encabezado) y no nombra las herramientas (`herramientasOcultas: 3`). Las fuentes de la ficha citan la
revista y el glosario de la NFL sin el título del artículo. El título de la intro es «A dos yardas».

Material real: `encabezado-jpe-2006` (`listo`), el encabezado del artículo de Romer redibujado como cita breve: revista,
año, volumen y número, firma y afiliación; el título y el texto tapados. Transiciones: mosaico, barrido, iris y título
(no hay una propia del caso: `motor.js` es compartido).

## 4. Pendiente para el autor

- Aprobar los textos visibles (título, líneas de la intro y `despues`, avisos, papel inventado, opciones de la apuesta,
  de los retos 2, 5 y 7 con su opción irónica, y de la firma, criterio en una frase).
- Generar la voz de la intro con el flujo «Voz de intros» (sin ella el harness falla).
- Decidir el id definitivo (7.10 es provisional para D04).
- Si quiere una foto de un estadio o de unos postes en la escena 1, buscarla en Wikimedia Commons con licencia
  verificada en la página del archivo (el entorno de construcción no llegó a Commons).
