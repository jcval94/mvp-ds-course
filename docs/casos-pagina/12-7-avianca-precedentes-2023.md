# Caso 12.7 en la página · «Las citas del escrito» (los precedentes inventados del caso Avianca)

**Estado:** propuesta de diseño del 26 dic 2026 para el autor. Es 12.7 del temario («Los precedentes inventados del caso
Avianca»), caso de «el costo del error» de la clase 19 de `docs/ESTRUCTURA_GENERACION_1.md` («Cómo piensa (y alucina) un
LLM», vie 30 abr 2027), junto a S20 La frontera irregular de la IA. ID **12.7** del catálogo (carpeta `site/casos/12-7/`;
en el backend `casos/caso_12_7.py`, `MODULO = 9`, `MODULO_CATALOGO = 12`). Sigue `docs/CASO_EN_PAGINA.md` en formato
corto, como `docs/casos-pagina/6-11-horizon-post-office.md`. Lo privado (claves de los retos, rúbricas, plan docente)
vive en `docs/casos-pagina/12-7-avianca-precedentes-2023-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni
rúbricas.

- **Ficha:** `casos/staging/avianca-precedentes-2023.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/avianca-precedentes-2023/`. **Todo real**: `citas_escrito.csv` (nueve resoluciones que cita el
  escrito y lo que el expediente documenta del registro), `citas_copia.csv` (once citas de la «copia» de *Varghese* y lo
  que hay en cada referencia) y `cifras.csv`. Fuentes: la orden del 4 may 2023 (ECF 31) y las opiniones del 22 jun 2023
  (ECF 54 y 55) del expediente 1:22-cv-01461 (PKC), S.D.N.Y. El registro de la mesa es un extracto: donde el expediente no
  documenta qué hay en una referencia, la pantalla lo dice.
- **Clase:** 19 (Módulo 9 «Tu equipo de agentes»), caso de «el costo del error». Temas de la clase que toca: alucinación
  y abstención, RAG con citas (verificar la cita contra la fuente).
- **Hábito:** `verificar` (¿cómo lo verifico?). **Nivel:** 13. **Peldaño:** 2, mirar los datos (la cita contra su registro,
  campo por campo): no hace falta un modelo, hace falta ir a la fuente.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~25 min). Sin víctimas: no
  lleva aviso de contenido; lleva una opción con humor de oficina en el reto del asistente.
- **Prerrequisitos:** leer una tabla; haber hecho Delegar · Verificar · Firmar con un asistente (desde el Nivel 3).
- **Objetivo observable:** ante citas con formato perfecto que la otra parte no encuentra, el alumno lee cada cita (nombre,
  referencia, tribunal y año), ve que el formato no prueba nada, busca cada una en el registro por nombre y por referencia,
  cuenta las que coinciden en los cuatro datos, distingue un nombre real en otra referencia, encarga a un asistente de IA la
  revisión de otra lista de citas, encuentra su error y firma qué hacer con las citas que no puede confirmar.
- **Herramienta (se usa antes de nombrarse):** buscar cada cita en el registro oficial y comparar los cuatro datos. Al
  final de la sección `registro`, después de los retos 3 y 4, se nombra: **verificar contra la fuente primaria**, la
  **verificación independiente** (una copia o la palabra de quien hizo la cita no cuentan) y **abstenerse** de usar lo que
  no se confirma. En el asistente aparece su límite: que una referencia lleve a *algo* no es encontrar la cita.
- **Relación con los otros casos:** S20 (misma clase) clasifica tareas dentro y fuera de la frontera de la IA y decide qué
  delegar; 12.7 no clasifica tareas: verifica, cita por cita, lo que la IA ya entregó. 6.11 (clase 13, también
  `verificar`) concilia dos registros línea por línea con una llave; 12.7 no empareja dos registros: va a la fuente
  primaria, compara varios campos y pregunta quién verifica (independencia). Su error plantado tampoco se repite: en 6.11
  un anti-join no ve una llave repetida; aquí, un «verificado» que solo comprobó que la referencia existe.

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 4 | 5 | 3 | 4 | 4 | 5 | 25 min |

Dat 4: las citas y lo que hay en cada referencia son reales y públicos; el registro completo no cabe en la página (es un
extracto). Sol 5: fuentes primarias (órdenes y opiniones del tribunal).

Prueba del caso: (1) la respuesta obvia es dar las citas por buenas porque tienen el formato completo, o pedirle a quien
las hizo que confirme o entregue copia (y eso hizo el abogado con la herramienta); (2) el giro se descubre buscando cada
cita en el registro y comparando los cuatro datos; (3) la solución cabe en una frase («antes de firmar con una cita,
búscala en su registro oficial, no en quien la trajo») y cambia qué entra a un escrito firmado.

## 1. Cuidado con el tema

- Personas reales con nombre público en la opinión (los abogados y el juez). El caso no pone palabras en su boca: solo
  fragmentos cortos que la opinión cita de sus declaraciones, en inglés con su traducción al lado.
- Sin burla a las personas. La opción con humor apunta a la confianza ciega en un informe, no al desenlace.
- No se dice que al pasajero le costara el caso: la demanda se desechó por el plazo de dos años, en otra opinión.
- No se nombran las partes en la intro ni antes de la revelación (una búsqueda del nombre cuenta el final). Los nombres
  de las resoluciones sí aparecen en la mesa: son el material de trabajo.

## 2. La intro (3 escenas, ~40 s)

| Escena | Plano, gesto y sorpresa | Líneas | Participación |
| --- | --- | --- | --- |
| 1. Nueva York, 2023 | Portada «2023 / NUEVA YORK»; el encabezado redibujado del expediente (tribunal y número; partes, título y texto ocultos) al centro; calle de noche con cielo tramado, rascacielos lejanos, la torre del juzgado con base de pilares cuyas ventanas se encienden, farol con cono escalonado, un hombre (anil) y una mujer (comal) caminan con 6 cuadros y quedan en reposo; la cámara se acerca a la entrada | Nueva York, marzo de 2023. Un juzgado federal recibe un escrito. · Un pasajero demanda a una aerolínea: un carrito le golpeó la rodilla. · Para que siga, sus abogados citan resoluciones de otros tribunales. | Mirar |
| 2. El despacho | Transición `mosaico`. Despacho con libreros de tomos encuadernados, ventana con lluvia, reloj y lámpara con penumbra; una persona respira y parpadea; el escrito y la carta de la aerolínea sobre el escritorio | Marzo de 2023. El escrito llega al juzgado con sus citas. · Toca el escrito y la respuesta de la aerolínea. | Tocar cada uno: golpe con anticipación y marcos de HUD «EL ESCRITO · UNA CITA 925 F.3D 1339» y «LA AEROLINEA · NO LOCALIZADAS 7» con odómetro |
| 3. El expediente del costo | Transición `titulo`; `Comun.final` con sello SIN RESOLVER y lupa | Quien firma un escrito responde por cada cita que trae. · Meses después hubo una multa y cartas obligatorias a otros jueces. · ¿Cómo comprobarías esas citas sin creerle a ninguna de las dos partes? | Botón RESOLVER EL CASO |

`herramientasOcultas: 2`. **Qué sigue:** «Abres el expediente aquí mismo, sin cambiar de página.» · «Apuestas qué harías
antes de buscar las citas.» · «Firmas qué recomiendas hacer con las citas del escrito.» Las fuentes de la ficha son los
documentos 54 y 55 del expediente, con títulos neutros (tribunal, fecha y número de documento).

**Prueba de spoiler:** la intro no nombra a las partes ni a la herramienta que produjo las citas, no dice que las
resoluciones no existan, no dice de qué fue la multa ni a qué jueces se escribe, no nombra herramientas del caso y no dice
qué pasó con la demanda. «Cartas obligatorias a otros jueces» siembra la duda sin explicarla. El encabezado oculta partes,
título y texto.

## 3. Recorrido · «Las citas del escrito»

Hábito `verificar` · Nivel 13 · ~25 min · datos reales. Ocho secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 2 | Marzo de 2023: la demanda del pasajero, la moción de la aerolínea (plazo de dos años), el escrito del 1 de marzo y la respuesta del 15 de marzo. Trabajas en el juzgado. «¿Cómo se lee una cita?». Expediente con tres piezas (el escrito, el registro y el informe del asistente con sello BORRADOR). Aviso de datos reales y de que el registro es un extracto | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | ¿Qué harías primero con las citas? | Elegir y escribir su razón; sello «APUESTA ANOTADA» | Hipótesis y `hipotesis_razon` |
| 3 | LAS CITAS DEL ESCRITO (`escrito`) | 4 | Tabla de nueve citas (nombre, referencia, tribunal y año). Después del reto 1, la respuesta de la aerolínea (siete no localizadas) | **Reto 1** (★, número): cuántas dicen venir de un tribunal federal de apelaciones. **Reto 2** (★★, opción): qué puedes afirmar. **Fricción:** el formato no dice si existen y las dos partes no son neutrales | Sección y los intentos |
| 4 | CITA POR CITA (`registro`) | 7 | Mesa de verificación: por cada cita, BUSCAR EL NOMBRE y ABRIR LA REFERENCIA muestran lo que hay en el registro; el alumno marca LA ENCONTRE TAL CUAL o NO LA PUEDO CONFIRMAR (no se califica) | **Reto 3** (★★, número): cuántas coinciden en los cuatro datos. **Reto 4** (★★, opción): qué pasa con Zicherman. Después aparece la tarjeta que nombra lo que hicieron | Sección, cada búsqueda (control `busqueda`), cada veredicto (control `veredicto`) y los intentos |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 6 | Abril: las copias que entregaron los abogados; la de Varghese trae sus propias citas. Encargo en cuatro campos. Al enviarlo cae el informe del asistente con sello BORRADOR: once citas «VERIFICADA» y su método. Mesa con contar citas, abrir todas las referencias, revisar a mano una cita y comparar cualquier cita con lo que hay en su referencia; libreta | Escribir el encargo; comprobar; **reto 5** (★★, opción, error plantado); dos comprobaciones | `encargo`, cada comprobación (control `comprobacion`), el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 2 | Fines de abril: recomendación al juez sobre las citas y las copias: tratar como no verificada toda cita que no esté tal cual · aceptar las copias · pedir al tribunal de cada cita que confirme · otra. Frase, certeza, lo que no sé, qué me haría cambiar y quién debe verificar las citas | Firmar | `firma` |
| 7 | LA REVELACION (`revelacion`) | 1 | Bloqueada hasta firmar. El nombre del expediente; la orden del 4 de mayo (dos fragmentos con traducción); la confirmación del Undécimo Circuito; las seis que no existían y sus copias. Barras: coinciden contra no coinciden, escrito y copia (escala fija 0 a 12). Coincidir no bastaba (lo que dice la nota 14 y el párr. 29 g). De dónde salieron (ChatGPT; tres fragmentos de declaraciones con traducción; quién firmó). Lo que decidió el juez (multa, cartas, sin disculpa obligada; la IA confiable como ayuda y «a gatekeeping role»; la demanda desechada por el plazo). Tarjeta «AVIANCA · VERIFICADO». Su apuesta y su firma | Leer y comparar con su firma | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: el asistente cita un artículo de una ley en la respuesta a una queja; Don Juan abre la ley en su publicación oficial antes de mandarla. Mi decisión, glosario y fuentes | Escribir qué cita verificaría, en qué registro oficial y qué haría si no la encuentra; sello «CASO 12.7 RESUELTO» | `mi_decision` y completo |

**El criterio en una frase:** «¿Cómo lo verifico? Antes de firmar con una cita, búscala en su registro oficial y no en
quien la trajo: nombre, referencia, tribunal, año y lo que dice.»

### Detalle de piezas (lo que la página muestra; sin claves)

**Opciones de la apuesta:** Darlas por buenas: cada una trae nombre, tomo, página, tribunal y año · Pedir a los abogados
del escrito que confirmen que son reales · Buscar cada cita en las colecciones oficiales, una por una · Creerle a la
aerolínea: si no las localizó, no existen.

**Las nueve citas del escrito** (en este orden): Varghese v. China Southern Airlines Co., Ltd., 925 F.3d 1339 (11th Cir.
2019) · Ashcroft v. Iqbal, 556 U.S. 662 (2009) · Shaboon v. Egyptair, 2013 IL App (1st) 111279-U (Ill. App. Ct. 2013) ·
Petersen v. Iran Air, 905 F. Supp. 2d 121 (D.D.C. 2012) · Doe v. United States, 419 F.3d 1058 (9th Cir. 2005) · Martinez
v. Delta Airlines, Inc., 2019 WL 4639462 (Tex. App. 2019) · Estate of Durden v. KLM Royal Dutch Airlines, 2017 WL 2418825
(Ga. Ct. App. 2017) · Miller v. United Airlines, Inc., 174 F.3d 366 (2d Cir. 1999) · Zicherman v. Korean Air Lines Co.,
Ltd., 516 F.3d 1237 (11th Cir. 2008). Lo que hay en el registro está en `datos.js` (y en `citas_escrito.csv`).

**Opciones del reto 2:** El formato completo de cada cita prueba que la resolución existe · Hay citas en duda y todavía no
sé cuáles existen y cuáles no · La aerolínea no buscó bien: las citas traen todos sus datos · Si hay algún error, es de
imprenta y no cambia lo que se cita.

**Opciones del reto 4:** Ese nombre existe, pero en otra referencia, otro tribunal y otro año · La referencia existe y es
del mismo tribunal y año: la cita sirve · No hay ninguna resolución con ese nombre en ningún tribunal · Es la misma
resolución: solo cambió de tomo al volver a publicarse.

**Las once citas de la copia** (sección `asistente`): Holliday, Gen. Wire Spring, In re Rimstat, Hyatt, In re PPI
Enterprises, Begier, Zaunbrecher, Kaiser Steel, In re BDC 56, El Al y In re Gandy, con lo que hay en cada referencia según
la opinión (párr. 29). Dónde está el error del informe y por qué viven solo en el documento privado del backend.

**Opciones del reto 5** (la correcta no se marca aquí): Confirmó que cada referencia lleva a algo, sin ver si es el caso
citado · Buscó las citas solo por nombre y nunca abrió el tomo ni la página · Revisó las de la Corte Suprema y se saltó
las de otros tribunales · No tiene ningún error: las once referencias llevan a una resolución · Ninguno: lo entregó a
tiempo, con viñetas y sin una sola duda (la opción con humor).

**Prueba de que los retos no se regalan:** la mesa muestra lo que hay en el registro y guarda los veredictos que marca el
alumno, pero no los cuenta; la tabla del escrito no marca nada. El error del asistente no se anuncia: su informe dice
VERIFICADA en las once, contar citas y abrir todas las referencias le dan la razón y la revisión a mano de Kaiser Steel
coincide; solo comparar cita por cita lo contradice.

### Prueba de no repetición con la intro

- La intro muestra el encabezado del expediente, la calle, el juzgado, el despacho y dos marcadores (una cita y 7 no
  localizadas). El caso no vuelve a mostrar el encabezado ni anima marcadores: trabaja con tablas, la mesa y barras.
- La intro no dice que las resoluciones no existan ni de dónde salieron; el caso lo deja descubrir en el registro y la
  revelación lo confirma con la orden y la opinión.
- La intro cierra con «¿Cómo comprobarías esas citas sin creerle a ninguna de las dos partes?»; el caso abre con la apuesta
  «¿Qué harías primero?», que pide elegir un paso concreto.
- Ninguna línea de `escenas.js` se repite en `caso-escenas.js` (el harness lo revisa).

### Registro en la base (mismo contrato que 1.1)

Ids de secciones y retos, en orden: `preparacion`, `apuesta`, `escrito` (`reto_federales`, `reto_que_afirmas`),
`registro` (controles `busqueda` y `veredicto`, `reto_tal_cual`, `reto_zicherman`), `asistente` (`encargo`, control
`comprobacion`, `reto_error_informe`, `verificacion`), `firma`, `revelacion`, `cierre` (`mi_decision`). Versión
`pagina-1.0`. Las claves, tolerancias y explicaciones viven en `casos/caso_12_7.py` del backend.

## 4. Material real

| Medio | Estado | Licencia | Fuente |
| --- | --- | --- | --- |
| Encabezado del expediente 22-cv-1461 (PKC), Distrito Sur de Nueva York, redibujado en 8 bits sin partes, título ni texto | `listo` (`medios/encabezado-expediente-2023.webp`, 30 KB) | Cita breve (documento judicial federal de EE. UU., sin derechos de autor en ese país) | <https://law.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/54> |

Candidato sin archivo: una foto con licencia libre del juzgado Daniel Patrick Moynihan (500 Pearl Street, donde se citó la
audiencia del 8 de junio de 2023), de Wikimedia Commons; falta confirmar autor y licencia en la ficha del archivo (el
entorno de construcción no llega a Commons).

## 5. Decisiones del autor

1. **Textos visibles:** título («LAS CITAS DEL ESCRITO»), líneas de la intro, «qué sigue», opciones de la apuesta, de los
   retos 2, 4 y 5 y de la firma, la opción con humor y el criterio en una frase.
2. **Título en Mi avance:** propuesta «Las citas del escrito: ¿cómo las verificas?». El del temario, «Los precedentes
   inventados del caso Avianca», dice que las citas eran inventadas y nombra el caso (una búsqueda cuenta el final).
3. **ID y módulo:** 12.7 es el id del catálogo; el caso se usa en el Módulo 9 (`MODULO_CATALOGO = 12`).
4. **Nombres reales:** la revelación nombra el expediente, al juez y cita fragmentos de las declaraciones del abogado que
   escribió el escrito, sin nombrar a los abogados. ¿De acuerdo, o se nombran (la opinión es pública)?
5. **Spoiler por búsqueda:** los nombres de las resoluciones de la mesa (por ejemplo, Varghese) se pueden buscar en
   internet y cuentan el final. No hay forma de verificar sin mostrarlos. ¿Se acepta?
6. **Transición propia:** el caso usa `mosaico` (general); una ligada al caso (por ejemplo, páginas que se hojean) habría
   que agregarla a `TRANS` en `motor.js`.
7. **Voz de la intro:** la genera el flujo «Voz de intros» al subir la rama.
