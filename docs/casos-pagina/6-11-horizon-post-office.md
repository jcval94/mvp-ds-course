# Caso 6.11 en la página · «La sucursal que no cuadra» (Horizon, Reino Unido)

**Estado:** propuesta de diseño del 19 dic 2026 para el autor. Es E56 del temario («Horizon: cuando el sistema acusó a
cientos»), caso de «el costo del error» de la clase 13 de `docs/ESTRUCTURA_GENERACION_1.md`, junto a 13.8 Google y
MapReduce. ID provisional **6.11** (carpeta `site/casos/6-11/`; en el backend `casos/caso_6_11.py`, `MODULO = 6`). Sigue
`docs/CASO_EN_PAGINA.md` en formato corto, como `docs/casos-pagina/13-3-covid-excel-inglaterra-2020.md`. Lo privado
(claves de los retos, rúbricas, plan docente y el bloque del caso) vive en
`docs/casos-pagina/6-11-horizon-post-office-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/horizon-post-office.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/horizon-post-office/`. Reales: `cifras.csv`, cada cifra con su fuente (informes de Fujitsu
  publicados por la Post Office Horizon IT Inquiry, sentencias Bates No 3 y No 6, Hamilton, la ley de 2024, su seguimiento
  del 24 sep 2026 y el volumen 1 del informe final). **Reconstruido:** el día de Dalmellington (`dia_sistema.csv`,
  `dia_persona.csv`): el monto de la bolsa, sus cuatro registros y el faltante de 24,000 son reales; las referencias y las
  operaciones con clientes son ilustrativas. **Ilustrativo:** `caja_dia.csv` y `remesas_ilustrativas.csv` (las bolsas de un
  mes de otra sucursal). Todo se avisa en pantalla.
- **Clase:** 13 (Módulo 6 «Dónde viven los datos»), caso de «el costo del error». Temas de la clase que toca: conciliación,
  llaves y linaje (los JOINs que duplican los trabaja 13.8).
- **Hábito:** `verificar` (¿cómo lo verifico?). **Nivel:** 5. **Peldaño:** 2, mirar los datos (dos registros lado a lado,
  línea por línea): no hace falta un modelo, hace falta emparejar.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~25 min).
- **Prerrequisitos:** sumar y restar con la calculadora; leer una tabla; haber visto en la clase 12 qué hace una
  consulta SQL y el caso 13.3 (contar en la fuente y en el destino).
- **Objetivo observable:** ante un faltante que el sistema le atribuye a una persona, el alumno calcula lo que el sistema
  espera, ve que el total no dice quién tiene razón, empareja línea por línea el registro del sistema con los
  comprobantes de la persona con una llave, explica el faltante con las líneas sin pareja, encarga un cotejo de un mes a
  un asistente que escribe SQL, encuentra su error y firma qué debe pasar antes de cobrar un faltante.
- **Herramienta (se usa antes de nombrarse):** emparejar dos registros por una llave y explicar las líneas sin pareja. Al
  final de la sección `lineas`, después de los retos 3 y 4, se nombra: **conciliación línea por línea** (o **cotejo de
  registros**), la **llave** y el **anti-join**. En el asistente aparece su límite: buscar solo lo que no tiene pareja no
  detecta una llave repetida.
- **Relación con los otros casos:** 13.3 (clase 12) cuenta totales en los dos lados y dice *que* hay una diferencia; 6.11
  baja a las líneas y dice *dónde*. No repite su herramienta (total de control). 13.8 (misma clase) agrupa a escala y su
  error plantado es un cruce que duplica filas; 6.11 no agrupa (empareja) y su error plantado es otro: un cotejo que solo
  busca lo que no tiene pareja y no revisa que cada llave aparezca una vez.

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 5 | 5 | 3 | 4 | 3 | 4 | 25 min |

Dat 3: los registros reales de las sucursales no son públicos; el caso reconstruye un día con el monto y la repetición
documentados por Fujitsu. Sol 4: fuentes primarias (sentencias, documentos de la investigación, cifras oficiales); queda
la fecha exacta de Dalmellington (el escaneo oficial se lee mal) y si a esa responsable se le cobró.

Prueba del caso: (1) la respuesta obvia es creerle al sistema, que «registra todo», y cobrar el faltante (la posición de
Post Office, según la sentencia No 3); (2) el giro se descubre emparejando las líneas del sistema con los comprobantes, no mirando el total;
(3) la solución cabe en una frase («antes de acusar con un número, empareja el registro del sistema con el de la persona,
línea por línea, con una llave que no se repita») y cambia qué pasa antes de cobrar un faltante.

## 1. Cuidado con el tema (caso con víctimas)

- **Aviso** en la ficha de la intro y al entrar al caso: personas cobradas, acusadas y condenadas con base en un sistema
  de cuentas; en la revelación se dice una vez que hubo personas que se quitaron la vida.
- Las muertes se mencionan **una sola vez**, en la tarjeta verificada de la revelación, con la cifra y las palabras del
  informe de la investigación (13 personas; su presidente no puede afirmar la causa en todas y no la descarta). Sin
  nombres de personas afectadas, sin fotos de personas; la intro muestra un edificio, una calle, un mostrador y una
  persona genérica.
- Sin humor ni opción irónica en ningún reto. Sin sonido ni destello en la cifra de la intro.
- No se dice que a la responsable de Dalmellington la acusaran: no hay evidencia pública. La página lo dice en la
  revelación.

## 2. La intro (3 escenas, ~40 s)

| Escena | Plano, gesto y sorpresa | Líneas | Participación |
| --- | --- | --- | --- |
| 1. Londres, 2019 | Portada «2019 / LONDRES»; el encabezado redibujado de la sentencia Bates No 6 (cita breve) al centro; calle de noche con cielo tramado, ciudad lejana, edificio de piedra y vidrio cuyas ventanas se encienden, farol con cono escalonado, un hombre (anil) y una mujer (comal) caminan con 6 cuadros y quedan en reposo; la cámara se acerca a la entrada iluminada | Londres, diciembre de 2019. Un juez revisa un sistema de cuentas. · Con él cuadraban su caja las oficinas de correos del Reino Unido. · Entre las pruebas, un día de 2015 en una sucursal de Escocia. | Mirar |
| 2. El mostrador | Transición `mosaico`. Sucursal pequeña con anaqueles, ventana con lluvia, reloj que avanza y lámpara con penumbra; la responsable respira y parpadea; bolsa de efectivo y pantalla sobre el mostrador | Octubre de 2015. Al mostrador llega una bolsa de efectivo. · Toca la bolsa y la pantalla. | Tocar cada una: golpe con anticipación (sin destello ni sonido) y marcos de HUD «LA PERSONA · FALTANTE 0» y «EL SISTEMA · FALTANTE 24,000» con odómetro |
| 3. El expediente del costo | Transición `titulo`; `Comun.final` con sello SIN RESOLVER y lupa | Faltantes así se cobraban a quien atendía la sucursal. · Hubo quien pagó de su bolsillo y hubo quien recibió una condena. · ¿Cómo sabrías quién tiene razón antes de acusar a alguien? | Botón RESOLVER EL CASO |

`herramientasOcultas: 2`. **Qué sigue:** «Abres el expediente aquí mismo, sin cambiar de página.» · «Apuestas qué harías
antes de ver los registros.» · «Firmas qué debe pasar antes de cobrar un faltante.» Las fuentes de la ficha tienen títulos
y direcciones que no cuentan el desenlace (el informe de Fujitsu se enlaza por su descarga, no por la página cuyo título lo
delata; no se lista el seguimiento de condenas anuladas).

**Prueba de spoiler:** la intro no dice cuánto traía la bolsa ni cuántas veces se registró, no dice por qué no cuadra, no
nombra herramientas ni lo que decidieron los tribunales. Tampoco nombra el pueblo antes de los retos: el error tiene nombre propio («Dalmellington bug») y una búsqueda lo revelaría; el nombre aparece desde la firma. El encabezado de la sentencia dice que hubo un juicio sobre el
sistema, no qué se decidió.

## 3. Recorrido · «La sucursal que no cuadra»

Hábito `verificar` · Nivel 5 · ~25 min · datos reales con partes reconstruidas e ilustrativas avisadas. Ocho secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Aviso de contenido. Octubre de 2015: el sistema central de las oficinas, los contratos (un faltante se repone sin demora), el faltante de una sucursal de Escocia y lo que dice la responsable. «¿Qué es una remesa?». Expediente con tres piezas (lo que dice el sistema, lo que dice la persona, el cotejo del asistente con sello BORRADOR). Aviso de datos reales y partes ilustrativas | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | La regla general de la empresa (si el sistema muestra un faltante, lo causó quien atiende); ¿qué harías primero? | Elegir y escribir su razón; sello «APUESTA ANOTADA» | Hipótesis y `hipotesis_razon` |
| 3 | LA CUENTA DEL DIA (`cuenta`) | 5 | Aviso «Reconstruido». Las ocho líneas del sistema, el efectivo al abrir (650) y el contado al cierre (8,351). Calculadora. Después del reto 1, el esperado contra el contado y lo que insiste la responsable | **Reto 1** (★, número): cuánto efectivo debería haber según el sistema. **Reto 2** (★★, opción): qué puedes afirmar con los dos números. **Fricción:** el total no dice quién tiene razón | Sección y los intentos |
| 4 | LINEA POR LINEA (`lineas`) | 6 | Dos columnas: las líneas del sistema y los comprobantes de la responsable. Se forma pareja tocando una línea y su comprobante; solo con la misma referencia y cada comprobante una vez (avisos si no). Botón para borrar las parejas | Emparejar. **Reto 3** (★★, número): cuántas líneas del sistema se quedan sin comprobante. **Reto 4** (★★, opción): qué tienen en común. Después aparece la tarjeta que nombra lo que hicieron | Sección, cada pareja (control `pareja`) y los intentos |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 6 | Aviso «Ilustrativo». Las tablas `salidas_principal` y `entradas_extension` de un mes de otra sucursal, con faltante de 3,500. El encargo en cuatro campos. Al enviarlo cae el cotejo del asistente con sello BORRADOR: dos consultas que buscan bolsas sin pareja en cada sentido, una tabla resumen y la conclusión «las remesas cuadran». «¿Cómo se leen estas consultas?». Mesa de verificación con cuatro comprobaciones (contar filas de cada tabla, contar cada bolsa en las entradas, sumar montos, revisar a mano una bolsa) y libreta | Escribir el encargo; comprobar; **reto 5** (★★, opción, error plantado); dos comprobaciones | `encargo`, cada comprobación (control `comprobacion`), el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 2 | Octubre de 2015: qué debe pasar antes de cobrar un faltante: no cobrar hasta emparejar cada línea con sus comprobantes · cobrar y devolver si aparece un error · suspender mientras se audita · otra. Frase, certeza, lo que no sé, qué me haría cambiar y quién revisa al sistema cuando la persona dice que el error es suyo | Firmar | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta firmar. Lo que pasó en Dalmellington (8,000 registradas cuatro veces, la causa, la búsqueda por número de bolsa, las 112 bolsas duplicadas) y que no se sabe si se le cobró. Lo que pasó con los faltantes: la posición de la empresa (No 3), la sentencia No 6, Hamilton (39 de 42), la ley de 2024. «Cuenta con el grano correcto»: barras de 611 personas y 2,229 condenas (escala fija 0 a 2,500). Tarjeta «HORIZON · VERIFICADO»: mecanismo, carga de la prueba, costo (una sola mención de las muertes) y lo que no se sabe. Su apuesta y su firma | Leer y comparar con su firma | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: la terminal registra dos veces el mismo cobro con el mismo folio; Don Juan empareja ticket por ticket antes de culpar a nadie. Mi decisión, glosario y fuentes | Escribir qué dos registros cotejaría, con qué llave y qué haría con las líneas sin pareja; sello «CASO 6.11 RESUELTO» | `mi_decision` y completo |

**El criterio en una frase:** «¿Cómo lo verifico? Antes de acusar con un número, pon lado a lado el registro del sistema y
el de la persona, línea por línea, con una llave que no se repita.»

**Biblioteca:** desde `lineas`, «Para practicar lo que acabas de usar»: `labs/level-5/relaciones-joins.html` (opcional).

### Detalle de piezas (lo que la página muestra; sin claves)

**Opciones de la apuesta:** Cobrar el faltante: el sistema registra todo y no inventa dinero · Pedir que la responsable
vuelva a contar la caja ante un supervisor · Poner lado a lado cada línea del sistema y cada comprobante · Revisar si la
sucursal ya había tenido faltantes en otros meses.

**Registro del sistema** (servicio de extensión, octubre de 2015; reconstruido): cuatro remesas de la sucursal principal,
bolsa 3071, +8,000 cada una; pago de una pensión (recibo 0412, −180); venta de timbres (0413, +36); cobro de una factura
(0414, +95); retiro de efectivo de un cliente (0415, −250). **Comprobantes de la responsable:** la hoja de la remesa (bolsa
3071, 8,000) y los cuatro recibos, en otro orden. Efectivo al abrir 650 y contado 8,351 (ilustrativos).

**Opciones del reto 2:** Faltan 24,000 libras de la caja del servicio de extensión · Hay 24,000 libras de diferencia y
todavía no sé de qué lado · La responsable contó mal el efectivo cuando cerró ese día · El sistema sumó mal las
operaciones que él mismo registró.

**Opciones del reto 4:** Repiten la misma bolsa que la línea que sí encontró su comprobante · Son pagos a clientes que la
responsable olvidó anotar en su hoja · Son bolsas distintas que llegaron de la principal ese mismo día · Son correcciones
del sistema que todavía no se habían aplicado.

**Remesas ilustrativas** (sección `asistente`): las bolsas 5101 a 5112 que salen de la principal y las entradas que el
sistema registró en la extensión. Dónde está el error del cotejo y por qué lo está viven solo en el documento privado del
backend.

**Opciones del reto 5** (la correcta no se marca aquí): Buscó solo bolsas sin pareja y no revisó si alguna se registró
dos veces · Comparó las bolsas por monto y confundió dos que tenían la misma cantidad · Revisó las salidas de la principal
pero se le olvidó revisar las entradas · No tiene ningún error: ninguna bolsa queda sin pareja, como dice su conclusión.

**Prueba de que los retos no se regalan:** el tablero de parejas marca las parejas que arma el alumno, no cuenta las
líneas sin pareja; ninguna pieza calcula el efectivo esperado antes del reto 1. El error del asistente no se anuncia: su
tabla resumen dice que no hay bolsas sin pareja en ningún sentido, la suma de montos solo muestra que hay faltante y la revisión a
mano de una bolsa cuadra.

### Prueba de no repetición con la intro

- La intro muestra el encabezado de la sentencia, la calle, el mostrador y los dos marcadores (faltante 0 contra 24,000).
  El caso no vuelve a mostrar el encabezado ni anima marcadores: trabaja con tablas, el tablero de parejas y barras.
- La intro no dice cuánto traía la bolsa ni cuántas veces se registró; el caso lo deja ver en las líneas y la revelación lo
  confirma con el informe de Fujitsu.
- La intro cierra con «¿Cómo sabrías quién tiene razón antes de acusar a alguien?»; el caso abre con la apuesta «¿Qué
  harías primero?», que pide elegir un paso concreto.
- Ninguna línea de `escenas.js` se repite en `caso-escenas.js` (el harness lo revisa).

### Registro en la base (mismo contrato que 1.1)

Ids de secciones y retos, en orden: `preparacion`, `apuesta`, `cuenta` (`reto_debe_haber`, `reto_que_afirmas`), `lineas`
(control `pareja`, `reto_sin_pareja`, `reto_que_tienen`), `asistente` (`encargo`, control `comprobacion`,
`reto_error_cotejo`, `verificacion`), `firma`, `revelacion`, `cierre` (`mi_decision`). Versión `pagina-1.0`. Las claves,
tolerancias y explicaciones viven en `casos/caso_6_11.py` del backend.

## 4. Material real

| Medio | Estado | Licencia | Fuente |
| --- | --- | --- | --- |
| Encabezado de la sentencia Bates and Others v Post Office Ltd (No 6) «Horizon Issues» (16 dic 2019), redibujado en 8 bits sin el texto | `listo` (`medios/encabezado-bates-2019.webp`, 41 KB) | Cita breve | <https://www.judiciary.uk/judgments/bates-others-v-post-office> |

Candidatos sin archivo (el entorno de construcción no llega a esos sitios): una foto de Dalmellington con licencia libre
(Geograph o Wikimedia Commons, CC BY-SA); habría que confirmar autor y licencia en la ficha del archivo y que no muestre a
personas.

## 5. Decisiones del autor

1. **Textos visibles:** título de la intro y del caso («LA SUCURSAL QUE NO CUADRA»), líneas de la intro, «qué sigue»,
   avisos, opciones de la apuesta, de los retos 2, 4 y 5 y de la firma, y el criterio en una frase.
2. **Título en Mi avance:** propuesta «La sucursal que no cuadra: ¿cómo lo verificas?» (no nombra el sistema ni el
   desenlace). El del temario, «Horizon: cuando el sistema acusó a cientos», adelanta que el sistema se equivocó.
3. **ID definitivo:** 6.11 es provisional (E56 del temario).
4. **Partes ilustrativas:** referencias, operaciones con clientes y las remesas del asistente son inventadas (avisado).
   ¿De acuerdo?
5. **La mención de las muertes** en la revelación (una sola vez, con las palabras del informe): ¿se queda?
6. **Transición propia:** el caso usa `mosaico` (general); si el autor quiere una ligada al caso (por ejemplo, una bolsa
   que se abre), hay que agregarla a `TRANS` en `motor.js`.
7. **Voz de la intro:** la genera el flujo «Voz de intros» al subir la rama.
