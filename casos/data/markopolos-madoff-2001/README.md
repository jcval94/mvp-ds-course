# Datos del caso 9.2 · La tabla de 87 meses (SEC, 2001) · reales

**Datos reales.** Los rendimientos mensuales de un fondo de inversión y del índice S&P 500, de enero de 1993 a marzo de
2000 (87 meses), tal como los imprime la tabla que un analista entregó a la SEC el 1 de marzo de 2001. La SEC publicó la
tabla en 2009 como anexo 137 del informe OIG-509 de su Oficina del Inspector General. No hay nada simulado: cuatro
celdas que el escaneo no deja leer se completaron con la propia tabla, y se marcan.

| Archivo | Contenido |
| --- | --- |
| `serie_mensual.csv` | `fila` (1 a 87), `mes` (AAAA-MM), `fondo` (rendimiento neto del mes, %), `estado_fondo`, `sp500` (cambio del índice de precios del S&P 500 en el mes, %, sin dividendos), `estado_sp500` |
| `cifras.csv` | Totales anuales impresos, el resumen de la tabla y las cifras sueltas del caso con su fuente |

SHA-256 de `serie_mensual.csv`: `259a5d1c9f5ade5740aab164504380cef97f075dcc026c37c81eeb714d9acedd`
(debe coincidir con `dataset.sha256` en `casos/staging/markopolos-madoff-2001.json`).

## Procedencia

- **Fuente primaria:** notas para una reunión con la SEC y tabla de rendimientos mensuales, enviadas por correo el 1 de
  marzo de 2001 (MADOFF EXHIBITS-03618 a 03628; la tabla está en 03627 y 03628). Publicadas por la SEC como anexo 137
  del informe OIG-509 (septiembre de 2009): <https://sec.gov/news/studies/2009/oig-509/exhibit-0137.pdf>.
- **Resumen del informe:** Oficina del Inspector General de la SEC, informe OIG-509, resumen ejecutivo, p. 8 (que la
  queja de 2001 comparó los rendimientos con el S&P 500 y su peor mes): <https://SEC.gov/files/oig-509-exec-summary.pdf>.
- **Fecha de consulta:** 26 de diciembre de 2026, con la herramienta de lectura de páginas (el entorno de construcción
  no podía descargar los PDF de sec.gov). Se leyó la capa de texto del escaneo, fila por fila.
- **Licencia:** documento publicado por una agencia federal de EE. UU. en un informe oficial; las cifras son hechos. La
  tabla es obra del analista que la preparó: se usan sus datos, no su diseño. Transcripción: CC0.

## Cómo se comprobó la transcripción

- Cada rendimiento del S&P 500 se recalculó con el nivel del índice que trae la misma tabla (columna de precios): coinciden
  al centésimo salvo los cuatro casos de abajo.
- Los 12 meses del fondo de cada año, compuestos, dan el total anual que imprime la tabla en diciembre (14.55, 13.12,
  16.68, 15.96, 16.52 y 16.69 de 1993 a 1999, salvo 1998, ver abajo).
- El promedio mensual (1.24) y la desviación estándar mensual (0.83) del fondo calculados con la serie coinciden con el
  resumen impreso; los conteos de meses con pérdida coinciden con los que imprime el documento.

## Celdas completadas (columna `estado_*`)

| Fila | Mes | Qué pasa en el escaneo | Valor usado | Estado |
| --- | --- | --- | --- | --- |
| 1 | enero de 1993 | La tabla no imprime el rendimiento del S&P 500 del primer mes | vacío | `sin_dato` |
| 34 | octubre de 1995 | El rendimiento del S&P 500 se corta en «-0.» | -0.50, del índice (584.41 a 581.50) | `calculado_indice` |
| 61 | enero de 1998 | El signo se lee «·1.02%» | +1.02: el índice sube de 970.43 a 980.28 | `signo_corregido` |
| 68 | agosto de 1998 | La fila no aparece en la capa de texto | Los dos, del texto de las mismas notas (MADOFF EXHIBITS-03621: «the S&P 500 dropped 14.58%, yet Madoff earned .30%»); el -14.58 también está en el informe OIG-509 (p. 8) y el 0.30 cuadra con el total de 1998 impreso (15.83 %) y los otros 11 meses | `texto_del_documento` |

El nivel del índice de febrero de 1994 se lee 467.74 y da -2.88 %; la tabla imprime -3.00 %, que corresponde a 467.14 y
cuadra con el mes siguiente (-4.57 %). Se usa el rendimiento impreso.

## Lo que no se sabe

- La tabla rotula la columna del fondo como su rendimiento neto, pero no dice de qué cuenta o fondo alimentador salió la
  serie. El informe OIG-509 la describe como el análisis de los rendimientos del fondo frente al S&P 500.
- El S&P 500 de la tabla es el cambio del índice de precios, sin dividendos (los totales anuales coinciden con el índice,
  no con el rendimiento total).
