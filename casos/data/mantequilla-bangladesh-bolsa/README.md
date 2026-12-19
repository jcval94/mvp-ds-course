# Datos del caso 8.6 · La mantequilla de Bangladesh y la bolsa · reales

**Datos reales.** El nivel del S&P 500 en diciembre de cada año de 1983 a 2003 y ocho series anuales reales, publicadas con
licencia abierta, que no tienen nada que ver con la bolsa. Con ellas el alumno repite, con otras series, la búsqueda que hizo
David Leinweber en 1995: probar series una por una hasta encontrar una que «prediga» la bolsa y luego verla con años nuevos.
No hay nada simulado. El «asistente» del caso es una pieza didáctica con un error plantado y se avisa en la página.

**Lo que no está:** la producción de mantequilla de Bangladesh (FAOSTAT, CC BY 4.0). Los servidores de FAOSTAT, del Banco
Mundial y de Our World in Data no se pudieron alcanzar desde el entorno donde se armó el caso (19 dic 2026). Las cifras de
Leinweber (R² de 0.75, 0.95 y 0.99) se citan de su artículo; la serie de mantequilla queda como pendiente para agregarla
como novena serie del estante.

| Archivo | Contenido |
| --- | --- |
| `series.csv` | `anio` (1983 a 2003) y una columna por serie (unidades abajo) |
| `cifras.csv` | `id`, `valor`, `unidad`, `que` y `fuente`: las cifras de Leinweber y las que salen de `series.csv` (cálculo propio) |

SHA-256 de `series.csv`: `705aab11440fa558e4dd3a7539c0160f1f098bca6c168a79e7508efa22bd8c22`
(debe coincidir con `dataset.sha256` en `casos/staging/mantequilla-bangladesh-bolsa.json`). `site/casos/8-6/datos.js` copia
las dos tablas; `harness/tests/test_caso_pagina.py` comprueba que coincidan y que las cifras calculadas salgan de las series.

## Columnas de `series.csv`

| Columna | Serie | Unidad | Fuente original | Licencia |
| --- | --- | --- | --- | --- |
| `sp500_dic` | S&P 500, promedio mensual de los cierres diarios de diciembre | puntos del índice | Robert Shiller (shillerdata.com), empaquetado por DataHub | Sin licencia expresa del original; DataHub lo publica con ODC-PDDL 1.0. S&P 500® es marca de S&P Dow Jones Indices LLC |
| `pob_bgd`, `pob_mex`, `pob_usa` | Población total de Bangladesh, México y EE. UU. | millones de personas | Banco Mundial, WDI, SP.POP.TOTL | CC BY 4.0 (Banco Mundial) |
| `pib_bgd` | PIB de Bangladesh en dólares corrientes | miles de millones de dólares | Banco Mundial, WDI, NY.GDP.MKTP.CD | CC BY 4.0 |
| `co2` | Promedio anual de CO₂ en Mauna Loa | partes por millón | NOAA Global Monitoring Laboratory (con Scripps) | Dominio público (Gobierno de EE. UU.); citar a NOAA GML |
| `temp` | Anomalía de la temperatura global (promedio de los 12 meses) | °C sobre el promedio 1951–1980 | NASA GISTEMP v4 | Dominio público (Gobierno de EE. UU.) |
| `oro` | Precio anual del oro | dólares por onza | Banco Mundial, Commodity Markets (Pink Sheet), empaquetado por DataHub | ODC-PDDL 1.0 (DataHub); datos del Banco Mundial |
| `mar` | Nivel medio del mar, cambio acumulado desde 1880 (reconstrucción de CSIRO ajustada por la EPA) | milímetros (pulgadas × 25.4, cálculo propio) | EPA, Climate Change Indicators, con datos de CSIRO | EPA: dominio público (Gobierno de EE. UU.). La serie es de CSIRO: según DataHub, CSIRO deja usarla citando la fuente y sin alterar las cifras (aquí solo se pasan de pulgadas a milímetros) |

Las poblaciones van redondeadas a miles de personas, el PIB a millones de dólares y el nivel del mar a una décima de
milímetro. Las cifras calculadas (`error_*`, `pred_*`, `asistente_*`) salen de esos valores redondeados.

## Cómo se calculan las cifras de `cifras.csv`

- **La línea de una serie:** regresión lineal por mínimos cuadrados del S&P 500 contra la serie, ajustada solo con 1983 a 1993
  (los años de la búsqueda, los mismos que usó Leinweber).
- **Error promedio:** promedio de |predicción − valor real| ÷ valor real, en porcentaje, en 1983 a 1993 («búsqueda») o en
  1994 a 2003 («después»). La línea no se vuelve a ajustar con los años nuevos.
- **El calendario:** la misma línea con el año como serie (una recta en el tiempo).
- **Línea base ingenua:** «la bolsa vale en diciembre lo mismo que el diciembre anterior»; en la búsqueda se mide de 1984 a
  1993 porque 1983 no tiene año anterior en la tabla.
- **El asistente:** regresión con tres series a la vez (población de Bangladesh, población de México y nivel del mar), la de menor error promedio en 1983 a 1993 entre las 92 combinaciones de 1 a 3 series del estante, ajustada con 1983
  a 1993; R² en esos años.
- **Caída de 1999 a 2002:** 899.18 ÷ 1,428.68 − 1.

## Procedencia (consultadas el 19 de diciembre de 2026)

- **Leinweber:** David J. Leinweber, artículo escrito en 1995 (versión de junio de 2000 en
  <https://www.marottaonmoney.com/wp-content/uploads/2023/01/Stupid-Data-Miner-Tricks-Overfitting-The-SP-500.pdf>) y publicado
  en *The Journal of Investing*, vol. 16, pp. 15–22, 2007, <https://doi.org/10.3905/joi.2007.681820> (la página de la
  revista no se pudo abrir; volumen, páginas y DOI según <https://en.wikipedia.org/wiki/David_Leinweber>).
- **CBS MoneyWatch:** Larry Swedroe, «What butter production means for your portfolio», 29 de abril de 2013,
  <https://www.cbsnews.com/news/what-butter-production-means-for-your-portfolio>.
- **S&P 500:** <https://datahub.io/core/s-and-p-500> (archivo `data/data.csv` del repositorio `datasets/s-and-p-500`), de
  <https://shillerdata.com/>.
- **Población y PIB:** <https://datahub.io/core/population> y <https://datahub.io/core/gdp>; licencia del Banco Mundial en
  <https://datacatalog1.worldbank.org/search/dataset/0037712/World-Development-Indicators>.
- **CO₂:** <https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt> (cotejado año por año de 1983 a 2003) y
  <https://datahub.io/core/co2-ppm>.
- **Temperatura:** <https://datahub.io/core/global-temp> (fuente: <https://data.giss.nasa.gov/gistemp/>).
- **Oro:** <https://datahub.io/core/gold-prices>.
- **Nivel del mar:** <https://datahub.io/core/sea-level-rise> (archivo `epa-sea-level.csv`, columna «CSIRO Adjusted Sea Level»).
- **Licencia de FAOSTAT** (para cuando se agregue la mantequilla): CC BY 4.0, <https://www.fao.org/contact-us/terms/db-terms-of-use/en>.
