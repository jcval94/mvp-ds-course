# Caso 3.9 en la página · «Fukushima y el tsunami “imposible”» (2011)

**Estado:** propuesta del 17 dic 2026 para el autor. Es el **E09** de `docs/ESTRUCTURA_GENERACION_1.md` (clase 6, caso
de «el costo del error»). **El número 3.9 es provisional** (el backend exige IDs «módulo.caso»; MODULO = 3): lo confirma
el autor. Sigue `docs/CASO_EN_PAGINA.md` en formato corto, como 2.3 Challenger. Lo privado (claves, rúbricas, cifras
resueltas, plan docente) vive en `docs/casos-pagina/3-9-fukushima-tsunami-2011-privado.md` de `agentic-ds-backen`. Aquí
no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/fukushima-tsunami-2011.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos reales:** `casos/data/fukushima-tsunami-2011/cifras.csv` (alturas estimadas, terreno, lo que llegó en 2011 y el
  costo; NAS 2014, IAEA 2015, TEPCO 2011, Agencia de Reconstrucción). Copia en `site/casos/3-9/datos.js`. El asistente
  es una simulación con un error plantado y se avisa en pantalla.
- **Clase:** 6 (Módulo 3 · Nivel 3, probabilidad e inferencia: periodos de retorno y colas, estimar con poca
  información). **Hábito:** `fuera` (¿funciona fuera de mis datos?). **Nivel:** 3. **Peldaño:** 3, una regla simple
  (1 − (1 − 1/T)^N con calculadora); no hace falta un modelo.
- **Tipo:** costo del error · intro de 3 escenas (~40 s) y caso en la página (~25 min).
- **Fila aprobada (`docs/PAGINA_O_COLAB.md`):** página; periodos de retorno con calculadora y una línea de tiempo.
- **Objetivo observable:** el alumno pone cada altura estimada sobre una regla con su ventana de datos, ve en una línea
  de tiempo que el registro usado (desde 1611) deja fuera el tsunami de 869, calcula la probabilidad de ver al menos un
  evento de 1 en 1,000 años en 400 años, interpreta la ausencia, escribe un encargo al asistente, encuentra que su tabla
  suma probabilidades y firma qué altura protegería.
- **Herramienta (se usa antes de nombrarse):** periodo de retorno, probabilidad de al menos uno en N años, eventos de
  cola y extrapolar fuera del registro. Se nombra en `arena`, después del reto 3.
- **Trabajo con IA (nivel 3):** delegar una cuenta acotada (encargo con qué quiero, con qué datos, cómo sabré que está
  bien, qué no debe hacer) y verificarla con un caso a mano (dos volados) y con un límite (una probabilidad no pasa de
  100 %).

## 1. Cuidado con el tema (caso con víctimas)

- Aviso de contenido en la intro y al abrir el caso. Ni la intro ni el caso muestran la ola, la inundación, personas,
  daños ni la planta dañada. La intro no usa las muertes como gancho.
- Las muertes se mencionan **una vez**, en la revelación: 19,765 confirmadas (incluyen muertes relacionadas con el
  desastre) y 2,553 desaparecidas, cifras oficiales a marzo de 2023. Son del terremoto y el tsunami, no de la radiación;
  sobre la radiación solo se cita la conclusión de UNSCEAR (2021), sin cifras.
- Sin humor, sin opciones irónicas, sin sonido ni destello en las cifras. Sin culpables de caricatura: se cuentan las
  razones que dio TEPCO y lo que concluyeron NAS, IAEA y la comisión de la Dieta.

## 2. Intro (`site/casos/3-9/`, «LA ALTURA DEL MAR»)

| Escena | Plano y gesto | Narración | Interacción |
| --- | --- | --- | --- |
| 1. La costa | Portada «1967 · FUKUSHIMA»; foto aérea de 1975 (candidata); cielo tramado, montes, terraza con la planta, mar con crestas, luz de mástil que parpadea; zoom a la planta | Costa de Fukushima, Japón, 1967. / Empieza a construirse una planta nuclear junto al mar. / Toca la planta para ver a qué altura está. | Tocar la planta: marcador «TERRENO 10 M» |
| 2. La regla | Iris hacia la regla; corte de la costa con regla de 0 a 16 m y el terreno a 10 m; mapa del tsunami de Chile (candidato) | Para el diseño se usa un tsunami ya medido: Chile, 1960. / Toca la regla. | Tocar la regla dos veces: marca «DISENO 3.1 M» y marca «2011 · MAS DE 10 M ?» (sin cifra exacta) |
| 3. Expediente | Sello SIN RESOLVER | Tres de sus seis reactores sufrieron daños graves. / Unas 78,000 personas tuvieron que dejar sus casas. / ¿Qué tendrías que mirar para saber hasta dónde puede subir el mar? | — |

Prueba de spoiler: la intro no dice cuánto subió el agua en 2011, no muestra estimaciones posteriores a 1960 ni la arena
de 869, y oculta las herramientas (`herramientasOcultas: 2`). Sin personajes (caso con víctimas; decisión del autor).

## 3. Recorrido · «¿Hasta dónde protegerías?»

| # | Sección (id) | Min | Qué pasa | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Aviso de contenido; es 2009; cuatro piezas; «datos reales» y qué es O.P. | Abrir | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | Ficha 2009 (terreno 10 m, oficial 6.1 m). Pregunta: un tsunami mucho más grande llega una vez cada 1,000 años; ¿qué tan probable es en los próximos 40? | Elegir rango y razón | `hipotesis`, `hipotesis_razon` |
| 3 | LA REGLA DEL MAR (`registro`) | 4 | Regla SVG: el alumno pone una por una las alturas (1966 3.1 · 2002 5.7 · 2009 6.1 · 2008 prueba 10.2 · 2008 al sur 15.7) con su pieza «Datos: …»; deslizador de su altura de protección | **Reto 1** (★, opción): qué tienen en común las tres oficiales | controles `marca`, `muro`; intento |
| 4 | LO QUE GUARDA LA ARENA (`arena`) | 7 | Caja de arena (Jogan 869, 800–1,100 años, 8.7–9.2 m). Línea de tiempo 800–2060 con «datos usados desde 1611» y «próximos 40 años». Laboratorio del dado (5/6 × 5/6 …). Calculadora con potencia | **Reto 2** (★★, número): probabilidad de al menos uno en 400 años con T = 1,000. **Reto 3** (★★, opción): qué dice la ausencia. Después, la tarjeta que nombra la herramienta | controles `ventana`, `tirada`; intentos |
| 5 | EL ENCARGO AL ASISTENTE (`asistente`) | 5 | Encargo en cuatro campos; luego la tabla BORRADOR del asistente (simulación) y la mesa de verificación (dos volados, 2,000 años, comparar con su cuenta) con libreta y calculadora | Escribir el encargo. **Reto 4** (★★, opción, error plantado). Verificación en dos renglones | `encargo` (etapa `delegar`), control `comprobacion`, intento, `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 3 | Ficha 2009 completa | Decisión (6.1 m · 10 m · más de 15.7 m · más estudios · otra), altura y por qué, probabilidad aceptable en 40 años, frase, certeza, lo que no sé, qué me haría cambiar | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Puerta: firma. Qué decidió TEPCO y por qué; 2011: M9.0, ola de unos 13 m, inundación hasta 15.5 m; 3 reactores; 78,000 evacuados; una mención de las muertes. La regla con lo que llegó y la altura del alumno. Núcleo de arena de Arahama (USGS, dominio público). VERIFICADO con NAIIC, IAEA, AIST y UNSCEAR. Su apuesta y su firma | Mirar | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | Taquería: la planta de luz de Don Juan y el apagón de un día cada 20 años en una renta de 10. Mi decisión, glosario y fuentes | Escribir Mi decisión | `mi_decision`, completo |

**Criterio en una frase:** «¿Funciona fuera de mis datos? Antes de diseñar con el peor caso que ya viste, mide tu
registro contra el evento que buscas y calcula la probabilidad de verlo al menos una vez.»

## 4. Material real

- Intro (`medios.json`, ambos `candidato`): foto aérea de 1975 del MLIT (Commons) y mapa del tsunami de Chile de 1960
  (NOAA NCEI). Este entorno no llegó a Commons ni a NCEI; falta confirmar licencias y subir los archivos.
- Caso (revelación, no va en `medios.json` porque muestra la capa de 2011 y la ficha de la intro listaría su crédito):
  `medios/nucleo-arahama.webp`, USGS, dominio público.

## 5. Revisión independiente (17 dic 2026)

- Cifras de la página, `datos.js` y `cifras.csv` comprobadas contra NAS 2014 (cap. 3 y resumen), IAEA 2015 TV2 (diseño
  de 1966, 5.70 y 6.10 m, Onahama a unos 50 km, datos sísmicos desde 1611), TEPCO 2011, la Agencia de Reconstrucción,
  UNSCEAR 2021, Okamura (AIST, 2013) y USGS: coinciden.
- Cambios: el renglón «Datos» de 2009 dice que usa los mismos registros con mapas del fondo del mar y mareas más recientes
  (IAEA); la mesa de verificación da los hechos (dos volados, 2,000 años) sin la conclusión; la apuesta dice que los 40
  años son un supuesto («si la planta sigue operando ese tiempo»); la descripción de `caso.html` ya no nombra la arena de 869; la fuente de la NAIIC enlaza también
  el sitio oficial archivado (WARP, Biblioteca de la Dieta).
- La foto aérea de 1975 sigue `candidato`: según un espejo de su página, el MLIT permite cualquier uso con atribución
  y una frase de crédito (anotada en `nota` de `medios.json`); falta verlo en Commons.

## 6. Pendiente para el autor

- Confirmar el ID (3.9 provisional) y los textos visibles.
- Agregar el caso a `INTROS`/`EN_PAGINA` de `site/alumno.js`, a `site/tiempos.json`, a `docs/MAPA_CASOS_G1.md` y a
  `harness/tests/test_caso_pagina.py` (fragmentos en el reporte del hilo).
