# Datos del caso 14.1 · COMPAS y el riesgo de reincidencia (condado de Broward, Florida) · reales y agregados

**Solo conteos agregados, sin ninguna fila de ninguna persona.** Salen del archivo público `compas-scores-two-years.csv`
del repositorio de ProPublica <https://github.com/propublica/compas-analysis> (7,214 personas calificadas con COMPAS en
2013 y 2014, con dos años de seguimiento), que acompaña al artículo «Machine Bias» (23 de mayo de 2016) y a su
metodología («How We Analyzed the COMPAS Recidivism Algorithm»).

| Archivo | Contenido |
| --- | --- |
| `conteos_por_puntaje.csv` | Para las personas registradas como negras (`African-American`, 3,696) y como blancas (`Caucasian`, 2,454): cuántas tenían cada puntaje del 1 al 10 (`decile_score`) y, de ellas, cuántas no volvieron a ser detenidas en dos años (`no_volvio`, `two_year_recid = 0`) y cuántas sí (`volvio`, `two_year_recid = 1`) |
| `regla_dos_datos.csv` | Las cuatro casillas (señalada sí o no × volvió o no) de dos métodos, para negras, blancas y todas las 7,214: `puntaje_5_o_mas` (COMPAS con el corte en 5, como ProPublica) y `menor_de_25_o_4_antecedentes` (la regla del asistente del caso: edad menor de 25 o `priors_count` de 4 o más) |
| `agregar.py` | El script que produjo los dos CSV a partir del archivo de ProPublica: `python agregar.py compas-scores-two-years.csv .` |

SHA-256 de `conteos_por_puntaje.csv`: `24335729f9175132b401578a15d31fe0bfc37659a3788054dca8450357a7048c` (debe coincidir con `dataset.sha256` en
`casos/staging/compas-broward-2016.json`). SHA-256 del archivo de ProPublica que se agregó, descargado el 26 dic 2026 de
`raw.githubusercontent.com/propublica/compas-analysis/master/compas-scores-two-years.csv`:
`c451db85908b2f7fef1d83203bedf6b71ecda0d5af468d82ae62178f91d0cc7d` (7,214 filas).

`site/casos/14-1/datos.js` es una copia de los dos CSV; si cambias uno, cambia el otro.

## Comprobación contra lo publicado

Con el corte en 5 (puntaje de 5 a 10 = riesgo medio o alto), los conteos de `regla_dos_datos.csv` son idénticos a las
tablas de cuatro casillas que ProPublica imprimió en su metodología: todas las personas (bajo: 2,681 no volvieron y
1,216 volvieron; alto: 1,282 y 2,035), personas negras (990 y 532; 805 y 1,369) y personas blancas (1,139 y 461; 349 y
505). La exactitud del puntaje con las 7,214 personas, (2,681 + 2,035) ÷ 7,214 = 65.4 %, es la que reportan Dressel y
Farid (2018) para COMPAS en la base completa.

## Licencia y uso (léase antes de reutilizar)

- **El repositorio de ProPublica no declara licencia** (no hay archivo LICENSE y GitHub no muestra ninguna; revisado el
  26 dic 2026). La hoja de datos del archivo (criminaljustice-datasheets) también dice «A license is not specified».
- Los términos de los datos gratuitos de ProPublica (<https://projects.propublica.org/datastore/terms/>) piden no
  republicar los datos crudos completos, no modificarlos, citar a ProPublica y no cobrar por verlos.
- El archivo trae **nombres, fechas de nacimiento y números de caso** de personas acusadas.
- Por eso el caso 14.1 **no reparte el archivo ni lo abre en un cuaderno**: el curso solo publica estos conteos
  agregados (hechos, no los datos crudos), con su cita. Si el autor consigue permiso de ProPublica, el caso puede volver
  a la forma mixta prevista en `docs/PAGINA_O_COLAB.md`.

## Qué significa cada cosa

- **Volver a ser detenida** (`two_year_recid`): una detención nueva en los dos años siguientes al puntaje. No es lo mismo
  que cometer un delito: también depende de a quién detiene la policía (Dressel y Farid lo advierten).
- **Raza:** la clasificación viene de los registros de la oficina del sheriff de Broward, no del cuestionario de COMPAS.
- **Antecedentes** (`priors_count`): número de delitos previos registrados en el archivo para la persona. Dressel y Farid
  lo llaman «número total de condenas previas».
- La regla «menor de 25 o 4 o más antecedentes» se eligió probando unos pocos cortes con el mismo archivo (es una cuenta
  dentro de la muestra). Su exactitud (65.2 %) queda cerca de la regresión de dos datos de Dressel y Farid validada en
  su artículo (66.8 %), y reparte el error de la misma forma.
