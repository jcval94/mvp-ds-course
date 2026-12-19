# Caso 8.4 en la página y en Colab · «El premio de Netflix» (2006-2012) · caso mixto

**Estado:** propuesta del 19 dic 2026 para el autor. Es el caso principal de la clase 15 (vie 16 abr 2027, «Validar sin
hacer trampa») en `docs/ESTRUCTURA_GENERACION_1.md`. El id 8.4 es el del temario; el catálogo lo pone en el módulo 8 y la
Generación 1 lo usa en el módulo 7 (en el backend: `MODULO = 7`, `MODULO_CATALOGO = 8`). Es **mixto** (fila de
`docs/PAGINA_O_COLAB.md`, regla 2d): intro, expediente, apuesta, mirar y fricción en la página; una sola estafeta de ida a
un cuaderno corto de Colab (~25 min) que termina el caso. Lo privado (claves, rúbricas, cifras resueltas, plan docente y
el cuaderno) vive en `docs/casos-pagina/8-4-netflix-prize-privado.md` y `casos/caso_8_4.py` de `agentic-ds-backen`. Aquí
no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/netflix-prize.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos reales:** `casos/data/netflix-prize/`. Las calificaciones son de **MovieTweetings** (Simon Dooms, Universidad de
  Gante, licencia MIT): 921,398 calificaciones de 0 a 10 que 71,707 personas publicaron en tuits sobre 38,018 películas
  (2013-2021). La página usa las 12 primeras de *The Martian* (2015); el cuaderno descarga el archivo completo de un commit
  fijo y comprueba su SHA-256. `cifras.csv` guarda las cifras del concurso de Netflix con su fuente.
- **Por qué no los datos de Netflix ni MovieLens:** las reglas del Netflix Prize prohibían redistribuir sus datos sin
  permiso escrito y usarlos con fines comerciales (y en 2010 Netflix suspendió el segundo concurso tras una carta de la
  FTC sobre privacidad). La licencia de MovieLens (GroupLens) prohíbe redistribuir los datos sin permiso y usarlos con
  fines comerciales o que generen ingresos sin permiso; el curso es de pago. MovieTweetings (MIT) permite usar, copiar y
  redistribuir con el aviso de licencia, que va en el README de los datos.
- **Clase:** 15 (Módulo 7 · Predecir sin engañarte, Nivel 7 · Evaluación). **Hábito:** `simple` (¿alcanza con algo simple?).
  El caso de costo de la clase 14 (E23) entrena `mide` y el de costo de esta clase (8.6) `fuera`: no se repite el hábito
  en casos seguidos. **Peldaño:** 6, un modelo complejo, comparado con la línea base (peldaño 4) fuera de muestra: la
  respuesta defendible puede ser quedarse en el peldaño 4.
- **Tipo:** mixto · intro de 5 escenas (~1 min), página (~15 min) y cuaderno corto (~25 min).
- **Por qué mixto (regla 2d):** en Colab el alumno entrena una línea base y un modelo de gustos ocultos con 875,408
  calificaciones, los mide con 45,990 que no vieron y repite la cuenta de un asistente con la receta equivocada; en la
  página solo se podría leer la tabla de posiciones.
- **Objetivo observable:** el alumno calcula el promedio de ocho calificaciones reales, ve que la regla «acierta» con las
  calificaciones que ya promedió y falla más del doble con las cuatro que no había visto, decide qué error reportar; en
  Colab compara la mejora del modelo complejo en lo que vio y en lo que no vio, encuentra el error
  plantado en la cuenta del asistente con dos comprobaciones y firma qué pondría a funcionar.
- **Herramienta (se usa antes de nombrarse, en el cuaderno):** separar entrenamiento y prueba (validación fuera de
  muestra, temporal). En la página se usa con las manos (las cuatro calificaciones que el promedio no vio) y no se nombra.
- **Trabajo con IA (nivel 7):** encargo al asistente en cuatro partes y verificación de su evaluación (con un error
  plantado; aquí no se dice cuál), con filas que entran y salen y la misma receta aplicada a la línea base.

## 1. Intro (`site/casos/8-4/`, «EL PREMIO DE NETFLIX»)

| Escena | Plano y gesto | Narración | Interacción |
| --- | --- | --- | --- |
| 1. La casa | Portada «OCTUBRE 2006 · NETFLIX»; casa de noche con la tele encendida, buzón con tres sobres, cartero que camina (4 capas, reja en primer plano) | Octubre de 2006. Netflix renta películas por una cuota al mes. / Las manda en DVD por correo y el cliente las devuelve igual. / Cada cliente califica lo que vio, de una a cinco estrellas. / Toca tres sobres. | Tocar los sobres: sale la fila de estrellas de cada uno |
| 2. El reto | Sala con cuatro equipos frente a sus computadoras y el letrero del reto; el encabezado de Bennett y Lanning (2007) clavado al centro; monedas | Netflix publica 100,480,507 calificaciones de 480,189 clientes. / Y lanza un reto: adivinar calificaciones mejor que su sistema. / Quien se equivoque 10 % menos gana un millón de dólares. / Toca las computadoras. | Tocar las cuatro pantallas; «más de 40,000 equipos de 186 países» |
| 3. El marcador | Marcador con dos marcos de HUD sobre un público a oscuras; odómetros; golpe «-10 %» | El error de su sistema, Cinematch: 0.9525. / Para ganar hay que bajarlo a 0.8572 o menos. / Toca el marcador. | Tocar el marcador: los odómetros llegan a 0.9525 y 0.8572 |
| 4. La carrera | Barra de 0 a 13 % con la meta en 10; tres calendarios; una persona camina hasta cada marca; la bandera cae en 2009 | Durante tres años, el error baja de poco en poco. / Toca cada año. | Tocar 2007, 2008 y 2009: 8.4, 9.4 y 10.06 % |
| 5. Expediente | Sello SIN RESOLVER | 21 de septiembre de 2009: un equipo de siete personas cobra el millón. / Netflix tiene en la mesa un sistema que se equivoca 10 % menos. / ¿Cómo sabrías si de verdad es mejor? | — |

**Prueba de spoiler:** la intro no dice qué hizo Netflix con el ganador, cuánto costaba ni que mezclaba cientos de modelos,
y no nombra la herramienta. La ficha lista «Comparar un modelo contra una línea base» y «Revisar la cuenta de un
asistente» (no anuncia en qué consiste el error del asistente). Transiciones: `sobres` hacia la escena 2 (la de 4.2: el
caso no tiene una propia en `motor.js`), `mosaico`, `iris` y `titulo` hacia el expediente.

## 2. Recorrido · «¿Qué sistema pones a funcionar?»

| # | Sección (id) | Dónde | Min | Qué pasa | Qué hace el alumno | Qué se registra |
| --- | --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Página | 2 | Septiembre de 2009: qué hacer con el ganador. Tres piezas (la tabla de posiciones, las calificaciones que sí se pueden abrir, la decisión), la tabla de posiciones año por año, «¿Qué mide el error del concurso?», aviso de datos reales y fuentes | Abrir | Sección |
| 2 | TU APUESTA (`apuesta`) | Página | 2 | Dos máquinas: la de hoy y la ganadora | Elegir qué haría con el ganador y por qué | `hipotesis`, `hipotesis_razon` |
| 3 | LAS PRIMERAS CALIFICACIONES (`calificaciones`) | Página | 4 | Las ocho primeras calificaciones de *The Martian* en barras (escala fija de 0 a 10) y en tabla; las cuatro siguientes, tapadas. La regla: el promedio de la película | **Reto 1** (★, número): el promedio de las ocho. Después, dibujar la regla sobre las barras: en esas ocho se equivoca medio punto | control `predecir`; intento |
| 4 | LAS QUE NO HABIA VISTO (`tapadas`) | Página | 6 | Destapar las cuatro siguientes; la línea de la regla sobre las doce | **Reto 2** (★★, número, con calculadora): el error promedio en las cuatro. **Reto 3** (★, opción): qué error reportar para las que no han llegado. Tarjetas «La regla se ve mejor de lo que es» (con el promedio de las 1,403 calificaciones de la película) y de escala, glosario y **estafeta** a Colab | control `destapar`, `estafeta`; intentos |
| 5 | DOS SISTEMAS (`modelos`) | Colab | 8 | La libreta completa; se apartan las 3 calificaciones más recientes de cada persona con al menos 10 (camino animado); cuatro contendientes (promedio de cada película, línea base, gustos ocultos, mezcla) con su error en lo que vieron y en lo apartado (barras animadas), cuántos números ajustan y cuánto tardan. Después del reto, la tarjeta que nombra la herramienta | **Reto 4** (★★, número): cuánto baja el error el modelo de gustos en lo apartado | control `apartar`, `entrenar`; intento |
| 6 | LA CUENTA DEL ASISTENTE (`asistente`) | Colab | 8 | El encargo (cuatro partes); el asistente entrena con otra receta y reporta una mejora de dos dígitos. Comprobación 1: filas que entran y salen. Comprobación 2: la misma receta con la línea base | **Reto 5** (★★, opción, error plantado). Verificación en dos renglones | `encargo`, intento, `verificacion` |
| 7 | FIRMA TU DECISION (`firma`) | Colab | 3 | Los números honestos y el costo de cada sistema | Qué sistema pondría a funcionar, certeza, lo que no sé, qué me haría cambiar, alias | `firma` |
| 8 | LA REVELACION (`revelacion`) | Colab | 3 | Qué hizo Netflix con el premio de 2007 y con el ganador de 2009 (Amatriain y Basilico, 2012); la línea base de Koren (2009). Contador animado | Mirar y volver a la apuesta | Sección |
| 9 | TU PROPIA DECISION (`cierre`) | Colab | 2 | Dónde se paga complejidad sin medirla con datos que no se vieron | Escribir Mi decisión | `mi_decision`, completo |

**Criterio en una frase:** «¿Alcanza con algo simple? Antes de cambiar a un modelo más complejo, mídelos a los dos con
datos que no vieron y pregúntate si lo que ganas paga lo que cuesta.»

## 3. La estafeta y lo que no se repite

- La apuesta se registra en la página; el cuaderno no la vuelve a pedir y la cita en la revelación.
- La intro anima la carrera de los tres años (8.4, 9.4 y 10.06 %); el expediente la muestra como tabla estática, ampliada
  con el error de cada año. El cuaderno no vuelve a contar el concurso: abre con la libreta de MovieTweetings.
- La página trabaja con una película y doce calificaciones; el cuaderno, con todas. La página no nombra la herramienta;
  el cuaderno la nombra después del reto 4. `PAGINA["frases"]` del backend copia las líneas de la intro y las frases clave
  de la página, y el generador rechaza el cuaderno si repite alguna.
- Enlace de Colab: `CUADERNO_URL` en `site/casos/8-4/caso-escenas.js` está vacío hasta que el autor suba el cuaderno a
  Drive; mientras tanto la estafeta dice «Cuaderno en preparación». La intro no lleva enlace de Colab (va a `caso.html`).

## 4. Material real

- Intro (`medios.json`, `listo`): encabezado del artículo de Bennett y Lanning (KDD Cup 2007), «The Netflix Prize»,
  redibujado en 8 bits como cita breve: título, autores, Netflix, Los Gatos, y la línea del congreso; el resumen va en
  barras grises. Texto comprobado en el PDF de las actas.
- Candidato sin archivo: una foto con licencia abierta de un sobre de DVD de Netflix o de la sede en Los Gatos
  (Wikimedia Commons); el entorno no llegó a Commons para comprobar la licencia en la página del archivo.

## 5. Archivos compartidos (los integra quien encargó el caso)

- `harness/tests/test_caso_pagina.py`: entrada `8-4` en `RECORRIDO` (cuatro secciones y tres retos de la página) y en
  `MIXTOS` (los nombres de la herramienta), y la prueba `test_netflix_usa_los_datos_reales` (datos.js contra los dos CSV).
- `site/alumno.js`: `INTROS` y `EN_PAGINA`. `site/tiempos.json` y `docs/MAPA_CASOS_G1.md`: su fila.
- Voz de la intro: la genera el flujo «Voz de intros» al subir la rama; sin ella, `python -m harness all` avisa que falta
  `voz/indice.json`.

## 6. Pendiente para el autor

- Aprobar los textos visibles: título «El premio de Netflix», líneas de la intro, `despues`, opciones de la apuesta y de
  los retos, avisos y criterio en una frase.
- Confirmar el uso de MovieTweetings (licencia MIT; se citan el autor y el artículo de 2013).
- Publicar el cuaderno en Drive y poner su enlace en `CUADERNO_URL` de `caso-escenas.js` y en el backend.
- Generar la voz de la intro.
