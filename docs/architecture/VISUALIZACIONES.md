# Galería de visualizaciones (propuesta · 24 dic 2026)

Entrada `site/visualizaciones/`, accesible desde «Cómo aprenderás». No modifica
cuentas, niveles, precios, pagos, catálogo de cursos ni deployment. Usa el
portal estático, sus tokens y una ruta relativa válida en ambos hostings.
La primera demo fue sintética, con 12 pares numéricos inventados. El episodio real se incorpora en el segundo corte bajo una autorización de publicación estrictamente exploratoria. No contiene obras ni notas de revisión privadas.

## Contrato de publicación

- `catalog.json` versión 1: registro estable por pieza, episodio, pregunta,
  concepto, título, renderer, archivo numérico pequeño, hash, procedencia,
  licencia, revisión, límites y aprobación. La demo usa CC0 y aprobación nula.
- `data/<id>.json`: exclusivamente puntos de coordenadas finitas, ID y etiqueta.
  El renderer `pca-rotation-v1` explica un plano de dos variables centradas:
  calcula la matriz de covarianza 2×2 y la dirección que maximiza
  la varianza proyectada. Los puntos permanecen fijos; gira el par ortogonal.
  El botón PCA redondea al grado más cercano (control de 1°).
- Para una investigación real, preparar fuera del repo público un paquete
  derivado con permiso de publicación explícito de JC para **esos bytes y
  revisión científica concreta**, licencia y fuente versionada. Validar
  si la geometría del renderer representa el resultado fielmente; no confundir
  giro en un plano ya proyectado con PCA repetido en el espacio original.
- Solo después incorporar `kind: episode` con `source.url` de un archivo GitHub
  público fijado por commit de 40 caracteres, licencia admitida,
  `approval: {status: PUBLICATION_APPROVED, date, research_commit, data_sha256,
  evidence}` (enlace público a decisión explícita). No copiar material privado,
  referencias de acceso privado, archivos provisionales no autorizados o datos no licenciados.
  La evidencia es comprobada por el revisor humano antes de añadir cada pieza:
  el guardia valida estructura, coincidencia exacta de SHA y fecha, NO
  autentica al aprobador ni certifica la licencia. Una fusión técnica no aprueba
  datos. Si no hay evidencia pública transferible, no incluirlos.
- `harness/gallery.py` verifica también que no haya archivos sueltos, enlaces
  simbólicos, IDs repetidos, coordenadas no finitas, licencias desconocidas,
  rutas fuera del directorio o hashes distintos. Se ejecuta en validate y build.
  El frontend filtra estados no aptos y trata vacío/error sin inventar resultados.
- Cada visualización nueva requiere pruebas del renderer, revisión científica
  y editorial y un PR separado. No copiar figuras del atlas ni usar capturas
  de una app privada como sustituto de datos verificables.

## Comprobación

```sh
python -m pip install -r harness/requirements.txt
python -m playwright install chromium
npm install --prefix harness/a11y --no-save --no-package-lock --ignore-scripts axe-core@4.10.3
python -m pytest -q harness/tests/test_gallery.py harness/tests/test_gallery_browser.py
python -m harness all
python -m pytest -q harness/tests
python -m http.server 8000 --directory dist
```

Abrir `http://localhost:8000/visualizaciones/`. Revisar en 390 y 1440 px:
PCA aumenta varianza, puntos inmóviles, extremos distintos, flechas del
teclado, tabla y límites, estado vacío y errores, rutas relativas. No requiere
red externa ni APIs durante la interacción. El PR propone textos y ubicación;
la aprobación y merge del autor disparan el deployment normal. No hay adquisición de multimedia. Los resultados exploratorios se publican solamente bajo la autorización delimitada registrada en el segundo corte.

## Bitácora de validación

- Primera corrida CI 51609033630: la fábrica rechazó el enlace relativo a tokens
  desde la ruta anidada. Se ajustó la resolución a la fuente real que el build
  monta en site/design, sin omitir comprobaciones. Regresión positiva y negativa
  (archivo inexistente debe seguir fallando). Validación de contenido: 236
  conceptos, 454 ejercicios, 708 prompts y 4 datasets.
- Entorno local: inicialmente faltaba axe-core; se instaló el pin existente y
  las dos pruebas de accesibilidad previamente fallidas pasaron al repetirlas.
  No se modificaron tolerancias ni reglas de accesibilidad.

## Segundo corte: Ross exploratorio, 24 dic 2026

El autor autorizó explícitamente publicar el paquete numérico exacto
[en este registro](https://github.com/jcval94/mvp-ds-course/pull/135#issuecomment-8038610236),
**no** la aprobación científica del episodio. La galería prioriza la pieza real
en `/visualizaciones/cinema/`; la demo pedagógica permanece como segunda opción.
El contenido científico sigue `MEASURED_PENDING_REVIEW`. No se modifica
DataCollectionMov ni se concede autorización de guion.

- Fuente T25/T29: revisión `2287920b8f5978a2d0221bf88dc354cd2ef44156`.
  Reproducción del adaptador T29 coteja 16 variantes y 30 comparaciones de T25;
  conserva solo `familias_estandarizado_381` y dos componentes. 381 fichas,
  122 posiciones únicas, PC1 20.913036%, PC2 15.931961%.
  Paquete SHA-256 `4983984d58b89967bd19fb62e416de0195d1b41952575d8ff9b554f9f123c5f2`.
  El guardia compara geometría y proporción de varianza, así como revisión y
  hash aprobados. El cliente también verifica SHA-256 antes de cargar.
- Escenas (12 s, reproducción voluntaria): iluminar temporadas en posición
  fija → rotar PC2 a PC1 → mostrar ambos extremos con proyecciones → exploración.
  El encuadre cinematográfico es una cámara, no un nuevo ajuste; las
  coordenadas de las estrellas no cambian. Variante comparada: barrido
  decorativo (rechazado por no comunicar información). Estática accesible,
  pausa, reinicio, selección de escena y movimiento reducido. No autoplay.
- Seleccionar un punto abre su ficha y lista las que coinciden. Cambiar el
  ángulo conserva ID seleccionado y enlace externo; muestra proyección y empates.
  Ambos polos empatan con tres fichas adicionales, no son campeones únicos.
- Índice visual: unión exacta temporada/episodio contra el CSV de jwilber
  fijado en `f8741b2ba36d7b7a6e3fc87cb757ea73c9da6e1f`. 381/381 referencias
  al catálogo TwoInchBrush; 361 coinciden también por título normalizado,
  20 tienen título distinto y se advierten. No se comprobó disponibilidad
  individual, no se descarga ni embebe ninguna obra ni se presume su licencia.
  Enlace externo solo por acción del visitante; ningún acceso de red a las
  imágenes durante exploración. Derechos de obras no incluidos.
- No se guardan comentarios ni calificaciones en la galería pública; se
  conserva la revisión privada existente. Sin cambios a sesión, permisos
  académicos, curso, pagos, ni deployment.
- Pruebas: `python -m pytest -q harness/tests/test_gallery*.py` (guardias,
  interacción 390/1440 y ambos prefijos, selección, coincidencias, rotación,
  pausa, reinicio, estados de error, bloqueos de fuente externa).

### Reproducción de las referencias visuales

Obtener únicamente el CSV de metadatos fijado en el campo `source` de
`cinema/links.json` (sha256 `8e9171c246a7638f5e51d0ae3722a2a7ff89f00b51e8e2f8e45384a8fad559cd`).
Cruzar `S%02dE%02d` de `season,episode` con cada ID del paquete;
normalizar títulos con NFKD, minúsculas y eliminar caracteres fuera de
`[a-z0-9]`; registrar `id_title` si coinciden y `id_only_title_differs`
si no. Conservar `img_src` como URL externa sin descargarla. No copiar
imágenes ni afirmar que una referencia tenga permiso de reutilización.

## Tercer corte: PCm vs PCn, rotación de puntos y visor local

[Autorización de JC, 10:28 CDMX](https://github.com/jcval94/mvp-ds-course/pull/136#issuecomment-8039486243)
para la extensión exploratoria numérica: SHA-256
`e3b4ca98203a02a4be0c622b31a03e1d375a12e973f878ec5bd3df6bd3132aa5`.
Conserva el paquete PC1/PC2 previamente aprobado; no es aprobación científica
del episodio, T19 ni permiso de las obras.

- `/visualizaciones/ejes/`: PCm vs PCn para los 66 pares distintos (y orden
  intercambiable). Ejes fijos, giro de coordenadas `x'=x cos θ + y sin θ`,
  `y'=-x sin θ + y cos θ`. Varianza del eje horizontal
  `r_m cos² θ+r_n sin² θ`; varianza total capturada por el plano
  `r_m+r_n`. Escala común 12 PC; opción explícita de enfocar el plano.
  La función de rotación conserva distancias en el plano.
- Al cambiar de componentes se interpola solamente la representación visual.
  Se etiqueta la transición, no se presenta como otra observación. La ficha,
  imagen local y referencia externa conservan el mismo ID. Pausa y reanuda;
  movimiento reducido salta al resultado final sin animación.
- Reproducir `research/visualization/pca/review.py` de DataCollectionMov T29.
  Seleccionar la variante `familias_estandarizado_381`, conservar orden de
  IDs del paquete `ross-pca.json`, exportar los 12 scores por ficha y los
  12 pesos/ratios con el mismo signo del origen. Se comprobó coincidencia
  exacta de las primeras dos columnas, ortogonalidad, centrado y varianza.
  No se entrenó un nuevo análisis ni cambiaron las decisiones de T25.
- La fuente de imágenes [TwoInchBrush](https://twoinchbrush.com/terms-of-service)
  se reserva los derechos de republicación y no autoriza framing. No se
  incrustan obras del sitio. El visor permite vincular una imagen que el
  visitante tiene derecho a usar a una ficha mediante File/Blob URL local:
  no se transmite al servidor ni se conserva al salir, se revoca al quitarla.
  La licencia de las imágenes de terceros se debe obtener por separado.
- La extensión valida roster, datos y dos componentes contra base autorizada;
  los scores están centrados y ortogonales y sus varianzas corresponden al
  espectro. El cliente verifica ambas huellas antes de cargar. Se añade prueba
  de rechazo sin aprobación, PC1 alterado y scores inconsistentes.

## Cuarto corte: paisaje interpretativo de los ejes

La visualización de PCm × PCn tiene un fondo original de 12 escenas vectoriales
(bosque, montaña, nieve, mar, lago, río, cascada, flores, estructuras, nubes,
rocas y sol) y un paisaje neutral. El degradado difumina los dos polos del eje
seleccionado sin cubrir los puntos. Por defecto los cuatro polos en X, con máscaras triangulares difuminadas
y sin líneas de frontera; se puede aislar el horizontal, el vertical o apagar. Para el PC1 original, bosque y montañas/nieve
quedan a la izquierda, mar a la derecha; al rotar 180° se invierten.

- Cada dirección usa los pesos firmados de los 12 motivos ya incluidos en el
  paquete autorizado: horizontal `w_m cos θ + w_n sin θ`, vertical
  `-w_m sin θ + w_n cos θ`. No hay un nuevo ajuste ni se cambian datos, escalas,
  coordenadas, selección, referencias, visor local ni autorización científica.
- Se elige el motivo con mayor peso absoluto **del signo de cada polo**;
  se muestran hasta tres pesos del mismo signo cuando tienen magnitud de al
  menos 0.15 y 55% del máximo del polo. Si ninguno pasa 0.15, fondo neutral.
  El umbral es una regla gráfica, no significancia estadística. Las ilustraciones
  son metáforas originales de motivos, no obras de Ross, ni inferencias sobre
  contenido de cada episodio, ni fronteras de clasificación.
- Las máscaras SVG son locales, no capturas ni imágenes recuperadas de terceros.
  No hay servicios, licencias externas, generadores de pago ni nuevos datos.
- Rúbrica animar-hallazgos: claridad 2/2, fidelidad 2/2, móvil 2/2 sujeto a prueba,
  aporte narrativo 2/2. Se descarta un collage fijo (fidelidad 0/2).
  El fondo cambia con los pesos de la dirección, no añade movimiento autónomo.
- Pruebas de pesos firmados en los 132 pares ordenados y ocho ángulos, máscaras,
  inversión, neutralidad, opción apagada, coordenadas invariantes y red local.

### Revisión de JC: cuatro polos en X (24 dic 12:14 CDMX)

Para cualquier par de los 12 componentes, se muestran a la vez los motivos
de ambos signos de cada dirección: izquierda, derecha, abajo y arriba. Las
máscaras triangulares tienen un borde de desenfoque SVG de 25 px en el
espacio de visualización de 440 × 420; no delimitan tipos de cuadro. La
ilustración superior/inferior se encuadra en su motivo, sin alterar máscara
ni coordenadas. Los modos de un eje y sin arte permanecen disponibles.
En PC1 × PC2: bosque, mar, lago y río, respectivamente. Con 90° los polos
se permutan según las mismas fórmulas. Se prueban los cuatro polos,
modos, rotación y retorno a las coordenadas exactas.

## Quinto corte: viaje ortonormal entre planos interpretables

JC solicita nombrar las direcciones por su interpretación, y cambiar de
PCm × PCn a PCa × PCb apreciando el giro en distintas dimensiones. Los nombres
se derivan de los motivos de mayor peso firmado (hasta dos si el segundo
alcanza 80% del primero; polo tenue sin magnitud >= 0.15); el ID PC se conserva
como referencia secundaria. Los selectores eligen dos destinos antes de pulsar
Viajar. En PC1 × PC2, bosque ↔ mar y lago ↔ río.

- Se conserva íntegro el paquete numérico aprobado (381 × 12). Sea S la
  matriz de scores, cada fotograma proyecta S sobre dos vectores unitarios
  ortogonales u, v de longitud 12: x=S·u, y=S·v. No hay interpolación de
  coordenadas ni un nuevo ajuste. Los vectores rotan mediante dos rotaciones
  planas ortogonales: primero alinear u preservando el marco y luego alinear
  v en el complemento de u. Para planos de rotación disjuntos las dos rotaciones
  conmutan y se hacen simultáneamente; para antípodas se usa un vector
  perpendicular reproducible. Los extremos son la base exacta de destino.
- La varianza visible es sum(r_i (u_i² + v_i²)); horizontal sum(r_i u_i²).
  La escala común usa la norma completa de los 12 scores, una cota de toda
  proyección ortonormal. Viajar restablece esa escala si se estaba enfocando
  el plano. El giro 2D se conserva como acción separada. La proyección puede
  cambiar distancias; solo un giro dentro del mismo plano las conserva.
- En cada fotograma, los pesos de motivos son w·u y w·v; un fondo por polo
  combina escenas originales con pesos visuales (max(signo * peso - .15,0))³
  normalizados más un pequeño fondo neutral, no probabilidades ni clasificación.
  Nombres, leyendas e imágenes usan el mismo marco actual. El recorrido del
  cuadro elegido es la curva de sus proyecciones calculadas, no una recta
  interpolada. Pausa, continuación, movimiento reducido, selección e imagen
  local siguen disponibles; datos y arte original no cambian.
- Se verifica ortogonalidad/normas en 132 × 132 pares ordenados de origen y
  destino, cinco puntos intermedios por par (87,120 marcos), extremos exactos,
  antípodas, proyección en vivo de 381 fichas, actualización de los polos y
  composición visual. Título humano, IDs científicos secundarios.

## Sexto corte: Explorar (24 dic, solicitud de JC)

En la interfaz del mapa 12D sólo hay una acción de giro, **Explorar**.
Un recorrido circular determinista de 66 pares no ordenados, generado por
emparejamientos round-robin, cubre todos los pares sin repetir antes de
regresar al primero. Cada destino tiene dos PCs distintos de los dos de
origen, incluso al cerrar el circuito, de modo que ambas direcciones giran
simultáneamente. La rotación puramente 2D y los selectores desaparecen de la
interfaz; la matemática anterior se conserva y sigue probándose.

La pintura elegida conserva ID e imagen aportada localmente. Su rastro de
hasta tres viajes permanece visible en reposo y también con movimiento
reducido: cada segmento es la proyección del mismo vector de scores sobre
la base ortonormal calculada en 33 instantes, no una recta entre extremos.
El segmento reciente es luminoso y los anteriores son punteados. Al
cambiar la pintura se recalcula el rastro histórico para esa pintura.
El fondo sigue las mismas direcciones firmadas durante cada fotograma.
No se cambian los datos ni se adquieren o publican cuadros.

## Séptimo corte: leyendas de polos con geometría estable

JC pidió que las leyendas no provoquen saltos mientras cambian los motivos
dominantes. Cada polo tiene una tarjeta con encabezado y tres filas
reservadas; los nombres y pesos cambian, pero el tamaño de la tarjeta no.
Se reserva también el alto de los nombres de las direcciones, cifras y
barra de avance mientras el mapa gira. La opción vertical/horizontal
mantiene sus dos tarjetas, y apagar el arte oculta su leyenda como antes.
No se modifica el cálculo, los datos, la rotación ni el rastro.

### Mapa Ross como protagonista (25 dic 2026)

A petición de JC, se conserva la dirección artística y se reorganiza la
experiencia para que el plano se vea completo **antes de desplazarse**.
La cabecera se compacta; Explorar, regreso a PC1 × PC2 y progreso quedan
juntos inmediatamente encima del SVG. Selector de pintura, carga de imagen
propia y detalles se trasladan debajo; en escritorio se conserva la ficha
de la pintura/vecino a la derecha. En móvil la ficha precede a las leyendas
y opciones técnicas. Después de una carga correcta o «Ver ficha en el mapa»
el foco y la vista regresan al mapa, sin otra confirmación. Cancelar y errores
siguen devolviendo el foco al archivo.

El SVG conserva el viewBox 440 × 420, proporciones, datos y geometría de
proyección: no se estiran coordenadas. Se reserva altura para el progreso y
el pie variable para que la animación no mueva el lienzo ni las tarjetas.
Medición de navegador (Chromium local, capturas de 25 dic, antes/después):

| Ventana | Inicio del mapa antes → después (px desde arriba) | Dibujo después | Scroll durante viaje |
|---|---:|---:|---:|
| 320 × 640 | 1232 → 192 | 290 × 277 | 0 |
| 390 × 844 | 1130 → 194 | 360 × 344 | 0 |
| 1440 × 900 | 967 → 195 | 718 × 685 | 0 |

A 1440 px la altura del dibujo crece de 535 a 685 px (+28%). El mapa completo
y ambos botones quedan visibles al abrir el sitio y durante el viaje en los
tres tamaños. Se comprueban los límites del viewport, proporción, reinicio,
381 fichas, rastro, ancho sin desbordamiento, carga y vuelta al foco. No
cambia la inferencia, el PCA, la privacidad, las imágenes, permisos ni la
calificación científica. Las pruebas móviles son viewports Chromium, no
dispositivos físicos.
