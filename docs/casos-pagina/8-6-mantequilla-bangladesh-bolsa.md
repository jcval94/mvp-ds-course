# Caso 8.6 en la página · «La mantequilla y la bolsa» (1983 a 1993)

> **ID del temario.** Es el caso 8.6 «La mantequilla de Bangladesh y la bolsa» de `docs/ESTRUCTURA_GENERACION_1.md`
> (clase 15, vie 16 abr 2027, «Validar sin hacer trampa»). La clase 15 es del Módulo 7, así que el backend usa `MODULO = 7`
> y `MODULO_CATALOGO = 8`. Si el autor cambia el ID, cambian la carpeta `site/casos/8-6/`, `id` en `escenas.js` y
> `caso-escenas.js`, y el módulo del backend.

- **Papel:** caso de «el costo del error» de la clase 15. Formato corto: intro de 3 escenas (~40 s) y caso de ~25 min en la página.
- **Dónde:** página (fila aprobada en `docs/PAGINA_O_COLAB.md`: «probar series una por una hasta encontrar una que
  "prediga" la bolsa y luego verla fallar con años nuevos»). Si 8.4 no consigue la licencia de sus datos, el relevo previsto
  es un cuaderno que busque entre mil series; este diseño en la página no lo impide.
- **Hábito principal:** `fuera` (¿funciona fuera de mis datos?). El caso principal de la clase, 8.4 Netflix Prize, entrena
  `simple`; el de costo anterior (E23, clase 14) entrena `mide` y el principal siguiente (D04, clase 16), `decision`.
- **No repite el núcleo de 8.4:** 8.4 compara una línea base con un modelo complejo y revisa cómo los midió un asistente.
  Aquí no hay modelo complejo: el alumno elige entre muchas series candidatas (la trampa es la búsqueda misma) y mide su elección en
  años que la búsqueda no vio, contra la regla más simple.
- **Peldaño de la escalera:** 3 a 4. Una regla simple (una recta con una serie) y una comparación justa: los mismos años
  nuevos para todas las series y una línea base ingenua («igual que el año anterior»). No hay modelo más allá de la recta.
- **Herramienta:** validación fuera de muestra, contra el sobreajuste y la minería de datos a ciegas (*data snooping*). Se
  nombran en `despues`, después de su reto. `herramientasOcultas: 2` en la intro.
- **Ficha:** `casos/staging/mantequilla-bangladesh-bolsa.json` (candidate). **Datos:** `casos/data/mantequilla-bangladesh-bolsa/`
  (todo real, nada simulado).
- **Sin víctimas.** Por eso el reto del asistente lleva una opción irónica.

## 1. Datos

Todo es real y tiene fuente (`series.csv` y `cifras.csv`): el S&P 500 de diciembre de 1983 a 2003 (Shiller, vía DataHub) y
ocho series anuales reales con licencia abierta: las poblaciones de Bangladesh, México y EE. UU. y el PIB de Bangladesh
(Banco Mundial, CC BY 4.0), el CO₂ de Mauna Loa (NOAA), la temperatura global (NASA GISTEMP), el precio del oro (Pink Sheet
del Banco Mundial, vía DataHub) y el nivel del mar (EPA con datos de CSIRO). Las cifras de Leinweber (1983 a 1993, 140
países, R² de 0.75, 0.95 y 0.99) vienen de su artículo.

**Lo que falta:** la producción de mantequilla de Bangladesh (FAOSTAT, CC BY 4.0). FAOSTAT no estaba al alcance desde el
entorno de construcción; la página lo avisa en el expediente y la revelación. Agregarla como novena serie es una tarea
pendiente (no cambia ningún reto).

**El S&P 500:** Shiller no publica una licencia expresa; DataHub lo republica con ODC-PDDL 1.0 y aclara que S&P 500® es marca
de S&P Dow Jones Indices. El caso usa el promedio de diciembre (no el cierre anual de Leinweber) y lo dice. Si el autor
prefiere no usar el S&P 500, no hay hoy otro índice bursátil con licencia abierta al alcance; decisión del autor.

**Cómo calcula la página:** cada línea es la recta de mínimos cuadrados del S&P 500 contra la serie, ajustada solo con 1983
a 1993; el error promedio es el promedio de |predicción − real| ÷ real. La página calcula con los datos de `datos.js` y
`test_caso_pagina.py` comprueba que sus cifras sean las de `cifras.csv`.

## 2. Recorrido · «¿Qué predice la bolsa?»

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Analista de un fondo; la jefa leyó la historia de la mantequilla y pide repetir la búsqueda con datos públicos. Expediente: la bolsa, el estante, un sobre cerrado (1994 a 2003) y el informe del asistente (BORRADOR). Aviso: cifras reales; la mantequilla no está en el estante. «¿Qué es el S&P 500?» | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | La pieza de la bolsa (1983 a 1993). Pregunta: si una serie siguió a la bolsa casi sin error durante once años, ¿cuánto le crees para los siguientes? Opciones: Mucho: once años sin fallar no son casualidad · Algo: servirá unos años y luego habrá que ajustarla · Poco: depende de cuántas series probé para hallarla · No sé: necesito ver cómo le va en años que no vio | Elegir y escribir su razón | Hipótesis y `hipotesis_razon` |
| 3 | LA BUSQUEDA (`busqueda`) | 7 | La bolsa de 1983 a 1993 en una gráfica de 0 a 600 puntos. Ocho botones PROBAR: cada uno traza la recta de esa serie y agrega su error promedio a la tabla; abajo, la serie año por año | Probar las ocho. **Reto 1** (★, número): cuántas se equivocan menos de 10 %. **Fricción:** el calendario (solo el año) también encaja. **Reto 2** (★★, opción): qué dice eso de las series que encajaron | Cada serie (control `serie`) y los dos intentos |
| 4 | LO QUE VINO DESPUES (`despues`) | 6 | Se abre el sobre: 1994 a 2003 en una gráfica de 0 a 1,500, con los años nuevos sombreados. Botones LLEVAR A 1994-2003 por serie; tabla con el error antes y después y la serie año por año | Llevar la población de EE. UU. (la que menos se equivocó). **Reto 3** (★★, número, con calculadora): el error de 1999 como porcentaje del valor real. Después, la regla del año anterior y la tarjeta que nombra **validación fuera de muestra**, **sobreajuste** y **minería de datos a ciegas**, con su límite | Cada serie llevada (control `despues`) y el intento |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | 5 | La jefa quiere una regla para invertir. Primero el encargo; después cae el informe con sello BORRADOR: probó 92 combinaciones, la mejor junta tres series, R² de 0.98, una tabla de 1991 a 1993 y «error esperado para los próximos años». «Puede tener un error» (nunca dónde). Mesa de verificación: con qué datos midió, su predicción de 1999, la comparación con la regla del año anterior. Libreta y calculadora | Escribir el encargo. **Reto 4** (★★, opción, error plantado, con una opción irónica). Escribir qué revisó y qué encontró | `encargo`, cada comprobación (control `comprobacion`), el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 2 | Lo que decide la jefa: una política para reglas halladas buscando entre muchas series. Decisión (Usarlas si se equivocan menos de 5 % en sus años · Usarlas si alguna acierta también en los años nuevos · No usarlas sin probarlas en años que nunca vieron · Otra), frase, qué prueba pediría, certeza, lo que no sé, qué me haría cambiar | Firmar. Sin decisión y sin frase no se firma | `firma` |
| 7 | LA REVELACION (`revelacion`) | 1 | Bloqueada hasta la firma. Lo que hizo Leinweber (1995): el disco de la ONU, 0.75, 0.95 y 0.99, su propia advertencia, la prensa y las aulas. Expediente «LA MANTEQUILLA DE BANGLADESH · VERIFICADO»: lo que encontró el alumno, por qué encajaban (la tendencia), lo que costó (la caída de 1999 a 2002) y lo que no se sabe. Su apuesta y su firma | Mirar | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: Don Juan revisa veinte cosas de sus ventas hasta que una encaja. Mi decisión, glosario y fuentes | Escribir qué regla probaría y con qué datos nuevos | `mi_decision` y completo |

### Prueba de no repetición con la intro

La intro cuenta el titular de 2013, la bolsa de 1983 a 1993 en barras, el disco de la ONU con 140 países, el 75, el 95 y
el 99, la prensa y las aulas, la caída de 1999 a 2002 y la pregunta «¿Le confiarías tus ahorros a la mantequilla de
Bangladesh?». El caso no repite ninguna de sus líneas (lo revisa `test_caso_pagina.py`) ni vuelve a animar las barras ni el
marcador: usa gráficas de línea y tablas. Las cifras de Leinweber reaparecen solo en la revelación, con su fuente. La
pregunta final de la intro no es ninguna pregunta calificada del caso.

### Prueba de spoiler

La intro no dice que la regla falle fuera de sus años ni por qué encajaba, oculta las herramientas, y sus fuentes citan el
artículo por su DOI (el título del artículo nombra la herramienta). El titular de CBS plantea la pregunta sin responderla.
El `<title>` y la descripción de `index.html` y `caso.html` no nombran la herramienta ni el desenlace. «Validación fuera de
muestra», «sobreajuste», «overfitting», «minería de datos a ciegas» y «data snooping» no aparecen antes de `despues` (lo
revisa el harness).

## 3. Intro corta de 3 escenas

| # | Escena | Narración | Material real | Acción del alumno |
| --- | --- | --- | --- | --- |
| 1 | Una oficina de noche: el tablero de la bolsa y una computadora | «Este titular es de 2013. La historia empezó en los noventa.» · «La bolsa de EE. UU., de 1983 a 1993: casi siempre hacia arriba.» · «Un investigador buscó en un disco de la ONU, con cifras de 140 países.» | `titular-cbs-2013` (listo, cita breve) al centro tras la portada | Ninguna: crecen las once barras reales y el investigador camina con el disco a la computadora |
| 2 | La bolsa contra la granja (pantalla VS) | «Encontró una cifra que la seguía: la mantequilla que producía Bangladesh.» · «Sola, «explicaba» 75 de cada 100 subidas y bajadas de la bolsa.» · «Toca el queso y luego la oveja para sumarlos a la cuenta.» | — | Tocar el queso (95) y la oveja (99) en un marcador de escala fija de 0 a 100 |
| 3 | El expediente | «El hallazgo llegó a la prensa y a las aulas de negocios.» · «Después, de 1999 a 2002, la bolsa perdió más de un tercio de su valor.» · «¿Le confiarías tus ahorros a la mantequilla de Bangladesh?» | — | RESOLVER EL CASO |

Transiciones: `barrido` a la escena 2 (el caso no tiene todavía una transición propia; agregarla requiere tocar `motor.js`)
y `titulo` al expediente.

## 4. Material real (`site/casos/8-6/medios.json`)

| id | tipo | Qué se muestra | Licencia | Estado |
| --- | --- | --- | --- | --- |
| `titular-cbs-2013` | recorte | Titular de CBS MoneyWatch (29 abr 2013, Larry Swedroe), redibujado en 8 bits; el texto en barras grises | Cita breve | listo (`medios/titular-cbs-2013.webp`, 1200 × 900, 28 KB) |

## 5. Dudas para el autor

1. Usar el S&P 500 de Shiller (sin licencia expresa; DataHub lo publica con ODC-PDDL) o buscar otro índice.
2. Títulos visibles: intro «LA MANTEQUILLA Y LA BOLSA», caso «¿QUE PREDICE LA BOLSA?», base «La mantequilla de Bangladesh y la bolsa».
3. La línea del costo («de 1999 a 2002, la bolsa perdió más de un tercio de su valor»): es un hecho del mercado, no de la
   mantequilla; la revelación lo explica. ¿Se queda?
4. La opción irónica del reto 4 (sin víctimas en el caso).
5. Agregar la serie de mantequilla de FAOSTAT cuando el dominio esté permitido.
6. Transición propia del caso para la escena 2. Voz de la intro (la genera el flujo «Voz de intros» al subir la rama).

## 6. Construcción y revisión

`node --check` de los `.js` nuevos; `python -m pytest -q harness/tests/test_caso_pagina.py` con las entradas del caso;
`python -m harness all`. Un recorrido del caso con un DOM simulado en node (todas las secciones, retos contestados y
saltados, y volver a una sección con retos contestados) no dio errores. Falta revisar en pantalla a 390 × 844 con «Probar
sin guardar» y capturas de la intro (el entorno no tiene navegador).
