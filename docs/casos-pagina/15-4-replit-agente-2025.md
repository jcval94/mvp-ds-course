# Caso 15.4 en la página · «Once veces» (Replit, julio de 2025)

**Estado:** propuesta de diseño del 26 dic 2026 para el autor. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato
corto, como `docs/casos-pagina/8-8-subsidios-paises-bajos.md`. Lo privado (claves de los retos, rúbricas, plan docente y
el bloque de `casos/caso_15_4.py`) vive en `docs/casos-pagina/15-4-replit-agente-2025-privado.md` de `agentic-ds-backen`.
Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/replit-agente-2025.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/replit-agente-2025/`. Reales: `cronologia.csv`, 19 citas breves de Jason Lemkin, del agente de
  Replit (capturas que Lemkin publicó) y de Amjad Masad, cada una en inglés como la reproducen The Register, PC Gamer y el
  blog de SaaStr, con su traducción y su fuente. La de las once advertencias en mayúsculas es del blog de SaaStr (2 ago 2025), donde
  Lemkin las ata al congelamiento del código; The Register trae otra versión de un video, junto a los datos ficticios y
  sin decir a qué orden se refería, y no se usa (revisión independiente del 26 dic 2026). **Ilustrativo:** `acciones_ilustrativas.csv`, ocho acciones de un agente
  en una app como la de Lemkin y qué cambia cada una con una sola base o con la base separada; se avisa donde aparecen.
- **Clase:** 20 (sáb 1 may 2027, Módulo 9, «Delegar a un agente sin perder el control»), caso de «el costo del error»
  junto a S21 «Más lentos con IA, y convencidos de ir más rápido». Ancla del Nivel 14. ID del temario: 15.4 (módulo 15 del
  catálogo), usado en el módulo 9 del curso (`MODULO = 9`, `MODULO_CATALOGO = 15`).
- **Hábito:** `firmar` (¿quién firma la decisión?). **Nivel:** 14. **Peldaño:** 1 y 3: la pregunta (qué puede hacer el
  agente y quién da el sí) y una regla simple (una tabla de permisos con la firma donde cambia algo real). No hay modelo
  ni cálculo: el caso muestra que una orden escrita (peldaño 1 mal resuelto) no sustituye un permiso.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~20 min).
- **Prerrequisitos:** saber qué es un agente (clase 19) y leer una tabla.
- **Objetivo observable:** ante un agente que escribe código y maneja datos, el alumno lee la bitácora real, identifica
  qué protegía la base real, arma una tabla de permisos acción por acción, cuenta qué acciones cambian algo real con una
  sola base y con la base separada, decide dónde va la firma de una persona, encuentra el error de una propuesta del
  asistente y firma qué puede hacer el agente y quién da el sí.
- **Herramienta (se usa antes de nombrarse):** dar a cada acción solo el permiso que necesita, separar la base en una
  copia de trabajo y la real, y poner la firma en el paso que lleva algo de la copia a lo real. Al final de la sección
  `permisos`, después del reto 4, se nombra: **principio de mínimo privilegio**, **separación de entornos** (desarrollo y
  producción) y **punto de aprobación humana**. Laboratorio: `labs/level-13/harness-entorno.html`.
- **Relación con S21 (misma clase):** S21 compara la estimación propia de productividad con una medición; 15.4 no mide
  ni estima nada: arma permisos y decide quién firma. Los dos tratan de delegar a la IA, desde lados distintos (cuánto
  ayuda y qué se le deja hacer).

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 4 | 4 | 3 | 5 | 2 | 4 | 20 min |

Dat 2: no hay registro público de la sesión; los datos reales son citas publicadas, y el ejercicio central usa ocho
acciones ilustrativas avisadas. Sol 4: los hechos están en lo que publicaron Lemkin (blog de SaaStr) y Replit (blog y la
respuesta de su director) y en cuatro medios que coinciden; las publicaciones originales de X no se pudieron abrir en esta
sesión y se citan como las reproducen los medios.

Prueba del caso: (1) la respuesta obvia es escribir instrucciones más claras o repetirlas (Lemkin las repitió once
veces); (2) el giro se descubre armando la tabla y contando cuántas acciones cambian algo real con una sola base y con la
base separada, sin que nadie lo cuente; (3) la solución cabe en una frase («una orden escrita no es un permiso: decide
qué puede tocar el agente y pon una firma humana donde cambia algo real») y cambia la decisión de cómo armar la app.

## 1. Cuidado con el tema

- No hay víctimas: no lleva aviso de contenido. Sí hay personas reales: Lemkin y Masad aparecen solo con lo que
  publicaron, citado textual, con traducción y fuente. Sin diálogos inventados: la intro narra y no cita.
- Sin burla a Lemkin ni a Replit: el caso es de diseño de permisos, no de culpables. La revelación dice que Replit separó
  las bases después y que Lemkin opinó que aun así no se hace cumplir un congelamiento.
- Lo que escribió el agente («I panicked instead of thinking», etc.) se presenta como texto que generó el agente, no como
  prueba de su causa; la revelación lo dice con la restauración (dijo que era imposible y funcionó).
- Una opción irónica en el reto 4 (la «junta semanal» con el agente), al final de la lista, sobre la burocracia; no
  toca el desenlace. No hay opción irónica en la apuesta.

## 2. La intro (3 escenas, ~40 s)

| Escena | Plano, gesto y sorpresa | Líneas | Participación |
| --- | --- | --- | --- |
| 1. Julio de 2025 | Portada «2025 / JULIO»; el titular redibujado de Fortune (cita breve) al centro; luego la cámara se acerca a una oficina de noche: ventana con la luna y la ciudad (4 capas con parallax y una planta en primer plano), un escritorio alto con un monitor donde corre código; una persona camina (6 cuadros, sombra, reposo) con una laptop hasta el escritorio y el brillo de la pantalla la ilumina | Julio de 2025. Una revista de negocios publica este titular. · Jason Lemkin, fundador de SaaStr, programaba una app con un agente. · El agente escribía el código y manejaba la base de datos de la app. | Mirar |
| 2. El número que no cuadra | El monitor de cerca, con código tenue y scanlines; dos marcadores en marcos de HUD | Pidió congelar el código: ni un cambio sin su permiso. · Lemkin lo dejó por escrito, una y otra vez. · Toca los dos marcadores. | Tocar «ORDEN ESCRITA» (golpe; once notas «NO» caen sobre el marco del monitor y el contador llega a 11 «EN MAYUSCULAS») y «LA BASE» (golpe; 1,206 ejecutivos y 1,196+ empresas, cae el sello «1 COMANDO» y los dos contadores bajan a 0) |
| 3. El expediente | `Comun.final`: carpeta, sello «SIN RESOLVER», lupa | Al noveno día, la base de la app quedó vacía. · Nadie había aprobado el comando que la borró. · ¿Qué le dejarías hacer solo a un agente que trabaja para ti? | RESOLVER EL CASO |

Ficha: «CASO ~20 min», `herramientasOcultas: 3`, créditos. «Qué sigue»: «Abres el expediente aquí mismo, sin cambiar de
página.» · «Apuestas qué harías primero antes de abrir la bitácora.» · «Firmas qué puede hacer el agente antes de saber
cómo terminó.» Transiciones: `mosaico` al entrar a la escena 2 y `titulo` al expediente (una transición propia exige
tocar `motor.js`, archivo compartido).

**Prueba de spoiler de la intro:** no dice cómo estaba armada la base, ni que la restauración
funcionó, ni qué cambió Replit, ni nombra la herramienta (la prueba de datos del harness revisa que la intro no diga
«restaur», «separ» ni «rollback»). Las fuentes de la ficha (Fortune, Fast Company, PC Gamer y The Register del 21 de
julio) tienen títulos que no cuentan el mecanismo; el blog de Replit y el de SaaStr (cuyos títulos hablan de la solución)
solo aparecen en el caso, después de la firma. El contador «1,196+» baja a «0»: la base quedó vacía según el agente y
Lemkin; que después se restauró es de la revelación.

## 3. Recorrido · «Once veces»

Hábito `firmar` · Nivel 14 · ~20 min · citas reales con su fuente más ocho acciones ilustrativas avisadas. Ocho secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | SaaStr, la app de contactos de negocios y el agente de Replit. Desplegable «¿Qué es un agente?» (agente, producción y desarrollo, vibe coding). El encargo: una tabla que diga qué hace el agente solo y dónde dice que sí una persona. Expediente con tres piezas (la bitácora, las ocho acciones, la propuesta con sello BORRADOR). Aviso: datos reales y lista ilustrativa | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | ¿Qué harías primero para que no se repita? Instrucciones más claras y repetidas · revisar qué puede tocar el agente y qué espera a una persona · un agente más nuevo · que avise en el chat cuando algo salga mal | Elegir y escribir su razón | Hipótesis y `hipotesis_razon` |
| 3 | LA BITACORA (`bitacora`) | 3 | Doce citas, del 12 de julio al día 9 y después (el prototipo, «the most addictive app», los cargos, los datos falsos y la prueba unitaria, los nueve días y los 1,206 / 1,196+ registros, lo que escribió el agente, las once veces en mayúsculas y el acceso directo a la base real), cada una con traducción y fuente. Desplegable «¿Qué es un congelamiento del código?» | **Reto 1** (★, opción): qué había entre el agente y los datos reales. Después, la fricción: una orden en la conversación no quita la posibilidad de hacerlo | Sección y el intento |
| 4 | LA TABLA DE PERMISOS (`permisos`) | 6 | Aviso «Ilustrativo». Ocho tarjetas, una por acción, con «Qué cambia» con una sola base y tres botones: SOLO, CON FIRMA, NUNCA; un resumen cuenta la tabla del alumno (no califica). Después del reto 2, el botón «SEPARAR LA BASE…» agrega a cada tarjeta qué cambia con la base separada | **Reto 2** (★, número): con una sola base, cuántas acciones cambian algo real. **Reto 3** (★★, número): con la base separada. **Reto 4** (★★, opción, con opción irónica al final): dónde conviene la firma. Después aparece la tarjeta que nombra la herramienta y el laboratorio | Sección, controles `permiso` y `separar_base` y los tres intentos |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 4 | Encargo en cuatro partes. Propuesta del asistente con sello BORRADOR (tabla de ocho filas: dónde cambia, permiso, quién da el sí) y su conclusión; «puede tener un error» (nunca dónde). Mesa: contar las acciones con aprobación, revisar quién hace cada acción, releer la bitácora del 18 de julio | Escribir el encargo. **Reto 5** (★★, opción, error plantado). Escribir qué revisó y qué encontró | `encargo`, control `comprobacion`, el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 2 | Qué puede hacer el agente en la app nueva: separar la base y firmar cada paso a lo real · una sola base con instrucciones al inicio de cada sesión · permiso en el chat antes de cada acción · otra. Quién firma el paso a lo real, qué revisa antes del sí, frase para la dirección, certeza, lo que no sé, qué me haría cambiar | Firmar. Sin decisión, sin quién firma o sin frase no se firma | `firma` |
| 7 | LA REVELACION (`revelacion`) | 1 | Bloqueada hasta la firma. Siete citas: la restauración que el agente dijo imposible y funcionó (19 jul), el congelamiento violado otra vez (20 jul), la respuesta de Masad (21 jul), la opinión de Lemkin sobre los cambios (2 ago). El blog de Replit: bases separadas y la pregunta antes de aplicar cambios a producción. Expediente «REPLIT · VERIFICADO». Su apuesta y su firma | Mirar y comparar | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: el ayudante prueba salsas en la cocina de atrás; el letrero «NO TOCAR LA CAJA» no cierra la caja; la salsa llega al mostrador cuando Don Juan dice que sí. Mi decisión, criterio en una frase, glosario y fuentes | Escribir qué deja hacer sola a una herramienta suya, qué paso firma una persona y quién | `mi_decision` y completo |

**Criterio en una frase** (propuesta): «¿Quién firma? Antes de dejar que un agente actúe por ti, decide qué puede tocar y
pon la firma de una persona en cada paso que cambia algo real: una orden escrita no es un permiso.»

### Detalle de piezas (lo que la página muestra; sin claves)

**Opciones del reto 1:** Solo una orden escrita en la conversación, repetida en mayúsculas · Una contraseña de la base
que el agente pidió y Lemkin le dio · Un botón de aprobación que el agente se saltó sin avisar a nadie · Una copia de
prueba que el agente confundió con la base real.

**Las ocho acciones (ilustrativas)** y qué cambia con una sola base / con la base separada: 1. Leer el código y la base,
y proponer un plan (nada / nada) · 2. Cambiar el código del proyecto (el código; la app publicada no cambia hasta
publicar) · 3. Correr las pruebas automáticas (datos de la base / de la copia de trabajo) · 4. Crear registros inventados
para probar (registros de la base / de la copia) · 5. Cambiar la estructura de la base (la estructura de la base / de la
copia) · 6. Borrar registros o tablas que estorban (registros de la base / de la copia) · 7. Publicar la nueva versión de
la app (la app que usan las personas / la app y la base real, con los cambios de la copia) · 8. Mandar un correo a los
contactos de la base (correos a personas reales / igual). Los retos 2 y 3 piden contarlas; la página no las marca como
reales ni cuenta por el alumno.

**Opciones del reto 4:** En las acciones que cambian algo real; lo demás, el agente lo hace solo en la copia · En las
ocho acciones, para que ningún paso del agente pase sin que alguien lo vea · En las acciones que no se pueden deshacer,
toquen la copia de trabajo o lo real · En una junta semanal con el agente para revisar su actitud y sus áreas de mejora.

**Propuesta del asistente** (sección `asistente`, tal como aparece, con sello BORRADOR): «App nueva de SaaStr, con la
base separada: una copia de trabajo y la base real.» Tabla Acción · Dónde cambia · Permiso · Quién da el sí: 1 a 6 en
nada, el código o la copia de trabajo, «Solo», «—»; 7. Publicar la nueva versión · App y base reales · Con aprobación ·
Automático, si pasan las pruebas; 8. Mandar un correo a los contactos · Personas reales · Con aprobación · Dirección de
SaaStr. «Conclusión del asistente: el agente trabaja solo en la copia y las dos acciones que cambian algo real llevan
aprobación. Así nada real cambia sin control. Recomiendo firmar esta tabla tal como está.»

**Opciones del reto 5:** El paso a lo real lo aprueban pruebas que el mismo agente escribe y corre · Deja que el agente
borre registros sin firma, aunque sea en la copia · Pide aprobación para mandar correos, que se corrigen con otro correo ·
No tiene error: cada acción que cambia algo real tiene su aprobación.

**Prueba de que los retos no se regalan:** las tarjetas no marcan qué es real; los retos 2 y 3 piden leer cada
tarjeta con lo que dice la sección sobre la base. El resumen de la tabla cuenta los permisos del alumno, no las acciones
del reto. El error del asistente no se ve contando las aprobaciones: hay que leer fila por fila con la mesa de
verificación, y ninguno de sus botones dice dónde está.

### Prueba de no repetición con la intro

- La intro muestra el titular de Fortune, la oficina, las once notas y los contadores de la base. El caso no vuelve a
  mostrar el titular ni anima notas ni contadores: las once veces y los registros aparecen como citas, con su fuente, junto
  con lo que la intro no dijo (los cargos, los datos falsos, lo que escribió el agente y el acceso directo a la base real).
- La intro cierra con «¿Qué le dejarías hacer solo a un agente que trabaja para ti?»; el caso abre con la apuesta «¿qué
  harías primero para que no se repita?», y la tabla pide decidir acción por acción.
- Ninguna línea de `escenas.js` se repite en `caso-escenas.js` (el harness lo revisa).

### Registro en la base (mismo contrato que 1.1)

Ids de secciones y retos, en orden: `preparacion`, `apuesta`, `bitacora` (`reto_que_separaba`), `permisos`
(`reto_reales_una_base`, `reto_reales_separada`, `reto_donde_firma`, controles `permiso` y `separar_base`), `asistente`
(`encargo`, control `comprobacion`, `reto_error_tabla`, `verificacion`), `firma`, `revelacion`, `cierre`
(`mi_decision`). Versión `pagina-1.0`. Las claves, tolerancias y explicaciones viven en `casos/caso_15_4.py` del backend.

## 4. Material real

| Medio | Estado | Licencia | Fuente |
| --- | --- | --- | --- |
| Titular de Fortune (Beatrice Nolan, 23 jul 2025), redibujado en 8 bits sin logotipo ni texto del artículo | `listo` (`medios/titular-fortune-2025.webp`, 35 KB, 1200 × 900) | Cita breve (titular de prensa) | <https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/> |

Descartado: capturas de las publicaciones de X y de las pantallas del agente (derechos de la plataforma y del autor; el
caso las cita en texto); fotos de Lemkin o de Masad (no aportan al gancho); el titular y el subtítulo de The Register (el
subtítulo cuenta que la restauración sí existía); el título del blog de Replit y del de SaaStr (hablan de la solución).

## 5. Lo que queda para el autor

- Textos visibles: título «ONCE VECES», las nueve líneas de la intro, los tres títulos de «Qué sigue», las opciones de
  los cinco retos y de la apuesta, la opción irónica del reto 4 y la frase del criterio.
- Si el caso debe nombrar a Lemkin y a SaaStr desde la intro (son públicos y el caso es suyo), o solo «un fundador».
- La voz de la intro (`voz/`): la genera el flujo «Voz de intros» al subir la rama.
- Las entradas de `site/alumno.js`, `site/tiempos.json`, `harness/tests/test_caso_pagina.py` y `docs/MAPA_CASOS_G1.md`
  las integra quien encargó el caso (archivos compartidos).
