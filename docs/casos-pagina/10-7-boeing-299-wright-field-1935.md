# Caso 10.7 (S01) en la página · «El bombardero que nadie podía volar de memoria» (Boeing Modelo 299, 1935)

**Estado:** construido el 26 dic 2026 como propuesta para el autor (sitio: `site/casos/10-7/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo, como `docs/casos-pagina/7-10-cuarta-oportunidad-nfl.md`. Lo privado
(claves de los retos, rúbricas, plan docente y el bloque de `casos/caso_10_7.py`) vive en
`docs/casos-pagina/10-7-boeing-299-wright-field-1935-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni
rúbricas.

- **Id:** 10.7 es provisional; corresponde a S01 del temario (`docs/ESTRUCTURA_GENERACION_1.md`, clase 22). Carpeta
  `site/casos/10-7/`.
- **Ficha:** `casos/staging/boeing-299-wright-field-1935.json` (estado `candidate`; falta la revisión independiente).
- **Hechos reales:** `casos/data/boeing-299-wright-field-1935/hechos.csv` (25 renglones con fuente) y
  `lista_b17f_extracto.csv` (los cinco pasos de la hoja del B-17F que muestra el caso). Fuentes: el resumen de los
  hallazgos de la junta de oficiales y el comunicado de 1935 que publica el Museo Nacional de la USAF, la Base Aérea
  Hill, el Comando de Combate Aéreo (2012), Air & Space Forces Magazine (2004 y 2013), HistoryLink y la transcripción de
  la hoja de cabina del B-17F (Hangar Thirteen). Gawande entra solo como fuente secundaria citada.
- **No hay cálculo** (`docs/PAGINA_O_COLAB.md`, fila de la clase 22): el alumno arma una pausa de cabina, la prueba
  contra el caso conocido, revisa el borrador del asistente y firma.
- **Clase:** 22 (Módulo 10 «Firmar la decisión», «Firmo esta decisión», la última del curso, junto con la presentación
  del proyecto Mi decisión), caso principal.
- **Hábito:** `simple` (¿alcanza con algo simple?). **Nivel:** 14 (operación y monitoreo). **Peldaño:** 3, una regla
  simple: una lista que cabe en una hoja. Las alternativas complicadas (más práctica, más tripulación, rediseño,
  volver a los bimotores) se ponen en la mesa y se comparan con ella.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~40 min).
- **Prerrequisitos:** ninguno técnico; leer un informe corto y una tabla.
- **Objetivo observable:** ante la lectura obvia («el avión es demasiado complejo» o «faltó práctica»), el alumno lee
  el informe de la junta, arma la pausa antes de despegar con hasta cuatro pasos, elige el paso que atrapa las tres
  explicaciones de la junta (comprobar el resultado, no la acción), explica por qué la pausa real del B-17F tiene solo
  tres pasos, encuentra el error plantado del borrador del asistente, prueba las listas contra el caso del 30 de
  octubre y decide entre lo simple y el rediseño; firma su recomendación con su pausa, certeza, lo que no sabe y qué la
  cambiaría.
- **Herramienta (se usa antes de nombrarse):** lista de verificación, puntos de pausa y pasos críticos, nombrados en la
  sección `pasos` después del reto 3.
- **Trabajo con IA (nivel 14):** encargo al asistente en cuatro partes, borrador de lista con error plantado (dónde está
  y la clave viven solo en el backend), mesa de verificación con cuatro comprobaciones y una prueba contra un caso
  conocido (la misma idea que los casos dorados de la clase 19).
- **Componentes nuevos, solo del caso** (en `caso-escenas.js`, sin cambios en el motor): el armador de la pausa (hasta
  cuatro de diez pasos), la prueba de tres listas contra el caso conocido (el alumno pone cada número; la página no lo
  calcula) y la hoja «antes de firmar» del laboratorio.

## 1. Cuidado con el tema

Caso con víctimas (`docs/GUIA_CASOS.md`): aviso de contenido en la ficha de la intro y al abrir el expediente; una
sola mención de las dos personas que murieron, en el informe de la junta, con la cifra y los nombres que son públicos y
necesarios (el piloto al mando y el piloto de Boeing); sin fotos ni dibujos del accidente, humo o restos; sin humor ni
opción irónica en ningún reto. Nadie dice en la página frases que no dijo: las únicas citas de personas son de Donald
Putt (entrevista de 1974, citada por el Comando de Combate Aéreo) y del manual del B-17, en inglés con su traducción al
lado. La frase «too much airplane for one man to fly» no aparece: no encontramos el periódico ni a quien la escribió, y
la revelación la lista como mito. El papel del alumno (en la oficina de pruebas) es inventado y la página lo dice.

## 2. Recorrido · «El siguiente despegue»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Noviembre de 1935; aviso de contenido; cuatro piezas (la competencia, el comunicado del Modelo 299, el informe de la junta, el borrador del asistente con sello BORRADOR); «¿Qué era el Air Corps?»; aviso de hechos reales | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | El avión quieto en la cabecera de la pista, al amanecer | Elegir qué recomienda para el siguiente despegue y por qué |
| 3 | EL INFORME DE LA JUNTA (`informe`) | Tabla del despegue (a bordo, el despegue, lo que costó, lo que descartó); lo que encontró la junta (la causa, los seguros, si se podía notar, tres explicaciones); la cita de Putt; tarjeta de fricción | **Reto 1** (★): qué le falta a «más horas de práctica» |
| 4 | LA PAUSA ANTES DE DESPEGAR (`pasos`) | Diez pasos de un despegue, adaptados (no es la lista de 1935); después, tres pausas de la hoja del B-17F | Armar su pausa (hasta cuatro pasos). **Reto 2** (★★): el paso que atrapa las tres explicaciones. **Reto 3** (★★): por qué la pausa real tiene solo tres pasos. Tarjeta que nombra la herramienta |
| 5 | EL BORRADOR DEL ASISTENTE (`asistente`) | Encargo en cuatro partes; el borrador con sello BORRADOR (tres pausas de tres pasos); mesa de verificación | Escribir el encargo; comprobar (buscar los controles, el informe, la hoja del B-17F, por qué los puso ahí); **reto 4** (★★, error plantado) |
| 6 | LA PRUEBA DE LA LISTA (`prueba`) | Las tres explicaciones; tres listas (la suya, el borrador, la hoja) con 0 a 3; la mesa de propuestas y lo que dijo la junta del diseño | Poner cuántas explicaciones atrapa cada lista. **Reto 5** (★★★): lo simple, el rediseño o los dos. Verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | La recomendación para los vuelos que siguen | Recomendación, frase, su pausa, certeza, lo que no sé, qué me haría cambiar |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. La junta, la competencia, la lista, los 13 de prueba, lo que vino después, el copiloto, lo que no se sabe, mitos; barras de los pedidos (133 contra 13) | Comparar su apuesta y su firma |
| 9 | LABORATORIO (`laboratorio`) | Las preguntas del curso como pasos; la hoja «ANTES DE FIRMAR» | Armar su pausa antes de firmar Mi decisión (hasta cinco pasos) y cómo comprueba cada uno |
| 10 | TU PROPIA DECISION (`cierre`) | La taquería: cerrar de noche (situación inventada); **reto 6** (★) | Mi decisión: su pausa antes de firmar y lo simple que alcanza |

**Criterio en una frase** (propuesta): «¿Alcanza con algo simple? Antes de rediseñar o de pedir más, prueba una regla
que quepa en una hoja y compruébala contra un caso que ya conoces.»

**Biblioteca:** no hay laboratorio de nivel 14 enlazado; la tarjeta que nombra la herramienta no enlaza ninguno.
**Siguiente caso:** el cierre enlaza a la intro de E61 (10.8, `../10-8/`), el caso del costo del error de la misma
clase (revisión independiente del 26 dic 2026; quitar `siguiente` en `ctx.cierre` si el autor no lo quiere).

**Lo que se protege en pantalla:** el reto 2 aparece cuando el alumno anota su pausa (o al volver si ya lo respondió);
la hoja del B-17F y el reto 3, después del reto 2 (o de saltarlo); la tarjeta que nombra la herramienta, después del
reto 3 (o de saltarlo). El borrador aparece hasta que el alumno manda el encargo. Ningún texto del sitio escribe la
clave de un reto.

**Diferencia con el otro caso de la clase:** E61 (Boeing 737 MAX, `firmar`) sigue la cadena de quién aprobó qué. Aquí
no hay cadena de aprobaciones: el alumno diseña y prueba una regla simple contra un caso conocido y la compara con las
soluciones complicadas.

**Cierra el curso donde empezó:** la revelación recuerda que el curso abrió con bombarderos (1.1 Wald). Es un guiño en
una línea; el caso no repite su actividad (no hay agujeros, zonas ni faltantes).

## 3. Intro (5 escenas, ~1 min)

Seattle de noche: el hangar, las montañas y el avión en la plataforma, con la recreación del Modelo 299 clavada tras la
portada (tocar el avión: MOTORES 4; «su rival de Douglas tiene dos») · el vuelo sin escalas de Seattle a Dayton, con el
encabezado del comunicado de 1935 (tocar el avión: cruza la ruta y los marcadores cuentan 2,100 millas y 9 horas) · la
cabina en Wright Field con dos pilotos de espaldas (tocar los aceleradores, las hélices, el tren y el piloto automático)
· la oficina de la junta el 30 de octubre (tocar cuatro carpetas: estructura, motores, hélices y piloto automático, cada
una con el sello SIN FALLA) · expediente «SIN RESOLVER»: «¿Qué cambiarías para que el siguiente despegue no termine
igual?».

Prueba de spoiler: la intro dice que hubo accidente y qué descartó la junta, no qué encontró; en la cabina no se marca la
palanca del seguro; no nombra herramientas (`herramientasOcultas: 3`) y ninguna fuente de la ficha de la intro delata
la herramienta (el artículo «The Checklist» se cita solo al final del caso). Título de la intro: «El Modelo 299»;
título del caso: «El siguiente despegue». Aviso de contenido en la ficha. Sin accidente animado, sin humo ni restos.

Material real (dos piezas `listo`): `modelo-299-1935`, recreación en 8 bits del avión de frente a partir de la ficha de
una foto de la Fuerza Aérea de dominio público (no la copia), y `comunicado-1935`, el encabezado del comunicado del
Departamento de Guerra del 5 de julio de 1935 redibujado como cita breve (remitente, fecha y primera línea, traducida en
el pie; el resto tapado). Transiciones: mosaico, barrido, iris y título (no hay una propia del caso: `motor.js` es
compartido).

## 4. Pendiente para el autor

- Aprobar los textos visibles (títulos, líneas de la intro y `despues`, avisos, papel inventado, opciones de la apuesta,
  de los seis retos y de la firma, criterio en una frase).
- Generar la voz de la intro con el flujo «Voz de intros».
- Decidir el id definitivo (10.7 es provisional para S01) y si se queda el enlace del cierre a E61 (lo agregó la revisión).
- Si quiere una foto real del Modelo 299 en lugar de la recreación, la ficha del Museo Nacional de la USAF la da como
  dominio público; el entorno de construcción no pudo descargarla.
