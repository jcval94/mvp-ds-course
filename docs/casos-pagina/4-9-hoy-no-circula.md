# Caso 4.9 en la página · «Hoy No Circula» (Ciudad de México, 1989)

> **ID provisional.** Es el caso E16 de `docs/ESTRUCTURA_GENERACION_1.md` (clase 8, Módulo 4 · Comparaciones justas,
> «Causas sin experimento»). El backend pide un ID «módulo.caso»; 4.9 es provisional hasta que el autor lo confirme.
> Si cambia, cambian la carpeta `site/casos/4-9/`, `id` en `escenas.js` y `caso-escenas.js`, y el módulo del backend.

- **Papel:** caso de «el costo del error» de la clase 8. Formato corto: intro de 3 escenas (~40 s) y caso de ~25 min en la página.
- **Dónde:** página (fila aprobada en `docs/PAGINA_O_COLAB.md`: «una serie con una fecha de corte que se lee en la gráfica»). No hay tramo de código: mover la ventana y comparar promedios cabe en pantalla.
- **Hábito principal:** `mide` (¿qué mide realmente este número?). Aparece dos veces: qué mide una comparación de años enteros y qué mide «460,000 vehículos parados».
- **Peldaño de la escalera:** 4, una comparación justa. No hay modelo: basta comparar justo alrededor de la fecha y repetir en una fecha sin regla. El peldaño 3 (la regla simple «uno de cada cinco autos menos») es justo lo que el caso pone a prueba.
- **Herramienta:** regresión discontinua (comparar justo alrededor del corte) con prueba placebo; se nombra en `corte` después de sus dos retos. En `placas` se nombra además la respuesta conductual, después de su reto.
- **Ficha:** `casos/staging/hoy-no-circula.json` (candidate). **Datos:** `casos/data/hoy-no-circula/`.

## 1. Datos: qué es real y qué es ilustrativo

- **Real** (`cifras.csv`, con página): inicio el 20 nov 1989, la regla por placa y horario, 2.3 millones de vehículos y 460,000 por día, la red de monitoreo desde 1986, los resultados de Davis (2008) y la ampliación sabatina de 2008 (Davis, 2017, CC BY 4.0).
- **Ilustrativo** (`co_semanal.csv`, CC0): una serie semanal de monóxido de carbono 1986-1993 generada por `generar.py`. Respeta lo que publica Davis (2008): media de 4.78 ppm, aire peor en invierno, subida en 1990, bajada en 1992-1993 y **ningún salto** el 20 nov 1989. No son mediciones.
- **Por qué no hay datos reales:** la red RAMA publica archivos por año desde 1986 en aire.cdmx.gob.mx, pero sus páginas no declaran licencia («Derechos reservados») y la descarga es por formulario. Davis no publica datos de réplica junto al artículo. El caso lo dice en `preparacion`, en `corte` y en `revelacion`.
- `harness/tests/test_caso_pagina.py` (fragmento en el reporte del PR) comprueba que `datos.js` copie los dos CSV.

## 2. Recorrido · «¿Limpió el aire?»

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | «Imagina que es 1990»: te piden recomendar mantener, ampliar o retirar la regla. Expediente con cuatro piezas (la regla, las mediciones cerradas, el informe del asistente con sello BORRADOR, la semana de una casa). Aviso: cifras reales y serie ilustrativa | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | La pieza de la regla (horario, ejemplo de la placa 5 los lunes, 2.3 millones y 460,000, exentos). Pregunta: ¿qué le pasará al aire con la regla? Opciones: Mejora: con menos autos, menos contaminación · Mejora, pero menos de lo que dice la cuenta de autos · No cambia o empeora · No sé: necesito ver las mediciones | Elegir y escribir su razón | Hipótesis y `hipotesis_razon` |
| 3 | LA FECHA DE CORTE (`corte`) | 7 | La serie semanal 1986-1993 con la fecha de la regla punteada. Botones de ventana (2 años, 1 año, 13 semanas, 4 semanas): la gráfica sombrea la ventana y traza los promedios de antes y de después; una tabla guarda cada ventana probada. **Fricción:** cada ancho de ventana da otro número, porque mezcla temporada y tendencia | **Reto 1** (★, número, con calculadora): con 4 semanas a cada lado, ¿en qué porcentaje cambia el promedio? Luego un botón prueba la misma fecha en 1988, sin regla. **Reto 2** (★★, opción): qué dice la subida de 1988 sobre la de 1989. Después, la tarjeta que nombra la regresión discontinua, la prueba placebo y el supuesto que la sostiene | Sección, cada ventana (control `ventana`) y los dos intentos |
| 4 | EL INFORME DEL ASISTENTE (`asistente`) | 5 | Primero el encargo (qué quiero, con qué datos, cómo sabré que está bien, qué no debe hacer). Después cae el informe con sello BORRADOR: promedio de 1988 contra el de 1990 y la recomendación de retirar la regla. «Puede tener un error» (nunca dónde). Mesa de verificación: dos años sin regla, dos años con regla, qué tan cerca de la fecha están las semanas del informe | Escribir el encargo. **Reto 3** (★★, opción, error plantado, con una opción irónica sobre el asistente): ¿dónde está el error? Escribir qué revisó y qué encontró | `encargo`, cada comprobación (control `comprobacion`), el intento y `verificacion` |
| 5 | LO QUE CUENTA LA REGLA (`placas`) | 4 | Una familia inventada con placa terminada en 5 y cuatro viajes del lunes. Para cada viaje, el alumno elige: transporte público, otro día, fuera del horario u otro auto de la casa. Un recuadro compara «lo que cuenta la regla» (1 auto parado) con los viajes en auto que de verdad desaparecen de la semana | **Reto 4** (★★, opción): qué mide en realidad «460,000 vehículos parados cada día». Después se nombra la respuesta conductual | Cada elección (control `plan_lunes`) y el intento |
| 6 | FIRMA TU RECOMENDACION (`firma`) | 3 | La pieza de la regla otra vez. Recomendación (Mantener la regla como está · Mantenerla y medir con una comparación justa antes de ampliarla · Retirarla y buscar otras medidas contra la contaminación · Otra), frase para quien decide, qué número pediría en lugar de los vehículos parados, certeza, lo que no sé, qué me haría cambiar | Firmar. Sin recomendación y sin frase no se firma | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta la firma. Lo que midió Davis (2008): cinco contaminantes, lecturas horarias 1986-1993, sin evidencia de mejora; el cerca de +0.30 (0.296 con 1989-1990, 0.310 con 1986-1993) de regresiones sin tendencia flexible y por qué Davis advierte que pueden estar sesgadas. Lo que hizo la gente: noches y fines de semana, unos 325,000 vehículos más (51,000 a 597,000), sobre todo usados según el estudio, gasolina sin bajar, el supuesto de 20 % de la agencia. Expediente «HOY NO CIRCULA · VERIFICADO»: 2008 y los sábados (Davis, 2017), otras ciudades, lo que se discute. Su apuesta y su firma | Mirar | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 2 | La taquería: Don Juan compara todo noviembre contra todo diciembre para medir una promoción y cuenta cupones repartidos. Mi decisión, glosario y fuentes | Escribir qué mide su número y contra qué lo compara | `mi_decision` y completo |

### Prueba de no repetición con la intro

La intro cuenta la fecha, la regla de la placa, el «uno de cada cinco» con 460,000 por día y la ampliación de 2008. El caso
usa esas cifras para trabajar (pieza de la regla, reto 4) pero no repite ninguna línea; la apuesta, la serie, el informe y la
revelación no aparecen en la intro. La pregunta final de la intro («¿Cómo sabrías si el aire de verdad cambió?») no es una
pregunta calificada del caso.

### Prueba de spoiler

La intro no nombra herramientas (`herramientasOcultas: 3`), no muestra mediciones ni el estudio (salvo, si se aprueba, el
encabezado del artículo sin su resumen). El nombre «placebo» y «regresión discontinua» no aparecen antes de `corte` ni en la
intro (lo revisa `test_caso_pagina.py`).

## 3. Intro corta de 3 escenas

| # | Escena | Narración | Material real | Acción del alumno |
| --- | --- | --- | --- | --- |
| 1 | La avenida con smog | «Ciudad de México, 1989. La contaminación del aire rompe récords.» · «El gobierno decide que la mayoría de los autos descanse un día.» · «El día lo marca el último dígito de la placa. Toca la placa.» | Ninguno listo | Tocar la placa terminada en 5: cae el sello «LUNES · NO CIRCULA» |
| 2 | Uno de cada cinco | «El lunes 20 de noviembre de 1989 empieza el Hoy No Circula.» · «La regla toca a 2.3 millones de vehículos: 460,000 cada día.» · «Uno de cada cinco debe quedarse parado. Toca el semáforo.» | Ninguno | Tocar el semáforo: cuatro de los veinte autos se orillan y el marcador sube a 460,000 |
| 3 | El expediente | «Desde 1986, estaciones de la ciudad miden el aire cada hora.» · «En 2008, la regla se amplió también a los sábados.» · «¿Cómo sabrías si el aire de verdad cambió?» | `encabezado-davis-2008` (candidato, cita breve) | RESOLVER EL CASO |

Transiciones: `humo` a la escena 2 (hoy es la de 1.1; conviene una propia del caso, p. ej. un esmog que se despeja) y `titulo` al expediente.

## 4. Material real (`site/casos/4-9/medios.json`)

| id | tipo | Qué se muestra | Licencia | Estado |
| --- | --- | --- | --- | --- |
| `encabezado-davis-2008` | documento | Solo el encabezado del artículo (título, autor, revista y año), sin el resumen | Cita breve | candidato: falta recortarlo y guardarlo en `medios/` |

Pendiente: una foto de la ciudad con contaminación de finales de los ochenta con licencia verificada en la página del archivo.

## 5. Dudas para el autor

1. Confirmar el ID 4.9 (es el E16 de la estructura).
2. ¿Vale una serie ilustrativa en un caso de «mide»? El caso lo dice tres veces; la alternativa es pedir permiso a la Dirección de Monitoreo Atmosférico para publicar un extracto de la RAMA 1986-1993.
3. La familia de `placas` es inventada (no hay diálogos de personas reales); ¿se prefiere otro ejemplo?
4. Transición propia del caso para la escena 2.
5. Voz de la intro (no se generó: falta la llave).

## 6. Construcción y revisión

`node --check` de los `.js` nuevos; `python -m pytest -q harness/tests/test_caso_pagina.py` con las entradas del caso;
`python -m harness all` (validate, build y check en verde con una voz de prueba en una copia; el paso de humo con navegador no
corrió en el entorno de Claude). Falta revisar en pantalla a 390 × 844 con «Probar sin guardar».
