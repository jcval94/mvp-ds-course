# Caso 5.9 en la página · «Las cartas del fisco británico» (2011)

**Estado:** construido el 19 dic 2026 como propuesta para el autor (sitio: `site/casos/5-9/`). **ID provisional:** es el
caso S09 del temario (`docs/ESTRUCTURA_GENERACION_1.md`, clase 10); la base pide un id «módulo.caso» y se usa 5.9 hasta que
el autor confirme el definitivo. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato completo, como
`docs/casos-pagina/6-3-salario-minimo-nj-1992.md`. Lo privado (claves de los retos, rúbricas, plan docente y el bloque de
`casos/caso_5_9.py`) vive en `docs/casos-pagina/5-9-hmrc-cartas-2011-privado.md` de `agentic-ds-backen`. Aquí no hay
respuestas ni rúbricas.

- **Ficha:** `casos/staging/hmrc-cartas-2011.json` (estado `candidate`; falta la revisión independiente).
- **Datos:** `casos/data/hmrc-cartas-2011/grupos.csv`: cartas por versión, frases originales, edad, sexo y deuda (tabla 1)
  y los efectos a 23, 48 y 70 días (tabla 4) de Hallsworth, List, Metcalfe y Vlaev (Journal of Public Economics 148, 2017),
  más una columna **reconstruida** con los pagadores de cada carta (el artículo no la publica; ver el README de los datos).
  `cifras.csv` trae las cifras sueltas con su fuente. La página avisa la reconstrucción donde aparece (sección «Los pagos»)
  y avisa que los sorteos de «la misma carta dos veces» son una simulación del navegador. Los números de la taquería son
  inventados y la página lo dice.
- **Clase:** 10 (Módulo 5 «¿Funcionó?», «A/B: el botón, la carta y la paciencia»), caso principal.
- **Hábito:** `simple` (¿alcanza con algo simple?). **Nivel:** 9. **Peldaño:** 4, una comparación justa: un sorteo, una
  carta de siempre para comparar y una resta con su margen de azar. El caso muestra que el ajuste por edad, sexo y deuda (peldaño 5)
  cambia una cifra pero no la decisión.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** dividir y restar porcentajes con la calculadora 8 bits; la idea de sorteo de la clase 9 (Progresa).
- **Objetivo observable:** ante seis versiones de una carta repartidas por sorteo, el alumno divide entre las cartas
  enviadas, resta contra la carta de siempre, mide con una prueba A/A cuánto separa el azar a dos montones iguales, encuentra
  el error del informe del asistente y corrige su cifra de personas, revisa con la tabla de edad, sexo y deuda
  que los montones se parecen, decide si un modelo cambia la carta que conviene mandar y firma su recomendación.
- **Herramienta (se usa antes de nombrarse):** prueba A/B con grupo de control, prueba A/A y error estándar. Se nombra en la
  sección `azar`, después del reto 2. Laboratorio enlazado: `labs/level-9/ab-testing.html`.
- **Trabajo con IA (nivel 9; módulo: «verificar con los conteos de asignación y una prueba A/A»):** encargo al asistente,
  mesa de verificación con cuatro comprobaciones (conteos de cartas por montón, tasas propias, de dónde sale la cifra de
  personas, la recomendación) y un error plantado (cuál es, solo en el documento privado).
- **Sin cambios en el motor:** las barras con escala fija y el sorteo de la prueba A/A son del caso (`barrasTasa()`,
  `sortear()` y `puntos()` en `caso-escenas.js`).

## 1. Cuidado con el tema

Sin víctimas. Cobrar impuestos puede sonar a castigo: el caso no discute si el impuesto es justo ni toma partido; pregunta
qué carta conviene mandar y cómo saberlo. El reto del informe lleva una opción con humor de oficina sobre la confianza ciega
en el asistente. El papel del alumno (analista de cobranza del fisco en septiembre de 2011) es inventado y la página lo dice.

## 2. Recorrido · «¿Qué carta mandarías?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Septiembre de 2011: tres piezas (las seis cartas, los pagos, el informe del asistente con sello BORRADOR); quiénes recibieron la carta y qué es el NHS; aviso de datos publicados | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Las cinco frases traducidas, en una tabla | Elegir la carta que más hará pagar (o «ninguna») y por qué |
| 3 | LOS PAGOS (`pagos`) | Cartas enviadas y pagadores a 23 días (≈, reconstruidos, con aviso); barras de 0 a 50 % con escala fija | Dividir montón por montón (botones); **reto 1** (★): cuántos puntos le ganó la carta C a la de siempre. Tarjeta de fricción: «¿ganaron todas?» |
| 4 | LA MISMA CARTA DOS VECES (`azar`) | Simulación avisada: dos montones con la misma carta; cada sorteo es un punto; líneas con lo que se apartó cada carta | Sortear 1 y 100 veces con montones de 17,000, 1,000 y 100; **reto 2** (★★). Tarjeta que nombra la herramienta y enlaza el laboratorio |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | Encargo en cuatro partes; el informe (tabla correcta, cifra de personas y recomendación de un modelo); mesa de verificación | Escribir el encargo; comprobar; **reto 3** (★★, error plantado); **reto 4** (★★): corregir la cifra de personas |
| 6 | CON O SIN MODELO (`simple`) | Edad, sexo y deuda de cada montón; la diferencia sin ajustar (la del alumno) y la ajustada por edad, sexo y deuda que publicó el artículo | **Reto 5** (★★★): si el ajuste cambia la carta que conviene. Tarjeta «Alcanza con lo simple». Verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | La recomendación para agosto de 2012 | Recomendación, número en una frase, certeza, lo que no sé, qué me haría cambiar, qué compararía el año siguiente |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. Las frases originales; la ventaja de la C a 23, 48 y 70 días; quiénes lo hicieron; ganancia contra pérdida; la prueba de 2012; el número de 15 puntos que circuló; lo que no se sabe; mitos | Comparar su apuesta y su firma |
| 9 | TU PROPIA DECISION (`cierre`) | La taquería: dos recordatorios por WhatsApp a 100 clientes cada uno (números inventados); **reto 6** (★) | Mi decisión: el cambio, contra qué lo compara y cuántas personas necesita |

**Criterio en una frase** (propuesta): «¿Alcanza con algo simple? Antes de pedir un modelo, prueba el cambio más barato
contra la versión de siempre, repartido por sorteo, y mira si la diferencia es más grande que lo que mueve el azar.»

**Siguiente caso:** 5.6 Optimizely (`../5-6/`, pendiente de confirmar la carpeta).

## 3. Intro (5 escenas, ~1 min)

Una oficina del fisco de noche (tocar la pila de expedientes: 101,471 personas) · una calle de casas iguales al amanecer
(tocar el buzón: las cartas salen a cada puerta) · cien personitas con la carta de siempre (pulsar CONTAR: casi 36 de cada
100 pagan en 23 días) · la máquina del sorteo (tocarla: seis montones casi iguales) · expediente «SIN RESOLVER»: «¿Qué
carta mandarías el agosto siguiente, y cómo lo sabrías?». Prueba de spoiler: no muestra las frases ni dice cuál funcionó,
cuánto, ni cómo se comparan los montones; no nombra las herramientas (`herramientasOcultas: 2`); las fuentes de la ficha
cortan el título del artículo después de «tax collector». Material real: el encabezado del artículo de 2017 redibujado
(cita breve, `listo`), con el subtítulo y el resumen tapados porque nombran el método y el resultado; la foto de las
oficinas del fisco en Nottingham (Geograph, CC BY-SA 2.0) queda como candidata.

## 4. Pendiente para el autor

- Confirmar el id definitivo (hoy 5.9, provisional) y la carpeta del siguiente caso (5.6 Optimizely).
- Aprobar los textos visibles (título «Seis cartas», líneas de la intro, `despues`, papel inventado, opciones de la apuesta,
  de los retos 2, 3 (con su opción irónica), 5 y 6 y de la firma, criterio en una frase).
- Decidir si se acepta la columna reconstruida de pagadores (alternativa: mostrar solo la tasa de la carta de siempre y las
  diferencias publicadas, y que el alumno no divida).
- Material real: bajar la foto de Geograph y marcarla `listo`.
- Generar la voz de la intro con el flujo «Voz de intros» (sin ella, `python -m harness all` falla en `voz`).
