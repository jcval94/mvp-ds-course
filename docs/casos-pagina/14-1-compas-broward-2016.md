# Caso 14.1 en la página · «¿Justo para quién?» (COMPAS, condado de Broward, 2013–2018)

**Estado:** propuesta de diseño del 26 dic 2026 para el autor. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato
completo, como `docs/casos-pagina/8-8-subsidios-paises-bajos.md`. Lo privado (claves de los retos, cifras resueltas,
material docente con rúbricas y el bloque de `casos/caso_14_1.py`) vive en
`docs/casos-pagina/14-1-compas-broward-2016-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/compas-broward-2016.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos reales y agregados:** `casos/data/compas-broward-2016/`: conteos por grupo (personas negras y blancas), por
  puntaje del 1 al 10 y por si la persona volvió a ser detenida en dos años, sacados del archivo público de ProPublica;
  y las cuatro casillas de la regla de dos datos del asistente. Con el corte en 5 coinciden con las tablas impresas en la
  metodología de ProPublica. Ninguna fila de ninguna persona.
- **Id:** 14.1 (temario, módulo 14 del catálogo). Carpeta `site/casos/14-1/`. En el backend, `MODULO = 10` y
  `MODULO_CATALOGO = 14`.
- **Clase:** 21 (vie 7 may 2027, Módulo 10 · Firmar la decisión, «Lo que el modelo no debía saber»), caso principal,
  ancla del Nivel 11. El otro caso de la clase, E66 Sweeney (`verificar`), aplica filtros a una lista para reidentificar:
  este no filtra listas ni toca la reidentificación.
- **Hábito:** `quien` (¿quién paga el error?). **Nivel:** 11. **Peldaños:** 2 (mirar la tabla de cuatro casillas por
  filas y por columnas), 3 (una regla de dos datos) y 4 (la comparación justa entre grupos y entre el programa y la
  regla). No se entrena ningún modelo: el caso muestra que una regla simple acierta lo mismo que 137 preguntas y que
  ninguna de las dos resuelve a quién le cae el error.
- **Tipo:** principal · intro de 5 escenas (~1 min) y caso completo en la página (~45 min).
- **Prerrequisitos:** dividir con la calculadora; leer una tabla de cuatro casillas; la tasa de falsos positivos por
  grupo (caso 8.8, clase 16).
- **Objetivo observable:** el alumno lee la misma tabla real por filas (qué avisa un puntaje alto) y por columnas (a
  quién le cae cada error), ve que las dos lecturas son ciertas, intenta emparejarlas moviendo el corte de cada grupo,
  descubre que la proporción de base lo impide, revisa el informe de un asistente que compara el programa con una regla
  de dos datos y tiene un error plantado, y firma qué error deja desparejo y quién lo paga.
- **Herramienta (se usa antes de nombrarse):** comparar las dos lecturas de la tabla con cortes distintos y contar la
  proporción que vuelve en cada grupo. Al final de la sección `balanza`, después del reto 4, se nombra: **proporción de
  base** (tasa base), **paridad predictiva** (calibración por grupo), **equilibrio de los errores** y **teorema de
  imposibilidad** (Kleinberg, Mullainathan y Raghavan, 2016; Chouldechova, 2017).
- **Relación con 8.8 (clase 16):** 8.8 entrenó contar falsos positivos por grupo con un umbral. Aquí esa cuenta es un
  solo paso (reto 2, con el aviso «ya la hiciste en la clase 16»): el núcleo es el choque entre dos definiciones de
  justo con el mismo archivo y quién carga el error de cada una.

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 4 | 5 | 5 | 5 | 4 | 5 | 45 min |

Dat 4: los datos son reales y públicos, pero sin licencia declarada; el caso usa solo conteos agregados. Sol 5: el
artículo, la metodología, la respuesta de la empresa, los dos teoremas y el estudio de 2018 son fuentes primarias.

Prueba del caso: (1) la respuesta obvia es elegir una lectura (por filas: «es justo»; por columnas: «es injusto») o
creer que quitar la raza o usar una regla simple lo arregla; (2) el giro se descubre moviendo el corte de cada grupo y
contando quiénes volvieron, sin que nadie lo cuente; (3) la solución cabe en una frase («con grupos distintos no se
pueden emparejar las dos lecturas: escoge qué error dejas desparejo y di quién lo paga») y cambia la decisión de la
comisión.

## 1. Cuidado con el tema (personas acusadas, raza y cárcel)

- **Aviso** en la ficha de la intro (`aviso` de `escenas.js`) y al entrar al caso (sección `preparacion`), con textos
  distintos.
- Ninguna persona acusada en pantalla, ni nombres, ni fotos, ni historias personales. La intro muestra un edificio, una
  oficina, una redacción y una pantalla VS; el titular va redibujado.
- La cifra de personas con puntaje alto que no volvieron a ser detenidas se dice como daño **una sola vez**, en la
  revelación, y se aclara que los datos no dicen cuánto pesó el puntaje en cada decisión.
- Sin humor ni opción irónica en ningún reto; sin monedas ni sonido en la revelación.
- La sección `balanza` avisa que mover el corte por grupo es un experimento para entender el puntaje, no una
  recomendación, y deja ese dilema para la firma.
- Sin villanos: la revelación presenta las dos lecturas como ciertas y la elección como una decisión de quién decide.

## 2. Recorrido

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | ---: | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 3 | Aviso de contenido; Broward, el puntaje del 1 al 10, 137 preguntas sin la raza, la fianza antes del juicio; el encargo de la comisión (de práctica); qué es volver a ser detenida y quiénes están en las cuentas; aviso de datos reales y agregados | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | 3 | Cuatro definiciones de justo, sin nombre | Elegir qué tendría que salir igual en los dos grupos y por qué |
| 3 | LO QUE DICE EL PUNTAJE (`marca`) | 6 | Las dos tablas de cuatro casillas (corte en 5) y un ejemplo resuelto con las personas negras | **Reto 1** (★): por filas, cuántas personas blancas con puntaje alto volvieron de cada 100 |
| 4 | LOS QUE NO VOLVIERON (`errores`) | 7 | Las mismas tablas; ejemplo resuelto con las personas blancas; botón del error contrario; tarjeta «Dos lecturas, la misma tabla» (fricción) | **Reto 2** (★): por columnas, cuántas personas negras que no volvieron tenían puntaje alto. Contar el error contrario |
| 5 | LA BALANZA (`balanza`) | 9 | Laboratorio: un corte por grupo (del 1 al 10), tres barras por grupo en escala fija de 0 a 100 sin cifras y las tablas exactas; botón para contar quiénes volvieron | Mover los cortes. **Reto 3** (★★): qué pasa con lo que avisa un puntaje alto al emparejar los errores. **Reto 4** (★★★): qué lo provoca. Tarjeta que nombra la herramienta |
| 6 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 8 | Encargo en cuatro partes; informe del asistente con la regla de dos datos (BORRADOR, error plantado); mesa de verificación con tres comprobaciones | **Reto 5** (★★): dónde está el error. **Reto 6** (★★): rehacer la cuenta; aparece solo cuando el reto 5 tiene respuesta (si se deja para después, se pasa directo a la verificación, para no señalar la fila). Dos comprobaciones registradas |
| 7 | FIRMA TU DECISION (`firma`) | 4 | Tres decisiones y «Otra», frase para la comisión, qué error deja desparejo y quién lo paga, certeza, lo que no sabe y qué lo haría cambiar | Firmar. Sello «DECISION FIRMADA · la firma es tuya, no del asistente» |
| 8 | LA REVELACION (`revelacion`) | 3 | Puerta cerrada hasta la firma. Lo que pasó (2016 a 2018), quién pagó el error (una vez), tarjeta «COMPAS en Broward · verificado», su apuesta y su firma | Mirar y comparar |
| 9 | TU PROPIA DECISION (`cierre`) | 2 | «La misma idea en la taquería»; Mi decisión; glosario y fuentes | Escribir qué lectura de justo prioriza en su trabajo y quién paga el error que queda; sello «CASO 14.1 RESUELTO» |

**Criterio en una frase** (propuesta): «¿Quién paga el error? Si los grupos difieren, no puedes emparejar lo que avisa
una señal y a quién señala sin razón: elige qué error dejas desparejo, di quién lo paga y fírmalo.»

### Por qué completo en la página y no mixto

`docs/PAGINA_O_COLAB.md` lo planeó mixto con una condición: confirmar la licencia de los datos publicados. El
repositorio `propublica/compas-analysis` no declara licencia, los términos de datos de ProPublica piden no republicar
los datos crudos completos, y el archivo trae nombres de personas acusadas. El caso no reparte el archivo ni lo abre en
un cuaderno: la página trabaja con conteos agregados (40 conteos: 10 puntajes, 2 resultados y 2 grupos) que caben en pantalla y se trabajan
a mano, y la comparación con la regla simple va en la sección del asistente. Consecuencia en el calendario: desde la
clase 18 ya no hay cuaderno de Colab (ver la sección 4 de `docs/PAGINA_O_COLAB.md`).

## 3. Intro (5 escenas, ~1 min)

El edificio del condado de noche, con palmeras y faroles (portada «2013 · BROWARD, FLORIDA»; una persona con carpeta
camina a la puerta) · la oficina: tocar el cuestionario (contador hasta 137 preguntas) y el marcador de diez casillas
(bajo, medio, alto) · la redacción en mayo de 2016: el titular de ProPublica redibujado y, al tocar la pila de
expedientes, «más de 7,000 personas» y «24 meses» · pantalla VS: tocar el periódico (sello INJUSTO) y la empresa (sello
JUSTO), golpea el VS y aparece «EL MISMO ARCHIVO» · expediente «SIN RESOLVER»: «¿Quién tiene razón? ¿Y quién paga cuando
el puntaje se equivoca?».

Prueba de spoiler: la intro no dice que las dos conclusiones salen de leer la misma tabla en dos direcciones, ni por qué
no se pueden emparejar; no nombra la herramienta (`herramientasOcultas: 2`); del artículo solo va el titular, con el
subtítulo tapado; las fuentes de la intro son el artículo y la metodología, cuyos títulos no cuentan el giro. Material
real: el titular redibujado (cita breve, `listo`). Transiciones: `iris` (escena 2), `periodico`, `barrido` y `titulo`.

## 4. Lo que cambia en archivos compartidos (lo integra quien encargó el caso)

- `harness/tests/test_caso_pagina.py`: `HERRAMIENTA["14-1"]` y `RECORRIDO["14-1"]` (nueve secciones, seis retos), y una
  prueba de que `datos.js` copia los CSV y no trae las respuestas. Fragmentos en el reporte del encargo.
- `site/alumno.js`: `INTROS` y `EN_PAGINA`. `site/tiempos.json`: la entrada del caso. `docs/MAPA_CASOS_G1.md`: la fila
  (pasa de «mixto» a «página»).

## 5. Pendiente para el autor

- Aprobar los textos visibles (título de la intro y del caso, líneas de la intro, `despues`, avisos, opciones de la
  apuesta, de los retos y de la firma, criterio en una frase).
- Confirmar que el caso va completo en la página por la licencia, o pedir permiso a ProPublica para el tramo mixto.
- Decidir si hace falta una práctica «taquería» en Colab en la clase 20 o 21 (`docs/PAGINA_O_COLAB.md`, sección 4).
- Generar la voz de la intro (flujo «Voz de intros»).
