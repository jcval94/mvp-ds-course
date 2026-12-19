# Datos del caso 8.4 · El premio de Netflix · datos reales

**Son datos reales.** Las calificaciones vienen de **MovieTweetings** (Simon Dooms, Universidad de Gante), un conjunto
público de calificaciones de películas sacadas de tuits del tipo «I rated The Matrix 9/10 #IMDb», publicados con la app de
IMDb entre el 28 de febrero de 2013 y el 24 de noviembre de 2021. Escala de 0 a 10.

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `the_martian_primeras_12.csv` | Las 12 primeras calificaciones de *The Martian* (2015) en MovieTweetings, en orden de fecha: `orden`, `fecha_hora_utc`, `calificacion` y `tramo` (`primeras_8` o `siguientes_4`). Sin el número de persona | MIT (MovieTweetings), aviso abajo |
| `cifras.csv` | Cifras del concurso de Netflix y totales de MovieTweetings que usan la intro y la página, con su fuente | Hechos con fuente |

SHA-256 de `the_martian_primeras_12.csv`: `4ccd21b38b194520d7e641bc7b24c46882cf7574d5b15f65eee52e754f271cf0`
(debe coincidir con `dataset.sha256` en `casos/staging/netflix-prize.json`).
SHA-256 de `cifras.csv`: `dbd7f4b213193468041d1ef946ee90a5c6cfae614e5ef147fdd0733fd835a1d5`.

`site/casos/8-4/datos.js` copia estos dos archivos tal cual.

## De dónde salen

- Repositorio: <https://github.com/sidooms/MovieTweetings>, commit `44c525d0c766944910686c60697203cda39305d6`
  (última actualización del conjunto: 24 nov 2021), archivo `latest/ratings.dat`
  (921,398 calificaciones de 71,707 personas a 38,018 películas;
  SHA-256 `f8a46fe159d4bea12d5ea38922807ce1d8e7c2563785ebc84c479357d80feb13`) y `latest/movies.dat` (títulos;
  SHA-256 `0403d193fe09b41b2f1c5451e526d74c8c4d8629adb66646be51ba785018001f`).
- `the_martian_primeras_12.csv`: las calificaciones de la película con id `3659388` (*The Martian*, 2015), ordenadas por su
  marca de tiempo, las 12 primeras (12 sep a 2 oct de 2015, hora UTC). La película tiene 1,403 calificaciones en la libreta;
  su promedio con todas es 8.11.
- **Por qué esta película:** se buscó, entre las películas con al menos 300 calificaciones, una cuyas 8 primeras dieran un
  promedio redondo para hacer la cuenta a mano, y en la que se viera lo mismo que el cuaderno muestra con todas las
  calificaciones: el error con las que el promedio no vio es mayor que con las que sí vio. Es un ejemplo elegido, no una
  prueba; la prueba la hace el cuaderno con 45,990 calificaciones.
- El archivo completo (27.6 MB) no se versiona aquí: el cuaderno del caso lo descarga del commit fijo y comprueba su huella.
- No se usa `users.dat` (traduce cada número de persona a su cuenta de Twitter) y ningún archivo de este repositorio
  guarda el número de persona.

## Por qué no los datos de Netflix ni MovieLens

- **Netflix Prize:** las reglas del concurso (2006) prohibían redistribuir los datos sin permiso escrito de Netflix y usarlos
  con fines comerciales; en 2010 Netflix suspendió un segundo concurso tras una carta de la FTC sobre la privacidad de esos
  datos. Sus cifras sí se citan (`cifras.csv`), con su fuente.
- **MovieLens (GroupLens):** su licencia permite usarlos para investigación, pero prohíbe redistribuirlos sin permiso y
  usarlos con fines comerciales o que generen ingresos sin permiso de GroupLens. El curso es de pago.

## Aviso de licencia de MovieTweetings (MIT)

```
The MIT License (MIT)

Copyright (c) 2013 Simon Dooms

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

Cita pedida por el autor del conjunto: Dooms, S., De Pessemier, T. y Martens, L. (2013). «MovieTweetings: a Movie Rating
Dataset Collected From Twitter». Workshop on Crowdsourcing and Human Computation for Recommender Systems, CrowdRec at
RecSys 2013.
