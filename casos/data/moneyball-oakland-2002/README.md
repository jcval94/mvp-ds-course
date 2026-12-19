# Datos del caso 7.1 · Moneyball y los Oakland Athletics (2002) · reales

**Son estadísticas oficiales de los equipos de las Grandes Ligas, no simulaciones.** Vienen del Lahman Baseball
Database (Sean Lahman, SABR), tabla `Teams`: un renglón por equipo y temporada.

| Archivo | Contenido | Licencia |
| --- | --- | --- |
| `equipos.csv` | Los 30 equipos de las temporadas 1999 a 2003 (las que estudiaron Hakes y Sauer, 2006) y 2021 a 2025 (para probar fuera de esos años): juegos, ganados, perdidos, carreras anotadas y permitidas, turnos al bat, hits, dobles, triples, jonrones, bases por bolas, golpeados por lanzamiento, elevados de sacrificio y bases robadas. 300 renglones | CC BY-SA 3.0 (deriva del Lahman Baseball Database; ver abajo) |
| `cifras.csv` | Cifras sueltas con fuente por fila: nóminas de 2002, récords de Oakland, la racha de 2002 y los coeficientes publicados por Hakes y Sauer (2006) | CC0 1.0 (compilación de cifras publicadas) |

El sitio (`site/casos/7-1/datos.js`) copia `equipos.csv` tal cual (sin la columna `liga`, que el caso no usa) y las cifras de `cifras.csv` que necesita. El promedio de bateo, el porcentaje de embase y el slugging no
se guardan: el caso los calcula con estos conteos (y el alumno calcula uno a mano).

**Atribución (CC BY-SA 3.0):** Lahman, S. Lahman Baseball Database, versión publicada en enero de 2026 (temporadas
1871 a 2025), Society for American Baseball Research, <https://sabr.org/lahman-database/>. Licencia declarada por el
autor en <https://github.com/seanlahman/SABR-datasets> («This work is licensed under a Creative Commons
Attribution-ShareAlike 3.0 Unported License»). `equipos.csv` es una selección de columnas y renglones, sin cambios en
los valores, y se comparte con la misma licencia.

## Cómo se obtuvo

- La página de SABR enlaza las descargas en sabr.box.com, que el entorno de trabajo no alcanza. Se usó la misma base
  empaquetada en el paquete de R `Lahman` (cdalzell/Lahman en GitHub, archivo `data/Teams.RData`, SHA-256
  `84b188d48f410c539b3fa7719bf0f163f83907b6a8072e1a716e45c678b4a025`), leída con un lector propio del formato de R
  (sin R instalado). Su documentación cita como fuente el Lahman Baseball Database, versión 2026, temporadas 1871 a
  2025.
- Columnas originales: `yearID`, `lgID`, `teamID`, `name`, `G`, `W`, `L`, `R`, `RA`, `AB`, `H`, `2B`, `3B`, `HR`,
  `BB`, `HBP`, `SF`, `SB`.
- **Cotejo:** los renglones de 2001 de Oakland, Kansas City y Seattle (carreras, turnos al bat, hits, dobles, triples,
  jonrones, bases por bolas, golpeados, elevados de sacrificio, ganados y perdidos) coinciden con las tablas de la Liga
  Americana 2001 de Baseball-Reference; Colorado y Houston 2001 (carreras, ganados y perdidos, bases por bolas)
  coinciden con las de la Liga Nacional. Los récords de Oakland de 1999 a 2004 coinciden con la tabla 4 de Hakes y
  Sauer (2006).

## Definiciones que usa el caso

| Número | Cómo se calcula |
| --- | --- |
| Promedio de bateo | hits ÷ turnos al bat. Una base por bolas, un golpe por lanzamiento o un elevado de sacrificio no cuentan como turno al bat |
| Porcentaje de embase | (hits + bases por bolas + golpeados) ÷ (turnos al bat + bases por bolas + golpeados + elevados de sacrificio) |
| Slugging (bases por turno) | (sencillos + 2 × dobles + 3 × triples + 4 × jonrones) ÷ turnos al bat; los sencillos son hits − dobles − triples − jonrones |
| Diferencia de carreras | carreras anotadas − carreras permitidas |

## Lo que no se usa

- Los salarios por jugador del Lahman (tabla `Salaries`): el caso usa la nómina publicada por la Associated Press y los
  resultados de Hakes y Sauer, no un análisis propio de salarios.
- La temporada 2020 (60 partidos) no entra en los años recientes.

El SHA-256 de `equipos.csv` está en `dataset.sha256` de `casos/staging/moneyball-oakland-2002.json`.
