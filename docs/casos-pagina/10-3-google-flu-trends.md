# Caso 10.3 en la página y en Colab · «Google Flu Trends» (2008-2015) · caso mixto

**Estado:** propuesta del 26 dic 2026 para el autor. Es el caso de «el costo del error» de la clase 18 (sáb 24 abr 2027,
«Pronosticar la próxima ola») en `docs/ESTRUCTURA_GENERACION_1.md`. El id 10.3 es el del temario; el catálogo lo pone en el
módulo 10 y la Generación 1 lo usa en el módulo 8 (en el backend: `MODULO = 8`, `MODULO_CATALOGO = 10`). Es **mixto**
(fila de `docs/PAGINA_O_COLAB.md`): intro, expediente, apuesta, mirar y fricción en la página; una sola estafeta de ida a
un cuaderno corto de Colab (~20 min) que termina el caso. Lo privado (claves, rúbricas, cifras resueltas, plan docente y el
cuaderno) vive en `docs/casos-pagina/10-3-google-flu-trends-privado.md` y `casos/caso_10_3.py` de `agentic-ds-backen`.
Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/google-flu-trends.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos reales:** `casos/data/google-flu-trends/`. La curva de la página es la del CDC (ILINet nacional, porcentaje
  ponderado de consultas por enfermedad tipo influenza; dominio público) en los inviernos 2007-08 y 2012-13, del paquete
  público `datasets/us-flu-activity` (commit fijo). `cifras.csv` guarda las cifras publicadas con su fuente.
- **La serie de Google no está en el repositorio.** Google dejó de servir sus archivos (`google.org/flutrends` lleva hoy a
  la portada de Google.org); su encabezado decía que el uso está sujeto a los Términos de Servicio de Google, con
  atribución. Eso no da permiso expreso para repartirla, así que la página no la dibuja: usa solo lo publicado («casi el
  doble» en el pico de 2012-13, Butler, 2013). El cuaderno la descarga al correr, de la copia de `data.txt` que Jarad
  Niemi guardó en GitHub el 26 nov 2014 (commit fijo, SHA-256 comprobado), con la atribución que pide Google. Con esa
  copia se reproducen las cifras publicadas (100 de 108 semanas de más, Lazer y otros, 2014). Decisión del autor.
- **Clase:** 18 (Módulo 8 · Patrones y futuro, Nivel 9 · Datos temporales). **Hábito:** `fuera` (¿funciona fuera de mis
  datos?). El caso principal de la clase, D08 (`decision`), decide día por día con los conteos de la influenza de 2009 en
  México: este caso no decide con conteos día por día ni toca 2009; compara un pronóstico contra una regla simple en
  cientos de semanas. El de costo anterior (9.2, clase 17) entrena `verificar`. **Peldaño:** 4, una comparación justa (la
  señal de Google contra la regla más simple, con las mismas semanas y fuera de los inviernos con que se armó); no hay
  modelo nuevo: la respuesta defendible puede ser quedarse con la regla.
- **Tipo:** mixto · intro de 3 escenas (~40 s), página (~15 min) y cuaderno corto (~20 min).
- **Por qué mixto:** en Colab el alumno encarga y revisa la comparación semana por semana con 522 semanas y la serie de
  Google, que no se puede repartir en la página; en la página solo se ven dos inviernos del CDC y una semana a mano.
- **Objetivo observable:** el alumno compara dos inviernos reales del CDC y ve que el de la prueba de Google no se parece
  al de 2012-13; mide a mano cuánto falla la regla de hace dos semanas en el pico; en Colab encarga la comparación,
  encuentra con dos comprobaciones que el asistente midió los inviernos equivocados, lee la comparación temporada por
  temporada y firma con qué señal planearía el invierno siguiente.
- **Herramienta (se usa antes de nombrarse, en el cuaderno):** comparar un pronóstico semana por semana contra la regla
  más simple, en semanas que no usó para armarse; y el nombre de lo que le pasó a Google. Su nombre no aparece en la
  página ni en la intro (lo comprueba `harness/tests/test_caso_pagina.py`, `MIXTOS`).
- **Trabajo con IA (nivel 9):** encargo al asistente en cuatro partes y verificación de su comparación (con un error
  plantado; aquí no se dice cuál), con las semanas que entran y salen y la misma cuenta por otra ruta.
- **Sin víctimas.** Por eso el reto del asistente, en el cuaderno, lleva una opción irónica.

## 1. Intro (`site/casos/10-3/`, «GOOGLE FLU TRENDS»)

| Escena | Plano y gesto | Narración | Interacción |
| --- | --- | --- | --- |
| 1. La ciudad | Portada «2008 · GOOGLE»; el encabezado del artículo de Nature (2009) clavado al centro; calle de noche con un edificio de ladrillo y cuatro ventanas, farol, una persona que camina (4 capas, reja en primer plano); dos marcos de HUD con el atraso de cada señal | 2008. Google estrena un mapa de la gripe hecho con búsquedas. / La idea: cuando llega la gripe, mucha gente busca sus síntomas. / Su estimado sale en un día; el del CDC tarda una o dos semanas. / Toca las ventanas. | Tocar las cuatro ventanas: se encienden y sale un globo con una lupa (sin búsquedas inventadas: Google nunca publicó cuáles usaba) |
| 2. El invierno | Oficina en diciembre de 2012, nieve en la ventana, una analista en reposo; dos termómetros en marcos de HUD con la misma escala | Invierno de 2012-13. La gripe sube desde noviembre. / Hacia Navidad llega al pico: unas 6 de cada 100 consultas. / Toca los dos termómetros. | Tocar los dos: el del CDC sube a 6 de cada 100; el de Google, a «casi el doble» (golpe y «!»); cae el titular de Nature (2013) |
| 3. Expediente | Sello SIN RESOLVER | De 2011 a 2013, Google marcó de más en 100 de 108 semanas. / En agosto de 2015, Google dejó de publicar sus estimados. / ¿Con qué planearías el invierno siguiente? | — |

**Prueba de spoiler:** la intro cuenta el costo (marcó de más, dejó de publicarse) sin decir por qué ni con qué se le debió
comparar, y la ficha oculta las dos herramientas (`herramientasOcultas: 2`). El termómetro de Google ilustra la cifra
publicada («casi el doble») sin dibujar un valor propio. Transiciones: `iris` hacia la escena 2 (el caso no tiene una
propia en `motor.js`) y `titulo` hacia el expediente.

## 2. Recorrido · «¿Con qué señal planeas el invierno?»

| # | Sección (id) | Dónde | Min | Qué pasa | Qué hace el alumno | Qué se registra |
| --- | --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Página | 2 | Septiembre de 2013: una oficina de salud planea el invierno. Tres piezas (la señal de Google: 50 millones de búsquedas, 45 elegidas, prueba con 42 semanas de 2007-08 y correlación 0.97; la señal del CDC: unos 2,700 centros, una o dos semanas de atraso; la decisión). Desplegables «¿Qué es una enfermedad tipo influenza?» y «¿Qué quiere decir una correlación de 0.97?», aviso de datos reales y fuentes | Abrir | Sección |
| 2 | TU APUESTA (`apuesta`) | Página | 2 | Dos tableros: Google (1 día) y CDC (1 a 2 semanas) | Elegir con qué señal planearía y por qué | `hipotesis`, `hipotesis_razon` |
| 3 | DOS INVIERNOS (`curva`) | Página | 5 | La curva del CDC de 2007-08 (el invierno de la prueba) y de 2012-13, encimadas semana por semana (escala fija de 0 a 7 de cada 100), con botones para ver cada una y la tabla | **Reto 1** (★, número): cuántas semanas antes llegó el pico en 2012-13. Tarjeta «Dos inviernos que no se parecen». **Reto 2** (★, opción): qué dice la prueba de 2007-08 del invierno de 2012-13. Tarjeta con lo que publicó Nature | control `ver`; intentos |
| 4 | LA REGLA DE HACE DOS SEMANAS (`regla`) | Página | 6 | La regla: esta semana es como el último dato del CDC ya publicado. Mover la curva de 2012-13 dos semanas; barras de lo que se separa cada semana; tabla con el CDC y la regla | **Reto 3** (★★, número, con calculadora): por cuántos puntos se quedó corta la regla en el pico. Tarjetas de fricción y de escala, glosario y **estafeta** a Colab | control `correr`, `estafeta`; intento |
| 5 | LA CUENTA DEL ASISTENTE (`asistente`) | Colab | 9 | Las dos series (CDC y Google) descargadas y comprobadas; el encargo en cuatro partes; el asistente compara y recomienda. Comprobación 1: qué semanas entraron. Comprobación 2: la misma cuenta en las semanas que dejó fuera. Después del reto, la tarjeta que nombra la herramienta | **Reto 4** (★★, opción, error plantado). Verificación en dos renglones | `encargo`, intento, `verificacion` |
| 6 | SEMANA POR SEMANA (`semanas`) | Colab | 3 | Diez inviernos, temporada por temporada: tabla y barras animadas del error de cada señal, con la línea donde empiezan los inviernos que el modelo no conocía | **Reto 5** (★★, número). Tarjeta de lo que le pasó a Google | control `temporadas`; intento |
| 7 | FIRMA TU DECISION (`firma`) | Colab | 3 | La comparación completa | Con qué señal planea 2013-14, certeza, lo que no sé, qué me haría cambiar, alias | `firma` |
| 8 | LA REVELACION (`revelacion`) | Colab | 3 | Lazer y otros (Science, 2014), por qué falló, el modelo de octubre de 2013 y cómo le fue en 2013-14, el anuncio de 2015. Contador y barras animadas | Mirar y volver a la apuesta | Sección |
| 9 | TU PROPIA DECISION (`cierre`) | Colab | 2 | Qué pronóstico del trabajo no se ha vuelto a comparar con algo simple | Escribir Mi decisión | `mi_decision`, completo |

**Criterio en una frase:** «¿Funciona fuera de mis datos? Antes de creerle a un pronóstico, compáralo semana por semana
contra la regla más simple, en semanas que no usó para armarse, y vuelve a compararlo cada temporada.»

## 3. La estafeta y lo que no se repite

- La apuesta se registra en la página; el cuaderno no la vuelve a pedir y la cita en la revelación.
- La intro anima los dos termómetros del pico de 2012-13; la página no los repite: muestra la curva completa de dos
  inviernos y la regla. El cuaderno no vuelve a contar el invierno de 2012-13: abre con las dos series completas.
- La página trabaja con una semana a mano; el cuaderno, con 522. La página no nombra la herramienta; el cuaderno la
  nombra después del reto 4. `PAGINA["frases"]` del backend copia las líneas de la intro y las frases clave de la página,
  y el generador rechaza el cuaderno si repite alguna.
- Enlace de Colab: `CUADERNO_URL` en `site/casos/10-3/caso-escenas.js` está vacío hasta que el autor suba el cuaderno a
  Drive; mientras tanto la estafeta dice «Cuaderno en preparación». La intro no lleva enlace de Colab (va a `caso.html`).

## 4. Material real

- Escena 1 (`listo`): encabezado del artículo de Ginsberg y otros (Nature 457, 19 feb 2009), «Detecting influenza
  epidemics using search engine query data», redibujado en 8 bits como cita breve: título, autores, Google Inc. y CDC, y la
  línea de la revista; el resumen va en barras grises.
- Escena 2 (`listo`): titular de Butler (Nature 494: 155-156, 2013), «When Google got flu wrong», redibujado como cita
  breve; el texto va en barras grises. Cuenta el costo, no la causa.
- No se buscó una foto: el caso no necesita una para funcionar y no se encontró una con licencia abierta que pasara la
  prueba de spoiler (las capturas del sitio de Google no tienen licencia abierta).

## 5. Archivos compartidos (los integra quien encargó el caso)

- `harness/tests/test_caso_pagina.py`: entrada `10-3` en `RECORRIDO` (cuatro secciones y tres retos de la página) y en
  `MIXTOS` (los nombres de la herramienta), y la prueba `test_google_flu_usa_los_datos_reales` (datos.js contra los dos
  CSV, sin la serie de Google ni las respuestas).
- `site/alumno.js`: `INTROS` y `EN_PAGINA`. `site/tiempos.json` y `docs/MAPA_CASOS_G1.md`: su fila.
- Voz de la intro: la genera el flujo «Voz de intros» al subir la rama; sin ella, `python -m harness all` avisa que falta
  `voz/indice.json`.

## 6. Pendiente para el autor

- Aprobar los textos visibles: título «Google Flu Trends», líneas de la intro, `despues`, opciones de la apuesta y de los
  retos, avisos y criterio en una frase.
- Decidir la fuente de la serie de Google en el cuaderno: la copia de Jarad Niemi en GitHub (la que se probó), la API de
  Delphi (Carnegie Mellon, misma licencia, no se pudo probar desde el entorno de construcción) o pedir permiso a Google.
- Publicar el cuaderno en Drive y poner su enlace en `CUADERNO_URL` de `caso-escenas.js` y en el backend.
- Generar la voz de la intro.
