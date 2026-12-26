# Datos del caso 9.1 · Lo que sabe la tarjeta (Tesco, 1994-1999) · cifras reales; los clientes son simulados

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `cifras.csv` | Las cifras de Tesco que usan la intro, la página y el cuaderno, con su documento y su enlace | Hechos citados (informe anual de Tesco de 1999 y prensa especializada); cada fila trae su fuente |
| `clientes_tarjeta.csv` | **Simulado.** 24 clientes de la tarjeta de prueba de Tacos Don Juan: `cliente`, `visitas_mes` (visitas en un mes) y `gasto_visita` (pesos por visita, en promedio). Es lo que la página dibuja para agrupar a mano | Datos inventados para practicar (sin licencia de terceros) |

SHA-256 de `clientes_tarjeta.csv`: `50c9f4f5324a5c5e1f8b79140017a38720d081a7de8e6d5a39774527120b06e9`
(debe coincidir con `dataset.sha256` en `casos/staging/tesco-clubcard-1995.json`).

`site/casos/9-1/datos.js` copia los 24 clientes tal cual y las cifras de Tesco que muestra la página. Las cuentas las hace
el alumno en la página.

## Por qué los clientes son simulados

Los datos de compra de la Clubcard son privados: nadie fuera de Tesco y de dunnhumby los ha publicado. El caso usa las
cifras públicas de Tesco (su informe anual de 1999 y la prensa de la época) para contar qué pasó, y una tarjeta de puntos
inventada de una taquería para practicar con las manos. La página y el cuaderno lo avisan donde aparecen los clientes.

La tabla completa de clientes del cuaderno de Colab (unos 1,240, con cuatro columnas) también es simulada; la genera el
cuaderno con semilla fija en el backend del curso y no se versiona aquí.
