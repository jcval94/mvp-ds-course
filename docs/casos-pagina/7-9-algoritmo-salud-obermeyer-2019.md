# Caso 7.9 en la página · «La lista de ayuda extra» (Estados Unidos, estudio de 2019)

**Estado:** propuesta de diseño del 19 dic 2026 para el autor. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato
corto, como `docs/casos-pagina/13-3-covid-excel-inglaterra-2020.md`. Lo privado (claves de los retos, rúbricas, cifras
resueltas, plan docente y el bloque de `casos/caso_7_9.py`) vive en
`docs/casos-pagina/7-9-algoritmo-salud-obermeyer-2019-privado.md` de `agentic-ds-backen`. Aquí no hay respuestas ni
rúbricas.

- **Id:** 7.9 es provisional; corresponde a **E23 «El algoritmo que confundía gasto con necesidad»** del temario.
- **Ficha:** `casos/staging/algoritmo-salud-obermeyer-2019.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos:** `casos/data/algoritmo-salud-obermeyer-2019/`. **Sintéticos:** promedios y conteos que calculó el curso sobre
  la copia sintética que publicaron los autores (`data/data_new.csv` del repositorio `labsysmed/dissecting-bias` de
  GitLab), con los mismos cortes de su código. El repositorio no declara licencia: no se redistribuye el CSV, solo
  agregados (decisión pendiente del autor). La página lo avisa al abrir el expediente y en cada tabla. Las cifras del
  artículo de *Science* se citan como tales.
- **Clase:** 14 (Módulo 7 «Predecir sin engañarte», sáb 10 abr 2027), caso de «el costo del error» junto a 8.1 El árbol
  del dolor de pecho. Nivel 6.
- **Hábito:** `mide` (¿qué mide realmente este número?). **Peldaño:** 2, mirar los datos (una gráfica con dos vistas y
  un conteo por grupo); el caso no entrena un modelo: revisa qué predice uno que ya existe.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~25 min).
- **Prerrequisitos:** leer una tabla y una gráfica de puntos; sumar y restar con la calculadora; saber qué es un
  promedio.
- **Objetivo observable:** ante un puntaje que decide a quién se atiende, el alumno compara por grupo lo que el puntaje
  predice y lo que de verdad importa, dice qué predice el puntaje, cuenta a quién deja fuera, encarga una revisión al
  asistente con criterios de verificación, encuentra el error de su comparación y firma qué haría con el puntaje.
- **Herramienta (se usa antes de nombrarse):** cambiar lo que se pone junto al puntaje y comparar los dos grupos en
  cada vista. Al final de la sección `grafica`, después del reto 3, se nombra: **etiqueta proxy** (o variable
  sustituta) y **sesgo de la etiqueta**. Es el tema «Etiqueta proxy» de la clase 14.
- **Relación con 8.1 (misma clase):** 8.1 arma a mano una regla de tres preguntas como línea base de un modelo; 7.9 no
  arma ni entrena nada: pregunta qué predice un puntaje que ya se usa. No repite su actividad.

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 3 | 5 | 4 | 4 | 3 | 5 | 25 min |

Dat 3 y no más: los datos del hospital son privados; los autores publicaron una copia sintética, sin licencia declarada.
Sol 5: artículo revisado por pares, replicado por el fabricante y con el código de los autores público (incluida su
propia corrección de 2022).

Prueba del caso: (1) la respuesta obvia es que el puntaje es justo porque no usa la raza, acierta igual en los dos
grupos y los pacientes negros están sobrerrepresentados en la lista; (2) el giro se descubre cambiando lo que se mira en
la gráfica (gasto contra enfermedades crónicas) y comparando la lista con quienes más la necesitan; (3) la solución cabe
en una frase («pregunta qué predice el puntaje y compáralo, grupo por grupo, con lo que de verdad quieres atender») y
cambia qué se le pide predecir al puntaje.

## 1. Cuidado con el tema (daño a pacientes por raza)

- **Aviso** en la ficha de la intro y al entrar al caso: trata de un daño a pacientes negros en la atención médica de
  Estados Unidos; hablamos de grupos, no de personas con nombre; no es consejo médico.
- Sin pacientes en pantalla: la intro muestra un hospital, una coordinadora del programa y expedientes; el caso, gráficas
  y tablas. Sin fotos.
- Sin humor ni opción irónica en ningún reto (`docs/GUIA_CASOS.md`). El daño se dice una vez, sin dramatizar, en la
  revelación.
- Mitos que se evitan en pantalla: «el algoritmo usaba la raza», «el algoritmo predecía mal», «si están
  sobrerrepresentados no hay sesgo», «gastan menos porque están más sanos» y «la cifra correcta era 46.5 %».

## 2. La intro (3 escenas, ~40 s)

| Escena | Plano, gesto y sorpresa | Líneas | Participación |
| --- | --- | --- | --- |
| 1. El hospital | Portada «2013 A 2015 / ESTADOS UNIDOS»; el encabezado redibujado del artículo de *Science* (cita breve) al centro; la cámara baja al hospital al anochecer, las ventanas se encienden, una coordinadora con su tabla camina (6 cuadros, sombra, reposo) hacia el anexo PROGRAMA; seis expedientes con su percentil avanzan y los de 97 o más cruzan la puerta iluminada; farol con cono escalonado | Un hospital grande de Estados Unidos. Miles de pacientes cada año. · Un algoritmo le da a cada paciente un puntaje de riesgo. · Los de puntaje más alto entran solos a un programa de ayuda extra. | Mirar |
| 2. Mismo puntaje | Transición `iris`. Oficina con foco y penumbra; pizarrón «PUNTAJE: PERCENTIL 97» con dos marcos de HUD, BLANCOS y NEGROS | Dos grupos de pacientes con el mismo puntaje: el percentil 97. · Abre los dos expedientes. | Tocar cada expediente: golpe con anticipación y odómetro hasta 3.8 y 4.8 enfermedades crónicas |
| 3. El expediente del costo | Transición `titulo`; `Comun.final` con sello SIN RESOLVER y lupa | Según la industria, algoritmos así califican a unos 200 millones al año. · Y en la lista de ayuda extra faltaban pacientes que la necesitaban. · ¿Qué le preguntarías a un puntaje antes de confiar en él? | Botón RESOLVER EL CASO |

`herramientasOcultas: 2`. **Qué sigue:** «Abres el expediente aquí mismo, sin cambiar de página.» · «Apuestas qué
revisarías primero en el puntaje.» · «Firmas qué harías con el puntaje antes de saber qué pasó.»

**Prueba de spoiler:** la intro no dice qué predice el puntaje ni por qué los dos expedientes no cuadran, y no nombra
herramientas. El encabezado del artículo dice «sesgo racial», lo mismo que el aviso; no dice de dónde sale. La pregunta
final es más suave que la del reto 3 («¿qué predice en realidad el puntaje?»).

## 3. Recorrido · «La lista de ayuda extra»

Hábito `mide` · Nivel 6 · ~25 min · datos sintéticos avisados, con cifras reales del artículo. Ocho secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 2 | Aviso de contenido. El hospital, el puntaje y el programa (percentil 97 al 100 entra solo; 55 en adelante, a su médico). «¿Qué es un percentil?» y «¿Qué es una enfermedad crónica activa?». Expediente con tres piezas (la gráfica, la lista cerrada, la revisión del asistente con sello BORRADOR). Aviso de datos sintéticos | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | El puntaje no usa la raza; el comité pide una sola revisión antes de seguir usándolo | Elegir y escribir su razón; sello «APUESTA ANOTADA» | Hipótesis y `hipotesis_razon` |
| 3 | LA GRAFICA DEL PUNTAJE (`grafica`) | 8 | Gráfica de puntos de los diez grupos de puntaje (deciles), pacientes negros (círculo, comal, línea continua) y blancos (cuadro, anil, línea punteada), escala fija por vista, con su tabla. Abre en GASTO DEL AÑO; tocar un grupo lo lee. Después del reto 1 aparece el botón ENFERMEDADES CRONICAS | **Reto 1** (★, número): en cuántos grupos se gastó más en los pacientes negros. **Fricción** («si fuera injusto, ¿no se notaría aquí?») y cambio de vista. **Reto 2** (★, número): en cuántos grupos tienen más enfermedades crónicas. **Reto 3** (★★, opción): qué predice en realidad el puntaje. Después aparece la tarjeta que nombra lo que hicieron | Sección, cada cambio de vista (control `mirar`) y los intentos |
| 4 | A QUIEN DEJA FUERA (`lista`) | 4 | Quiénes entran solos (registros y enfermedades crónicas en promedio por grupo). Barras de pacientes negros bajo la línea por número de enfermedades crónicas (escala fija de 0 a 2,000). Calculadora | **Reto 4** (★★, número): cuántos registros de pacientes negros quedaron bajo la línea con más enfermedades crónicas que el promedio de los pacientes blancos que sí entraron | Sección y el intento |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 5 | El encargo en cuatro campos. Al enviarlo cae la revisión del asistente con sello BORRADOR: cuatro hallazgos con cifras correctas y la conclusión «no hay sesgo en su contra». Mesa de verificación con tres comprobaciones (contar en toda la base, contar los que entran solos, dar los lugares por enfermedades) y libreta | Escribir el encargo; comprobar; **reto 5** (★★, opción, error plantado); dos comprobaciones | `encargo`, cada comprobación (control `comprobacion`), el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 2 | Qué hacer con el puntaje: seguir y revisar que acierte el gasto por grupo · cambiar lo que predice por una medida de salud y revisarla por grupo · quitarlo y que decida cada médico · otra. Frase para el comité, certeza, lo que no sé, qué me haría cambiar y qué revisaría por grupo | Firmar | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta firmar. Lo que encontró el estudio (Science, 2019): la etiqueta era el gasto, calibrado entre grupos ($5,147 y $4,995), $1,801 menos con las mismas enfermedades, 26.3 % más enfermedades en el percentil 97, la simulación de 17.7 a 46.5 de cada 100 y la corrección de los autores a 59 (2022), la réplica del fabricante y la etiqueta nueva (84 % menos), los 200 millones. Barras 17.7 · 46.5 · 59 (escala fija de 0 a 100). Tarjeta «EL PUNTAJE DE SALUD · VERIFICADO» y su apuesta y su firma | Leer y comparar con su firma | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: Don Juan premia a sus clientes «más fieles» ordenando por lo que gastaron. Mi decisión, glosario y fuentes | Escribir qué mide su número, qué quería medir y a quién deja fuera; sello «CASO 7.9 RESUELTO» | `mi_decision` y completo |

**El criterio en una frase:** «¿Qué mide realmente este número? Antes de usar un puntaje para decidir, pregunta qué
predice y compáralo, grupo por grupo, con lo que de verdad quieres atender.»

**Biblioteca:** sin enlace (la biblioteca de los niveles 6 y 7 no tiene todavía un laboratorio de etiquetas).

### Detalle de piezas (lo que la página muestra; sin claves)

**Opciones de la apuesta:** Que el puntaje no use la raza ni otros datos que la delaten · Que el puntaje acierte igual
de bien en pacientes negros y blancos · Que lo que predice el puntaje sea lo que el programa quiere atender · Que el
programa tenga lugar para todos los pacientes que señala.

**Gráfica** (copia sintética, deciles del puntaje):

| Grupo | Gasto, negros | Gasto, blancos | Enf. crónicas, negros | Enf. crónicas, blancos |
| ---: | ---: | ---: | ---: | ---: |
| 1 | $1,598 | $2,403 | 0.26 | 0.13 |
| 2 | $4,870 | $3,306 | 0.54 | 0.26 |
| 3 | $3,688 | $3,478 | 0.77 | 0.41 |
| 4 | $3,357 | $4,339 | 1.08 | 0.60 |
| 5 | $4,728 | $5,126 | 1.47 | 0.82 |
| 6 | $5,704 | $5,869 | 1.76 | 1.12 |
| 7 | $7,058 | $7,213 | 1.83 | 1.39 |
| 8 | $8,853 | $9,063 | 2.54 | 1.80 |
| 9 | $10,330 | $11,570 | 3.46 | 2.42 |
| 10 | $32,485 | $23,178 | 5.36 | 3.87 |

**Opciones del reto 3:** Cuánto se gastará en atender al paciente el año siguiente · Cuántas enfermedades crónicas
tendrá el paciente el año siguiente · Qué tan probable es que el paciente muera el año siguiente · Qué tanto cumplirá
el paciente con sus citas el año siguiente.

**Lista** (copia sintética): entran solos 1,950 registros (percentil 97 o más, como en el código de los autores); 359 de
pacientes negros (6.29 enfermedades crónicas en promedio) y 1,591 de blancos (4.92). Bajo la línea, pacientes negros por
número de enfermedades crónicas: 1,748 · 1,282 · 830 · 514 · 313 · 219 · 124 · 73 · 45 · 27 · 48 (de 0 a «10 o más»).

**Revisión del asistente:** el puntaje no usa la raza; el gasto no muestra un patrón por grupo; 359 de 1,950 que entran
solos (18.4 de cada 100); 5,582 de 48,784 en la base (11.4 de cada 100); conclusión: no hay sesgo en su contra. La mesa:
toda la base (cuadra), los que entran (cuadra) y los mismos lugares por enfermedades (456, 23.4 de cada 100). Dónde está
el error y por qué viven solo en el documento privado del backend.

**Opciones del reto 5** (la correcta no se marca aquí): Comparó contra toda la base: debía comparar contra quienes más
necesitan la ayuda · Contó mal la lista: de los 1,950 registros que entran solos, no son 359 de pacientes negros ·
Dividió al revés: 359 entre 1,950 no da 18.4 de cada 100, sino otra cifra distinta · No tiene ningún error: si el
puntaje no usa la raza, la lista no puede dejar fuera a nadie.

**Prueba de que los retos no se regalan:** el botón de ENFERMEDADES aparece después del reto 1; ninguna pieza cuenta los
grupos por el alumno; las barras de la lista dan los conteos por número de enfermedades, no la suma que pide el reto 4.
El error del asistente no se anuncia: sus cuatro cifras son correctas y dos comprobaciones de la mesa las confirman.

### Prueba de no repetición con la intro

- La intro muestra el encabezado del artículo, el hospital, los expedientes que cruzan la puerta y dos marcos con 3.8 y
  4.8 enfermedades crónicas en el percentil 97 (cifras del artículo). El caso no vuelve a mostrar el encabezado ni a
  animar contadores: trabaja con la copia sintética en una gráfica de diez grupos, una tabla y barras.
- La intro no dice qué predice el puntaje ni cuántos pacientes faltaban; el caso lo construye por partes y la revelación
  da las cifras del artículo (26.3 %, 17.7, 46.5, 59).
- La intro cierra con «¿Qué le preguntarías a un puntaje antes de confiar en él?»; el caso abre con la apuesta «¿Cuál
  harías primero?», que pide elegir una revisión concreta, y el reto 3 pregunta qué predice.
- Ninguna línea de `escenas.js` se repite en `caso-escenas.js` (el harness lo revisa).

### Registro en la base (mismo contrato que 1.1)

Ids de secciones y retos, en orden: `preparacion`, `apuesta`, `grafica` (control `mirar`, `reto_grupos_gasto`,
`reto_grupos_enfermedades`, `reto_que_predice`), `lista` (`reto_fuera_mas_enfermos`), `asistente` (`encargo`, control
`comprobacion`, `reto_error_asistente`, `verificacion`), `firma`, `revelacion`, `cierre` (`mi_decision`). Versión
`pagina-1.0`. Las claves, tolerancias y explicaciones viven en `casos/caso_7_9.py` del backend.

## 4. Material real

| Medio | Estado | Licencia | Fuente |
| --- | --- | --- | --- |
| Encabezado del artículo de *Science* (25 oct 2019), redibujado en 8 bits sin logo ni resumen | `listo` (`medios/encabezado-science-2019.webp`, 63 KB) | Cita breve | <https://doi.org/10.1126/science.aax2342> |

## 5. Decisiones del autor

1. **Textos visibles:** título de la intro y del caso («LA LISTA DE AYUDA EXTRA»), líneas de la intro, «qué sigue»,
   opciones de la apuesta, de los retos 3 y 5 y de la firma.
2. **Datos sintéticos sin licencia declarada:** el caso publica solo agregados calculados por el curso. ¿Basta, o se pide
   permiso por escrito a los autores?
3. **Título en Mi avance:** propuesta «La lista de ayuda extra: ¿qué mide el puntaje?» (no adelanta el gasto).
4. **Id:** 7.9 es provisional para E23.
5. **Transición propia del caso:** usa `iris` y `titulo`; si se quiere una transición ligada al caso (por ejemplo, una
   puerta que se ilumina), va en `motor.js`, que es compartido.
