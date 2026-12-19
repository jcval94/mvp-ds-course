# Caso 6.10 (S18) · «¿Sigue siendo cliente?» · caso mixto: página y cuaderno corto

**Estado:** construido el 19 dic 2026 como propuesta para el autor (sitio: `site/casos/6-10/`). Es el primer caso **mixto**
(`docs/PAGINA_O_COLAB.md`, regla 2c: SQL): la página lleva intro, expediente, apuesta, la libreta y la fricción, y termina
con una sola estafeta de ida a un cuaderno corto de Colab (~20 min) que se genera en el backend. Lo privado (claves de los
retos, rúbricas, plan docente, el cuaderno y el bloque de `casos/caso_6_10.py`) vive en
`docs/casos-pagina/6-10-sigue-siendo-cliente-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Id provisional:** 6.10 (el backend pide «módulo.caso»; en el temario es S18). Carpeta `site/casos/6-10/`.
- **Ficha:** `casos/staging/sigue-siendo-cliente.json` (estado `candidate`; falta la revisión independiente).
- **Datos:** la taquería de Don Juan es **simulada** y se avisa al abrir el expediente: `casos/data/sigue-siendo-cliente/`
  (las visitas de los doce clientes que dibuja la página). La libreta completa (7,090 pedidos de 1,200 clientes) la genera
  el cuaderno con semilla fija. Los tres negocios de la intro y sus cifras son reales (Wübben y von Wangenheim, *Journal of
  Marketing* 72(3), 2008); sus datos cliente por cliente no son públicos, y la muestra de CDNOW no declara licencia.
- **Clase:** 12 (Módulo 6 «Dónde viven los datos», «La consulta que perdió 16,000 casos»), caso principal.
- **Hábito:** `simple` (¿alcanza con algo simple?). **Nivel:** 5 (SQL). **Peldaño:** 3, una regla simple, comparada en la
  revelación con un modelo de cuatro parámetros (peldaño 5) que no la supera al clasificar.
- **Tipo:** mixto · intro de 5 escenas (~1 min), página (~15 min) y cuaderno corto (~20 min).
- **Prerrequisitos:** contar filas en una tabla; haber ejecutado celdas en Colab (clases 5 y 7).
- **Objetivo observable:** ante la pregunta «¿quién sigue siendo cliente?», el alumno ve que contar a todos o solo al último
  mes falla, mueve un corte de semanas sobre la libreta y cuenta a mano; en Colab encarga la consulta SQL que hace esa
  cuenta con todos los pedidos, la verifica con las filas que entran y salen y un caso a mano, encuentra el error del
  asistente y firma su decisión para Don Juan.
- **Herramienta (se usa antes de nombrarse):** la regla del hiato, escrita como consulta SQL (agrupar por cliente, última
  visita, comparar con el corte). Se usa con las manos en la página (el corte que se mueve) y se nombra en el cuaderno,
  después del reto de la consulta. Su nombre no aparece en la página ni en la intro.
- **Trabajo con IA (nivel 5):** encargo al asistente en cuatro partes y verificación de su consulta con un error plantado
  (en el cuaderno).

## 1. Recorrido

Página (`caso.html`, guarda con la sesión como los casos de la página):

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | El domingo del corte, Don Juan deja su libreta y su comanda («te extrañamos» solo a quien se fue); aviso de datos simulados; qué es un cliente activo; fuentes | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | El mostrador cerrado, la libreta y un mensaje sin enviar | Elegir qué hace falta para decidir quién sigue siendo cliente y por qué |
| 3 | LA LIBRETA (`libreta`) | Doce clientes en seis meses: una fila por cliente, una marca por visita (y la misma libreta en tabla). La regla de Don Juan: «el que vino en el último mes» | Marcar las últimas 4 semanas. **Reto 1** (★): cuántos cumplen la regla |
| 4 | UN MES NO ALCANZA (`friccion`) | Las filas que se quedaron fuera | **Reto 2** (★★): a quién deja fuera la regla del mes. Mover el corte de semanas sobre la libreta (sin conteo automático). **Reto 3** (★): con ocho semanas, cuántos siguen. Tarjeta de escala (7,090 pedidos, 1,200 clientes) y **la estafeta** a Colab |

Cuaderno corto (backend, `cuadernos/caso_6_10_sigue_siendo_cliente.ipynb`, ~20 min; no repite la intro ni la apuesta):

| # | Sección (id) | Qué hace el alumno |
| --- | --- | --- |
| 5 | LA CONSULTA (`consulta`) | Abre la libreta completa en una base SQL, lee y ejecuta la consulta que cuenta clientes por su última visita con el corte que elija; reto con el corte de ocho semanas; tarjeta que nombra la herramienta |
| 6 | EL ASISTENTE (`asistente`) | Escribe el encargo; recibe la consulta del asistente; la verifica con las filas que entran y salen y con un cliente revisado a mano; reto del error plantado; anota su verificación |
| 7 | FIRMA TU DECISION (`firma`) | Firma para Don Juan: corte, a cuántos manda el mensaje, certeza, lo que no sabe y qué la cambiaría |
| 8 | LA REVELACION (`revelacion`) | Lo que pasó en las doce semanas siguientes en la taquería (reto: qué porcentaje clasificó bien la regla) y el estudio real de 2008 con sus tres negocios |
| 9 | TU PROPIA DECISION (`cierre`) | Mi decisión: qué cuenta como «activo» en su trabajo y con qué corte; «CASO 6.10 RESUELTO» |

**Criterio en una frase** (propuesta): «¿Alcanza con algo simple? Antes de construir un modelo, prueba la regla que ya usa
quien conoce el negocio y compárala con lo que pasó después: muchas veces no hace falta más.»

## 2. Intro (5 escenas, ~1 min)

Tres negocios en una calle al anochecer (tocar cada uno: su vitrina se enciende y sale un recibo) · la puerta de una tienda
(tocar a tres clientes: unos entran otra vez, otro se desvanece sin despedirse) · el archivo con tres marcadores (tocar cada
uno: 146,961, 46,793 y 23,570 clientes) · la costumbre del gerente contra el pizarrón (tocar el pizarrón: cuatro
parámetros; tocar la nota: «???»; cae el VS; aparece el encabezado del artículo de 2008 con el título tapado) · expediente
«SIN RESOLVER»: «¿Cómo sabes que un cliente se fue, si nunca se despidió?». Prueba de spoiler: no dice cómo deciden los
gerentes, qué método gana ni nombra la herramienta; las fuentes citan el artículo sin su título (que adelanta el final).
Material real: el encabezado redibujado (cita breve, `listo`).

## 3. Lo que cambia en archivos compartidos (lo integra quien encargó el caso)

- `harness/tests/test_caso_pagina.py`: un caso mixto no tiene firma, revelación ni nombre de la herramienta en la página.
  Propuesta en el reporte del encargo: un conjunto `MIXTOS` que, para esos casos, comprueba que el nombre de la herramienta
  no aparece en la página, que no hay puerta de firma y que la última sección lleva la estafeta.
- `site/alumno.js`: `INTROS` y `EN_PAGINA` (la página del caso). El enlace del cuaderno, cuando exista, va en la constante
  `CUADERNO` de `caso-escenas.js`.
- `harness/tests/test_intro_despues.py` no deja que una intro con `resolver` mencione Colab en `despues`; por eso el tercer
  título dice «un cuaderno corto». Si se admite la palabra para los mixtos, el título puede volver a «Terminas en Google
  Colab…» con el enlace a la guía.
- `site/casos/motor.js`: la ficha de la intro dice «El caso se resuelve aquí mismo, en el sitio»; para un mixto convendría un
  texto que diga que termina en Colab (los títulos de `despues` ya lo dicen).

## 4. Pendiente para el autor

- Aprobar los textos visibles (título, líneas de la intro, `despues`, avisos, opciones de la apuesta y de los retos,
  criterio en una frase).
- Publicar el cuaderno en Drive (no se subió) y poner su enlace en `CUADERNO` de `caso-escenas.js` y en `CUADERNO_URL` del
  backend.
- Generar la voz de la intro (flujo «Voz de intros»).
- Confirmar si la muestra de CDNOW puede usarse (licencia): el tramo de Colab pasaría a datos reales.
