# Caso 8.10 (D08) en la página · «Cerrar la ciudad con pocos datos: influenza 2009» (México, abril y mayo de 2009)

**Estado:** construido el 26 dic 2026 como propuesta para el autor (sitio: `site/casos/8-10/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo, como `docs/casos-pagina/7-10-cuarta-oportunidad-nfl.md`. Lo privado
(claves de los retos, rúbricas, plan docente y el bloque de `casos/caso_8_10.py`) vive en
`docs/casos-pagina/8-10-influenza-mexico-2009-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Id:** 8.10 es provisional; corresponde a D08 del temario (`docs/ESTRUCTURA_GENERACION_1.md`, clase 18). Carpeta
  `site/casos/8-10/`. En el backend, `MODULO = 8` (no hace falta `MODULO_CATALOGO`).
- **Ficha:** `casos/staging/influenza-mexico-2009.json` (estado `candidate`; falta la revisión independiente).
- **Cifras reales:** `casos/data/influenza-mexico-2009/partes.csv` (16 partes del 23 de abril al 12 de mayo de 2009,
  tal como se publicaron ese día: confirmados de la OMS y sospechosos de la OPS y del MMWR, con fuente por renglón) y
  `hechos.csv` (28 cifras y fechas de la revelación). `site/casos/8-10/datos.js` copia los partes sin las muertes. Los
  únicos números inventados son los de la taquería del cierre, y el caso lo dice en pantalla.
- **Clase:** 18 (Módulo 8 «Patrones y futuro», «Pronosticar la próxima ola»), caso principal.
- **Hábito:** `decision` (¿qué decisión cambia con esto?). **Nivel:** 9 (datos temporales). **Peldaño:** 2 a 3: mirar
  los partes día por día y una regla simple (qué dato y qué valor cambian la decisión, escritos antes de verlos). No hay
  modelo: el pronóstico del presente se nombra y se practica a mano en la taquería; el modelo de Chowell y colegas
  aparece solo en la revelación.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** dividir, restar y contar días con la calculadora 8 bits; leer una tabla y unas barras.
- **Objetivo observable:** con los partes que llegan de uno en uno, el alumno decide cada día antes de ver el
  siguiente, descubre que los confirmados siguen al laboratorio y no al contagio, calcula cuánto habría tardado una
  regla de «esperar confirmados», explica por qué la curva por fecha de inicio parece bajar al final, encuentra el error
  plantado en la tarjeta del asistente, elige con qué dato reabrir y firma su recomendación con el dato que lo haría
  cambiar.
- **Herramienta (se usa antes de nombrarse):** retraso de notificación, con sus dos fechas (fecha de inicio de
  síntomas y fecha de reporte) y el nowcasting (pronosticar el presente), nombrados en la sección `fechas` después del
  reto 4.
- **Trabajo con IA (nivel 9):** encargo al asistente (qué quiero, con qué datos, cómo sabré que está bien, qué no debe
  hacer), mesa de verificación con cuatro comprobaciones y error plantado (dónde está y la clave viven solo en el
  backend).
- **Componente nuevo, solo del caso** (en `caso-escenas.js`, sin cambios en el motor): la **serie con ventana**: los
  partes llegan de uno en uno, la gráfica tapa lo que «aún no llega» y el botón del parte siguiente se activa solo
  cuando el alumno decide qué hace ese día (`control` «dia», sin calificación). La escala es fija en cada sección (0 a
  30, 0 a 900 y 0 a 2,100 en la revelación). Si E16 o 9.2 usan una serie con ventana parecida, conviene pasarla a
  `piezas.js`.

## 1. Cuidado con el tema

Caso con víctimas (`docs/GUIA_CASOS.md`): aviso de contenido al abrir el expediente y en el `noscript` de la intro; sin
humor y sin opción irónica en ningún reto; las muertes no aparecen en los partes de la página ni en la intro: el daño se
menciona una sola vez, en la revelación («al 29 de mayo, 97 personas con infección confirmada por laboratorio habían
muerto», CDC). Sin fotos de personas ni de hospitales por dentro: la intro dibuja edificios, una escuela, una pantalla de
cifras y una oficina, y el material real es el encabezado de un informe. El papel del alumno (asesor de la Secretaría de
Salud) es inventado y la página lo dice. No hay diálogos de personas reales.

## 2. Recorrido · «¿Cerrar o esperar?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Aviso de contenido; jueves 23 de abril; tres piezas (los partes, las definiciones, el informe del asistente con sello BORRADOR); qué es sospechoso, probable y confirmado; aviso de cifras reales y de días sin parte | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Lo que se sabe el jueves 23 (OMS y Chowell y colegas) | Elegir qué recomienda para el viernes y por qué |
| 3 | LOS PARTES DEL DIA (`partes`) | Serie con ventana del 23 al 29 de abril (escala 0 a 30): confirmados de la OMS, sospechosos con su definición y notas de la fuente; tabla de los partes que ya llegaron | Decidir cada día (cerrar más, dejar como está, reabrir) antes de ver el siguiente. **Reto 1** (★): sospechosos por confirmado el miércoles 29. Tarjeta de fricción «Tres días en 26». **Reto 2** (★): cuánto dice ese dato del contagio |
| 4 | LA SEGUNDA SEMANA (`fechas`) | La ventana sigue del 30 de abril al 5 de mayo (escala 0 a 900); la regla de esperar 100 confirmados; la curva por fecha de inicio que publicaron los CDC con datos al 30 de abril (solo las cuatro cifras de su texto) | Decidir cada día. **Reto 3** (★★): cuántos días después del parte del 23 de abril (con el que se decidió el cierre real) llega el parte que dispara esa regla. **Reto 4** (★★): por qué se veían tan pocos casos al final de la curva. Tarjeta que nombra la herramienta |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | Encargo en cuatro partes; la tarjeta del martes 5 de mayo con sello BORRADOR (tabla y recomendación); mesa de verificación; calculadora | Escribir el encargo; comprobar (los partes, la nota de la OMS del 4 de mayo, qué mide cada renglón, qué fechas usa); **reto 5** (★★, error plantado) |
| 6 | CON QUE DATO REABRES (`reabrir`) | Los cuatro datos que hay sobre la mesa el martes 5 | **Reto 6** (★★): cuál dice mejor si el contagio va de bajada. Verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | Lo que recomienda para las escuelas el martes 5 | Decisión, frase, certeza, lo que no sé, qué me haría cambiar, qué dato y con qué valor (escrito antes de verlo) y qué piensa del cierre del 24 con lo que se sabía |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. Lo que se decidió, la curva completa (pico el 27 de abril con 375), cuántos eran (Fraser y colegas), cuánto ayudó (29 a 37 %), cuánto costó, el daño (una vez), la siguiente ola, lo que no se sabe y mitos; barras del día más alto según cuándo se miró; todos los partes hasta el 12 de mayo con las medidas marcadas; sus decisiones día por día junto a las de entonces | Comparar su apuesta, sus decisiones y su firma |
| 9 | LABORATORIO (`laboratorio`) | Su regla de disparo («cierro cuando el parte llegue a N confirmados») contra los partes reales: qué día se dispara, contra el parte del 23 (el de la decisión real) y contra el 27 de abril | Mover N y ver cómo el laboratorio, no el contagio, decide el día |
| 10 | TU PROPIA DECISION (`cierre`) | La taquería: pedidos de oficinas que se registran tarde (números inventados); **reto 7** (★) | Mi decisión: el número que llega tarde y el dato que me haría cambiar |

**Criterio en una frase** (propuesta): «¿Qué decisión cambia con esto? Cuando los datos llegan tarde, decide antes qué
dato te haría cambiar y no confundas lo que todavía no llega con lo que bajó.»

**Biblioteca:** no hay laboratorio de nivel 9 enlazado todavía; la tarjeta que nombra la herramienta no enlaza ninguno.
**Siguiente caso:** el cierre enlaza a 10.3 (Google Flu Trends), el caso de costo de la misma clase.

**Lo que se protege en pantalla:** el botón del parte siguiente no se activa sin una decisión del día; los retos de cada
sección aparecen hasta que la ventana llega a su último parte; la curva del 30 de abril aparece hasta el primer intento
(o el salto) del reto 3; la tarjeta que nombra la herramienta aparece aunque se salte el reto 4; la curva del 29 de mayo
(el pico real) solo está en la revelación. Ningún texto del sitio escribe la clave de un reto.

**Diferencia con el otro caso de la clase:** 10.3 Google Flu Trends (`fuera`) compara un pronóstico semanal contra una
línea base ingenua. Aquí no hay pronóstico que evaluar ni línea base: el alumno decide día por día con una serie que
llega tarde y aprende a separar la fecha del reporte de la fecha del contagio.

## 3. Intro (5 escenas, ~1 min) · «23 de abril»

La Ciudad de México de noche con los volcanes al fondo y un hospital (tocarlo: sus ventanas se encienden y un marcador
llega a «más de 854» neumonías) · una escuela de mañana (tocar la campana: cinco estudiantes cruzan el patio; «34
millones») · pantalla VS del jueves 23 (tocar cada lado: más de 854 neumonías en la capital contra 18 casos confirmados
en Canadá) · la sala de decisiones, con el encabezado del informe de los CDC clavado sobre la escena (tocar el
calendario: pasa del 23 al 30 y cae una hoja de parte por día) · expediente «SIN RESOLVER»: «¿Cierras las escuelas de
una ciudad entera con lo que sabes hoy?».

Prueba de spoiler: la intro no dice qué se decidió, no muestra la curva ni dice por qué los conteos cambian, y no nombra
las herramientas (`herramientasOcultas: 3`). Las fuentes de la ficha (OMS del 24 de abril, Chowell y colegas, MMWR del 5
de junio y del 30 de abril) se citan solo por lo que usa la intro. No hay muertes en la intro.

Material real: `encabezado-mmwr-2009` (`listo`), el encabezado de la versión en español del MMWR del 30 de abril de
2009 redibujado en 8 bits: publicación, fecha y título; el texto tapado. Todo el material del MMWR es de dominio público
(<https://cdc.gov/mmwr/about.html>). Transiciones: mosaico, barrido, iris (sobre el calendario) y título (no hay una
propia del caso: `motor.js` es compartido).

## 4. Pendiente para el autor

- Aprobar los textos visibles (título «23 de abril», líneas de la intro y `despues`, avisos, papel inventado, opciones
  de la apuesta, de los retos 2, 4, 5 y 6 y de la firma, criterio en una frase).
- Generar la voz de la intro con el flujo «Voz de intros» (sin ella el harness falla).
- Decidir el id definitivo (8.10 es provisional para D08).
- Si quiere una foto de la ciudad o de una escuela de 2009 en la escena 1 o 2, buscarla en Wikimedia Commons con
  licencia verificada en la página del archivo (el entorno de construcción no llegó a Commons) y sin personas enfermas.
