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
