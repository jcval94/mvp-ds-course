# Datos del caso 8.8 · Los subsidios en Países Bajos (kinderopvangtoeslag, 2012–2021) · reales, con una muestra ilustrativa

**Datos reales** en dos archivos (cifras publicadas por el Parlamento neerlandés, la Autoriteit Persoonsgegevens, el
gobierno y Statistics Netherlands) y **una muestra ilustrativa** (`solicitudes_ilustrativas.csv`) para los ejercicios
de la página. La muestra ilustrativa se avisa en cada sección del caso donde aparece.

| Archivo | Tipo | Contenido |
| --- | --- | --- |
| `cbs_composicion.csv` | Real | Statistics Netherlands (CBS), tablas 4.1 y 4.3: porcentaje de cada país de origen y de cada quinto de ingreso entre las personas afectadas (`gedupeerd`, N = 4,100) y entre quienes recibieron el subsidio sin ser afectados (`niet_gedupeerd`, N = 1,259,825) |
| `cifras.csv` | Real | Las cifras sueltas del caso, cada una con su fuente (claves en la sección «Procedencia») |
| `solicitudes_ilustrativas.csv` | **Ilustrativo** | 200 solicitudes inventadas: grupo (A o B), si la familia tenía derecho al subsidio y el puntaje de riesgo (0 a 1) que les da un modelo de ejemplo |

SHA-256 de `cbs_composicion.csv`: `681042559c626eda414830e7d6ab16800ac9b62fbda516e9cd927513f4089807`
(debe coincidir con `dataset.sha256` en `casos/staging/subsidios-paises-bajos.json`).

`site/casos/8-8/datos.js` es una copia de los tres archivos; si cambias uno, cambia el otro.

## Procedencia

- **`cbs_composicion.csv`:** Centraal Bureau voor de Statistiek, «Jeugdbescherming en de toeslagenaffaire», capítulo 4
  «Relevante achtergrondkenmerken», tabla 4.1 (fila «Herkomstland toeslagaanvrager») y tabla 4.3 (fila «Inkomen van het
  huishouden»),
  <https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2022/jeugdbescherming-en-de-toeslagenaffaire/4-relevante-achtergrondkenmerken>.
  Porcentajes tal como se publicaron (enteros, por eso una columna puede no sumar 100). Quiénes son: `gedupeerd` son las
  personas reconocidas como afectadas con revisión completa («integrale behandeling») que quedaron afectadas entre 2012
  y 2018 (capítulo 2); `niet_gedupeerd` es el grupo de comparación amplio: personas que recibieron el subsidio en los
  mismos años, con el mismo patrón de años de cobro, sin estar registradas como afectadas (capítulo 3). CBS advierte que
  son comparaciones descriptivas y que las características se traslapan (por ejemplo, origen y vivir en una ciudad
  grande). CBS mide el **país de origen** de quien pidió el subsidio, no su nacionalidad.
- **`cifras.csv`**, por clave de fuente:
  - `ap-2020`: Autoriteit Persoonsgegevens, «De verwerking van de nationaliteit van aanvragers van kinderopvangtoeslag»,
    onderzoeksrapport z2018-22445 (publicado el 17 de julio de 2020, según NOS), anexo parlamentario
    <https://zoek.officielebekendmakingen.nl/blg-945542.pdf>. Sección 2.3: el modelo da a cada solicitud un puntaje
    entre 0 y 1; las 100 con el puntaje más alto se revisan a mano y, en principio, todas las de más de 0.8; quien
    revisa no sabe por qué el sistema eligió el caso; el indicador «Nederlanderschap/niet-Nederlanderschap» estuvo en el
    modelo al menos de marzo de 2016 a octubre de 2018. Sección 2.4.3 (casus Arena): una señal sobre 120 a 150 personas
    llevó a consultar a las 6,047 personas con nacionalidad ghanesa que habían pedido el subsidio.
  - `tk-2020`: Tweede Kamer, Parlementaire ondervragingscommissie Kinderopvangtoeslag, «Ongekend onrecht», Kamerstuk
    35 510, nr. 2, 17 de diciembre de 2020, <https://www.officielebekendmakingen.nl/kst-35510-2.pdf>: de 2012 a 2019 se
    dio la calificación «opzet/grove schuld» (intención o negligencia grave) a entre 25,000 y 35,000 personas; una
    muestra posterior encontró que en 94 % de los casos esa calificación, con los criterios de hoy, era injusta (p. 21);
    cerca de dos tercios de las solicitudes de un plan de pagos se rechazaban por esa calificación (p. 15); 25 millones
    de euros para más capacidad de supervisión, que debían recuperarse cada año con menos pagos indebidos (p. 11: «moet wel
    jaarlijks terugverdiend worden»; el informe no dice si el monto era anual).
  - `rijksoverheid-2021`: gobierno de los Países Bajos, transcripción de la conferencia de prensa del 15 de enero de
    2021, <https://www.rijksoverheid.nl/documenten/2021/01/15/letterlijke-tekst-persconferentie-na-ministerraad-15-januari-2021>:
    renuncia del gabinete y primer pago de 30,000 euros a las familias afectadas registradas.
  - `nos-2021`: NOS, 7 de diciembre de 2021,
    <https://nos.nl/artikel/2408587-boete-voor-belastingdienst-van-2-7-miljoen-voor-discriminatie-toeslagenouders>:
    multa de 2.75 millones de euros de la Autoriteit Persoonsgegevens.
  - `cbs-2022-maatwerk`: CBS, «Kenmerken van gedupeerde gezinnen toeslagenaffaire», 28 de junio de 2022,
    <https://www.cbs.nl/nl-nl/maatwerk/2022/26/kenmerken-van-gedupeerde-gezinnen-toeslagenaffaire>: 24,125 personas
    afectadas en el archivo de la oficina de reparación al 1 de abril de 2022, con 63,120 hijos registrados.
  - `cbs-2023`: los tamaños de los dos grupos de `cbs_composicion.csv` (tablas 4.1 y 4.3 y capítulo 3 de la misma
    publicación de CBS).
- **`solicitudes_ilustrativas.csv`:** inventado para el ejercicio con un programa determinista (semilla 88). Los puntajes
  reales de las solicitudes no son públicos. Conserva del caso real solo el mecanismo: un puntaje de 0 a 1, revisión a
  mano desde 0.8 y un indicador que suma puntos a un grupo de solicitantes. En la muestra, los dos grupos tienen la misma
  proporción de solicitudes sin derecho (6 de 150 en A y 2 de 50 en B), para que se vea solo el efecto del indicador.
  Cuántos puntos sumaba el indicador real no es público.

## Licencia

Las cifras de CBS se publican con licencia Creative Commons Atribución 4.0 («Unless otherwise stated, the content of this
website is subject to Creative Commons Attribution»; <https://www.cbs.nl/en-gb/about-us/website/copyright>) y se citan con
su fuente. Las demás cifras son hechos de documentos oficiales y de prensa, citados con su fuente. La transcripción y la
muestra ilustrativa se publican como CC0.
