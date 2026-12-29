# Caso 10.8 en la página · «¿Quién firmó?» (Boeing 737 MAX, 2012-2020)

**Estado:** propuesta de diseño del 26 dic 2026 para el autor. Es E61 del temario («Boeing 737 MAX: un solo sensor»), caso
de «el costo del error» de la clase 22 de `docs/ESTRUCTURA_GENERACION_1.md`, junto a S01 El bombardero que nadie podía
volar de memoria. ID provisional **10.8** (carpeta `site/casos/10-8/`; en el backend `casos/caso_10_8.py`,
`MODULO = 10`). Sigue `docs/CASO_EN_PAGINA.md` en formato corto, como `docs/casos-pagina/6-11-horizon-post-office.md`.
Lo privado (claves de los retos, rúbricas, plan docente) vive en `docs/casos-pagina/10-8-boeing-737-max-privado.md` de
`agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/boeing-737-max.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/boeing-737-max/`, todos reales: `cifras.csv` (cada cifra con su fuente y su página o hallazgo) y
  `cadena.csv` (ocho decisiones de 2012 a 2018, transcritas en español de los informes, cada una con su fuente). No hay
  datos simulados. El esquema del sistema de la sección 3 es una simplificación del informe del KNKT y se avisa en pantalla.
- **Clase:** 22 (Módulo 10 «Firmar la decisión», «Firmo esta decisión»), caso de «el costo del error». Temas de la clase que
  toca: responsabilidad y firma humana; el trabajo con IA (encargo, verificación y firma) es el centro.
- **Hábito:** `firmar` (¿quién firma la decisión?). **Nivel:** 11. **Peldaño:** 1 y 2 (la pregunta y mirar un registro):
  no hace falta un modelo; hace falta seguir quién aprobó qué.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~25 min).
- **Prerrequisitos:** leer una tabla, dividir con la calculadora, el protocolo Delegar · Verificar · Firmar del curso.
- **Objetivo observable:** el alumno prueba en un esquema cuántos sensores con error bastaban para que el sistema actuara,
  sigue en un registro real quién aprobó cada paso del MCAS hasta el certificado, encarga a un asistente un resumen,
  encuentra su error contra las fuentes y firma dónde debe ir la aprobación del cambio del sistema y qué tiene que ver
  quien firme.
- **Herramienta (se usa antes de nombrarse):** buscar qué pieza, sola, decide sin respaldo, en la máquina y en la cadena de
  aprobaciones. Al final de la sección `cadena`, después del reto 3, se nombra: **punto único de falla**, **redundancia**
  y **revisión independiente**. La tarjeta aparece también si el alumno salta el reto.
- **No repite el otro caso de la clase:** S01 arma una lista de verificación; aquí no se arma ninguna lista: se sigue una
  cadena de aprobaciones y se decide dónde va la firma.

## Intro (3 escenas, `site/casos/10-8/escenas.js`)

| Escena | Qué pasa | Interacción |
| --- | --- | --- |
| 1. La directiva | Portada «2018 · EE. UU.»; el encabezado redibujado de la directiva de emergencia AD 2018-23-51 (FAA, 7 nov 2018) ocupa la escena; un aeropuerto de noche con un avión sin colores de aerolínea, un reflector y una persona que sale de la oficina con la hoja; el estabilizador se mueve dos o tres veces | Mirar |
| 2. Dos sensores | Un hangar de noche en Denpasar; la nariz de perfil con sus dos sensores; una técnica llega con una lámpara | Tocar los dos sensores: «cambiado» y «sin cambio», y la diferencia de 21 grados con odómetro |
| 3. El expediente | Carpeta, sello SIN RESOLVER, lupa: hubo dos accidentes; la FAA prohibió volar el avión en marzo de 2019; «¿Quién firmó que el sistema era seguro, y qué sabía al firmar?» | Botón «Resolver el caso» |

Prueba de spoiler: la intro no dice con cuántos sensores decide el sistema, no dice quién aprobó qué, no nombra
herramientas (`herramientasOcultas: 2`) y no muestra accidentes ni personas a bordo. El encabezado de la directiva solo dice
que existió y para qué aviones. Material real: `directiva-2018-23-51` (`listo`, dominio público: obra del gobierno federal
de EE. UU.).

## Recorrido del caso (`site/casos/10-8/caso-escenas.js`)

| # | Sección (id) | Min | Qué pasa | Qué hace el alumno | Reto |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 2 | Aviso de contenido (la única mención de las muertes); el papel del alumno: revisar cómo se aprobó; desplegable con el ángulo de ataque, el MCAS y el estabilizador | Abrir el expediente | — |
| 2 | TU APUESTA (`apuesta`) | 3 | ¿Quién debía revisar y firmar que el sistema era seguro? | Apostar y dar la razón | — |
| 3 | EL SISTEMA NUEVO (`sistema`) | 4 | Esquema de dos sensores, dos computadoras, el MCAS y el estabilizador (KNKT, sección 1.6.5), con aviso de que es simplificado | Elegir la computadora al mando y el sensor con 21 grados de más; mirar cuándo actúa | `reto_sensores_bastan` (★, opción) |
| 4 | LA CADENA DE FIRMAS (`cadena`) | 7 | El registro de ocho decisiones (2012-2018) con filtros; las cifras de la supervisión (JATR); fricción: el certificado lleva la firma de la FAA | Filtrar el registro; dividir; seguir la cadena hasta el certificado | `reto_personas_por_ingeniero` (★★, número), `reto_donde_reviso_faa` (★★, opción); después, la tarjeta que nombra la herramienta |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 5 | El alumno escribe el encargo; el resumen del asistente (borrador, puede tener un error); mesa de verificación con cuatro fuentes y libreta | Encargar, comprobar contra las fuentes, anotar dos comprobaciones | `reto_error_resumen` (★★, opción) |
| 6 | FIRMA TU DECISION (`firma`) | 3 | Boeing prepara un cambio del software del MCAS: ¿dónde va la firma? | Decidir, qué debe ver quien firma, qué pieza sola ya no decide, certeza, lo que no sé, qué me haría cambiar | — |
| 7 | LA REVELACION (`revelacion`) | 3 | Puerta: solo con firma. Prohibición (mar 2019), KNKT, JATR, Cámara, regreso (nov 2020) con el MCAS nuevo y la FAA con todas las aprobaciones de sus cambios; «más de una causa»; su apuesta y su firma | Mirar | — |
| 8 | TU PROPIA DECISION (`cierre`) | 3 | La misma idea en la taquería; Mi decisión (proyecto final); glosario y fuentes | Escribir quién firma su decisión y qué pieza sola le quita | — |

Controles registrados: `probar_sistema`, `filtrar_cadena`, `comprobacion`. Respuestas: `hipotesis_razon`, `encargo`,
`verificacion`, `firma`, `mi_decision`.

### Prueba de no repetición con la intro

La intro mostró el encabezado de la directiva, el avión en la plataforma, los dos sensores en el hangar y la diferencia de
21 grados con su odómetro. El caso no vuelve a animar nada de eso: usa un esquema de cajas (sensores, computadoras, MCAS y
estabilizador), una tabla y textos. La cifra de 21 grados se repite como dato de trabajo del esquema. La pregunta final de
la intro no es ningún reto del caso.

## Casos con víctimas (`docs/GUIA_CASOS.md`)

Aviso de contenido en la ficha de la intro y al abrir el caso. Las 346 muertes se mencionan una vez en el caso (el aviso
de la sección 1), con las dos fechas y los dos vuelos; no hay nombres de víctimas, fotos, ni imágenes de los accidentes;
ninguna opción irónica ni humor; sin sonido ni destellos en las cifras de la intro. Sin culpables de caricatura: la
revelación dice que los informes reparten las causas.

## Textos visibles para aprobar

Título de la intro «LA DIRECTIVA», título del caso «¿QUIEN FIRMO?», las nueve líneas de la intro, los tres títulos de
`despues`, el aviso de contenido, las opciones de la apuesta, de los retos y de la firma.
