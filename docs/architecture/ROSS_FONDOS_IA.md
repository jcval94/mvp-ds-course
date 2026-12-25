# Fondos artísticos generados para los ejes de Ross

Solicitud JC, 24 dic 15:57–16:02 CDMX: sustituir el fondo vectorial por
imágenes IA y compactarlas en un PR. Generación 19:44–19:46 CDMX, después
de que se restableció la cuota. Se generaron cuatro PNG por ImageGen:
tres hojas 2×2 y un fondo neutro. Se inspeccionó cada cuadrante, no se
utilizaron cuadros de Bob Ross ni imágenes de terceros, no se pidió
imitación de un artista. El contenido es decorativo, no una nueva
variable, clasificación, medición ni evidencia científica.

## Diseño

El mapa conserva los 381 registros, 12 componentes y su SHA-256
`e3b4ca98203a02a4be0c622b31a03e1d375a12e973f878ec5bd3df6bd3132aa5`.
Se utiliza el mismo `landscapeBlend` continuo: coeficientes con signo,
transformación cúbica, mismo umbral, mismas 4 máscaras difuminadas,
coordenadas y rutas inalteradas. Las cuatro ilustraciones representan
asociaciones con los polos, no predicen el estilo de cada cuadro. El
fondo predeterminado es **Óleos generados con IA**, con alternativa
**Ilustración vectorial** y modo sin ilustración. Si un WebP todavía se
está cargando o falla, aparece su vector correspondiente. Las imágenes
son locales estáticas; sin servicio externo ni modelo nuevo. Las marcas,
estrella, trazos, ejes, rótulos, tarjetas y controles quedan por encima
del fondo; la fuente/estado se muestra en un espacio reservado.

## Compresión y procedencia

El manifiesto público [manifest.json](../../site/visualizaciones/ejes/art/manifest.json)
contiene SHA-256, tamaño y dimensiones de cada hoja original, orden de
cuadrantes, recorte exacto, tamaño, calidad y hash de cada WebP, sin
información privada. Las hojas originales no se versionan por tamaño.
Se obtuvieron 13 fondos, 627×627 px los motivos y 640×640 el neutro,
WebP calidad 86, **832,444 bytes** (831 KB/0.79 MiB, 92.23% menos que los
10,707,749 bytes de hojas PNG). Cada tile está por debajo de 100,000 bytes,
máximo 84,942 bytes; presupuesto total 1,300,000 bytes. No se alteraron
los motivos; sólo se recortaron técnicamente las cuadrículas y redujo el
fondo neutro. El validador rechaza assets no permitidos, hashes diferentes,
archivos que no sean WebP o que excedan los límites.

Con las cuatro hojas fuente autorizadas y Pillow 13.0.0:

```sh
python scripts/prepare_ross_ai_landscapes.py board-1.png board-2.png board-3.png board-4.png --out /tmp/ross-art
```

El script verifica SHA de todas las hojas y de los 13 resultados antes
de escribir sus archivos; la reconstrucción se probó byte a byte.

### Prompts de generación (orden de cuadrantes arriba-izq., arriba-der., abajo-izq., abajo-der.)

1. "Create a precise square 2 by 2 contact sheet of FOUR original cinematic atmospheric oil landscape paintings as seamless edge-to-edge square quadrants. EXACTLY equal quadrants, no gutters, borders, trim, frames, text, collage overlap, or signatures; each quadrant fills 50% of width and height, each is a standalone cohesive painting. Upper left: dark evergreen pine forest and layered mist, tree silhouettes dominating. Upper right: monumental rugged alpine mountain with distant peaks and alpine light, clearly mountain. Lower left: calm reflecting inland lake bounded by hills, mirror-like freshwater, not ocean. Lower right: open ocean with rolling waves and spray along horizon, not a lake. Cohesive original concept art collection, sophisticated visible light impasto brushwork, atmospheric perspective, natural muted deep teal, indigo, olive, and warm amber accents, low contrast soft dreamy midtones so white chart scatter dots can sit over them. Strong visual motif read from tiny thumbnail. Independent artworks made for a data visualization background; do not reproduce existing paintings or imitate a named artist. Strict four-tile 2x2 geometry."
2. "Create a square EXACT 2-by-2 sheet of FOUR separate original cinematic oil landscape paintings intended as four independently cut square textures. Each scene exactly one-quarter of canvas, equal sizes and straight center split, no margins, text, signature, border, or overlap. Top left: tall white waterfall visibly cascading down black rocky cliff, mist. Top right: a winding freshwater river seen threading through an open evergreen valley, clear S-shaped water leading into distance (not a lake). Bottom left: deep winter snow covered foreground meadows and trees, snowy atmospheric cold light, snow is primary. Bottom right: dramatic layered clouds in an immense sky, far low hazy horizon, cloud shapes dominate. Cohesive premium original landscape concept art, rich but not excessive impasto, natural deep desaturated teal and muted amber light, cinematic muted color, clear motif silhouettes with soft misty shapes and low contrast allowing bright scatter points over them. No named artist imitation, no copying any original artwork."
3. "Square 2x2 grid of FOUR ORIGINAL cinematic atmospheric oil landscapes, strictly equal independently-tiled quadrants, no borders, gutters, signatures, text, margins, collage overlap. TOP LEFT: secluded rustic timber cabin, clearly visible constructed architecture near a shaded meadow and pines. TOP RIGHT: field of blooming wildflowers close-up and soft distant hills, petals distinct. BOTTOM LEFT: dramatic rocky boulder field and rugged stones as primary subject, tactile stone and moss; not a tall mountain. BOTTOM RIGHT: visible warm orange sun disk over a gently silhouetted landscape with muted atmospheric dawn, sun disk clearly distinguishable (not moon). Match one cohesive high-end hand-painted landscape concept art collection: deep desaturated teal-blue haze, weathered ochre, warm amber, textured subtle brush marks, gentle low contrast backgrounds for white points in an interactive data scatterplot. Not copies of real paintings; original artworks and no named artist imitation. Strict 2x2 equal tile geometry."
4. "A single original square cinematic oil-painted atmospheric landscape texture for the neutral center of a PCA scatter plot. Gentle distant layers of mist, soft blue-green and weathered teal gradients, subtle brush marks, quiet hazy warm amber light but no recognizable objects or distinct landscape motif: no visible sun or moon, no trees, mountains, rivers, rocks, buildings or flowers. Low contrast, darker mids, dreamy restrained color so bright data points read clearly. Match a sophisticated cohesive oil landscape background collection, original artwork, no text or borders."

Prompts permiten rehacer la intención visual, no garantizan los mismos
píxeles de una nueva generación; la reproducción exacta usa las hojas
originales y el manifiesto. Sin gastos de API por visitante.

### QA visual

Se inspeccionó captura real del mapa a 390 y 1440 px en plano inicial,
durante viaje 12D y al terminar PC3×PC4: motivos correctamente mezclados,
sin saltos de los puntos ni leyendas ilegibles; el retorno conserva las
coordenadas originales. Comparación vectorial accesible con un selector.
El fondo oscuro se aplica con opacidad 0.60, preservando contraste del
scatter blanco y eje ámbar. Las imágenes son decorativas para lector de
pantalla. La prueba del navegador cubre carga, 13 WebP locales, cambio
de estilo, retorno, ausencia de peticiones externas, y falta simulada
de un archivo (respaldo vectorial por motivo, sin bloquear la gráfica).
