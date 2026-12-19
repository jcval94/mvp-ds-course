# Caso 13.3 en la página · «Los casos que no llegaron» (Inglaterra, 2020)

**Estado:** propuesta de diseño del 19 dic 2026 para el autor. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato
corto, como `docs/casos-pagina/6-2-terapia-hormonal-whi.md`. Lo privado (claves de los retos, rúbricas, cifras resueltas,
plan docente y el bloque de `casos/caso_13_3.py`) vive en `docs/casos-pagina/13-3-covid-excel-inglaterra-2020-privado.md`
de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/covid-excel-inglaterra-2020.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/covid-excel-inglaterra-2020/`. Reales: casos no incluidos por día (comunicado de Public Health
  England, 4 oct 2020), rastreo por semana (informe semanal de NHS Test and Trace, 8 oct 2020) y filas por hoja de `.xls`
  y `.xlsx` (Microsoft). **Ilustrativo:** `archivos_ilustrativos.csv`, cinco laboratorios inventados para los ejercicios
  de las secciones `archivo` y `asistente` (los tamaños reales de los archivos no son públicos); se avisa en pantalla.
- **Clase:** 12 (Módulo 6 «Dónde viven los datos»), caso de «el costo del error» junto a S18 ¿Sigue siendo cliente?
  Ancla del Nivel 5. Misión prevista `m05-covid-excel`: no existe todavía nada de ella en el sitio ni en el backend (solo
  aparece en `docs/CASE_MISSION_MAP.md` y `docs/MAPA_CASOS_G1.md`).
- **Hábito:** `verificar` (¿cómo lo verifico?). **Nivel:** 5. **Peldaño:** 2, mirar los datos (dos conteos), con la
  semana anterior como comparación (peldaño 4 en pequeño): no hace falta un modelo, hace falta contar en los dos lados.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~25 min).
- **Prerrequisitos:** dividir y restar con la calculadora; leer una tabla; haber visto en la misma clase qué hace una
  consulta SQL con `COUNT` y `GROUP BY` (S18).
- **Objetivo observable:** ante un proceso que mueve registros de un lugar a otro, el alumno cuenta lo que entra y lo
  que sale, lo compara con lo esperado, calcula cuántos registros no caben en un formato con límite de filas, encarga
  el conteo al asistente con criterios de verificación, encuentra el error de ese conteo y firma qué control exigiría
  antes de publicar.
- **Herramienta (se usa antes de nombrarse):** comparar el conteo de la fuente con el del destino, contra lo esperado.
  Al final de la sección `semanas`, después del reto 3, se nombra: **total de control** (o **conciliación de
  conteos**). Es la misma verificación «filas que entran y salen» del eje de trabajo con IA del Módulo 6.
- **Relación con S18 (misma clase):** S18 escribe la consulta; 13.3 verifica una consulta escrita por el asistente.
  No repite su herramienta (la regla del hiato).

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 4 | 5 | 3 | 4 | 4 | 4 | 25 min |

Sol 4 y no 5: el formato `.xls` lo reportaron la prensa, analistas y un artículo de PNAS; los comunicados oficiales
hablaron de «tamaño máximo de archivo» y de un «sistema heredado». La página lo presenta así.

Prueba del caso: (1) la respuesta obvia es confiar en el proceso mientras no marque error y vigilar saltos de la cifra
diaria; (2) el giro se descubre contando en los dos lados (positivos contra entradas al rastreo; archivo contra
plantilla); (3) la solución cabe en una frase («cuenta en la fuente y en el destino y explica la diferencia antes de
publicar») y cambia qué control se exige cada noche.

## 1. Cuidado con el tema (salud pública, muertes estimadas)

- **Aviso** en la ficha de la intro y al entrar al caso: trata de la pandemia de COVID-19 y menciona una estimación de
  muertes. No es consejo médico.
- La estimación de muertes (Fetzer y Graeber, PNAS 2021) aparece **una sola vez**, en la revelación, como estimación con
  supuestos. Sin fotos de personas, de hospitales ni de pacientes; la intro muestra edificios, un cable con archivos y
  dos contadores.
- Sin humor ni opción irónica en ningún reto (`docs/GUIA_CASOS.md`).
- Mitos que se evitan en pantalla: «Excel borró 16,000 casos» (las personas recibieron su resultado; se cortó la carga
  al rastreo y a las cifras), «el gobierno confirmó que fue Excel» y «el error mató a 1,500 personas» (es una estimación).

## 2. La intro (3 escenas, ~40 s)

| Escena | Plano, gesto y sorpresa | Líneas | Participación |
| --- | --- | --- | --- |
| 1. Inglaterra, 2020 | Portada «2020 / INGLATERRA»; el encabezado redibujado del comunicado de Public Health England (cita breve) al centro; la cámara baja al laboratorio, las ventanas se encienden, una técnica con bata camina con una hoja (6 cuadros, sombra, reposo) y los archivos viajan por el cable al edificio DATOS; farol con cono escalonado | Inglaterra, otoño de 2020. Cada noche llegan miles de resultados. · Los laboratorios los mandan en archivos a un sistema central. · De ahí salen la cifra del día y las llamadas a los contactos. | Mirar |
| 2. Dos contadores | Transición `mosaico`. Sala con foco y penumbra; una pantalla con dos marcos de HUD, POSITIVOS y RASTREO; una analista respira y parpadea | Del 24 al 30 de septiembre, el informe semanal contó dos cosas. · Toca los dos contadores. | Tocar cada contador: golpe con anticipación y odómetro hasta 51,475 y 34,494; «Casi 17,000 menos.» |
| 3. El expediente del costo | Transición `titulo`; `Comun.final` con sello SIN RESOLVER y lupa | Se calcula que unos 48,000 contactos no recibieron a tiempo el aviso. · Pasaron ocho días antes de que alguien lo notara. · ¿Cómo sabrías, cada noche, que no se perdió ningún caso? | Botón RESOLVER EL CASO |

`herramientasOcultas: 2`. **Qué sigue:** «Abres el expediente aquí mismo, sin cambiar de página.» · «Apuestas qué
revisarías antes de ver las cifras.» · «Firmas qué control pedirías antes de saber qué pasó.» Las fuentes de la ficha
tienen títulos que no cuentan la causa (no se lista el artículo de The Conversation, cuyo título nombra el programa).

**Prueba de spoiler:** la intro no nombra el programa ni el formato, no dice por qué no cuadran los contadores y no
nombra herramientas. El encabezado del comunicado dice que hubo casos reportados tarde, no cuántos ni por qué.

## 3. Recorrido · «Los casos que no llegaron»

Hábito `verificar` · Nivel 5 · ~25 min · datos reales con una parte ilustrativa avisada. Ocho secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Aviso de contenido. El proceso de cada noche: resultados positivos → sistema central → cifra diaria y lista del rastreo. «¿Qué es el rastreo de contactos?». Expediente con tres piezas (las cifras de dos semanas, el archivo de un laboratorio cerrado, el conteo del asistente con sello BORRADOR). Aviso de datos reales y parte ilustrativa | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | El proceso corre solo y no ha marcado error; ¿qué única revisión diaria pondrías primero? | Elegir y escribir su razón; sello «APUESTA ANOTADA» | Hipótesis y `hipotesis_razon` |
| 3 | LAS CIFRAS DE DOS SEMANAS (`semanas`) | 7 | Tabla del informe semanal (17 a 23 y 24 a 30 sep): positivos por primera vez, pasaron al rastreo, alcanzados. «¿Qué cuenta cada columna?» y la advertencia del informe (no siempre coinciden exactas). Calculadora. Después del reto 1, barras en escala fija de 0 a 100: pasaron por cada 100 positivos y alcanzados por cada 100 que pasaron | **Reto 1** (★, número): de cada 100 positivos del 24 al 30, cuántos pasaron al rastreo. **Fricción**, **reto 2** (★★, opción): qué explica la caída. **Reto 3** (★★, número): cuántas personas más habrían entrado con la proporción de la semana anterior. Después aparece la tarjeta que nombra lo que hicieron | Sección y los intentos |
| 4 | EL ARCHIVO DE UNA NOCHE (`archivo`) | 4 | Aviso «Ilustrativo». El archivo de texto (encabezado y una línea por registro) se copia a una plantilla y de ahí al sistema. Tabla de filas por hoja (`.xls` 65,536; `.xlsx` 1,048,576; Microsoft). Deslizador con un archivo de prueba de 10,000 a 100,000 registros y una gráfica que dice si cabe (sin decir cuántos quedan fuera). El archivo del laboratorio C: 70,212 registros más encabezado | Mover el deslizador; **reto 4** (★★, número): cuántos registros de C quedaron fuera de la plantilla | Sección, cada tamaño probado (control `probar_tamano`) y el intento |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 5 | Las tablas de la base (`archivos_recibidos`, `plantilla_cargada`, `sistema_central`). El encargo en cuatro campos. Al enviarlo cae el conteo del asistente con sello BORRADOR: dos consultas SQL, una tabla por laboratorio y la conclusión «los cinco cuadran». «¿Cómo se lee una consulta SQL?». Mesa de verificación con tres comprobaciones (contar los cinco archivos originales, sumar los cargados, revisar a mano el laboratorio A) y libreta | Escribir el encargo; comprobar; **reto 5** (★★, opción, error plantado); dos comprobaciones | `encargo`, cada comprobación (control `comprobacion`), el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 2 | Qué control exigir antes de publicar: cuadrar cargados contra lo enviado por cada laboratorio · cambiar a `.xlsx` · publicar como siempre y revisar saltos cada semana · otra. Frase para el equipo, certeza, lo que no sé, qué me haría cambiar y qué haría la noche en que no cuadre | Firmar | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta firmar. Lo que pasó del 2 al 5 de octubre (detección, comunicado de PHE con 15,841 casos, rastreo antes de la 1 a. m. del 3 de octubre, declaración en los Comunes, archivos divididos). Barras de casos no incluidos por día (escala fija 0 a 5,000). Los unos 11,000 del informe semanal frente a su cuenta. Tarjeta «COVID EN INGLATERRA · VERIFICADO»: el formato (según prensa, analistas y PNAS), el costo (48,000 contactos; estimación de infecciones y muertes, una sola vez), las comprobaciones que PHE dijo tener, el límite y lo que no se sabe. Su apuesta y su firma | Leer y comparar con su firma | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 2 | La taquería: la caja registra 120 órdenes y la cocina sacó 112; Don Juan cuenta en los dos lados antes de cerrar. Mi decisión, glosario y fuentes | Escribir qué contaría en los dos lados en su trabajo y qué diferencia lo detendría; sello «CASO 13.3 RESUELTO» | `mi_decision` y completo |

**El criterio en una frase:** «¿Cómo lo verifico? Cuando los datos pasan de un lugar a otro, cuenta en la fuente y en el
destino y explica la diferencia antes de publicar.»

**Biblioteca:** desde `semanas`, «Para practicar lo que acabas de usar»: `labs/level-5/calidad-procedencia.html`
(opcional).

### Detalle de piezas (lo que la página muestra; sin claves)

**Opciones de la apuesta:** Que la cifra del día no se aleje mucho de la de los días anteriores · Que el proceso termine
cada noche sin ningún mensaje de error · Que los registros que mandó cada laboratorio sean los que se cargaron · Que una
muestra de casos cargados tenga bien el nombre y la fecha.

**Tabla de las semanas** (informe del 8 oct 2020; las dos semanas del mismo informe):

| Semana | Positivos por primera vez | Pasaron al rastreo | Alcanzados |
| --- | ---: | ---: | ---: |
| 17 a 23 sep | 32,932 | 29,037 | 21,675 |
| 24 a 30 sep | 51,475 | 34,494 | 25,531 |

**Opciones del reto 2:** Los rastreadores no se dieron abasto: con tantos positivos, llamaron a muchos menos · Miles de
positivos de esa semana nunca llegaron a tiempo al sistema de rastreo · Mucha gente dio positivo dos veces y se contó
doble entre los positivos de la semana · Muchas personas con positivo no quisieron dar los nombres de sus contactos.

**Archivos ilustrativos** (sección `asistente`): laboratorios A a E con 18,406 · 42,117 · 70,212 · 9,874 · 27,350
registros en el archivo original. El conteo del asistente da un total de 163,282 en las dos columnas y diferencia 0. Dónde
está el error y por qué lo está viven solo en el documento privado del backend.

**Opciones del reto 5** (la correcta no se marca aquí): Contó la columna «en archivo» en la plantilla: así el archivo de
C ya llegaba recortado · Sumó mal la columna de cargados: el total no coincide con la suma de los cinco laboratorios ·
Agrupó por laboratorio cuando debía agrupar por noche: mezcló registros de varios días · No tiene ningún error: cada
laboratorio y el total cuadran, como dice su conclusión.

**Prueba de que los retos no se regalan:** las barras de `semanas` aparecen después del reto 1; ninguna pieza calcula
cuántos habrían entrado ni cuántos registros quedan fuera (el deslizador solo dice si cabe). El error del asistente no
se anuncia: la conclusión «suena» bien, la suma de cargados cuadra y la revisión a mano de A también.

### Prueba de no repetición con la intro

- La intro muestra el encabezado del comunicado, el laboratorio y el cable, y los dos contadores de una semana. El caso
  no vuelve a mostrar el encabezado ni a animar contadores: da las dos semanas en una tabla y las barras en proporción.
- La intro no dice cuál fue la causa, ni el formato, ni cuántos casos fueron; el caso lo construye por partes y la
  revelación da los 15,841.
- La intro cierra con «¿Cómo sabrías, cada noche, que no se perdió ningún caso?»; el caso abre con la apuesta «¿Cuál
  pondrías primero?», que pide elegir una revisión concreta.
- Ninguna línea de `escenas.js` se repite en `caso-escenas.js` (el harness lo revisa).

### Registro en la base (mismo contrato que 1.1)

Ids de secciones y retos, en orden: `preparacion`, `apuesta`, `semanas` (`reto_porcentaje_rastreo`, `reto_por_que_cae`,
`reto_faltan_semana`), `archivo` (`reto_filas_fuera`, control `probar_tamano`), `asistente` (`encargo`, control
`comprobacion`, `reto_error_consulta`, `verificacion`), `firma`, `revelacion`, `cierre` (`mi_decision`). Versión
`pagina-1.0`. Las claves, tolerancias y explicaciones viven en `casos/caso_13_3.py` del backend.

## 4. Material real

| Medio | Estado | Licencia | Fuente |
| --- | --- | --- | --- |
| Encabezado del comunicado de PHE (4 oct 2020), redibujado en 8 bits sin escudo ni texto | `listo` (`medios/encabezado-phe-2020.webp`, 31 KB) | Cita breve (GOV.UK publica con la Open Government Licence v3.0) | <https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases> |

## 5. Decisiones del autor

1. **Textos visibles:** título de la intro y del caso («LOS CASOS QUE NO LLEGARON»), líneas de la intro, «qué sigue»,
   opciones de la apuesta, de los retos 2 y 5 y de la firma.
2. **Título en Mi avance:** `site/tiempos.json` dice «COVID perdidos en Excel», que nombra el programa antes del caso.
   Propuesta: «Los casos que no llegaron: ¿cómo lo verificas?».
3. **Parte ilustrativa:** los archivos de los laboratorios son inventados (avisado). ¿De acuerdo, o prefiere quitar el
   ejercicio del archivo y dejar solo las cifras oficiales?
4. **La estimación de muertes** en la revelación (una sola vez, como estimación): ¿se queda?
5. **Misión `m05-covid-excel`:** no existe; este caso en la página no la necesita.
