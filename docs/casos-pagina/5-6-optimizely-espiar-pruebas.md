# Caso 5.6 en la página y en Colab · «Optimizely y el problema de espiar las pruebas» (2015)

**Estado:** propuesta del 19 dic 2026 para el autor. Es el caso de «el costo del error» de la clase 10 (sáb 20 mar 2027,
«A/B: el botón, la carta y la paciencia») en `docs/ESTRUCTURA_GENERACION_1.md`. El id 5.6 es el del temario (MODULO = 5).
**Primer caso mixto** (`docs/PAGINA_O_COLAB.md`, fila aprobada el 13 nov, regla 2a): intro, expediente, apuesta, mirar y
fricción en la página; una sola estafeta de ida a un cuaderno corto de Colab (unos 20 minutos) que termina el caso. Lo
privado (claves, rúbricas, cifras resueltas, plan docente y el cuaderno) vive en
`docs/casos-pagina/5-6-optimizely-espiar-pruebas-privado.md` y `casos/caso_5_6.py` de `agentic-ds-backen`. Aquí no hay
respuestas ni rúbricas.

- **Ficha:** `casos/staging/optimizely-espiar-pruebas.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/optimizely-espiar-pruebas/`. `cifras.csv` es **real** (Optimizely 2015, Miller 2010, Johari,
  Pekelis y Walsh 2015, Armitage, McPherson y Rowe 1969). `boton.csv` y `espejo.csv` son **simulados** con `generar.py`
  (CC0, solo biblioteca estándar): las pruebas A/B de las empresas no son públicas. La página lo avisa al abrir el
  expediente y en cada sección donde aparecen; el cuaderno lo avisa en su primera celda y abre la receta al final.
- **Clase:** 10 (Módulo 5 · ¿Funcionó?, Nivel 9 · Experimentación). **Hábito:** `verificar` (¿cómo lo verifico?). El caso
  principal de la clase (S09) entrena `simple` y el de costo de la clase 9 (E15) `quien`: no se repite el hábito.
  **Nivel del curso:** 9. **Peldaño:** 4, una comparación justa (la prueba A/A como línea base de lo que hace el azar con
  la misma regla); no hace falta un modelo.
- **Tipo:** costo del error · intro de 3 escenas (~40 s), página ~10 min, cuaderno ~20 min.
- **Por qué mixto (regla 2a):** en Colab el alumno repite 500 pruebas en las que no hay diferencia y cambia cada cuánto
  mira el tablero, algo que la página no puede hacer; además verifica el análisis del asistente corriendo su misma regla
  sobre esas pruebas (Trabajo con IA del módulo: verificar con una prueba A/A).
- **Objetivo observable:** el alumno lee un tablero día por día, calcula una tasa de conversión, cuenta en 20 pruebas
  espejo cuántas «ganan» mirando cada día y mirando solo al final, repite la cuenta con 500 pruebas y cuatro reglas de
  mirar, compara la regla de parada con la que validó un asistente y firma si lanza el botón.
- **Herramienta (se usa antes de nombrarse, en el cuaderno):** pruebas de significancia repetidas, tasa de falsos
  positivos (error tipo I), prueba A/A, tamaño de muestra fijo y prueba secuencial. La página no la nombra en ningún lado.

## 1. Intro (`site/casos/5-6/`, «36 CONTRA 22»)

| Escena | Plano y gesto | Narración | Interacción |
| --- | --- | --- | --- |
| 1. La oficina | Portada «2015 · OPTIMIZELY»; el encabezado del blog de Optimizely (cita breve redibujada) clavado al centro; oficina de noche con ventanal a la ciudad (4 capas con parallax), lámpara con cono de luz, persona que respira y parpadea; zoom al monitor con las versiones A y B | Enero de 2015. Optimizely estrena una forma nueva de calcular. / Con ella, las empresas comparan dos versiones de una misma página. / Toca la pantalla para ver cómo se reparten las visitas. | Tocar el monitor: una moneda reparte visitas entre A y B |
| 2. Dos cuentas | Pantalla de arcade: «48,000 EXPERIMENTOS» en marco de HUD; dos rejillas de 100 («ANTES» y «NUEVAS») | Optimizely recalcula 48,000 experimentos que ya habían terminado. / Toca cada tablero: ¿cuántos de cada 100 dieron un veredicto? | Tocar cada rejilla: 36 y 22 de cada 100 con ganador o perdedor; golpe «VS» |
| 3. Expediente | Sello SIN RESOLVER | Cada veredicto era una decisión: qué versión lanzar a todos. / Mismos datos, dos cuentas y una diferencia de 14 de cada 100. / Si un tablero te dice que ganaste, ¿cómo lo verificas? | — |

Prueba de spoiler: la intro no dice por qué cambiaron las cuentas, no habla de mirar el tablero ni de detener pruebas y
oculta las herramientas (`herramientasOcultas: 2`). El encabezado del blog dice que hubo una forma nueva de calcular,
no qué fallaba. «36 contra 22» compara dos reglas sobre los mismos datos; no se presenta como cuántos ganadores eran
falsos (la ficha lo anota en `uncertainties`). Transiciones: `mosaico` hacia la escena 2 y `titulo` hacia el expediente
(el caso no tiene transición propia en `motor.js`; decisión abierta).

## 2. Recorrido · «¿Lanzas el botón B?»

| # | Sección (id) | Dónde | Min | Qué pasa | Qué hace el alumno | Qué se registra |
| --- | --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Página | 1 | Es 2014; una tienda en línea prueba el texto del botón («Comprar» contra «Lo quiero»); cuatro piezas; aviso de datos simulados; «¿Qué es una prueba A/B?» | Abrir | Sección |
| 2 | TU APUESTA (`apuesta`) | Página | 2 | La regla del equipo: mirar cada mañana y detener la prueba el primer día que marque 95. Pregunta: en 100 pruebas donde B es copia exacta de A, ¿cuántas terminan con ganador? | Elegir rango y razón | `hipotesis`, `hipotesis_razon` |
| 3 | EL TABLERO (`tablero`) | Página | 3 | El alumno cierra los días 1 a 4: tabla acumulada y gráfica de la confianza con la línea de 95. El día 4 el tablero dice «B gana» con 95.5 | **Reto 1** (★, número): tasa de conversión de B al día 4, con calculadora. **Reto 2** (★★, opción): qué quiere decir el 95.5 | control `dia`; intentos |
| 4 | LAS PRUEBAS ESPEJO (`espejo`) | Página | 4 | Cajón con 20 pruebas espejo de 14 días (simuladas); rejilla de 20 gráficas con la franja de 95 a 100 y dos vistas: cada día o solo el día 14; tabla con todas las cifras | **Reto 3** (★★, número): cuántas «ganan» con la regla del equipo. **Reto 4** (★, número): cuántas mirando solo el día 14. Tarjeta «Algo no cuadra» con su apuesta, glosario y **estafeta** a Colab | control `vista`, `estafeta`; intentos |
| 5 | QUINIENTAS PRUEBAS ESPEJO (`simulacion`) | Colab | 6 | El encargo al asistente (cuatro partes) y su código, que repite 500 pruebas espejo con la misma receta; el alumno cambia cada cuánto mira (1, 2 o 7 días, o solo el 14) y ejecuta; barras animadas por regla. Después del reto, la tarjeta que nombra la herramienta | Escribir el encargo. **Reto 5** (★★, número): cuántas veces más «ganadores» da mirar cada día que mirar solo el día 14 | `encargo`, control `mirar`; intento |
| 6 | EL ANALISIS DEL ASISTENTE (`asistente`) | Colab | 5 | El informe del asistente sobre el botón (dice haber validado su regla con pruebas espejo). Mesa de verificación: conteos de asignación de A y B y la misma regla del asistente sobre las 500 pruebas | **Reto 6** (★★, opción, error plantado). Verificación en dos renglones | intento, `verificacion` |
| 7 | FIRMA TU DECISION (`firma`) | Colab | 3 | Lo que se sabe el día 4 | Decisión (lanzar B hoy · seguir hasta el día 14 y mirar una vez · repetir con tamaño fijo o regla secuencial · otra), certeza, lo que no sé, qué me haría cambiar | `firma` |
| 8 | LA REVELACION (`revelacion`) | Colab | 3 | Los días 5 a 14 del botón; la receta de la simulación; lo que publicaron Miller (2010), Optimizely (2015) y Johari, Pekelis y Walsh (2015), y la referencia de Armitage, McPherson y Rowe (1969) | Mirar | Sección |
| 9 | TU PROPIA DECISION (`cierre`) | Colab | 3 | Taquería: los letreros de la promoción del martes de Don Juan. Mi decisión, glosario y fuentes | Escribir Mi decisión | `mi_decision`, completo |

**Criterio en una frase:** «¿Cómo lo verifico? Antes de creerle a un tablero que dice "ganaste", corre la misma regla
en pruebas donde no hay nada que ganar y cuenta cuántas veces canta victoria.»

## 3. La estafeta y lo que no se repite

- La apuesta se registra en la página; el cuaderno no la vuelve a pedir y la cita en el cierre.
- El cuaderno empieza donde termina la sección `espejo`: no vuelve a dibujar las 20 pruebas ni el tablero de los días 1
  a 4 (usa barras por regla, una lluvia de días y la tabla de los días 5 a 14). `PAGINA["frases"]` del backend copia las
  líneas de la intro y las frases clave de la página, y el generador rechaza el cuaderno si repite alguna.
- Enlace de Colab: `CUADERNO_URL` en `site/casos/5-6/caso-escenas.js` está vacío hasta que el autor suba el cuaderno a
  Drive; mientras tanto la estafeta dice «Cuaderno en preparación». La intro no lleva enlace de Colab (va a `caso.html`).
- La franja de nivel de la página dice «NIVEL n/4» y la del cuaderno «NIVEL n/9»: para que coincidan, `caso.js` tendría
  que aceptar `niveles` en `CASO_PAGINA` (cambio propuesto en el reporte; el caso ya declara `niveles: 9`).

## 4. Material real

- Intro (`medios.json`, `listo`): encabezado del blog de Optimizely del 20 ene 2015 («The story behind our Stats Engine»,
  Leonid Pekelis), redibujado en 8 bits como cita breve, sin el texto ni las cifras. Título, fecha y autor comprobados en
  la página del artículo.

## 5. Pendiente para el autor

- Textos visibles (título de la intro «36 CONTRA 22», título del caso «¿LANZAS EL BOTON B?», líneas de la intro y
  `despues`).
- Que el primer caso mixto use el reparto de esta tabla, y los cambios a archivos compartidos (harness, `caso.js`,
  `alumno.js`, `tiempos.json`, mapa de casos), con fragmentos en el reporte del hilo.
- Subir el cuaderno a Drive y poner su enlace en `CUADERNO_URL` (página y backend).
