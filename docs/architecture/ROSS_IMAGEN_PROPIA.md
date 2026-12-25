# Ubicar automáticamente tu imagen en el universo de Bob Ross

**Estado inicial (16:29):** prueba técnica, no disponible al público entonces. Ver beta al final. Solicitud JC 24 dic
16:28–16:29 CDMX: el participante sólo elige su archivo; la detección y proyección
ocurren automáticamente, sin confirmar etiquetas.

## Contrato

1. Procesamiento preferentemente local. Nunca subir la imagen en silencio ni usar
   una clave de API en el navegador. Sin modelo de pago ni cambio de infraestructura
   sin autorización de JC.
2. Un clasificador multietiqueta debe estimar los 12 indicadores de la misma
   taxonomía fijada por [T25 B](https://github.com/jcval94/DataCollectionMov/blob/2287920b8f5978a2d0221bf88dc354cd2ef44156/discovery_labs/episodes/bob-ross/research/t25/pca.py): árboles, cascadas, estructuras, flores, lagos, mar, montañas,
   nieve, nubes, ríos, rocas y sol. No confundir una etiqueta con un pixel,
   parentesco artístico, autoría o calidad de pintura.
3. Transformar exactamente igual que la variante autorizada:
   media y desviación poblacional de cada variable binaria a partir de las
   381 fichas originales, y los 12 pesos PCA congelados. Se verificaron
   4,572 coordenadas, error máximo 1.42e-14, sin reentrenar ni cambiar datos.
   Para estimaciones fraccionarias es necesario calibrar las probabilidades;
   una similitud o score bruto no se trata como probabilidad.
4. Proyectar la nueva estrella en el plano activo, seguirla por la misma
   ruta ortonormal, mostrar sus 5 vecinos de menor distancia en 12D.
   Mantenerla separada de las 381 observaciones del catálogo y etiquetar
   "Estimación automática". Si falla la visión o no hay suficiente señal,
   informar que no se pudo ubicar sin inventar una posición.

`site/visualizaciones/ejes/visitor-projection.js` implementa el contrato numérico y la lista de vecinos,
y la prueba matemática verifica reconstrucción completa, centro, rango de
indicadores, vecino con distancia cero, y rechazo de datos adulterados.
En el primer PR no se cargaba en la página pública; la beta siguiente reutiliza exactamente esa función.

## Experimento inicial: elegir modelo pequeño y sin costo por inferencia

Prueba preliminar de 12 ilustraciones vectoriales de los motivos que ya
existen en el repo, más una neutral. Cada escena tiene un motivo principal
conocido y puede contener motivos secundarios. Métrica top-1 y top-3;
NO estima todavía precisión/recall multilabel de pintura real.

| Candidato | Modelo completo cuantizado | Top-1 | Top-3 | Umbral binario sin calibrar | Estado |
|---|---:|---:|---:|---|---|
| TinyCLIP 8M (MIT) | 24.3 MB | 2/12 | 5/12 | no útil | descartar esta configuración |
| SigLIP base (Apache 2.0) | 210 MB | 8/12 | 12/12 | 0/12 al corte 0.5 | candidato para calibrar, no producción |

Modelos: [TinyCLIP ONNX, revisión fijada](https://huggingface.co/onnx-community/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX/tree/9463a9c508a344c837ffefe9d724f3827bf2dc79)
y [SigLIP ONNX](https://huggingface.co/onnx-community/siglip-base-patch16-224-ONNX/tree/9f0328bdd0eb4f62d0f6c10625f43d882b32102b).
Ambos se ejecutaron en CPU x86_64, no se midió dispositivo móvil.
TinyCLIP ~0.05 s/imagen tras primera inferencia; SigLIP ~0.4–0.6 s
en ese equipo. No son cifras en Android. SigLIP completo es demasiado
pesado para descarga transparente; se estudiará extraer la torre de visión y
precomputar vectores de referencia textuales, o una opción de servicio
con privacidad, cuotas y autorización explícita.

`scripts/ross_vision_probe.py` declara dependencias, revisión, SHA-256 y
prompts. Los pesos no se versionan. Las pruebas son ejecutables offline
tras obtener los archivos; el script nunca envía imágenes. Para reproducir
las 12 ilustraciones, renderiza cada grupo `ls-scene-<motivo>` del SVG
`site/visualizaciones/ejes/landscapes.svg` en su viewBox 440x420 y guarda
en PNG con el nombre del motivo, incluyendo neutral.

## Criterio de entrega

- Evaluar con pinturas/ilustraciones con permiso explícito o dominio público,
  etiquetadas separadamente de la calibración; no sólo un ejemplo por clase.
- Comparar capacidad multietiqueta y errores de coordenadas, no sólo top-k.
  Estimar precisión por motivo, macro F1, falsos positivos y abstenciones.
  No asumir que reconocer el motivo principal detecta todos los motivos.
- Asegurar que la imagen queda local, pruebas de fallos, parámetros fijados,
  carga de modelo bajo demanda y duración medida en móvil. No agregar ningún
  costo por visitante no acotado. Si la arquitectura local no satisface
  calidad y peso, presentar alternativa y pedir aprobación antes de usar
  servicio externo o publicar endpoint.
- Mantener intacto el paquete exploratorio numérico y la revisión científica.
  La beta se entrega separadamente, con limitaciones visibles y evidencia de precisión y rendimiento en el navegador de escritorio.

### Segunda prueba: arte de dominio público, no obras de Bob Ross

12 obras recuperadas del [Met Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access),
mediante su API oficial, metadatos `isPublicDomain=true`. El manifiesto
[`ross-vision-met-probe.json`](ross-vision-met-probe.json) guarda IDs, enlaces,
SHA-256 de cada imagen, resultados y revisión visual; no almacena imágenes.
El término de búsqueda está visiblemente presente en 11/12; en el cuadro
de atardecer el disco solar no se distingue, así que no se cuenta como
ejemplo positivo confirmado.

| Candidato | Top-1 (término de búsqueda) | Top-3 | Top-1 en 11 verificados | Top-3 en 11 verificados |
|---|---:|---:|---:|---:|
| TinyCLIP | 4/12 | 8/12 | 4/11 | 8/11 |
| SigLIP | 7/12 | 11/12 | 7/11 | 10/11 |

SigLIP reconoce cascada, estructura, flores, lago, mar, nieve y nubes como
primera etiqueta, pero confunde montaña con nieve y pasa por alto árboles
en el paisaje con nubes. El umbral 0.5 no activó ningún motivo en los 12
casos; no es razonable usar directamente ese score. No se ha calibrado
ningún clasificador multi-etiqueta, por lo que no se publica una ubicación
aparentemente exacta basada en estos scores. Siguiente: separar un conjunto
de calibración y uno de prueba con etiquetas múltiples reales, comparar contra
la prevalencia de las 381 fichas, y medir la desviación en el espacio original.

Una variante de SigLIP con imagen completa y cuatro recortes superpuestos
(máximo de score por motivo) dio 4/12 top-1, 11/12 top-3; no mejora el
orden principal y eleva tiempo de inferencia a ~0.7–1.1 s en CPU.
Disponible como `--crops` en el script. No se selecciona para producción.

Una alternativa si fallan las pruebas locales es un modelo de visión por
instrucciones accesible vía [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/),
con [asignación gratuita de 10,000 neurons diarios](https://developers.cloudflare.com/workers-ai/platform/pricing/).
No se ha verificado el plan de la cuenta ni la disponibilidad efectiva del
modelo; requeriría autorización para configurar servidor, tratamiento de
imágenes con aviso visible y límites duros para que la exposición pública
no implique una factura inesperada. No se ha usado ni cobrado ninguna API.

## Beta solicitada el 24 dic, 18:05 CDMX

El visitante elige **un archivo**, sin confirmar etiquetas. Se calcula una
estrella independiente con los 12 indicadores binarios estimados, se proyecta
en el plano activo y se conserva su rastro y sus cinco vecinos en 12D. Si no
hay motivos detectados, no se inventa ninguna posición. Las fichas originales,
pesos, escalas y estatus científico no cambian. El modelo no prueba similitud
artística ni autoría.

Modelo: [SigLIP base de Google (Apache-2.0)](https://huggingface.co/google/siglip-base-patch16-224),
[conversión ONNX de Xenova, revisión fija](https://huggingface.co/Xenova/siglip-base-patch16-224/tree/4649052661e53c7000355844105f8a1792088239).
Usamos sólo la torre de visión cuantizada con los vectores previamente
calculados de los prompts textuales. El runtime ONNX Runtime Web 1.22.0 (MIT)
usa WASM en un worker, un hilo, sin claves ni servicio de inferencia. Los dos archivos JS/MJS pequeños se versionan junto con la licencia MIT y sus hashes se validan en CI. El binario WASM remoto y los pesos se comprueban contra SHA-256 antes de ejecutarlos. La página no realiza esas peticiones hasta la selección del
archivo; al hacerlas se descargan exclusivamente activos públicos (GET,
sin credenciales ni referrer), nunca se envían píxeles ni nombres de archivos.
El archivo y el tensor quedan en la memoria del dispositivo, y se elimina
su URL local al sustituirlo, retirarlo o salir de la página.

### Evidencia preliminar de clasificación

Se revisaron 30 pinturas adicionales de Met Open Access y 13 ilustraciones
originales del repositorio, con etiquetas múltiples visibles, usadas para
calibración. El diagnóstico posterior utiliza las otras 12 pinturas del Met
(no se usaron para elegir los parámetros). No constituye evaluación externa
ciega, porque esas pinturas habían servido en el diagnóstico top-k anterior.

- F1 micro 0.72 (precisión 0.71, recall 0.73); F1 macro 0.696 sobre motivos
  con positivos en el diagnóstico.
- Árboles 7/8, cascadas 1/1, estructuras 4/5, flores 1/1, lagos 1/1,
  montañas 2/4, nieve 2/2, nubes 4/7, ríos 3/3, rocas 2/3. Mar: 0/2 y
  6 falsos positivos para ríos; no hay sol visible confirmado en el
  diagnóstico. Los resultados son estimaciones, **no producción científica**.
- Los parámetros usan umbrales por motivo y tres contrastes de similitud
  textual; la selección de contraste se realiza con leave-one-out en la
  calibración. No se interpretan como probabilidades. Los pocos casos
  positivos por clase y una sola revisión visual impiden concluir que el
  clasificador generalice. Se mantiene expresamente la etiqueta beta y se
  excluye el punto si no hay indicadores activados.
- Manifiesto de imágenes, SHA, etiquetas y predicciones:
  [ross-vision-beta-eval.json](ross-vision-beta-eval.json). Las imágenes de
  dominio público se recuperan únicamente para reproducir pruebas; no se
  incorporan ni se solicitan en el sitio.

Distancia promedio en 12D al vector etiquetado: 2.94 frente a 3.79 de proyectar la prevalencia del catálogo; RMSE de coordenadas 0.939 frente a 1.192. Este diagnóstico pequeño favorece la estimación frente al centro, pero no prueba precisión para pinturas nuevas.

El tamaño inicial de la descarga puede ser importante en móvil; no se exige
descargar la IA al navegar. Ningún gasto por inferencia. La prueba física en
Android sigue siendo necesaria antes de promover esta función fuera de beta.

### Prueba real de ejecución web

Chromium headless, viewport de 390 px, arte de dominio público y las dos
descargas binarias espejadas localmente con exactamente sus SHA-256. La ruta,
el worker, la decodificación del archivo, WASM, inferencia, proyección, estrella,
cinco vecinos, regreso a PC1 × PC2 y retirada se ejecutaron de verdad: 381 puntos
originales antes y después. No hubo solicitudes externas antes de seleccionar
archivo ni subida de imagen. Las dos URL públicas de descarga devolvieron 200
con CORS para el origen oficial (solicitudes GET, no se usó una API de visión).
La latencia medida en el equipo de prueba fue ~2.7 s la primera imagen con
activos locales y ~0.9–1.4 s por imagen posterior. La descarga por Internet y
la RAM/velocidad real de Android **no están incluidas** en estos tiempos.

En las 12 imágenes, Chromium ubicó automáticamente 11/12, se abstuvo en el
mar sin motivos confiables. Etiquetas de navegador: F1 micro 0.72, macro 0.70,
9/12 conjuntos exactamente iguales a Python (diferencias de interpolación
de imagen o aritmética); media de distancia 12D 2.99, RMSE 0.965, frente a
3.79/1.192 del centro. Los resultados de cada imagen están en
[ross-vision-browser-eval.json](ross-vision-browser-eval.json). El navegador
acierta 3/4 montañas y 3/3 rocas, pero sigue sin detectar mar (0/2) y produce
5 falsos positivos para ríos. Se recomienda mejorar esas clases antes de
quitar la etiqueta beta. Las pruebas CI verifican el flujo con un worker de
respuestas fijas para ser offline; no sustituyen la prueba anterior.

Se preservó el archivo JS oficial tal cual; el módulo MJS vendorizado sólo
normaliza espacios al final de línea del original SHA-256
`30dd851d9c00622940500f71ddd2ff8820c5cb65270816080175b958705385a8`.
La elección de SigLIP q8 conserva el mejor F1 macro frente a los experimentos
q4 (micro 0.75, macro 0.647) y TinyCLIP con ridge (micro 0.589, macro 0.551).
Se descartó cargar un módulo MJS por URL blob: colgaba la inicialización en
Chromium. El módulo local resuelve el problema sin abrir permisos ni exponer
datos del visitante.

Para regenerar umbrales y pesos:
`python scripts/ross_vision_beta.py --cache /tmp/ross-beta --out /tmp/visitor-model.json`.
No se sobrescribe el archivo publicado automáticamente: comparar la salida,
métricas y fuentes antes de cualquier sustitución.

## Recalibración focalizada v2: separar mar de agua dulce (24 dic, 19:30)

Solicitud JC: mejorar la detección antes de probar cuadros conocidos. Se
conserva la torre de visión q8 (mismo modelo, bytes, SHA y latencia esperada)
y **sólo cambia el cabezal de mar**. Ninguna ficha, componente PCA ni
clasificación de los otros 11 motivos cambia. No es un reconocimiento de
identidad: véase [el benchmark de referencias](ROSS_RECONOCIMIENTO_REFERENCIAS.md).

Se incorporaron 46 obras PD de Met Open Access (22 calibración, 24 diagnóstico),
revisadas visualmente; no contienen obras de Bob Ross. Se congelaron los
IDs antes de ajustar, junto con las 30 obras reales de calibración previas;
no se ajustó con las 12 obras de diagnóstico previas ni las 24 nuevas.
Se probaron contrastes de texto específicos y regresión ridge regularizada
en el embedding visual. Se escogieron métodos con evaluación leave-one-out
sólo sobre calibración. El candidato con los tres cabezales mejoró el conjunto
previo pero **no** el macro F1 de agua en las 24 nuevas (0.701 → 0.700);
en particular, bajó recall de ríos de 5/6 a 2/6. No se despliega ese candidato.

Se congeló después un candidato conservador que modifica **únicamente**
mar (contraste explícito de embeddings textuales de océano frente a lago/río).
SHA-256 de configuración anterior:
`97ae6fe3b8473f231aae603e5cd9e9b5878644826f792c817ba63beca42e73d8`.
SHA-256 candidato:
`8f5ac89b502f99c8d0b59af12723ae13a19e8cc3311c1be9c4128054531fb5a6`.

| Diagnóstico Python | Mar TP/positivos antes → después | FP mar antes → después | RMSE 12D antes → después |
| --- | ---: | ---: | ---: |
| 12 previas | 0/2 → 2/2 | 0 → 0 | 0.939 → 0.843 |
| 24 nuevas (selección de candidato conservador) | 4/7 → 7/7 | 0 → 1 | 0.939 → 0.892 |
| **20 confirmación de IDs no vistos**, después de congelar el candidato | **2/8 → 6/8** | **0 → 1** | **1.184 → 1.117** |

Confirmación nueva: F1 mar 0.40 → 0.80; macro F1 agua 0.537 → 0.670;
micro global 0.547 → 0.595. Se mantienen otros 11 indicadores intactos.
La muestra es pequeña, un solo revisor; obras de Met distintas pero puede
haber artistas/temas compartidos. Se intentó un museo adicional (Art
Institute of Chicago) y su API devolvió 403; no se intentó evadir. No se
infiere precisión en pinturas de Ross o fotografías de su programa.

Fuentes y evidencia con ID, URL, SHA, motivos y split:
`ross-vision-water-experiment.json`, `ross-vision-water-results.json`,
`ross-vision-mar-confirmation.json`, `ross-vision-mar-confirmation-results.json`.
No se incluyen imágenes ni pesos grandes. Lago/río conservan parámetros
previos; mejorar con datos adicionales es trabajo posterior.

Reproducibilidad: recuperar la configuración anterior exacta con
`git show 554abd153eb41466d49dcdf9b03886c823c0e983:site/visualizaciones/ejes/visitor-model.json > /tmp/visitor-baseline.json`.
Los modelos y tokenizer se recuperan de las mismas revisiones/SHA que
`ross_vision_beta.py`. Preparar los JPG PD por ID desde los manifiestos,
verificar cada SHA, ejecutar:

```sh
python scripts/ross_water_calibration.py --models /tmp/models --original-images /tmp/met-prior --new-images /tmp/met-water --baseline /tmp/visitor-baseline.json --output /tmp/results.json --candidate /tmp/water-all.json --mar-only /tmp/mar-only.json
python scripts/ross_water_holdout.py --baseline /tmp/visitor-baseline.json --candidate /tmp/mar-only.json --vision /tmp/models/vision.onnx --images /tmp/met-confirm --out /tmp/confirm.json
```

El primero no modifica archivos del sitio. El segundo exige hashes de ambos
modelos y comprueba que sólo el cabezal mar cambió. No se reabre la ciencia;
la proyección usa exactamente las mismas 381 filas y 12 componentes aprobados
para publicación exploratoria.

### Prueba de navegador con el mismo holdout nuevo

Chromium con viewport 390 px y el modelo/WASM exactos servidos desde un
espejo HTTP local, incluyendo UI #146 en la prueba cruzada. Se cargaron en
ambos modos las mismas 20 obras PD de confirmación, sin enviar sus píxeles
a servicios externos. Con interpolación del navegador: mar **1/8 → 6/8**,
falsos positivos **0 → 1**; micro F1 0.505 → 0.574, RMSE 12D 1.181 → 1.091,
ubicaciones 15/20 → 17/20. Los resultados difieren un poco de Python por
preprocesado; se conservan los resultados browser en
`ross-vision-mar-browser-eval.json`. No se prueba Android físico ni la
latencia de descarga real; tampoco atribución o identidad de Ross.

## Recalibración focalizada v3: reducir falsos ríos (24 dic, 20:45–20:52 CDMX)

Tras fijar el candidato mar-only, se reutilizaron **108** obras reales
históricas del Met como calibración, sin contar ninguna como nueva prueba.
Cinco folds estratificados (seed 862), umbrales escogidos dentro de cada
partición de entrenamiento: contrastes de texto, recortes, ridge y logística.
Se congelaron tres candidatos antes de inferir en dos nuevas muestras
disjuntas, 40 obras Met y 28 de National Gallery of Art (NGA).
La revisión visual, por un solo anotador, excluyó retratos, casos de agua
ambiguos y una composición muy parecida a otra obra de la prueba.
La colección NGA procede de [Open Data](https://github.com/NationalGalleryOfArt/opendata),
filtrada por pintura de fecha final hasta 1920, imagen primaria y openaccess=1;
los enlaces, SHA de cada imagen, etiquetas y resultados están en
[ross-vision-river-confirmation.json](ross-vision-river-confirmation.json).

| Prueba congelada | F1 ríos antes → después | TP antes → después | FP antes → después | RMSE 12D antes → después |
| --- | ---: | ---: | ---: | ---: |
| Met 40, Python | .581 → .636 | 9 → 7 | 13 → 6 | .979 → .954 |
| NGA 28, Python | .348 → .588 | 4 → 5 | 12 → 5 | 1.076 → 1.024 |
| Met 40, Chromium | .483 → .500 | 7 → 7 | 13 → 12 | .987 → .982 |
| NGA 28, Chromium | .348 → .556 | 4 → 5 | 12 → 6 | 1.075 → 1.030 |

En conjunto, Chromium: **11 → 12/16** positivos, **25 → 18** falsos
positivos, F1 **.423 → .522**, RMSE 12D 1.024 → 1.002. Python confirma
F1 .481 → .615, FP 25 → 11, con pérdida de un verdadero positivo
(13 → 12). El efecto es menor en el navegador del Met y más fuerte en NGA;
el tamaño de muestra y el etiquetado no permiten generalizar a Ross.
Los resultados no se presentan como reconocimiento de identidad. Se
descartan el candidato lago (F1 Python Met .526→.182, NGA .333→.222) y
el combinado. Sol tiene un único positivo histórico, insuficiente para
ajustar y validar. Se conserva el estado beta.

**Cambio mínimo:** solo pesos y umbral de `rios` (ridge-1.0). Los otros
11 cabezales, todos los datos PCA, la interfaz y la descarga de inferencia
no cambian. Configuración v2 SHA-256
`8f5ac89b502f99c8d0b59af12723ae13a19e8cc3311c1be9c4128054531fb5a6`;
v3 `a2b79a2a28339c7501e5be1dabf6666876c7643164070e0d0b48ea1cc7f9aff8`.
Un test reconstruye v2 exactamente restaurando solo el cabezal previo y
verifica el SHA completo: esto conserva la evidencia anterior de mar.

### Reproducir offline

Python 3.12, dependencias de experimento separadas del build del sitio:

```sh
python -m venv /tmp/ross-river/venv
. /tmp/ross-river/venv/bin/activate
pip install numpy==2.3.5 pillow==13.0.0 scipy==1.17.0 scikit-learn==1.8.0 onnxruntime==1.24.4 tokenizers==0.22.2 playwright==1.56.0
python scripts/ross_river_recover.py --cache /tmp/ross-river
python scripts/ross_river_calibration.py --cache /tmp/ross-river
python scripts/ross_river_holdout.py --cache /tmp/ross-river --museum met
python scripts/ross_river_holdout.py --cache /tmp/ross-river --museum nga
python -m playwright install chromium --only-shell
python scripts/ross_river_browser.py --cache /tmp/ross-river --museum met
python scripts/ross_river_browser.py --cache /tmp/ross-river --museum nga
```

El recuperador valida 176 JP(E)G públicos por SHA-256 y los cuatro activos
de inferencia fijados. No guarda imágenes, ONNX, WAV ni archivos de visitantes
en Git. El script de calibración reconstruye v2 desde la configuración actual
y el cabezal original, calibra únicamente en los 108 registros históricos,
genera candidatos fuera del sitio y exige el SHA congelado de ríos. La prueba
Python reproduce las métricas archivadas; el navegador usa el decodificador y
worker reales con URLs locales para los mismos activos y verificación de SHA.
No hay API de pago ni pruebas con cuadros de Bob Ross. Las pruebas no
certifican teléfono Android físico, latencia WAN, derechos de reproducción
de Ross ni validez científica del episodio.
