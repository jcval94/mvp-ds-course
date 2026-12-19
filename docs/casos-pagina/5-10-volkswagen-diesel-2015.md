# Caso 5.10 en la página · «Dos mediciones» (California, 2014)

> **ID provisional.** Es el caso E19 «Volkswagen y el software que sabía cuándo lo medían» de
> `docs/ESTRUCTURA_GENERACION_1.md` (clase 11, vie 2 abr 2027, «La métrica que mentía»). El backend pide un ID
> «módulo.caso»; 5.10 es provisional hasta que el autor lo confirme. Si cambia, cambian la carpeta `site/casos/5-10/`, `id` en
> `escenas.js` y `caso-escenas.js`, y el módulo del backend. **Ojo con el módulo:** `ESTRUCTURA_GENERACION_1.md` pone la
> clase 11 en el Módulo 5 («¿Funcionó?», clases 9 a 11); el encargo pidió MODULO = 6 en el backend. Decisión del autor.

- **Papel:** caso de «el costo del error» de la clase 11. Formato corto: intro de 3 escenas (~40 s) y caso de ~25 min en la página.
- **Dónde:** página (fila aprobada en `docs/PAGINA_O_COLAB.md`: «dos mediciones del mismo auto; comparar la medición de
  laboratorio con la de carretera y decidir cuál creer; en Colab no gana nada»).
- **Hábito principal:** `verificar` (¿cómo lo verifico?). El caso principal de la clase, 7.1 Moneyball, entrena `mide`.
- **Peldaño de la escalera:** 2 a 4. Mirar dos mediciones, una regla simple («si quien es medido conoce la prueba, no le
  creas solo a la prueba») y una comparación justa (el auto C, de otra marca, en las mismas rutas). No hay modelo.
- **Herramienta:** auditar una medición (comprobarla por una ruta que el medido no controla ni anticipa) y la ley de Goodhart
  que la explica. Se nombran en `ruta`, después de su reto. `herramientasOcultas: 2` en la intro.
- **Ficha:** `casos/staging/volkswagen-diesel-2015.json` (candidate). **Datos:** `casos/data/volkswagen-diesel-2015/`
  (cifras reales, nada simulado).
- **Sin víctimas en el caso:** no se usan estimaciones de muertes ni de daño a la salud (no se verificaron). Por eso lleva
  una opción irónica en el reto del asistente.

## 1. Datos

Todo es real y tiene fuente (`cifras.csv`): la norma Tier 2 Bin 5 (0.07 g/mi; 0.043 g/km, cálculo propio), lo que midió el
laboratorio en los autos A y B (0.022 y 0.016 g/km), los rangos en carretera (A de 15 a 35 veces la norma; B de 5 a 20; C en
la norma o debajo salvo ~10 veces en la ruta rural de subidas y bajadas), el viaje de casi 4,000 km del auto B (0.26 g/km,
unas 6 veces), cómo es la prueba de ciudad (31.2 min, 11 millas, 23 paradas, 68 a 86 °F, aire apagado, curva publicada) y lo
que costó (EPA, CARB, fabricante y Departamento de Justicia). La tabla con el promedio de cada auto en cada ruta (tabla 4.3
del informe) no se pudo leer: el caso no da cifras por ruta.

**Por qué los autos se llaman A, B y C:** así los nombra el informe de la universidad. La marca y los modelos (Jetta, Passat y
BMW X5, según el ICCT) aparecen solo en la revelación. `test_caso_pagina.py` comprueba que la marca, los modelos y
«dispositivo de desactivación» no aparezcan en la intro, en `index.html`, en `datos.js` ni antes de la revelación.

## 2. Recorrido · «¿Cuál medición creer?»

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | «Imagina que es octubre de 2014»: trabajas en el área de pruebas de un regulador. Expediente con cuatro piezas (la norma, el laboratorio, la carretera cerrada, el informe del asistente con sello BORRADOR). Aviso: cifras reales, autos A, B y C como en el informe. «¿Qué es el óxido de nitrógeno?» | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | La pieza de la norma y la prueba. Pregunta: ¿qué explica que el laboratorio y la carretera no coincidan? Opciones: Manejar de verdad exige más al motor que la prueba · El medidor portátil exagera lo que sale del escape · Los autos probados no eran iguales a los que se venden · No sé: necesito ver qué midió cada prueba | Elegir y escribir su razón | Hipótesis y `hipotesis_razon` |
| 3 | DOS MEDICIONES (`mediciones`) | 6 | Ficha de los tres autos. Una gráfica en una sola escala (g/km de 0 a 1.6, la norma marcada) con el laboratorio de A y B; un botón por auto lo «mide en carretera» y aparece su franja. Tabla de lo que midió cada prueba | **Reto 1** (★, número, con calculadora): cuántas veces cabe el laboratorio del auto B (0.016) en su viaje largo (0.26). **Fricción:** «manejar exige más» contra el auto C en las mismas rutas y el arranque en frío del laboratorio. **Reto 2** (★★, opción) | Cada auto medido (control `carretera`) y los dos intentos |
| 4 | LO QUE SE SABE DE ANTEMANO (`ruta`) | 5 | Seis condiciones de la prueba de ciudad junto a un viaje de verdad (velocidad, duración y paradas, temperatura, aire acondicionado, el volante, cuándo y dónde). Un recuadro cuenta cuántas marcó como conocidas de antemano | Marcar en cada una si el fabricante la conoce antes. **Reto 3** (★★, opción): con qué medición comprobar la actualización de software del fabricante. Después, la tarjeta que nombra **auditar una medición** y la **ley de Goodhart**, con su límite | Cada marca (control `condicion`) y el intento |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | 5 | Octubre de 2014: el fabricante atribuye la diferencia a la forma de manejar y a problemas técnicos. Primero el encargo; después cae el informe con sello BORRADOR: tabla del auto B con la norma, el laboratorio y el viaje largo en «veces la norma», y la recomendación de aceptar la explicación. «Puede tener un error» (nunca dónde). Mesa de verificación: ficha de la norma, el viaje largo en el informe de la universidad, el auto C. Libreta y calculadora | Escribir el encargo. **Reto 4** (★★, opción, error plantado, con una opción irónica): ¿dónde está el error? Escribir qué revisó y qué encontró | `encargo`, cada comprobación (control `comprobacion`), el intento y `verificacion` |
| 6 | FIRMA TU RECOMENDACION (`firma`) | 3 | La pieza de la norma otra vez y lo que pide el fabricante a mediados de 2015 (certificar los modelos 2016). Recomendación (Certificar los modelos 2016: sus autos pasan la prueba oficial · Certificar y pedir que el fabricante repita la prueba oficial · No certificar hasta medir en carretera y explicar la diferencia · Otra), frase, qué medición pediría y quién la haría, certeza, lo que no sé, qué me haría cambiar | Firmar. Sin recomendación y sin frase no se firma | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta la firma. Quiénes eran los autos (ICCT). Lo que pasó después del estudio (anexo 2 del acuerdo del DOJ: marzo de 2014, 1 de octubre de 2014, la actualización de 2014, la amenaza de no certificar 2016, 19 de agosto y 3 de septiembre de 2015). Expediente «EL SOFTWARE QUE SABIA CUANDO LO MEDIAN · VERIFICADO»: cómo funcionaba, el aviso de la EPA, el mundo, lo que costó en EE. UU., lo que cambió y lo que se discute. Su apuesta y su firma | Mirar | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: Don Juan revisa la limpieza siempre el lunes a las 9. Mi decisión, glosario y fuentes | Escribir qué medición verificaría y por qué ruta | `mi_decision` y completo |

### Prueba de no repetición con la intro

La intro cuenta el año, el lugar, el medidor en la cajuela, «la mitad de la norma» en el laboratorio contra «de 15 a 35 veces»
en carretera, las explicaciones del fabricante y una multa de 2,800 millones. El caso usa esas cifras para trabajar (gráfica,
tabla, asistente, revelación) sin repetir ninguna línea (lo revisa `test_caso_pagina.py`). La apuesta, el auto C, las
condiciones de la prueba, el informe del asistente y el porqué no aparecen en la intro. La pregunta final de la intro («¿Cómo
sabrías cuál de las dos mediciones dice la verdad?») no es ninguna pregunta calificada del caso.

### Prueba de spoiler

La intro no nombra la marca ni los modelos, no dice por qué difieren las mediciones, oculta las herramientas y no muestra
el volante ni la curva de la prueba. Sus fuentes son el informe de la universidad (título neutro) y el documento del DOJ por
su número de caso (la URL no lleva palabras del desenlace). El `<title>` y la descripción de `index.html` y `caso.html`
tampoco. «Auditar una medición» y «Goodhart» no aparecen antes de `ruta` (lo revisa el harness).

## 3. Intro corta de 3 escenas

| # | Escena | Narración | Material real | Acción del alumno |
| --- | --- | --- | --- | --- |
| 1 | Una carretera de California al atardecer | «California, 2014. Tres autos diésel aprobaron su prueba de laboratorio.» · «Un equipo universitario les sube un medidor y sale a manejar.» · «Recorren Los Ángeles, San Diego y San Francisco; uno llega a Seattle.» | `portada-informe-wvu-2014` (listo, cita breve) al centro tras la portada | Ninguna: la persona de overol camina, deja la caja en la cajuela y el auto arranca |
| 2 | Laboratorio contra carretera (pantalla VS) | «En el laboratorio, el auto A echó la mitad de lo que permite la norma.» · «Ahora el mismo auto, en la carretera. Toca el medidor.» | — | Tocar el medidor: el marcador sube a 15 y queda en «15-35 veces la norma» |
| 3 | El expediente | «El fabricante dio explicaciones: la forma de manejar, fallas técnicas.» · «Después, una sola multa en EE. UU. fue de 2,800 millones de dólares.» · «¿Cómo sabrías cuál de las dos mediciones dice la verdad?» | — | RESOLVER EL CASO |

Transiciones: `humo` a la escena 2 (la de 1.1; el escape del auto la justifica, pero conviene una propia, p. ej. un «cambio
de canal» de laboratorio a carretera) y `titulo` al expediente.

## 4. Material real (`site/casos/5-10/medios.json`)

| id | tipo | Qué se muestra | Licencia | Estado |
| --- | --- | --- | --- | --- |
| `portada-informe-wvu-2014` | documento | Portada del informe final (título, institución, para quién y fecha), redibujada en 8 bits; el resto en barras grises | Cita breve | listo (`medios/portada-informe-wvu-2014.webp`, 1200 × 900, 51 KB) |
| `curva-ciudad-epa` | documento | La gráfica oficial de la curva de velocidad de la prueba de ciudad (EPA, `uddsdds.gif`) | Dominio público, por confirmar | candidato: falta confirmar la licencia en el sitio de la EPA y descargarla |

## 5. Dudas para el autor

1. Confirmar el ID 5.10 y el módulo (5, el de la clase 11 en la estructura).
2. Título visible: intro «DOS MEDICIONES», caso «¿CUAL MEDICION CREER?» y título de la base «Dos mediciones del mismo auto»
   (sin la marca, para no delatar el giro en Mi avance).
3. ¿Se menciona el costo en salud? Hay estimaciones de muertes prematuras hechas con modelos; no se verificaron y el caso no
   las usa. Si se agregan, el caso pasa a tener víctimas: aviso de contenido y sin opción irónica (`docs/GUIA_CASOS.md`).
4. La opción irónica del reto 4 (sin víctimas en el caso).
5. Transición propia del caso para la escena 2.
6. Voz de la intro (la genera el flujo «Voz de intros» al subir la rama).

## 6. Construcción y revisión

`node --check` de los `.js` nuevos; `python -m pytest -q harness/tests/test_caso_pagina.py` con las entradas del caso;
`python -m harness all` (validate, build y check en verde con una voz de prueba en una copia; falta `voz/` en la rama, y el
paso de humo con navegador no corrió: el entorno no tiene Chromium). Un recorrido del caso con un DOM simulado en node
(todas las secciones, retos contestados y reanudación) no dio errores. Falta revisar en pantalla a 390 × 844 con «Probar
sin guardar».
