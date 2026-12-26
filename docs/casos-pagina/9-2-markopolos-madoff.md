# Caso 9.2 en la página · «87 meses» (Markopolos y Madoff, SEC, 2001)

**Estado:** propuesta de diseño del 26 dic 2026 para el autor. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato
corto, como `docs/casos-pagina/8-8-subsidios-paises-bajos.md`. Lo privado (claves de los retos, rúbricas, cifras
resueltas, plan docente y el bloque de `casos/caso_9_2.py`) vive en `docs/casos-pagina/9-2-markopolos-madoff-privado.md`
de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/markopolos-madoff-2001.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/markopolos-madoff-2001/`. **Reales:** los 87 meses (enero de 1993 a marzo de 2000) de la tabla
  de rendimientos que llegó a la SEC el 1 de marzo de 2001, publicada por la SEC en 2009 como anexo 137 del informe
  OIG-509 (`serie_mensual.csv`), y las cifras sueltas del caso con su fuente (`cifras.csv`). Cuatro celdas que el
  escaneo no deja leer se completaron con la propia tabla y se marcan con asterisco. **Ilustrativo:** solo el reporte del
  asistente (sus cifras salen de la tabla real; el error y la conclusión son parte del ejercicio).
- **Id:** 9.2 del temario (catálogo, módulo 9); se usa en el módulo 8 del curso (clase 17), por eso en el backend
  `MODULO = 8` y `MODULO_CATALOGO = 9`.
- **Clase:** 17 (vie 23 abr 2027, Módulo 8 «Patrones y futuro», clase «Encontrar lo raro»), caso de «el costo del
  error» junto a 9.1 Tesco Clubcard.
- **Hábito:** `verificar` (¿cómo lo verifico?). **Nivel:** 8. **Peldaño:** 2 y 4: mirar la serie y compararla de forma
  justa contra su referencia; no se entrena ningún modelo. La respuesta obvia (el promedio del fondo, más bajo que el del
  mercado) no alcanza: lo raro aparece mes a mes.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~20 min).
- **Prerrequisitos:** leer una tabla y contar; saber qué es un rendimiento positivo o negativo (se explica en un
  desplegable).
- **Objetivo observable:** ante una serie que «se ve bien», el alumno cuenta sus meses malos y los del mercado, la pone
  mes a mes junto a su referencia, cuenta en cuántos meses malos del mercado el fondo ganó, dice qué esperaría de la
  estrategia que el fondo declara, encuentra el error de un reporte que filtra filas de más y firma qué haría la oficina
  y qué comprobaría con un tercero.
- **Herramienta (se usa antes de nombrarse):** ordenar los meses por el mercado y comparar el fondo contra esa serie.
  Al final de la sección `contraste`, después del reto 4, se nombra: **punto de referencia** (**benchmark**),
  **detección de anomalías** y, como siguiente paso, **correlación**.
- **Relación con 9.1 Tesco (misma clase):** 9.1 agrupa clientes moviendo centros (segmentación); 9.2 no agrupa nada:
  compara una serie contra su referencia para encontrar lo raro y verificarlo. Los dos tocan «encontrar patrones», desde
  lados distintos, sin repetir actividad.

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 5 | 5 | 3 | 4 | 4 | 4 | 20 min |

Dat 4: la serie es real, mensual y completa en su periodo, pero se leyó de un escaneo y cuatro celdas se completaron con
la propia tabla. Sol 4: la tabla, las quejas, la decisión de 2001 y la cuenta de DTC están en documentos oficiales de la
SEC; de qué cuenta salió la serie no está dicho.

Prueba del caso: (1) la respuesta obvia es mirar el promedio (el fondo ganó menos que el mercado) y concluir que es un
fondo prudente; (2) el giro se descubre ordenando los meses por el mercado y contando qué hacía el fondo cuando el
mercado bajaba, sin que nadie lo cuente; (3) la solución cabe en una frase («compara la serie mes a mes con su
referencia y confirma con un tercero que los números existen») y cambia la decisión de cerrar el expediente.

## 1. Cuidado con el tema (caso con víctimas: inversionistas)

- **Aviso** en la ficha de la intro (`aviso` de `escenas.js`) y al entrar al caso (sección `preparacion`), con textos
  distintos.
- El daño se menciona **una sola vez**, en la revelación, con las palabras del comunicado del FBI (miles de
  inversionistas, pérdidas de miles de millones de dólares). Sin fotos de personas, sin nombres de víctimas, sin
  historias personales. La intro muestra una calle, una oficina y dos marcadores.
- Sin humor ni opción irónica en ningún reto (`docs/GUIA_CASOS.md`); sin monedas ni sonido en la revelación.
- Ni el fondo, ni quien lo dirigía, ni el analista se nombran antes de la revelación, para que la firma no dependa de
  saber el final.

## 2. La intro (3 escenas, ~40 s)

| Escena | Plano, gesto y sorpresa | Líneas | Participación |
| --- | --- | --- | --- |
| 1. Boston, 2001 | Portada «2001 / BOSTON»; las tres primeras filas de la tabla (redibujo, cita breve) al centro; la cámara se acerca a un edificio de oficinas de piedra entre dos torres de ladrillo, las ventanas se encienden y una persona de saco azul camina (6 cuadros, sombra, reposo) con una carpeta hacia la puerta; dos faroles con cono escalonado y parpadeo; reja en primer plano | Boston, 2001. Una oficina de la SEC, que vigila la bolsa de EE. UU. · Un analista le entrega una tabla: 87 meses de un fondo de inversión. · El fondo dice comprar acciones grandes y cubrirlas con opciones. | Mirar |
| 2. Siete años | Oficina de noche con ventana a la ciudad, escritorio y lámpara; la cámara se abre; arriba, dos marcadores en marcos de HUD con la misma escala (-5 a 35 %) | Siete años completos de la tabla, de 1993 a 1999. · Cuánto ganó el fondo cada año, y cuánto el mercado de la bolsa. · Toca los dos marcadores. | Tocar «MERCADO» (siete barras que suben y bajan, una bajo cero; golpe con «DE -1.5 A 34») y «FONDO» (siete barras casi iguales; «DE 13 A 17») |
| 3. El expediente | `Comun.final`: carpeta, sello «SIN RESOLVER», lupa | La SEC recibió la tabla y decidió no investigar. · El fondo siguió abierto casi ocho años más. · ¿Cómo comprobarías si esos números pueden ser reales? | RESOLVER EL CASO |

Ficha: «CASO ~20 min», `herramientasOcultas: 2`, aviso y créditos. «Qué sigue»: «Abres el expediente aquí mismo, en esta
misma página.» · «Apuestas qué revisarías antes de ver los 87 meses.» · «Firmas qué hace la oficina con el fondo antes de
saber qué pasó.» Transiciones: `mosaico` al entrar a la escena 2 y `titulo` al expediente.

**Prueba de spoiler de la intro:** no nombra el fondo, a quien lo dirigía ni al analista; no cuenta meses con pérdida ni
dice qué hacía el fondo cuando el mercado bajaba; no nombra la herramienta. Los totales anuales muestran que el fondo era
parejo, no por qué eso es raro. **Riesgo que queda:** la ficha y el crédito del material enlazan al anexo 137, cuyo texto
nombra el fondo («MadoffHedge Fund») y cuyas páginas llevan el sello «MADOFF EXHIBITS». En la revisión del 26 dic 2026
se quitó de la ficha de la intro el resumen del informe OIG-509 (su título cuenta el desenlace); se cita en las fuentes del
caso, después de la firma. Decisión del autor (abajo).

## 3. Recorrido · «87 meses»

Hábito `verificar` · Nivel 8 · ~20 min · datos reales. Ocho secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Aviso de contenido. Marzo de 2001: qué es la SEC, la queja con la tabla y el encargo (recomendar investigar o cerrar). Desplegables «¿Qué es el S&P 500?» y «¿Qué es una opción?». Expediente con tres piezas (la tabla, lo que el fondo dice hacer, el reporte del asistente con sello BORRADOR). Aviso: datos reales, celdas con asterisco | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | ¿Qué revisarías primero? Cuánto ganó el fondo en promedio cada año, comparado con el mercado · Qué hizo el fondo en los meses en que el mercado de la bolsa bajó · Cuántos inversionistas grandes ya tenían su dinero en ese fondo · Qué tan conocido y respetado era quien dirigía el fondo de inversión | Elegir y escribir su razón | Hipótesis y `hipotesis_razon` |
| 3 | LOS 87 MESES (`serie`) | 5 | Barras de los 87 meses en dos renglones con la misma escala (-15 a +10 %), sin colorear por signo; dos tablas calendario (año por renglón, mes por columna) desplazables; desplegable del asterisco; contador de mano (+1, -1, empezar de nuevo) | **Reto 1** (★, número): en cuántos meses perdió el fondo. **Reto 2** (★, número): en cuántos bajó el S&P 500. Después, la fricción: el fondo ganó menos que el mercado en promedio (15.62 contra 19.58 % al año) y casi nunca pierde: ¿no es un fondo prudente? | Sección y los intentos |
| 4 | CUANDO EL MERCADO BAJA (`contraste`) | 5 | Lo que el fondo dice comprar (acciones del S&P 100). Botón «ORDENAR LOS MESES DEL PEOR AL MEJOR DEL S&P 500»: las barras se reordenan por el mercado, con el fondo debajo en el mismo orden; un deslizador recorre los meses y resalta uno; tabla ordenada y contador de mano | **Reto 3** (★★, número): de los meses en que el S&P 500 bajó, en cuántos ganó el fondo. **Reto 4** (★★, opción): qué esperarías de una cartera de acciones cubierta con opciones. Después aparece la tarjeta que nombra la herramienta y el laboratorio `labs/level-8/deteccion-anomalias.html` | Sección, control `ordenar_meses` y los dos intentos |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 4 | Encargo en cuatro partes. Reporte del asistente con sello BORRADOR: promedio anual, peor mes y promedio de los meses en que el S&P 500 bajó, para el fondo y el mercado, y su conclusión («no encuentro nada raro: recomiendo cerrar el expediente»); «puede tener un error» (nunca dónde). Mesa: contar los meses que promedió el asistente, revisar a mano agosto de 1997, comprobar el total de 1997 del fondo | Escribir el encargo. **Reto 5** (★★, opción, error plantado, sin opción irónica). Escribir qué revisó y qué encontró | `encargo`, control `comprobacion`, el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 2 | Qué hace la oficina: cerrar el expediente · abrir una investigación y confirmar con terceros que las operaciones existen · pedir al fondo una explicación por escrito y archivarla · otra. Frase para la oficina, qué comprobaría primero y con quién fuera del fondo, certeza, lo que no sé, qué me haría cambiar | Firmar. Sin decisión ni frase no se firma | `firma` |
| 7 | LA REVELACION (`revelacion`) | 1 | Bloqueada hasta la firma. El fondo de Madoff y el analista Harry Markopolos (queja de mayo de 2000 y tabla de 2001); la conclusión de sus notas, con traducción; la decisión de no investigar; la queja de 2005 y Fairfield Sentry; seis quejas, tres exámenes y dos investigaciones sin verificar con terceros; la cuenta de DTC en 2005; la confesión, la sentencia y el daño (una sola mención); lo recuperado. Expediente «EL FONDO DE MADOFF · VERIFICADO». Su apuesta y su firma | Mirar y comparar | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: la caja del turno de noche que cuadra al peso tres meses seguidos. Mi decisión, criterio en una frase, glosario y fuentes | Escribir qué número revisaría, contra qué referencia y con quién lo confirmaría | `mi_decision` y completo |

**Criterio en una frase** (propuesta): «¿Cómo lo verifico? Cuando una serie se ve demasiado pareja, compárala mes a mes
con su referencia y confirma con un tercero que los números existen.»

### Detalle de piezas (lo que la página muestra; sin claves)

**Las barras:** SVG con `viewBox` de 320 de ancho, texto de 11 unidades, dos renglones (S&P 500 en comal, fondo en
anil), escala fija de -15 a +10 % para los dos (una gráfica, una escala). No se colorea por signo: el alumno cuenta en las
tablas. En `contraste` se reordenan por el S&P 500; el deslizador resalta un mes con un marco y anuncia sus dos números.

**Opciones del reto 4:** Que el fondo pierda en buena parte de ellos, aunque menos que el mercado · Que el fondo gane en
casi todos, porque las opciones lo protegen de bajar · Que el fondo gane justo lo que pierde el mercado, como un espejo
exacto · Que el fondo no se mueva nada en ellos: ni ganancias ni pérdidas al mes.

**Reporte del asistente** (sección `asistente`, tal como aparece, con sello BORRADOR): Medida · Fondo · S&P 500:
rendimiento anual promedio (resumen de la tabla) 15.62 % · 19.58 %; peor mes -1.44 % · -14.58 %; promedio de los meses
en que el S&P 500 bajó -0.64 % · -3.08 %. Conclusión: cuando el mercado baja, el fondo también pierde, pero mucho menos;
gana menos que el mercado en promedio; no encuentra nada raro y recomienda cerrar el expediente.

**Opciones del reto 5:** El promedio de los meses malos no es parejo: el del fondo usa solo los que perdió · El promedio
anual está invertido: el fondo es el que ganó más que el mercado · El peor mes del mercado está mal copiado: la tabla dice
que fue mucho menor · No tiene error: un fondo cubierto con opciones pierde poco cuando el mercado cae.

**Prueba de que los retos no se regalan:** las barras no se colorean por signo y algunas son tan cortas que no se ven;
las tablas solo muestran números; el contador de mano suma lo que el alumno toca. Ordenar los meses no cuenta nada: el
alumno busca dónde cambia de signo el mercado y cuenta el fondo en esas filas. El error del reporte no se ve en sus cifras
(todas salen de la tabla real): hay que revisar cómo se calculó cada una, con la mesa de verificación o con lo que dejó el reto 3.

### Prueba de no repetición con la intro

- La intro muestra las tres primeras filas de la tabla, la calle, la oficina y los totales de siete años en dos
  marcadores. El caso no vuelve a mostrar esas filas ni los totales anuales: trabaja con los 87 meses.
- La intro no dice qué hacía el fondo en los meses malos del mercado ni cuántos meses perdió; el caso lo construye.
- La intro cierra con «¿Cómo comprobarías si esos números pueden ser reales?»; el caso abre con la apuesta «¿qué
  revisarías primero?», que pide elegir una revisión concreta.
- Ninguna línea de `escenas.js` se repite en `caso-escenas.js` (el harness lo revisa).

### Registro en la base (mismo contrato que 1.1)

Ids de secciones y retos, en orden: `preparacion`, `apuesta`, `serie` (`reto_meses_fondo`, `reto_meses_mercado`),
`contraste` (control `ordenar_meses`, `reto_gano_en_caidas`, `reto_que_esperar`), `asistente` (`encargo`, control
`comprobacion`, `reto_error_reporte`, `verificacion`), `firma`, `revelacion`, `cierre` (`mi_decision`). Versión
`pagina-1.0`. Las claves, tolerancias y explicaciones viven en `casos/caso_9_2.py` del backend.

## 4. Material real

| Medio | Estado | Licencia | Fuente |
| --- | --- | --- | --- |
| Tres primeras filas de la tabla de rendimientos mensuales (1 mar 2001), redibujadas en 8 bits, sin el nombre del fondo ni el sello del anexo | `listo` (`medios/tabla-mensual-2001.webp`, 18 KB) | Cita breve (documento publicado por la SEC) | <https://sec.gov/news/studies/2009/oig-509/exhibit-0137.pdf> |

Descartado: fotos de Madoff, de Markopolos, del edificio de la firma o de personas afectadas (delatan el final o son
fotos de agencia); la portada del informe OIG-509 (su título cuenta el desenlace).

## 5. Decisiones del autor

1. **Textos visibles:** título («87 MESES»), líneas de la intro, «qué sigue», los dos avisos de contenido, opciones de la
   apuesta, de los retos 4 y 5 y de la firma.
2. **Nombres ocultos hasta la revelación:** el fondo, Madoff y Markopolos no se nombran antes de la firma. ¿Se queda
   así? (El caso es muy conocido; quien lo reconozca igual tiene que contar.)
3. **Fuentes de la intro:** el resumen del OIG-509 ya salió de la ficha de la intro (revisión del 26 dic 2026). Queda el
   anexo 137, que es la fuente de las cifras y del material: nombra el fondo en su texto. ¿Se queda así?
4. **Celdas completadas:** cuatro celdas de la tabla se completaron con la propia tabla (marcadas con asterisco y
   explicadas en un desplegable). En la revisión del 26 dic 2026: el fondo y el S&P 500 de agosto de 1998 están en el texto
   de las mismas notas (03621); los niveles del índice de octubre de 1995 y enero de 1998 coinciden. Falta cotejar con la
   imagen del PDF.
5. **Cita breve del material:** confirmar que basta con la nota (las notas son del analista; la SEC las publicó como
   anexo de un informe oficial).
