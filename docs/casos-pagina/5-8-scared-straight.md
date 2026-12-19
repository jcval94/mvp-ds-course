# Caso 5.8 en la página · «Scared Straight» (Nueva Jersey, 1978)

> **ID provisional.** Es el caso E15 de `docs/ESTRUCTURA_GENERACION_1.md` (clase 9, vie 19 mar 2027, Módulo 5 · ¿Funcionó?,
> «El sorteo que convenció al mundo»). El backend pide un ID «módulo.caso»; 5.8 es provisional hasta que el autor lo confirme.
> Si cambia, cambian la carpeta `site/casos/5-8/`, `id` en `escenas.js` y `caso-escenas.js`, y el caso del backend.

- **Papel:** caso de «el costo del error» de la clase 9, después del principal S06 Progresa. Formato corto: intro de 3 escenas
  (~40 s) y caso de ~25 min en la página.
- **Dónde:** página (fila aprobada en `docs/PAGINA_O_COLAB.md`: «tabla de resultados de pocos estudios»; comparar los programas
  con y sin grupo de control; en Colab no gana nada). No hay tramo de código.
- **Hábito principal:** `quien` (¿quién paga el error?). El principal de la clase (S06) entrena `comparar`; este caso parte de
  esa idea y la lleva al costo: cuando no se compara, el error lo pagan los jóvenes y quienes sufren los delitos, no quien decide.
- **Peldaño de la escalera:** 4, una comparación justa. La tasa de éxito de los que fueron (peldaño 2: mirar un conteo) falla; el
  grupo de control la corrige. No hay modelo.
- **Herramienta:** grupo de control (efecto del programa, asignación al azar); se nombra en `control` después de su reto.
- **Menores de edad:** sin rostros, sin nombres, sin testimonios, sin personas dibujadas en la intro, sin humor y sin opción
  irónica en los retos (`docs/GUIA_CASOS.md`). Aviso de contenido en la intro (`aviso`), en el `noscript` de las dos páginas y al
  abrir el expediente.
- **Ficha:** `casos/staging/scared-straight.json` (candidate). **Datos:** `casos/data/scared-straight/` (reales, agregados).

## 1. Datos: todo es real

- `estudios.csv`: el porcentaje de cada grupo con el resultado en el primer seguimiento de siete ensayos (Petrosino et al., 2013,
  Campbell Systematic Reviews 2013:5), con qué contó cada uno y su plazo. Michigan 1979 (JOLT) da promedios, no porcentajes.
- `nueva_jersey.csv`: 46 fueron (19 con delito nuevo, 19 sin antecedentes) y 35 no fueron (4 con delito nuevo, 21 sin
  antecedentes), de Finckenauer (1979), NCJ 58618.
- `costos_wsipp.csv`: daño esperado por participante según WSIPP (dólares de 2023), por quién lo paga. Solo en la revelación.
- Lo único inventado es el **orden de las tarjetas** de los expedientes (los registros son anónimos; solo se publicaron totales).
  La página lo dice en el expediente y en la leyenda de las tarjetas.
- `harness/tests/test_caso_pagina.py` (fragmento en el reporte del PR) comprueba que `datos.js` copie los tres CSV y que el
  caso no escriba las respuestas de los retos.

## 2. Recorrido · «¿Funciona el susto?»

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Aviso de contenido. «Imagina que es 1979»: el tribunal de menores de tu estado quiere copiar la visita. Expediente con cuatro piezas (la visita, 46 expedientes, un sobre cerrado con otros 35, el informe del asistente con sello BORRADOR). Aviso: datos reales | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | La pieza de la visita (los Lifers, 12 a 19 años, dos o tres horas, 3,257 al año según un informe de 1979, 80 a 90 % de éxito según sus promotores). Pregunta: ¿qué le hace la visita a la conducta de los jóvenes? Opciones: Los aleja mucho del delito: el susto funciona · Los aleja un poco: ayuda, pero menos de lo que dicen · No cambia nada: harían lo mismo sin la visita · Los acerca al delito: les va peor después del susto | Elegir y escribir su razón | Hipótesis y `hipotesis_razon` |
| 3 | LOS QUE FUERON (`fueron`) | 4 | 46 tarjetas cerradas (un joven cada una). Al abrirlas: azul con círculo, sin delito nuevo; roja con X, con delito nuevo. Botón para ordenarlas por resultado | **Reto 1** (★, número, con calculadora): qué porcentaje no tuvo delito nuevo. **Fricción:** suena a éxito; 19 de 46 no tenían antecedentes; ¿qué les habría pasado sin ir? | Sección, control `expedientes_fueron` y el intento |
| 4 | EL SOBRE CERRADO (`control`) | 5 | Los 35 que no fueron, mismas agencias, mismo plazo: otras 35 tarjetas | **Reto 2** (★★, número): cuántos puntos más alto es el porcentaje sin delito nuevo de los que no fueron. Después, barras lado a lado (escala fija de 0 a 100) y la tarjeta que nombra el grupo de control, el efecto del programa y la asignación al azar, con lo que no cuadra (el sorteo no fue puro en todas las agencias; los grupos difieren en antecedentes) | Sección, control `expedientes_no_fueron` y el intento |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | 5 | Encargo (qué quiero, con qué datos, cómo sabré que está bien, qué no debe hacer). Informe con sello BORRADOR: seis ensayos con lo que contó cada uno y una conclusión («resultados mixtos»). «Puede tener un error» (nunca dónde). Mesa: la nota de cada estudio y un conteo de la tabla | Escribir el encargo. **Reto 3** (★★, opción, error plantado, sin opción irónica). Escribir qué revisó y qué encontró | `encargo`, control `comprobacion`, el intento y `verificacion` |
| 6 | QUIEN PAGA EL ERROR (`quien`) | 3 | Quién decide y quién va. 100 cuadros: cuántos tendrían un delito nuevo de todos modos, cuántos de más y cuántos ninguno, si se repitiera Nueva Jersey («cuenta de servilleta») | **Reto 4** (★★, número): con 3,257 jóvenes al año, cuántos tendrían un delito nuevo de más. Después, la tarjeta «¿Quién paga el error?» | El intento |
| 7 | FIRMA TU RECOMENDACION (`firma`) | 3 | La pieza de la visita otra vez. Recomendación (Mandar a los jóvenes del estado a una visita como la de Rahway · Probarlo antes con un sorteo: unos van, otros no, y comparar · No mandar a nadie y buscar programas ya probados con un sorteo · Otra), frase para el tribunal, quién paga si me equivoco, certeza, lo que no sé, qué me haría cambiar | Firmar. Sin recomendación y sin frase no se firma | `firma` |
| 8 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta la firma. Finckenauer (18 abr 1979) y la audiencia del Congreso (4 jun 1979). La revisión de 2013: nueve ensayos, siete combinados, razón de momios 1.68 (1.20 a 2.36), 1.47 sin Nueva Jersey. Quién paga según WSIPP (tabla por quién lo carga). Expediente «SCARED STRAIGHT · VERIFICADO»: el Óscar y los 38 estados, 2011 y lo que se discute. Su apuesta y su firma | Mirar | Sección |
| 9 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: Don Juan y el video de clientes furiosos para meseros nuevos. Mi decisión, glosario y fuentes | Escribir contra quién compara un programa de su trabajo y quién pagaría el error | `mi_decision` y completo |

### Prueba de no repetición con la intro

La intro cuenta Rahway, los Lifers, las dos o tres horas, los más de 3,000 jóvenes al año, el Óscar, el «80 a 90 de cada 100»,
la audiencia del Congreso y los 38 estados. El caso usa esas cifras para trabajar (pieza de la visita, reto 4) pero no repite
ninguna línea; la apuesta, los expedientes, el grupo que no fue, el informe y la revelación no aparecen en la intro. La rejilla
de 100 de la intro (la tasa de éxito que anuncian) no se vuelve a animar: el caso usa tarjetas de expediente, barras y otra
rejilla estática de 100 con otra lectura (quién paga). La pregunta final de la intro («¿Cómo sabrías si funciona, y quién
pagaría si no?») no es una pregunta calificada del caso.

### Prueba de spoiler

La intro no nombra herramientas (`herramientasOcultas: 3`) ni muestra resultados: solo la tasa de éxito que reclamaban los
promotores. Las fuentes de la intro tienen títulos neutros (el informe de evaluación núm. 2, el análisis comparativo de 1979, la
ceremonia del Óscar y el registro de la audiencia); el libro de Finckenauer (1982), cuyo título adelanta el resultado, no se cita
en la intro. La portada de la audiencia dice que el Congreso revisó el programa, no qué se dijo. «Grupo de control», «efecto del
programa» y «asignación al azar» no aparecen antes de `control` (lo revisa `test_caso_pagina.py`).

## 3. Intro corta de 3 escenas

| # | Escena | Narración | Material real | Acción del alumno |
| --- | --- | --- | --- | --- |
| 1 | La prisión al atardecer | «Nueva Jersey, 1978. Un autobús con adolescentes llega a una prisión.» · «Adentro esperan presos con condenas largas: el grupo de los Lifers.» · «Dos o tres horas para asustarlos y que no vuelvan. Toca la reja.» | — | Tocar la reja: sube y sale luz de adentro |
| 2 | El televisor | «Para 1979 pasan por esa visita más de 3,000 jóvenes al año.» · «Un documental sobre la visita gana el Óscar en abril de 1979.» · «Sus promotores tienen un número de éxito. Toca la pantalla.» | — | Tocar la pantalla: una rejilla de 100 se enciende hasta 80 (lleno) y 90 (tenue), y el marcador dice 80-90 |
| 3 | El expediente | «En junio de 1979, el Congreso de Estados Unidos revisa el programa.» · «Unos 38 estados tienen o planean visitas parecidas.» · «¿Cómo sabrías si funciona, y quién pagaría si no?» | `audiencia-congreso-1979` (listo, dominio público, portada redibujada) | RESOLVER EL CASO |

Sin personas dibujadas (ni jóvenes ni presos): arquitectura, un autobús, luz, un televisor. Transiciones: iris sobre la reja a la
escena 2 (no hay una transición propia del caso en `motor.js`; ver dudas) y `titulo` al expediente.

## 4. Material real (`site/casos/5-8/medios.json`)

| id | tipo | Qué se muestra | Licencia | Estado |
| --- | --- | --- | --- | --- |
| `audiencia-congreso-1979` | documento | Portada de la audiencia «Oversight on Scared Straight» (4 jun 1979), redibujada en 8 bits con el texto del registro del catálogo | Dominio público (obra del Gobierno de EE. UU.) | listo |
| `informe-1979` | documento | Título, autor y fecha del informe de evaluación núm. 2 (Finckenauer, 1979), sin resumen ni tablas | Cita breve | candidato: recortarlo del escaneo de NCJRS |

Pendiente: una foto del lugar (la prisión desde fuera, sin personas) con licencia verificada en la página del archivo.

## 5. Dudas para el autor

1. Confirmar el ID 5.8 (es el E15 de la estructura).
2. La herramienta (grupo de control) ya apareció en 6.3 (clase 7) y la clase 9 la vuelve a trabajar con S06. Aquí se nombra como
   «grupo de control, efecto del programa y asignación al azar»; ¿prefieres otro nombre para que no se sienta repetido?
3. El reto 4 extrapola un solo estudio (cuenta de servilleta, dicho en pantalla). ¿Se queda o se cambia por una pregunta sin cifra?
4. La firma incluye «Probarlo antes con un sorteo»: abre la discusión sobre la ética de sortear a menores (tema de la clase).
5. Transición propia del caso para la escena 2 (por ejemplo, una reja que baja); hoy usa `iris`.
6. Voz de la intro: la genera el flujo «Voz de intros» al subir la rama.

## 6. Construcción y revisión

`node --check` de los `.js` nuevos; `python -m pytest -q harness/tests/test_caso_pagina.py` con las entradas del caso;
`python -m harness all` (validate, build y check en verde con una voz de prueba en una copia; el paso de humo con navegador no
corrió en el entorno de Claude). Recorrido simulado de las secciones y de las tres escenas en node sin errores ni NaN. Falta
revisar en pantalla a 390 × 844 con «Probar sin guardar».
