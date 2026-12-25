# Identificar la misma imagen, distinto de ubicarla por PCA

JC, 24 dic 19:21 CDMX: quiere comparar subidas de cuadros de Bob Ross
con su correspondiente ficha y ver el vecino más próximo. El vecino en el
plano es una pregunta matemática; reconocer la identidad visual es otra.

## 1. Límite verificable del PCA actual

Sobre el paquete publicado de 381 fichas y sus 12 familias binarias, hay:

- **122 perfiles distintos**; sólo **53** pinturas tienen un perfil único.
- **328** comparten su posición exacta en las doce dimensiones con otra ficha.
- El grupo mayor tiene 20 cuadros con árboles, lago, montaña y nieve.
- Con etiquetas oráculo perfectas, escoger determinísticamente una ficha por
  perfil tiene exactitud máxima de 122/381 = 32.02% (muestreo uniforme entre las
  381 fichas). Top 5 máximo: 280/381 = 73.49%. **No son métricas de SigLIP**.
  PCA es una rotación de esas 12 dimensiones estandarizadas, por lo que
  cambiar el plano, encontrar una dirección nueva o mejorar la detección
  no elimina los empates de perfiles idénticos.

## 2. Arquitectura propuesta sin cuadros ni carga externa

Distinguir tres resultados, nunca afirmar identidad sólo por cercanía:

1. Si existe un índice de referencias **autorizado**, buscar identificación
   por SHA-256 (archivo byte a byte) y huellas visuales perceptuales no
   reversibles (63 bits de DCT + 64 de diferencias, tres recortes centrales).
2. Una coincidencia única y suficientemente próxima permite recuperar el ID
   de referencia y sus coordenadas PCA exactas. Mostrar “misma copia” o
   “posible misma imagen” según método. Si hay ambigüedad, abstenerse: no
   desambiguar arbitrariamente con el orden de fichas.
3. Sin una referencia confiable, usar la estimación de motivos de #145 y
   proyectar normalmente. Mostrar las fichas vecinas y empates; el modelo
   no dice que sea el mismo cuadro.

Actualmente **no existe un catálogo autorizado de imágenes originales de
Bob Ross** para construir el índice. [Términos del catálogo externo
TwoInchBrush](https://www.twoinchbrush.com/terms-of-service) consultados
24 dic: contemplan consulta personal y restringen copia, reproducción,
republicación y redistribución. Por tanto no se extrajeron obras del catálogo
para entrenar/crear índice, ni se publican miniaturas de terceros. Un enlace
al original no es una licencia. Se puede usar una colección de referencias
que JC aporte y para la que tenga autorización pertinente. El índice final
sólo contendría identificadores y huellas, no imágenes, y su publicación
requiere aprobación separada; el navegador público todavía no lo carga.

## 3. Experimento de reconocimiento, no Bob Ross

Se usaron 42 pinturas del Met Open Access identificadas por ID y SHA-256
en `ross-vision-beta-eval.json` (dominio público indicado por el API).
Separación determinista por ID: 16 referencias + 5 negativas para calibrar;
otras 16 referencias + 5 negativas para prueba sin repetir original. Cada
referencia se evaluó en ocho versiones: archivo original, JPEG 45, 256px,
brillo, recorte 5%, recorte 12%, giro 3°, borde 5%. Se ajustó el umbral sólo
en calibración: distancia combinada ≤18 bits, margen al segundo ≥10 bits.
Una respuesta abstentiva cuenta como no recuperada, no como identificación.

| Prueba | Total | Correctas | Erróneas | Abstenciones |
| --- | ---: | ---: | ---: | ---: |
| Calibración positivas | 128 | 128 | 0 | 0 |
| Diagnóstico positivas, IDs nuevos | 128 | 126 | 0 | 2 |
| Diagnóstico negativas, 5 obras × 3 variantes | 15 | 15 rechazadas | 0 falsos positivos | — |

Fallaron un recorte de 12% y un giro de 3° (abstención). Las transformaciones
no son 128 cuadros independientes; son 16 originales repetidos. No prueba
transferencia al corpus de Ross ni reconocimiento de una reinterpretación de
la pintura, un encuadre muy diferente o un cuadro semánticamente parecido.

Evidencia completa: `ross-reference-identity-eval.json`.

## 4. Reproducir y preparar las pruebas de JC

En un venv instalar `numpy==2.2.6 pillow==11.2.1`. El CLI no descarga
archivos ni modifica el sitio. Entregar un manifiesto privado de referencias
con `id`, ruta local `file` y procedencia/autorización `rights`.
No versionar el manifiesto: puede revelar rutas, material privado o datos.
La construcción y consulta trabajan exclusivamente con bytes locales:

```sh
python scripts/ross_reference_identity.py ceiling --pca site/visualizaciones/data/ross-pca.json
python scripts/ross_reference_identity.py build --manifest /ruta/privada/manifest.json --out /tmp/referencias.json
python scripts/ross_reference_identity.py query --index /tmp/referencias.json --image /ruta/consulta.jpg
```

La suite de evaluación puede repetirse al guardar las obras PD por ID
`{id}.jpg` verificando el SHA de cada imagen del manifiesto:

```sh
python scripts/ross_reference_benchmark.py --images /tmp/met-pd --cache /tmp/variantes --out /tmp/resultados.json
```

La contraparte browser-only `scripts/ross_reference_identity.js` permite
validar la migración (la interpolación de Canvas puede variar de Pillow).
No se declara la función disponible para Bob Ross hasta verificar una
colección autorizada y un holdout de sus propios cuadros (incluidas copias
distintas, encuadres y negativos). Sin ese catálogo, la interfaz #145/146
sigue mostrando vecindad por motivos, no identificación exacta.

### Prueba cruzada del navegador (sin modelo ni red)

Se construyó el índice de las 16 referencias de holdout en Python y se
consultaron las mismas 128 imágenes (archivo original, redimensionadas,
recomprimidas, recortadas, etc.) y 15 negativas desde el algoritmo JavaScript
en Chromium. **123/128 recuperaciones correctas**, cinco abstenciones, cero
identificaciones erróneas; **15/15 negativas rechazadas**. El algoritmo
sigue siendo experimental, con pocas referencias; no estima el error al
buscar entre 381 imágenes parecidas. Se registraron todos los resultados
en `ross-reference-browser-eval.json`. Los bytes de las obras nunca se
incluyen en Git. La primera capa PCA permanece independiente de estas huellas.
