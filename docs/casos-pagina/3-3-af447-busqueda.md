# Caso 3.3 en la página · «La búsqueda del vuelo 447 de Air France» (2009-2011)

**Estado:** construido el 17 dic 2026 como propuesta para el autor (sitio: `site/casos/3-3/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo. Lo privado (claves de los retos, rúbricas, plan docente y el bloque de
`casos/caso_3_3.py`) vive en `docs/casos-pagina/3-3-af447-busqueda-privado.md` de `agentic-ds-backen`. Aquí no hay
respuestas ni rúbricas.

- **Ficha:** `casos/staging/af447-busqueda.json` (estado `candidate`: falta la revisión independiente de cifras).
- **Datos reconstruidos:** `casos/data/af447-busqueda/mapa.csv`, el mapa previo en 25 celdas rehecho con los parámetros
  publicados por Stone, Keller, Kratzke y Strumpfer (2014) y el informe de Metron al BEA (2011). Qué celdas cubrió cada
  búsqueda y la forma de la deriva son una simplificación propia; el caso lo avisa («Datos reconstruidos»). Procedencia,
  simplificaciones, hash y licencia en su `README.md`; `generar.py` lo reproduce.
- **Clase:** 6 (Módulo 3 «¿Azar o descubrimiento?», «Encontrar un avión en el fondo del mar»), caso principal.
- **Hábito:** `incertidumbre` (¿cuánto me puedo equivocar y cuánto cuesta?). **Nivel:** 3. **Peldaño:** 3, una regla
  simple (multiplicar y volver a repartir), aplicada a mano antes de delegarla; no hay modelo.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** porcentajes y la calculadora 8 bits; multiplicar probabilidades de cosas independientes (se repasa
  en el reto de las balizas).
- **Objetivo observable:** ante zonas buscadas sin éxito, el alumno descubre que tacharlas es suponer un detector
  perfecto, actualiza a mano unas celdas (multiplicar por 1 − Pd y volver a repartir), encuentra el error plantado en el mapa
  del asistente, ve cuánto cambia el mapa si las balizas fallaron y firma por dónde empezar en 2011.
- **Herramienta (se usa antes de nombrarse):** la actualización bayesiana (probabilidad previa, renormalizar, probabilidad
  posterior). Se nombra en la sección `nada`, después del reto 2.
- **Componente nuevo:** `cuadricula()` en `caso-escenas.js`: 5 x 5 botones reales (o imágenes con `aria-label` cuando no
  se tocan), foco móvil con flechas, Inicio y Fin, `aria-pressed`, sombreado en anil, número visible en cada celda,
  marcas A (escucha) y S (sonar), estrella en el último punto conocido y el círculo de 40 millas en SVG. Cabe en 390 px
  (cada celda mide un quinto del ancho, mínimo 44 px de alto). Solo `var(--tq-…)`.

## 1. Cuidado con el tema

Accidente aéreo real sin sobrevivientes. Aviso de contenido en la intro y al abrir el expediente; las 228 personas se
mencionan una sola vez en cada página; no se muestra el accidente, a las personas ni a sus familias: solo la búsqueda.
Ninguna opción con humor (regla de `docs/GUIA_CASOS.md`).

## 2. Recorrido · «¿Dónde buscar?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Julio de 2010: el BEA pide un mapa para 2011; aviso de datos reconstruidos | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | Cuatro búsquedas sin éxito | Elegir por dónde empezar en 2011 y por qué |
| 3 | EL MAPA DE PARTIDA (`mapa`) | La cuadrícula con las tres ideas (perilla por capa) | **Reto 1** (★): la probabilidad de las 9 celdas que cubrió la escucha |
| 4 | LO QUE NO SE ENCONTRO (`nada`) | Cuadrícula tocable: marcar las 9 celdas, tacharlas (fricción: el mapa ya no suma 100), la tarjeta «las balizas pueden fallar» | Multiplicar C3 por 0.23 a mano, sumar el mapa; **reto 2** (★★): C3 después de volver a repartir. Tarjeta que nombra la herramienta; ver antes y después |
| 5 | EL MAPA DEL ASISTENTE (`asistente`) | Encargo de cuatro partes; mapa del asistente para los dos sonares con su recomendación; mesa de verificación (sumar, revisar una celda, buscar «fuera») | **Reto 3** (★★, error plantado) |
| 6 | LAS DOS BALIZAS (`balizas`) | De dónde sale el 0.77 | **Reto 4** (★★★): al menos una de dos balizas independientes; tarjeta «el mismo golpe»; perilla balizas normales o fallaron; verificación con dos comprobaciones |
| 7 | FIRMA DONDE BUSCAR (`firma`) | Enero de 2011 | Decisión, por qué con un número del mapa, certeza, lo que no sé, qué me haría cambiar, cuánto me puedo equivocar |
| 8 | LO QUE PASO (`revelacion`) | Puerta: se abre con la firma. El hallazgo en el mapa, lo que no se oyó, el mapa de Metron, el costo, lo que no se sabe y mitos | Comparar su apuesta y su firma |
| 9 | LABORATORIO (`laboratorio`) | Tres perillas: detección de la escucha, del sonar y mapa de partida | Ver cuánto cambia el primer lugar para buscar |
| 10 | TU PROPIA DECISION (`cierre`) | La taquería: las llaves de Don Juan; **reto 5** (★) | Mi decisión: algo que buscó sin encontrarlo y cuánto bajarlo |

**Criterio en una frase** (propuesta): «¿Cuánto me puedo equivocar? Lo que buscaste y no encontraste baja esa zona, no la
borra: cuánto la baja depende de qué tan bien busca tu detector.»

**Biblioteca:** `labs/level-3/probabilidad-basica.html?concept=conditional-probability` (opcional, no cuenta; no hay un laboratorio de Bayes).

## 3. Intro (5 escenas, ~1 min)

El Atlántico de noche (tocar el último punto conocido: aparece el círculo de 40 millas) · la búsqueda en superficie
(tocar el barco: el reflector barre, día 6, primeras piezas al norte) · la escucha (tocar el hidrófono: 31 días, ninguna
señal) · los sonares (tocar el sonar: cuatro búsquedas, 6,300 km², ningún hallazgo) · expediente «SIN RESOLVER»: «¿Qué
sabes de un lugar donde ya buscaste y no encontraste nada?». Transiciones: agua, iris, mosaico y título. Prueba de
spoiler: no dice dónde estaba ni que las balizas fallaron, no nombra herramientas (`herramientasOcultas: 3`). Material
real: encabezado del informe de Metron al BEA como cita breve, `candidato` hasta bajar y recortar el PDF (k02).

## 4. Pendiente para el autor

- Aprobar los textos visibles (avisos, opciones de la apuesta, del reto 3 y de la firma, criterio en una frase).
- Generar la voz de la intro: `python scripts/tts_intros 3-3` (necesita `OPENAI_API_KEY`; sin ella el harness falla).
- Bajar y recortar el encabezado del informe de Metron (`medios/informe-metron.webp`) y marcarlo `listo`.
- Registrar el caso en los archivos compartidos (`site/alumno.js`, `site/tiempos.json`, `harness/tests/test_caso_pagina.py`,
  `docs/MAPA_CASOS_G1.md`): fragmentos en el reporte de construcción.
- Revisión visual a 390 x 844 con navegador (no se pudo hacer al construir: no había Chromium).
