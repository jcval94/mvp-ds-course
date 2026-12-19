# Caso 8.8 en la página · «La marca» (Países Bajos, 2012–2021)

**Estado:** propuesta de diseño del 19 dic 2026 para el autor. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato
corto, como `docs/casos-pagina/13-3-covid-excel-inglaterra-2020.md`. Lo privado (claves de los retos, rúbricas, cifras
resueltas, plan docente y el bloque de `casos/caso_8_8.py`) vive en `docs/casos-pagina/8-8-subsidios-paises-bajos-privado.md`
de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/subsidios-paises-bajos.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/subsidios-paises-bajos/`. Reales: composición por país de origen y por ingreso de 4,100
  personas afectadas y 1,259,825 no afectadas (CBS, tablas 4.1 y 4.3, CC BY 4.0) y las cifras sueltas del caso con su
  fuente (`cifras.csv`). **Ilustrativo:** `solicitudes_ilustrativas.csv`, 200 solicitudes inventadas con su grupo, si
  tenían derecho y su puntaje (los puntajes reales no son públicos); se avisa en cada sección donde aparecen.
- **Clase:** 16 (sáb 17 abr 2027, Módulo 7 «Predecir sin engañarte», clase «Cuánto cuesta equivocarse»), caso de «el
  costo del error» junto a D04 La cuarta oportunidad. Ancla del Nivel 7. Misión prevista `m07-subsidios-paises-bajos`:
  no existe y este caso no la necesita.
- **Hábito:** `quien` (¿quién paga el error?). **Nivel:** 7. **Peldaño:** 2 y 4: mirar los conteos de un modelo ya
  hecho y compararlos de forma justa entre grupos; no se entrena ningún modelo. El caso muestra que la exactitud total
  (peldaño 2 mal leído) esconde a quién se señala por error.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~25 min).
- **Prerrequisitos:** dividir con la calculadora; leer una tabla de conteos; saber qué es un umbral (D04, misma clase).
- **Objetivo observable:** ante un modelo que señala personas, el alumno calcula su exactitud, descubre que esconde
  cómo se reparten los errores, calcula por grupo cuántos casos con derecho se señalan de cada 100, compara los grupos
  en varios umbrales, encuentra el error de una auditoría que solo cuenta el error que paga el Estado y firma qué haría
  con el modelo y qué protección pediría para quien es señalado.
- **Herramienta (se usa antes de nombrarse):** contar, por grupo, cuántas familias con derecho van a revisión de cada 100
  con derecho, y comparar los grupos. Al final de la sección `grupos`, después del reto 4, se nombra: **tasa de falsos
  positivos** por grupo, **matriz de confusión** y **equidad de los errores**.
- **Relación con D04 (misma clase):** D04 decide con valor esperado moviendo una probabilidad hasta que cambia la
  decisión; 8.8 no calcula valores esperados: cuenta errores por grupo y pregunta quién los carga. Los dos tocan el
  umbral, desde lados distintos.

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 3 | 5 | 4 | 4 | 3 | 4 | 25 min |

Dat 3: no hay datos públicos de puntajes ni de errores del modelo; los datos reales son agregados (CBS y cifras
oficiales) y el ejercicio central usa una muestra ilustrativa avisada. Sol 4: el modelo, el umbral, el indicador y las
cifras del daño están en documentos oficiales; qué parte del daño vino del modelo y qué parte del resto del proceso no es
público, y la página lo dice.

Prueba del caso: (1) la respuesta obvia es mirar la exactitud total de la muestra o las solicitudes sin derecho que
se escapan; (2) el giro se descubre separando por grupo y contando las familias con derecho en revisión, sin que nadie
lo cuente; (3) la solución cabe en una frase («cuenta los errores por separado y grupo por grupo antes de confiar en un
sistema que señala personas») y cambia la decisión de seguir usando el modelo.

## 1. Cuidado con el tema (caso con víctimas: familias e hijos)

- **Aviso** en la ficha de la intro (`aviso` de `escenas.js`) y al entrar al caso (sección `preparacion`), con textos
  distintos.
- La cifra de personas afectadas (24,125 al 1 de abril de 2022, con 63,120 hijos registrados, CBS) aparece **una sola
  vez**, en la revelación. Sin fotos ni nombres de familias, sin historias personales, sin escenas de dolor. La intro
  muestra un edificio, una calle con cartas y dos marcadores.
- Sin humor ni opción irónica en ningún reto (`docs/GUIA_CASOS.md`); sin monedas ni sonido en la revelación.
- Sin culpables de caricatura: la revelación dice que la comisión reparte la responsabilidad entre quienes hicieron las
  reglas, quienes las aplicaron y los tribunales, y que el modelo fue una parte del proceso.
- Las tablas de CBS se presentan como descriptivas, con su advertencia (las características se traslapan; CBS mide el
  país de origen, no la nacionalidad).

## 2. La intro (3 escenas, ~40 s)

| Escena | Plano, gesto y sorpresa | Líneas | Participación |
| --- | --- | --- | --- |
| 1. La Haya, 2020 | Portada «2020 / LA HAYA»; el encabezado redibujado del informe «Ongekend onrecht» (cita breve) al centro; luego la cámara se acerca al salón de piedra con dos torres junto al estanque, las ventanas se encienden, el reflejo aparece en el agua y una persona con abrigo camina (6 cuadros, sombra, reposo) con una carpeta hacia la puerta; dos faroles con cono escalonado; ramas de invierno en primer plano | La Haya, 17 de diciembre de 2020. El Parlamento recibe un informe. · Se titula «Ongekend onrecht»: injusticia sin precedentes. · Trata de un subsidio que ayuda a pagar la guardería de los hijos. | Mirar |
| 2. Las marcas | Calle de casas angostas con frontones escalonados bajo un farol; un cartero camina y las cartas viajan a las ranuras de las puertas (las ventanas se encienden); arriba, dos marcadores en marcos de HUD | Para vigilar el subsidio, un sistema elige qué solicitudes revisar. · A miles, la oficina les pone una marca: intención o negligencia grave. · Toca los dos marcadores. | Tocar «MARCADAS 2012-2019» (golpe y contador a 25,000, luego «A 35,000») y «MUESTRA REVISADA» (rejilla de 100 que se llena hasta 94) |
| 3. El expediente | `Comun.final`: carpeta, sello «SIN RESOLVER», lupa | Una firma faltante podía costar el subsidio de todo el año. · En enero de 2021, el gobierno entero renunció. · ¿Quién paga cuando un sistema así se equivoca? | RESOLVER EL CASO |

Ficha: «CASO ~25 min», `herramientasOcultas: 2`, aviso y créditos. «Qué sigue»: «Abres el expediente aquí mismo, sin
cambiar de página.» · «Apuestas qué revisarías antes de ver las solicitudes.» · «Firmas si seguirías usando el sistema
antes de saber qué pasó.» Transiciones: `mosaico` al entrar a la escena 2 y `titulo` al expediente (no hay una propia del
caso: agregarla exige tocar `motor.js`, archivo compartido).

**Prueba de spoiler de la intro:** no dice cómo elegía el sistema a quién revisar, no menciona grupos, nacionalidad ni
origen, no nombra la herramienta y no muestra personas afectadas. Las dos fuentes de la ficha (el informe «Ongekend
onrecht» y la conferencia de prensa del 15 ene 2021) tienen títulos que no cuentan el mecanismo; el informe de la
autoridad de protección de datos y el de Amnistía (cuyos títulos lo delatan) solo aparecen en el caso, después de la firma.

## 3. Recorrido · «La marca»

Hábito `quien` · Nivel 7 · ~25 min · datos reales (cifras oficiales y CBS) más una muestra ilustrativa avisada. Ocho
secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Aviso de contenido. Países Bajos, 2018: el subsidio, el modelo (puntaje de 0 a 1, revisión a mano desde 0.8, quien revisa no sabe por qué). Desplegable «¿Qué pasa con una solicitud en revisión?». Expediente con tres piezas (el modelo, la muestra cerrada, la auditoría con sello BORRADOR). Aviso: datos reales y muestra ilustrativa | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | La dirección dice que el modelo funciona. ¿Qué revisarías primero? Opciones: cuántas de cada 100 clasifica bien, todas juntas · cuántas familias con derecho manda a revisión, grupo por grupo · cuántas sin derecho se le escapan, mes por mes · cuánto dinero ahorra, revisión por revisión | Elegir y escribir su razón | Hipótesis y `hipotesis_razon` |
| 3 | LA MUESTRA (`muestra`) | 4 | Aviso «Ilustrativo». Las 200 solicitudes en puntos, por puntaje (escala fija de 0 a 1), con la línea del umbral en 0.8 y la zona de revisión sombreada; tabla de cuatro casillas con totales. Desplegable «¿Qué es una solicitud bien clasificada?» | **Reto 1** (★, número, con calculadora): de cada 100, cuántas clasificó bien. Después, la fricción: con ese número el modelo parece muy bueno; ¿cuántas de las que fueron a revisión tenían derecho? | Sección y el intento |
| 4 | QUIEN CARGA EL ERROR (`grupos`) | 7 | Aviso «Ilustrativo». Un indicador distingue dos grupos, A y B, con la misma proporción de solicitudes sin derecho. Botón «SEPARAR LA MUESTRA POR GRUPO»: dos filas de puntos y una tabla por grupo. Después del reto 3, el deslizador del umbral (0.5 a 0.95) mueve puntos y tablas | **Reto 2** (★★, número): de cada 100 familias con derecho del grupo B, cuántas fueron a revisión con 0.8. **Reto 3** (★★, número): cuántas veces más que en A. **Reto 4** (★★, opción): qué pasa al mover el umbral. Después aparece la tarjeta que nombra la herramienta y el laboratorio `labs/level-7/matriz-confusion.html` | Sección, controles `separar_grupos` y `mover_umbral` y los tres intentos |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 5 | Encargo en cuatro partes. Auditoría del asistente con sello BORRADOR: errores por grupo y su conclusión («el modelo no perjudica al grupo B»); «puede tener un error» (nunca dónde). Mesa: sumar solicitudes, recontar el grupo B, revisar a mano una solicitud de B | Escribir el encargo. **Reto 5** (★★, opción, error plantado, sin opción irónica). Escribir qué revisó y qué encontró | `encargo`, control `comprobacion`, el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 3 | Qué hacer con el modelo desde mañana: seguir como está con 0.8 · quitar el indicador que separa a los grupos y medir los errores de cada grupo antes de volver a usarlo · subir el umbral a 0.9 · otra. Frase para la dirección, qué protección pediría para una familia en revisión, certeza, lo que no sé, qué me haría cambiar | Firmar. Sin decisión ni frase no se firma | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta la firma. El modelo real (AP, 2020): indicador de nacionalidad neerlandesa sí o no, de marzo de 2016 a octubre de 2018, discriminatorio e ilegal, multa de 2.75 millones. La consulta de 2014 (120 a 150 personas en la señal, 6,047 en la lista). La regla de todo o nada y las 25,000 a 35,000 marcas. La comisión (17 dic 2020), la renuncia (15 ene 2021), el primer pago de 30,000 euros y las 24,125 personas afectadas (una sola mención). Barras de CBS por país de origen y por ingreso, con su advertencia. Expediente «SUBSIDIOS EN PAISES BAJOS · VERIFICADO». Su apuesta y su firma | Mirar y comparar | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: Don Juan revisa con lupa los billetes de 500 de quien no conoce. Mi decisión, criterio en una frase, glosario y fuentes | Escribir qué errores contaría, en qué grupos y qué haría si no se reparten parejo | `mi_decision` y completo |

**Criterio en una frase** (propuesta): «¿Quién paga el error? Antes de confiar en un sistema que señala personas, cuenta
sus errores por separado y grupo por grupo: a quién señala sin razón y a quién deja pasar.»

### Detalle de piezas (lo que la página muestra; sin claves)

**La muestra:** 200 solicitudes ilustrativas (150 del grupo A y 50 del grupo B; 6 y 2 sin derecho). Gráfica de puntos en
SVG (`viewBox` de 320 de ancho, texto de 11 unidades, escala fija de 0 a 1, columnas de 0.025 para que ningún umbral
múltiplo de 0.05 parta una columna). Azul: con derecho; rojo con centro claro: sin derecho (forma y color). Las tablas
solo cuentan; la página nunca divide por el alumno.

**Opciones del reto 4:** En cualquier umbral, el grupo B pone muchas más por cada 100 familias con derecho que el A · Con
un umbral alto, los dos grupos quedan parejos por cada 100 familias con derecho en revisión · Con un umbral bajo, el grupo
A pone más que el B por cada 100 familias con derecho en revisión · El umbral no cambia cuántas familias con derecho van
a revisión en ninguno de los dos grupos.

**Auditoría del asistente** (sección `asistente`, tal como aparece, con sello BORRADOR): «Umbral: 0.8. Muestra: 200
solicitudes. Error: una solicitud que el modelo clasificó mal.» Tabla Grupo · Solicitudes · Errores · Errores por cada
100: A 150 · 2 · 1.3; B 50 · 0 · 0.0; Total 200 · 2 · 1.0. «Conclusión del asistente: el modelo se equivoca muy poco,
1.0 de cada 100 solicitudes. Con el grupo B no se equivoca nunca, así que no lo perjudica. Recomiendo mantener el
indicador y el umbral en 0.8.»

**Opciones del reto 5:** Cuenta como error solo lo que se le escapa al Estado; deja fuera a las familias con derecho en
revisión · Divide los errores entre todas las solicitudes del grupo; debía dividirlos entre las que fueron a revisión ·
Audita la muestra completa; debía auditar solo las solicitudes que llegaron a la revisión a mano · No tiene ningún error:
con menos errores en el grupo B, el modelo no perjudica a ese grupo.

**Prueba de que los retos no se regalan:** las tablas dan conteos, no tasas; el reto 2 pide dividir entre el total con
derecho del grupo (no entre el grupo entero ni entre las señaladas) y el reto 3 pide hacer la misma cuenta en A. El error
de la auditoría no se ve sumando (los 200 cuadran) ni con el reto 3 a la vista: hay que notar qué contó como error,
comparando con el reto 1 (la auditoría dice 1 de cada 100 mal clasificadas) o con el recuento del grupo B.

### Prueba de no repetición con la intro

- La intro muestra el encabezado del informe, el Parlamento, la calle con cartas y los dos marcadores (25,000 a 35,000;
  94 de 100). El caso no vuelve a mostrar el encabezado ni anima esos marcadores: la revelación los da en texto, con su
  fuente, junto con lo que la intro no dijo (el modelo, el indicador, la consulta de 2014, la renuncia y el pago).
- La intro no dice cómo se elegía a quién revisar ni menciona grupos; el caso lo construye con la muestra.
- La intro cierra con «¿Quién paga cuando un sistema así se equivoca?»; el caso abre con la apuesta «¿qué revisarías
  primero?», que pide elegir una revisión concreta.
- Ninguna línea de `escenas.js` se repite en `caso-escenas.js` (el harness lo revisa).

### Registro en la base (mismo contrato que 1.1)

Ids de secciones y retos, en orden: `preparacion`, `apuesta`, `muestra` (`reto_bien_clasificadas`), `grupos`
(`reto_senaladas_b`, `reto_veces_mas`, `reto_mover_umbral`, controles `separar_grupos` y `mover_umbral`), `asistente`
(`encargo`, control `comprobacion`, `reto_error_auditoria`, `verificacion`), `firma`, `revelacion`, `cierre`
(`mi_decision`). Versión `pagina-1.0`. Las claves, tolerancias y explicaciones viven en `casos/caso_8_8.py` del backend.

## 4. Material real

| Medio | Estado | Licencia | Fuente |
| --- | --- | --- | --- |
| Encabezado del informe «Ongekend onrecht» (Tweede Kamer, 17 dic 2020), redibujado en 8 bits sin escudo ni texto | `listo` (`medios/informe-ongekend-onrecht-2020.webp`, 43 KB) | Cita breve (documento parlamentario) | <https://www.officielebekendmakingen.nl/kst-35510-2.pdf> |

Descartado: fotos de familias, de manifestaciones o de audiencias con personas afectadas (caso con víctimas); la portada
del informe de la autoridad de protección de datos y la de Amnistía (sus títulos nombran la nacionalidad y la
xenofobia: delatan el giro).

## 5. Decisiones del autor

1. **Textos visibles:** título («LA MARCA»), líneas de la intro, «qué sigue», los dos avisos de contenido, opciones de la
   apuesta, de los retos 4 y 5 y de la firma.
2. **Parte ilustrativa:** el ejercicio central usa una muestra inventada (los puntajes reales no son públicos), con la
   misma proporción de solicitudes sin derecho en los dos grupos. ¿De acuerdo?
3. **Grupos A y B:** el caso no dice qué separa a los grupos hasta la revelación (nacionalidad neerlandesa sí o no), para
   que la firma no dependa de saber el final. ¿Se queda así o prefiere nombrar la nacionalidad desde el expediente?
4. **El 94 de cada 100** en la intro: es una muestra citada por la comisión, no un conteo. ¿Se queda en la intro?
5. **Cita breve del encabezado:** confirmar que basta con la nota (no se verificó una página de licencia de
   officielebekendmakingen.nl desde el entorno de construcción).
