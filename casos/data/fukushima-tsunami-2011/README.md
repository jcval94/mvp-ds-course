# Datos del caso 3.9 (E09) · Fukushima y el tsunami «imposible» · reales

**Datos reales.** Las alturas de tsunami que se usaron o se calcularon para la planta Fukushima Daiichi antes de 2011,
la altura del terreno de la planta, lo que llegó el 11 de marzo de 2011 y el costo, tal como los publican los informes
oficiales. No hay nada simulado: el «asistente» del caso es una pieza didáctica con un error plantado y se avisa en la
página.

| Archivo | Contenido |
| --- | --- |
| `cifras.csv` | `id`, `valor`, `unidad`, `que` (qué es la cifra) y `fuente` (informe que la respalda). Las alturas van en metros sobre el nivel de referencia O.P. (Onahama Peil, el nivel de marea del puerto de Onahama) |

SHA-256 de `cifras.csv`: `5b1d5035b01fdb48756f671253b30324361ce26489ffe82a082487737d1f91ef`
(debe coincidir con `dataset.sha256` en `casos/staging/fukushima-tsunami-2011.json`). `site/casos/3-9/datos.js` copia
`id`, `valor` y `unidad`; `harness/tests/test_caso_pagina.py` puede comprobar que coincidan.

## Procedencia (consultadas el 17 de diciembre de 2026)

- **NAS 2014:** National Academies of Sciences, Engineering, and Medicine, *Lessons Learned from the Fukushima Nuclear
  Accident for Improving Safety of U.S. Nuclear Plants*, cap. 3, <https://nap.nationalacademies.org/read/18294/chapter/6>,
  y resumen, <https://www.nationalacademies.org/read/18294/chapter/4>.
- **IAEA 2015:** *The Fukushima Daiichi Accident*, Technical Volume 2 (Safety Assessment),
  <https://www-pub.iaea.org/MTCD/Publications/PDF/AdditionalVolumes/P1710/Pub1710-TV2-Web.pdf>.
- **TEPCO 2011:** *Fukushima Nuclear Accidents Investigation Report (Interim Report – Supplementary Volume)*, resumen
  del 2 de diciembre de 2011, <https://www.tepco.co.jp/en/press/corp-com/release/betu11_e/images/111202e13.pdf>.
- **Agencia de Reconstrucción de Japón:** *Progress to date*, con el reporte 162 de la FDMA (cifras al 9 de marzo de
  2023), <https://www.reconstruction.go.jp/english/topics/Progress_to_date/250404_c1_s1.pdf>.

## Notas

- **Diferencias entre fuentes (se conservan):** la reevaluación de 2002 es O.P. +5.7 m en NAS e IAEA; el resumen de
  TEPCO da un rango de O.P. +5.4 a +6.1 m según la unidad. La altura de la ola de 2011 «unos 13 m» es la del
  mareógrafo; TEPCO da alturas de inundación de O.P. +11.5 a +15.5 m según la zona y algunas zonas de 16 a 17 m.
- **Recurrencia:** 800 a 1,100 años es lo que NAS atribuye a Minoura et al. (2001). Okamura (AIST, 2013, posterior al
  accidente) habla de intervalos de unos 500 años. El caso usa 1,000 años como número redondo para las cuentas y lo dice.
- **Muertes:** 19,765 confirmadas y 2,553 desaparecidas son del terremoto y el tsunami en 13 prefecturas, e incluyen
  muertes relacionadas con el desastre. No son muertes por radiación: el caso no da cifra de muertes por radiación.
- **Licencia:** cifras de informes públicos, citadas con su fuente. Este CSV es una transcripción del curso.
