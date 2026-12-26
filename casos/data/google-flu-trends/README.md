# Datos del caso 10.3 · Google Flu Trends · datos reales

**Son datos reales.** La curva de la página es la del CDC: el porcentaje semanal de consultas por enfermedad tipo
influenza en EE. UU. (ILINet, ponderado por la población de cada estado). La serie de Google **no** está en este
repositorio (abajo, por qué); el cuaderno del caso la descarga de su copia pública y comprueba su huella.

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `ilinet_dos_inviernos.csv` | Las 52 semanas de las temporadas 2007-08 y 2012-13 (de la semana 40 a la 39 del año siguiente): `temporada`, `semana` (1 a 52 dentro de la temporada), `inicio_semana` (domingo), `semana_epi` y `ili_ponderado_pct` | Dominio público (obra del gobierno de EE. UU., 17 U.S.C. 105) |
| `cifras.csv` | Cifras publicadas que usan la intro, la página y el cuaderno, cada una con su fuente | Hechos con fuente |

SHA-256 de `ilinet_dos_inviernos.csv`: `29c3f94a85e367da86ab1a40a4336deda8f8387e14743aaee9242b085cf959ec`
(debe coincidir con `dataset.sha256` en `casos/staging/google-flu-trends.json`).
SHA-256 de `cifras.csv`: `cc8fdd0dcf251990cac5651ca5be285e5fa9d8c1575ee51a2bfd1362d465effc`.

`site/casos/10-3/datos.js` copia estos dos archivos tal cual (las cifras, solo su valor).

## De dónde salen

- **CDC, ILINet** (U.S. Outpatient Influenza-like Illness Surveillance Network), por la descarga de FluView Interactive
  del CDC. Se tomó del paquete público `datasets/us-flu-activity` de DataHub, que la vuelve a descargar del CDC cada
  semana: <https://github.com/datasets/us-flu-activity>, commit `baab4faf4b2180e28cd810576869eada152e7c4f`, archivo
  `data/weekly.csv` (SHA-256 `495503a20ccba67da5fb2e48737a3dcab6d88a2bcaeab9ba70ac2be960e20aae`), filas `national`,
  columna `weighted_ili_pct`. Son los valores de hoy: el CDC corrige las semanas recientes cuando llegan reportes tarde,
  así que algunas cifras difieren un poco de las que se publicaron en su momento.
- Definición del CDC: enfermedad tipo influenza es fiebre de 37.8 °C (100 °F) o más, con tos o dolor de garganta. El
  porcentaje nacional combina los de cada estado, ponderados por su población
  (<https://www.cdc.gov/fluview/overview/index.html>).

## La serie de Google: por qué no está aquí y de dónde la toma el cuaderno

- Google publicó sus estimados semanales en `google.org/flutrends` de 2008 a 2015. El 20 de agosto de 2015 anunció que
  dejaba de publicarlos y que los datos históricos seguirían disponibles en esa página; hoy esa dirección lleva a la
  portada de Google.org, sin los archivos.
- El encabezado de su archivo decía: «Use subject to Terms of Service (https://www.google.com/accounts/TOS). If you
  choose to use the data, please attribute it to Google as follows: "Data Source: Google Flu Trends
  (https://www.google.org/flutrends)"» («Uso sujeto a los Términos de Servicio. Si decides usar los datos, atribúyelos a Google así: …»; texto leído en las copias del archivo; la página original ya no lo muestra). Esas
  condiciones no dan permiso expreso para redistribuir la serie, así que este repositorio público no la copia.
- El cuaderno la descarga al correr, de una copia pública del archivo `data.txt` de Google que Jarad Niemi bajó el 26 de
  noviembre de 2014 y guardó en GitHub: <https://github.com/jarad/ISDSWorkshop>, commit
  `281fca837968fe8f22f6d883c3e873228cbf9f88`, archivo `data-raw/fluTrends.csv` (SHA-256
  `590d6adc363abefa30175cb28121c2fa2d8e76498cecc1478ed5b2345116f9fb`; columna `United.States`, en casos por cada 100,000
  consultas). Con esa copia se reproducen las cifras publicadas: Google marcó más que el CDC en 100 de 108 semanas (Lazer y otros,
  2014, que dan el periodo «del 21 de agosto de 2011 al 1 de septiembre de 2013»; en la copia, cuyas fechas son el
  domingo en que empieza cada semana, esas 108 semanas van del 14 de agosto de 2011 al 1 de septiembre de 2013) y, en la
  primera semana de 2012, un 64 % más (64.7 % según Lazer y otros, SSRN 2408560, con los valores del CDC de entonces).
- Otra copia de la misma serie la sirve la API de Delphi (Carnegie Mellon), con la licencia «Google Terms of Service»:
  <https://cmu-delphi.github.io/delphi-epidata/api/gft.html>.

## Qué no se sabe

- Google cambió su modelo en 2009 y en octubre de 2013. En la copia de 2014, las semanas de 2009 siguen de cerca al CDC
  aunque el modelo de entonces falló al inicio de la pandemia (Lazer y otros, 2014): es probable que esas semanas se hayan
  recalculado después. No se encontró una fuente que diga qué semanas del archivo se recalcularon.
