# Caso 9.6 (S20) en la página · «¿Qué le delego al asistente?» (Boston Consulting Group, 2023)

**Estado:** construido el 26 dic 2026 como propuesta para el autor (sitio: `site/casos/9-6/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo, como `docs/casos-pagina/7-10-cuarta-oportunidad-nfl.md`. Lo privado
(claves de los retos, rúbricas, plan docente y el bloque de `casos/caso_9_6.py`) vive en
`docs/casos-pagina/9-6-consultores-gpt4-bcg-2023-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Id:** 9.6 es provisional; corresponde a S20 «La frontera irregular de la IA» del temario
  (`docs/ESTRUCTURA_GENERACION_1.md`, clase 19). Carpeta `site/casos/9-6/`.
- **Ficha:** `casos/staging/consultores-gpt4-bcg-2023.json` (estado `candidate`; falta la revisión independiente).
- **Cifras reales:** `casos/data/consultores-gpt4-bcg-2023/cifras.csv`, 20 cifras con fuente por renglón, del documento
  de trabajo de Harvard Business School 24-013 (Dell'Acqua, McFowland, Mollick y otros, 2023) y de su versión publicada
  en *Organization Science* 37(2) (2026). Donde las dos versiones difieren (la mejora de calidad de la tarea del calzado:
  «más de 40 %» en 2023, 32 % en 2026; un grupo de la tarea de las marcas: 70 y 70.6), el caso usa la publicada y la
  revelación lo cuenta.
- **Inventados, y la página lo dice donde aparecen:** el papel del alumno (coordina un equipo en la firma), la cafetería
  de «La prueba en chiquito» (imita la forma de la tarea de las marcas, cuyo contenido no es público), la semana del
  equipo, el plan del asistente (con un error plantado) y la taquería.
- **Clase:** 19 (Módulo 9 «Tu equipo de agentes», «Cómo piensa (y alucina) un LLM»), caso principal.
- **Hábito:** `decision` (¿qué decisión cambia con esto?): la decisión es qué delegar, qué probar antes y qué hacer en
  persona, tarea por tarea. **Nivel:** 13. **Peldaño:** 2 a 4: mirar los marcadores, una regla simple (probar con un caso
  cuya respuesta se conoce) y una comparación justa (lo que contesta el asistente contra la respuesta trabajada a mano).
  No hay modelo que ajustar: el «modelo» es el asistente y se evalúa, no se entrena.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** restar, dividir y sacar un promedio con la calculadora 8 bits; leer una tabla y unas barras; tener
  a la mano un asistente de IA en otra pestaña (Claude, o el que use la clase).
- **Objetivo observable:** ante la regla pareja («úsenlo en todo» o «nunca para cifras»), el alumno lee los dos
  marcadores reales, calcula cuánto mejoró una tarea y cuánto empeoró la otra, ve que lo equivocado se veía mejor armado,
  resuelve a mano un caso con una nota que contradice a la tabla, se lo encarga a un asistente en otra pestaña y compara,
  encuentra el error plantado en el plan del asistente y firma qué delega, qué prueba antes y qué hace una persona.
- **Herramienta (se usa antes de nombrarse):** frontera tecnológica irregular (dentro y fuera de la frontera) y caso
  dorado, nombrados en la sección `prueba` después del reto 5.
- **Trabajo con IA (nivel 13):** encargo en cuatro partes que el alumno manda de verdad a un asistente en otra pestaña
  (la página arma el texto para copiar; no manda nada ni guarda la respuesta del asistente, solo lo que el alumno anota
  que pasó), y verificación del plan de un asistente con cuatro comprobaciones y un error plantado (dónde está y la
  clave viven solo en el backend).
- **Componentes nuevos, solo del caso** (en `caso-escenas.js`, sin cambios en el motor): la caja de texto con «Copiar
  el texto» para pegar en otra pestaña y la clasificación de la semana (seis grupos de tres botones). Si 12.7 o los casos
  de la clase 20 piden algo parecido para copiar un encargo, conviene pasarlo a `piezas.js`.

## 1. Cuidado con el tema

Sin víctimas. El reto del plan lleva una opción con humor de oficina sobre la confianza ciega en el asistente. No hay
diálogos de personas reales: los consultores de la intro son figuras genéricas y los investigadores aparecen solo con lo
que escribieron. La página pide no pegar datos propios ni de clientes en el asistente: el caso de prueba es inventado.

## 2. Recorrido · «¿Qué le delego al asistente?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Primavera de 2023, mañana el equipo tiene el asistente: cuatro piezas (las dos tareas, los marcadores cerrados, el plan del asistente con sello BORRADOR); cómo se armó la prueba; aviso de cifras reales | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Un escritorio de madrugada con la computadora encendida | Elegir qué regla le da a su equipo y por qué |
| 3 | LA TAREA DEL CALZADO (`calzado`) | Tabla: tareas terminadas, tiempo y calificación de calidad (4.37 y los puntos que sube cada grupo) | **Reto 1** (★): cuánto por ciento subió la calidad con capacitación. Tarjeta: la lectura obvia |
| 4 | LA TAREA DE LAS MARCAS (`marcas`) | Barras de aciertos por grupo (84.5, 70.6 y 60 de cada 100); después, el otro marcador: qué tan bien armada estaba la recomendación (+1.47, 25.1 %; 17.9 % sin capacitación), también entre las equivocadas | **Reto 2** (★★): cuántos aciertos menos en promedio. **Reto 3** (★): qué dicen juntos los dos marcadores. Tarjeta de fricción: una regla pareja no alcanza |
| 5 | LA PRUEBA EN CHIQUITO (`prueba`) | La cafetería inventada (tabla y tres notas); encargo en cuatro partes; caja para copiar y probar en otra pestaña; qué pasó | **Reto 4** (★★): qué sucursal recomienda, a mano. Encargo y prueba con el asistente (se anota, no se califica). **Reto 5** (★★): qué ponía a la tarea de las marcas del lado malo. Tarjeta que nombra la herramienta |
| 6 | EL PLAN DEL ASISTENTE (`semana`) | La semana del equipo (seis tareas inventadas); el plan del asistente con sello BORRADOR; mesa de verificación | Clasificar las seis tareas; comprobar (dos marcadores, consultores, de dónde sale cada cifra); **reto 6** (★★, error plantado); verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | La regla para el equipo | Regla, frase, certeza, lo que no sé, qué me haría cambiar y qué tarea probaría primero |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. El estudio y su título, la firma y el azar, por qué la tarea de las marcas quedó fuera, lo que se veía, centauros y cíborgs, las dos versiones, lo que no se sabe, mitos | Comparar su apuesta y su firma |
| 9 | TU PROPIA DECISION (`cierre`) | La taquería: Don Juan prueba al asistente con 10 sábados (números inventados); **reto 7** (★) | Mi decisión: qué delega, qué prueba antes y qué hace en persona |

**Criterio en una frase** (propuesta): «¿Qué decisión cambia con esto? Antes de delegar un tipo de tarea a la IA,
pruébala con un caso cuya respuesta conoces y decide tarea por tarea, no con una regla pareja.»

**Biblioteca:** no hay laboratorio de nivel 13 enlazado todavía; la tarjeta que nombra la herramienta no enlaza ninguno.
**Siguiente caso:** 12.7, el caso del costo del error de la clase 19 (`siguiente` de `ctx.cierre` apunta a `../12-7/`).

**Lo que se protege en pantalla:** el encargo aparece hasta el primer intento (o el salto) del reto 4, para que el
alumno resuelva la cafetería sin asistente; el reto 5 aparece hasta que anota qué pasó en su prueba (hay una opción
«No pude probarlo»); el plan del asistente aparece hasta que el alumno clasificó las seis tareas. Ningún texto del sitio
escribe la clave de un reto ni los porcentajes que el alumno calcula.

**Diferencia con el otro caso de la clase:** 12.7 (Avianca, `verificar`) comprueba cita por cita contra el registro
judicial. Aquí no se verifican citas: se decide qué delegar según el lado de la frontera en que cae cada tarea, se
prueba una tarea con respuesta conocida y el error del plan es de otra clase que el de 12.7 (el detalle vive en el
documento privado del backend).

## 3. Intro (5 escenas, ~1 min)

La ciudad de noche y la torre de la firma, con la portada del documento clavada sobre la escena (tocar la torre: se
encienden las ventanas y CONSULTORIA) · el piso de oficina al amanecer (tocar los escritorios: dos pantallas se encienden
y el marcador cuenta 758 consultores) · pantalla VS con las dos tareas (tocar cada una: 18 PASOS; CIFRAS Y NOTAS) · la sala
donde se califican las entregas (tocar la pila: el marcador de la tarea 1 sube a +12.2 y +25.1 por ciento; el de la
tarea 2 sigue en «? ? ?») · expediente «SIN RESOLVER»: «¿A qué tareas le darías el asistente a tu equipo, y cómo lo
sabrías?».

Prueba de spoiler: la intro no dice qué pasó en la tarea de las marcas, no muestra el título del documento (tapado con
barras) y no nombra las herramientas (`herramientasOcultas: 2`). Las fuentes de la ficha citan la escuela, el número del
documento y la revista, sin el título. El título de la intro es «Dos tareas, un asistente» y el del caso, «¿Qué le delego
al asistente?».

Material real: `portada-documento-2023` (`listo`), la portada del documento de trabajo redibujada como cita breve: la
escuela, el número y los autores; el título y el texto tapados. Transiciones: mosaico, barrido, iris y título.

## 4. Pendiente para el autor

- Aprobar los textos visibles (títulos, líneas de la intro y `despues`, avisos, papel inventado, la cafetería, la semana
  del equipo, opciones de la apuesta, de los retos 3 a 7 con su opción irónica y de la firma, criterio en una frase).
- Confirmar que la clase usa Claude en otra pestaña (la fila de `docs/PAGINA_O_COLAB.md` lo dice) y que los alumnos
  tienen acceso; la página acepta «No pude probarlo».
- Generar la voz de la intro con el flujo «Voz de intros» (sin ella el harness falla).
- Decidir el id definitivo (9.6 es provisional para S20).
