# Caso 10.6 en la página · «Sin nombre» (Massachusetts, 1997)

**Estado:** propuesta de diseño del 26 dic 2026 para el autor. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato
corto, como `docs/casos-pagina/8-8-subsidios-paises-bajos.md`. Lo privado (claves de los retos, rúbricas, cifras
resueltas, plan docente y el bloque de `casos/caso_10_6.py`) vive en
`docs/casos-pagina/10-6-sweeney-gobernador-1997-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **ID provisional:** 10.6 corresponde a **E66** («Sweeney y el expediente del gobernador») del temario. Carpeta
  `site/casos/10-6/`. Si el autor le da otro ID, cambian la carpeta, `CASO.id`, `CASO_PAGINA.id`, los fragmentos de los
  archivos compartidos y el bloque del backend.
- **Ficha:** `casos/staging/sweeney-gobernador-1997.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/sweeney-gobernador-1997/`. Reales: `cifras.csv` (Sweeney 1997, 2000 y 2002; Golle 2006;
  Barth-Jones 2012). **Ilustrativos:** `padron_ilustrativo.csv` (750 votantes inventados nacidos en 1951) y
  `registros_ilustrativos.csv` (8 registros sin nombre, sin datos médicos), generados por `generar.py` (semilla 66); se
  avisan en cada sección donde aparecen. La lista y el archivo reales son datos personales.
- **Clase:** 21 (vie 7 may 2027, Módulo 10, «Lo que el modelo no debía saber»), caso de «el costo del error» junto a
  14.1 COMPAS (tablas de errores por grupo; este caso no repite esa actividad: aquí se cruzan listas y se cuentan
  personas por combinación, no errores por grupo).
- **Hábito:** `verificar` (¿cómo lo verifico?). **Nivel:** 10. **Peldaño:** 2 y 3: mirar una lista y aplicar una regla
  simple (contar cuántas personas caben en cada combinación). No hay modelo: la verificación es intentar el cruce.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~25 min).
- **Prerrequisitos:** leer una tabla, multiplicar y dividir con la calculadora, escribir un encargo (clases 19 y 20).
- **Objetivo observable:** ante un archivo «sin nombres», el alumno lo cruza con una lista pública usando los datos que
  comparten, cuenta cuántas personas quedan por registro, explica con una cuenta de cajas por qué pasa, prueba versiones
  con menos detalle, encuentra el error de una revisión que solo mira cada dato por separado y firma qué versión saldría.
- **Herramienta (se usa antes de nombrarse):** cruzar dos archivos por los datos que comparten y contar cuántas personas
  quedan en cada combinación; quitar detalle hasta que nadie quede solo. Al final de la sección `cruce`, después del reto
  4, se nombra: **reidentificación**, **ataque de enlace**, **cuasi-identificadores**, **k-anonimato** y
  **generalización**.
- **Trabajo con IA (Módulo 10):** encargo en cuatro partes, revisión del asistente con un error plantado, mesa de
  verificación y firma humana.

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 3 | 5 | 3 | 4 | 3 | 4 | 25 min |

Dat 3: las cifras reales son agregadas (tablas y conteos publicados); el ejercicio de filtros usa una lista ilustrativa
avisada. Sol 4: los conteos del cruce y las cifras están en los artículos originales; la crítica de Barth-Jones (2012)
está en la revelación; la anécdota del envío del expediente y la frase atribuida al gobernador no se verificaron y no se
usan.

Prueba del caso: (1) la respuesta obvia es «sin nombre, es anónimo» o revisar cada dato por separado; (2) el giro se
descubre aplicando los filtros uno por uno y viendo que juntos dejan a una sola persona, sin que nadie lo cuente; (3) la
solución cabe en una frase («que no traiga nombres no lo vuelve anónimo: intenta el cruce y cuenta por combinación») y
cambia la decisión de publicar.

## 1. Cuidado con el tema (datos de salud de una persona real)

- **Aviso** en la ficha de la intro (`aviso` de `escenas.js`) y al entrar al caso (sección `preparacion`), con textos
  distintos.
- **Ningún dato médico** de nadie, en ninguna parte: la ficha del registro dice «Datos médicos: (no se muestran)». En la
  revelación, el gobernador aparece con los conteos publicados (6, 3 y 1) y nada de su expediente. La crítica de
  Barth-Jones se cuenta sin el detalle de la información que publicó la prensa.
- El registro del ejercicio que reproduce los conteos reales (R-0417) es de una **mujer** inventada, para no recrear a
  la persona real en pantalla.
- Sin humor ni opción irónica en ningún reto; sin monedas ni sonido en la revelación. Sin fotos de personas.

## 2. La intro (3 escenas, ~40 s)

| Escena | Plano, gesto y sorpresa | Líneas | Participación |
| --- | --- | --- | --- |
| 1. Massachusetts, 1997 | Portada «1997 / MASSACHUSETTS»; el encabezado redibujado del artículo de Sweeney (1997) al centro (cita breve); luego la cámara se acerca a un edificio de oficinas del estado, las ventanas se encienden, el reflejo aparece en la calle y una persona con abrigo camina (6 cuadros, sombra, reposo) con una carpeta hacia la puerta; dos faroles con cono escalonado; ramas en primer plano | Massachusetts, 1997. Un artículo revisa quién comparte datos médicos. · Un ejemplo: la comisión que compra el seguro médico del estado. · Guarda datos de unas 135,000 personas: empleados y sus familias. | Mirar |
| 2. Dos archivos | Cuarto de archivo con archiveros, ventana nocturna, lámpara con cono sobre una mesa con computadora, carpetas y dos disquetes; una persona camina a la mesa; arriba, dos marcadores en marcos de HUD | Los datos salen sin nombres. Una copia va a un investigador. · La mayoría de las ciudades vende su lista de votantes. · Toca los dos marcadores. | Tocar «DATOS SIN NOMBRE» (golpe y contador a 135,000 personas) y «LISTA DE VOTANTES» (contador a 54,805 votantes de Cambridge 1997) |
| 3. El expediente | `Comun.final`: carpeta, sello «SIN RESOLVER», lupa | La lista trae la fecha de nacimiento, el nombre y el domicilio. · En juego: la intimidad médica de unas 135,000 personas. · ¿Qué tan anónimo es un dato sin nombre? | RESOLVER EL CASO |

Ficha: «CASO ~25 min», `herramientasOcultas: 2`, aviso y créditos. «Qué sigue»: «Abres el expediente aquí mismo, sin
cambiar de página.» · «Apuestas qué tan anónimo es un registro sin nombre.» · «Firmas si publicarías el archivo antes de
saber qué pasó.» Transiciones: `mosaico` al entrar a la escena 2 y `titulo` al expediente.

**Prueba de spoiler de la intro:** no dice qué datos quedaron en el archivo, no cruza nada, no cuenta cuántas personas
quedan, no menciona al gobernador y no nombra la herramienta. Su única fuente (Sweeney, 1997, «Weaving Technology and
Policy Together to Maintain Confidentiality») tiene un título que no cuenta el mecanismo; los trabajos de 2000, 2002 y
2012, cuyos títulos lo delatan, solo aparecen en el caso, después de la firma.

## 3. Recorrido · «Sin nombre»

Hábito `verificar` · Nivel 10 · ~25 min · cifras reales y una lista ilustrativa avisada. Ocho secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Aviso de contenido. La GIC, sus 135,000 personas y su archivo sin nombres que conserva código postal, fecha de nacimiento y sexo. Desplegable «¿Qué es una lista de votantes?». Expediente con tres piezas (el archivo, la lista cerrada, la revisión del asistente con sello BORRADOR). Aviso: datos reales y lista ilustrativa | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | Con los tres datos de un registro, ¿cuántas personas vas a encontrar en la lista? Cientos · unas decenas · un puñado, de dos a cinco · una sola | Elegir y escribir su razón | Hipótesis y `hipotesis_razon` |
| 3 | LA LISTA DE VOTANTES (`lista`) | 7 | Aviso «Ilustrativo». Ficha del registro R-0417 (código postal, nacimiento, sexo; nombre y datos médicos no vienen). Mesa de cruce: tres filtros (sin filtro o con el dato del registro) y la lista de abajo, que muestra hasta 12 personas (si hay más, dice que no caben; nunca da el conteo). Después del reto 1, el selector de los ocho registros | **Reto 1** (★, número): con la fecha sola, cuántas personas quedan. **Reto 2** (★★, número): en cuántos de los ocho registros queda una sola persona con los tres filtros | Sección, control `filtro` y los intentos |
| 4 | OTRA VERSION DEL ARCHIVO (`cruce`) | 6 | La lista real de Cambridge según Sweeney (2000): 2 sexos, 5 códigos postales, fechas en 365 días por 100 años, 54,805 votantes; calculadora. Después del reto 3, barras de la tabla 3 de Sweeney (1997), escala fija 0 a 100, y la mesa con niveles de detalle (fecha: día-mes-año, mes y año, solo año; código postal: cinco o tres dígitos; sexo) | **Reto 3** (★★, número): cajas por votante. **Reto 4** (★★★, opción): qué versión deja al menos cinco personas para los ocho registros. Después aparece la tarjeta que nombra la herramienta (sin laboratorio: no hay uno de privacidad en la biblioteca) | Sección, control `filtro` y los intentos |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 4 | Encargo en cuatro partes. Revisión del asistente con sello BORRADOR: para cada dato por separado, cuántas personas deja el registro con menos; conclusión «el archivo es anónimo»; «puede tener un error» (nunca dónde). Mesa: recontar la fecha sola en los ocho, sumar la lista, revisar a mano el R-0417 | Escribir el encargo. **Reto 5** (★★, opción, error plantado, sin opción irónica). Escribir qué revisó y qué encontró | `encargo`, control `comprobacion`, el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 3 | Qué versión sale: tal como está · solo año, tres dígitos del código postal y sexo, tras contar grupos · mes y año con código postal completo y sexo · otra. Frase para la comisión, qué comprobaría antes de publicar, certeza, lo que no sé, qué me haría cambiar | Firmar. Sin decisión ni frase no se firma | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta la firma. La GIC y la copia vendida; la lista de 20 dólares; el gobernador (6, 3 y 1, sin datos de su expediente); 87 de cada 100 con el censo de 1990 y 63 con el de 2000; el artículo de k-anonimato de 2002; la vía «safe harbor» de HIPAA. La crítica de Barth-Jones (2012): lista incompleta (54,805 de unas 99,435 personas), probabilidad de acertar de 62 a 66 de cada 100. Expediente «SWEENEY Y EL GOBERNADOR · VERIFICADO». Su apuesta y su firma | Mirar y comparar | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: la lista del club de cumpleaños sin nombres. Mi decisión, criterio en una frase, glosario y fuentes | Escribir con qué lista cruzaría un archivo de su trabajo y qué contaría | `mi_decision` y completo |

**Criterio en una frase** (propuesta): «¿Cómo lo verifico? Que un archivo no traiga nombres no lo vuelve anónimo: antes
de compartirlo, intenta cruzarlo con una lista pública y cuenta cuántas personas quedan en cada combinación de datos.»

### Detalle de piezas (lo que la página muestra; sin claves)

**La mesa de cruce:** filtra la lista ilustrativa con los datos del registro elegido. No muestra cuántas personas quedan:
pinta hasta 12 filas y, si hay más, «Y más personas que no caben aquí». El alumno cuenta. Registra cada combinación de
filtros como control `filtro`.

**Opciones del reto 4:** Fecha de nacimiento completa y código postal de cinco dígitos, sin el sexo · Mes y año de
nacimiento, código postal de cinco dígitos y el sexo · Solo el año de nacimiento, tres dígitos del código postal y el
sexo · Fecha de nacimiento completa y el sexo, sin ningún código postal.

**Revisión del asistente** (sección `asistente`, con sello BORRADOR; los números los calcula la página con la lista):
«Archivo: versión original, con fecha de nacimiento completa, código postal de cinco dígitos y sexo. Prueba: los ocho
registros contra la lista de 750 votantes.» Tabla «Dato revisado · Personas que deja el registro con menos»: Código
postal 112 · Sexo 364 · Fecha de nacimiento 2. «Conclusión del asistente: ningún dato deja a una sola persona; aun en el
registro más difícil, cada dato deja al menos 2 personas posibles. El archivo es anónimo y se puede publicar tal como
está.»

**Opciones del reto 5:** Prueba cada dato por separado; nunca cuenta cuántas personas quedan con los tres juntos · Cuenta
mal la fecha: con ese dato solo, uno de los ocho registros deja a una sola persona · Usa el promedio de personas por
dato; debía usar el registro que menos personas deja · No tiene ningún error: si ningún dato deja a una sola persona, el
archivo es anónimo.

**Revisión de pantalla a 390 px (a mano, sin navegador en esta sesión):** la tabla de la lista tiene 4 columnas cortas
(«V-0417», «02139», «14 mar 1951», «Mujer») y va dentro de `.tabla-caja`, que se desplaza si no cabe; los botones de
filtro son `.zonas.unidades` y se acomodan en varias filas; las barras usan el componente `barras` con escala fija de 0 a
100. Falta la pasada con capturas a 390 y 1440 px.

## 4. Lo que falta o decide el autor

1. Textos visibles: título «SIN NOMBRE», líneas de la intro, «Qué sigue», preguntas y opciones.
2. El ID definitivo (10.6 es provisional).
3. La cita breve del encabezado de 1997 como único material `listo`; una foto de lugar con licencia abierta queda como
   candidata (el entorno no llegó a Wikimedia Commons).
4. Si se agrega un laboratorio de privacidad a la biblioteca, enlazarlo desde la tarjeta de `cruce` y `BIBLIOTECA` del
   backend.
