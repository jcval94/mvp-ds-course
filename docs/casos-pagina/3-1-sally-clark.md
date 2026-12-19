# Caso 3.1 en la página · «El caso Sally Clark» (Chester, 1999)

**Estado:** construido el 17 dic 2026 como propuesta para el autor (sitio: `site/casos/3-1/`). Es el caso de «el costo
del error» de la clase 5 de `docs/ESTRUCTURA_GENERACION_1.md`, junto a 4.1 Semmelweis. Sigue `docs/CASO_EN_PAGINA.md` en
formato corto, como `docs/casos-pagina/2-4-shipman.md`. Lo privado (claves de los retos, rúbricas, plan docente y el
bloque de `casos/caso_3_1.py`) vive en `docs/casos-pagina/3-1-sally-clark-privado.md` de `agentic-ds-backen`. Aquí no hay
respuestas ni rúbricas.

- **Ficha:** `casos/staging/sally-clark.json` (estado `candidate`; falta la revisión independiente).
- **Cifras reales:** `casos/data/sally-clark/cifras.csv`, cifras sueltas con su fuente por fila: las del juicio según la
  sentencia de apelación de 2003, la del estudio que usó el experto (1 en 8,543; 1 en 1,303 en todas las familias), el
  riesgo de un hijo siguiente, el factor de los hermanos de Hill y dos cifras **ilustrativas** de Dawid (1 en 5 y 1 en
  15 millones), marcadas así en el CSV y avisadas en la página. No hay una tabla de datos: el caso trabaja con cifras.
- **Clase:** 5 (Módulo 3 «¿Azar o descubrimiento?»), caso de «el costo del error» junto a 4.1 Semmelweis.
- **Hábito:** `quien` (¿quién paga el error?). **Nivel:** 3. **Peldaño:** 4, una comparación justa (dos explicaciones
  raras, lado a lado), después de corregir la cuenta.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~25 min).
- **Prerrequisitos:** multiplicar y dividir con la calculadora 8 bits; pasar a millones; un porcentaje.
- **Objetivo observable:** ante una cifra rara que se presentó a un jurado, el alumno la reconstruye, ve qué cambia si la
  segunda muerte no es independiente de la primera, compara la explicación natural con la otra lado a lado, encarga una
  revisión al asistente, encuentra su error y firma cómo debería llegar la cifra al jurado y quién paga si está mal.
- **Herramienta (se usa antes de nombrarse):** la probabilidad de dos sucesos y cuándo se multiplica (independencia,
  probabilidad conjunta y condicional) y la comparación de dos explicaciones (razón de verosimilitud), con su trampa (la
  falacia del fiscal). Se nombra en la sección `explicaciones`, después del reto 3.
- **Supuestos:** aplicar el factor de Hill (medido contra el promedio) a una familia sin factores de riesgo es un supuesto
  de la cuenta, avisado en la página. Las respuestas de los retos no viajan escritas: la página las calcula de `datos.js`
  después de cada reto.

## 1. Cuidado con el tema (casos con víctimas)

Dos bebés murieron y su madre fue condenada y, años después, absuelta; murió en 2007. Aviso de contenido en la intro y al
abrir el expediente. Sin nombres de los bebés, sin fotos de la familia ni detalles de las muertes; la intro no muestra a
la familia (solo el edificio, transeúntes, el jurado y un experto genéricos). Los bebés se mencionan una vez en el caso,
en la revelación (sus edades). El nombre de Sally Clark aparece solo en la revelación. Sin sonido ni destello en la cifra
y sin opciones con humor. Matiz que el caso dice en voz alta: la condena se anuló sobre todo por evidencia médica que no
se reveló; la estadística habría sido otra razón.

## 2. Recorrido · «La cuenta del juicio»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Aviso. Noviembre de 1999: la cifra del experto, el estudio y el informe del asistente (cerrado) | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Como jurado, oíste «1 en 73 millones» | ¿Qué te dice esa cifra? Opción y razón |
| 3 | LA CUENTA DEL JUICIO (`cuenta`) | El estudio (1 en 1,303 en todas las familias; 1 en 8,543 sin factores de riesgo), la cuenta del experto y los nacimientos al año | **Reto 1** (★): cada cuántos años aparecería una familia así. Después, la rejilla de años y «una vez cada cien años» |
| 4 | LA SEGUNDA MUERTE (`segunda`) | La Royal Statistical Society sobre factores de familia; el estudio (hijo siguiente: 1 en 214 a 1 en 8,543) y Hill (10 a 22 veces) | **Reto 2** (★★): la cuenta con la segunda 10 veces más probable. Deslizador del factor con barras de escala fija (0 a 80 millones). La fricción: aun corregida, se ve aplastante |
| 5 | LAS DOS EXPLICACIONES (`explicaciones`) | Qué mide la cifra; las dos cifras de ejemplo de Dawid, lado a lado | **Reto 3** (★★★): de cada 100 familias con dos muertes, cuántas por causas naturales. Pantalla VS con dos deslizadores (también con 1 en 73 millones). Tarjeta que nombra la herramienta |
| 6 | EL INFORME DEL ASISTENTE (`asistente`) | Encargo del alumno; el informe (factor 22, 1 en 3.3 millones, «probabilidad de que fueran naturales») con sello BORRADOR; mesa de verificación (rehacer la multiplicación, de dónde sale el 388.3, buscar la otra explicación) | Escribe el encargo. **Reto 4** (★★, error plantado). Verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | Noviembre de 1999, consultado como estadístico | Qué recomienda, qué le diría al jurado, quién paga si la cifra está mal, certeza, lo que no sé, qué me haría cambiar |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. Línea del tiempo de 1999 a 2007; expediente verificado (lo que sí pasó, lo que dijo la corte, lo que dijo la estadística, después, lo que no se sabe, mitos); su apuesta y su firma | Comparar |
| 9 | TU PROPIA DECISION (`cierre`) | La taquería: la caja que faltó dos noches en el turno de la misma cajera | Mi decisión: qué número revisaría y quién paga si se equivoca |

**Criterio en una frase** (propuesta): «¿Quién paga el error? Antes de multiplicar, pregunta si los sucesos son
independientes; antes de concluir, compara con la otra explicación.»

**Biblioteca:** `labs/level-3/probabilidad-basica.html?concept=independence` (opcional, no cuenta). **Siguiente caso:** 4.1 (misma clase).

## 3. Intro (formato corto, 3 escenas, ~40 s)

1. Chester al anochecer (cielo tramado con luna, muralla y torres lejanas, casas a los lados, el tribunal de seis
   columnas con frontón y escalinata, farol con cono de luz, reja en primer plano); dos transeúntes de 6 cuadros cruzan
   la plaza (uno se detiene y queda en reposo) y la cámara se acerca al pórtico. Material real: la fachada del tribunal
   de Chester (geograph.org.uk, Dennis Turner, CC BY-SA 2.0), `candidato`.
2. La sala (transición `puerta`): paneles de madera, haz de luz desde la ventana alta con penumbra sobre el estrado, el
   jurado de doce en reposo y el experto de pie. Tocar su tarjeta: el marcador de HUD cae sin destello ni sonido y el
   odómetro cuenta hasta «1 EN 73 MILLONES».
3. Expediente «SIN RESOLVER»: el veredicto de 10 contra 2, que fue a prisión y que la cifra llegó a la prensa, y «¿Qué le
   preguntarías a ese número antes de creerle?».

Prueba de spoiler: no dice cómo se hizo la cuenta ni muestra el 1 en 8,543, no nombra herramientas
(`herramientasOcultas: 2`) ni dice que la condena se anuló.

## 4. Pendiente para el autor

- Aprobar los textos visibles (avisos, opciones de la apuesta, de la firma y del reto 4, criterio en una frase).
- Decidir si se nombra a Sally Clark en el título del caso en Mi avance y en `tiempos.json` (hoy, solo en la revelación).
- Bajar la foto del tribunal de Chester (geograph 1334374), convertirla a webp y marcarla `listo`.
- Generar la voz de la intro: `python scripts/tts_intros 3-1` (necesita `OPENAI_API_KEY`).
- Revisión independiente de la ficha antes de `verified`; cotejar la sentencia en BAILII.
