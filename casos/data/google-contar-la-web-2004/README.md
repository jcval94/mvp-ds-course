# Datos del caso 13.8 · Google, 2003: contar la web · texto real y cifras reales; la taquería es simulada

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `tarjetas.csv` | El primer párrafo del capítulo I de *Don Quijote* (Cervantes, 1605) cortado en 12 tarjetas, tal como lo usa la página del caso: `tarjeta` y `texto` (ortografía del original: «lantejas», «della», «mesmo», «deste», «dél») | Dominio público (texto de 1605). Fuente: Proyecto Gutenberg, libro 2000, «Public domain in the USA» (<https://www.gutenberg.org/ebooks/2000>) |
| `cifras.csv` | Las cifras de Google que usan la intro, la página y el cuaderno, con la sección del artículo de donde salen | Hechos citados de Dean y Ghemawat (2004 y 2008); cada fila trae su enlace |

SHA-256 de `tarjetas.csv`: `b936eb28b7a43a7010f3bea1bdcddca3b54600a76fba0560d538dd7063fa837e`
(debe coincidir con `dataset.sha256` en `casos/staging/google-contar-la-web-2004.json`).

`site/casos/13-8/datos.js` copia las doce tarjetas tal cual. Cuentas del párrafo (palabra = letras seguidas, sin
distinguir mayúsculas): 217 palabras, 136 palabras distintas; «y» aparece 7 veces, «que» 10 y «de» 21 (está en las doce
tarjetas). Las cuentas las hace el alumno; estas sirven para revisar.

## Lo simulado

La libreta de la taquería de Don Juan que abre el cuaderno de Colab (los renglones de comanda de 2025, en cuatro archivos,
y la tabla de precios) es **inventada para practicar** y la genera el cuaderno con semilla fija en el backend del curso;
no se versiona aquí. El cuaderno lo avisa en su primera celda y la página lo dice en la estafeta.

## Por qué el texto del Quijote

Los datos de Google (las páginas descargadas de la web) no son públicos. El ejemplo con el que el artículo de 2004 explica
la idea es contar cuántas veces aparece cada palabra en una colección grande de documentos; la página lo reproduce en
chiquito con un texto real, conocido y de dominio público.
