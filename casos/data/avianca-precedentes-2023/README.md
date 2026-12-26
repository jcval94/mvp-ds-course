# Datos del caso 12.7 · Los precedentes inventados del caso Avianca (Nueva York, 2023) · reales

Caso de «el costo del error» de la clase 19 (Módulo 9). **Todo es real**: cada fila sale de documentos públicos del
expediente *Mata v. Avianca, Inc.*, No. 1:22-cv-01461 (PKC), Tribunal de Distrito de los Estados Unidos para el Distrito
Sur de Nueva York. No hay datos simulados.

| Archivo | Contenido |
| --- | --- |
| `citas_escrito.csv` | Nueve resoluciones que cita el escrito de oposición del 1 mar 2023 (ECF 21), como las escriben las órdenes del juez, y lo que el expediente documenta del registro: dónde aparece cada nombre y qué hay en cada referencia (tomo y página). Vacío = el expediente no documenta un resultado; en el nombre, que no existe una resolución con ese nombre |
| `citas_copia.csv` | Once citas que trae la «copia» de *Varghese* que entregaron los abogados el 25 abr 2023 (ECF 29), y qué hay en cada referencia según la opinión del 22 jun 2023 (párr. 29) |
| `cifras.csv` | Fechas y cifras sueltas del expediente, cada una con su fuente |

SHA-256 de `cifras.csv`: `91aba0ad6ade075fd9ff5247e6e90fd7f4f00c1bd0cebafbf700302f116fcbdd` (debe coincidir con
`dataset.sha256` en `casos/staging/avianca-precedentes-2023.json`).

`site/casos/12-7/datos.js` es una copia de los tres archivos; si cambias uno, cambia el otro.

## Cómo se leen las columnas del registro

- `registro_por_nombre`: dónde aparece en las colecciones oficiales una resolución con ese nombre. Vacío: los abogados
  reconocieron que la resolución no existe (ECF 54, párr. 36) o el tribunal no la encontró en ningún lado (ECF 31).
  *Doe v. United States* es un nombre común: hay otras resoluciones con ese nombre; aquí va la citada.
- `registro_en_la_referencia`: qué resolución hay en el tomo y la página citados. «dentro de» quiere decir que la
  página citada cae dentro de otra resolución que empieza antes. Vacío: el expediente no documenta qué hay ahí.
- Para *Iqbal* y *Doe*, la opinión (nota 14) dice que son autoridades existentes; *Iqbal* apoyaba lo que se citó y
  *Doe*, en parte. Para las seis citas reales de la copia, la opinión dice que tienen nombre y cita correctos pero no
  contienen lo citado ni apoyan lo que se les atribuye; *In re PPI Enterprises* aparece en la copia como del Segundo
  Circuito y es del Tercero.

## Procedencia

- **Orden del 4 de mayo de 2023 (ECF 31)**: <https://docs.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/31>.
  Lo que hay en 925 F.3d 1339, 516 F.3d 1237, 738 F.2d 1153, 92 F.3d 1074 y 772 F.3d 1278; el número de expediente
  18-13694; que ni Westlaw ni Lexis tienen *Varghese*.
- **Opinión y orden del 22 de junio de 2023 (ECF 54)**, juez P. Kevin Castel:
  <https://law.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/54>. Las citas del
  escrito (párr. 5, 13, 14 y nota 14), la respuesta de la aerolínea (párr. 7), las copias (párr. 18), las citas de la
  copia (párr. 29), lo reconocido (párr. 36), la multa y las cartas (conclusión).
- **Opinión y orden del 22 de junio de 2023 (ECF 55)**, sobre la moción para desechar:
  <https://law.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/55/>. El vuelo, la
  lesión, el plazo de dos años del Convenio de Montreal y el desenlace de la demanda.

## Licencia

Documentos judiciales federales de los Estados Unidos (obras del gobierno federal, sin derechos de autor en EE. UU.).
La transcripción de esta carpeta: CC0.
