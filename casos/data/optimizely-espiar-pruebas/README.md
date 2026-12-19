# Datos del caso 5.6 · Optimizely y el problema de espiar las pruebas · cifras reales y pruebas simuladas

Dos tipos de archivo. La página del caso lo dice en pantalla al abrir el expediente y en cada tablero simulado.

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `cifras.csv` | **Cifras reales publicadas** (Optimizely 2015, Miller 2010, Johari, Pekelis y Walsh 2015, Armitage, McPherson y Rowe 1969): `id`, `valor`, `unidad`, `que`, `fuente` | Datos factuales citados con su fuente; la tabla se ofrece bajo CC0 1.0 |
| `boton.csv` | **Prueba A/B simulada** de 14 días del botón de una tienda en línea: visitas y conversiones acumuladas de A y B por día y la confianza que mostraría un tablero | CC0 1.0 (creación propia) |
| `espejo.csv` | **20 pruebas espejo simuladas** (B es una copia exacta de A), 14 días cada una, con la confianza de cada día | CC0 1.0 (creación propia) |
| `generar.py` | Script determinista que produce `boton.csv` y `espejo.csv` (solo biblioteca estándar) | CC0 1.0 |

SHA-256 (deben coincidir con `dataset.sha256` en `casos/staging/optimizely-espiar-pruebas.json` para `boton.csv`):

- `boton.csv`: `72092f45c3da7508cec23b20ecb26540d7619a8ea128f9de50b20b9b1787bd51`
- `espejo.csv`: `7b3ab814d695cc5470b4bf089288a82dcef37b01573051febf9267fe80a5d2e8`
- `cifras.csv`: `07f88e55b5c4fc19536c336898fb93438d9337ff718a5895bb30c3ddac90fefd`

`site/casos/5-6/datos.js` copia los tres; el cuaderno del caso (backend, `casos/caso_5_6.py`) copia `boton.csv` y simula
sus propias 500 pruebas con la misma receta.

## Por qué las pruebas son simuladas

Las pruebas A/B de las empresas que usaban Optimizely no son públicas: el artículo de Optimizely (2015) publica solo
resúmenes (porcentajes de pruebas con ganador), no las pruebas una por una. Para que el alumno mire un tablero día por día
hace falta una prueba completa, así que se simula con una receta que no esconde nada:

- En las 21 pruebas, **A y B son iguales**: las dos convierten 5 de cada 100 visitas.
- Cada día llegan 800 visitas; una moneda decide si ven A o B.
- La «confianza» es la del tablero clásico: (1 − p) × 100 de la prueba z de dos proporciones con varianza común, a dos
  colas, redondeada a un decimal. Un tablero «declara ganador» cuando la confianza llega a 95.
- 14 días suman unas 11,200 visitas, del orden de la mediana de 10,000 visitas de los experimentos que Optimizely volvió a
  calcular en 2015.
- Las semillas (2764 para el botón, 2051 para las pruebas espejo) se eligieron con las reglas que escribe `generar.py`
  para que la historia se lea clara: el botón pasa de 95 el día 4 y no antes; de las 20 pruebas espejo, 5 pasan de 95
  algún día y 1 el día 14; ninguna confianza cae entre 94.5 y 95.5. **Es una historia ilustrativa, no una estimación:**
  la proporción real de pruebas que cruzan se mide en el cuaderno con 500 pruebas.

Ninguna cifra de `boton.csv` ni de `espejo.csv` debe citarse como dato de Optimizely ni de ninguna empresa.

## Procedencia de `cifras.csv` (consultadas el 19 de diciembre de 2026)

- **Pekelis (Optimizely), 20 ene 2015:** L. Pekelis, «The story behind our Stats Engine», blog de Optimizely,
  <https://www.optimizely.com/insights/blog/statistics-for-the-internet-age-the-story-behind-optimizelys-new-stats-engine/>.
  Simulación de millones de pruebas A/A de 5,000 visitas: mirar después de cada visita, 57 % con ganador o perdedor al
  menos una vez; cada 500 visitas, 26 %; cada 1000, 20 %. 48,000 experimentos históricos (mediana de 10,000 visitas):
  la estadística de horizonte fijo declaró ganador o perdedor en 36 % (cuando se detuvo la prueba) y Stats Engine en 22 %.
  Desde el 21 de enero de 2015 Stats Engine calcula los resultados de todos los clientes.
- **Miller 2010:** E. Miller, «How Not To Run an A/B Test», 18 de abril de 2010,
  <https://www.evanmiller.org/how-not-to-run-an-ab-test.html>. Conversión de 50 %, revisión después de cada observación
  hasta 150 y alto al primer 5 % de significancia: 26.1 % de falsos positivos. Recomienda fijar el tamaño de muestra antes
  de empezar.
- **Johari, Pekelis y Walsh 2015:** «Always Valid Inference: Bringing Sequential Analysis to A/B Testing»,
  arXiv:1512.04922 (primera versión, 15 dic 2015; versión 3, 16 jul 2019), <https://arxiv.org/abs/1512.04922>. La frase
  «aun con 10,000 muestras, el error tipo I puede multiplicarse fácilmente por cinco con monitoreo continuo» está en la
  introducción de la versión 3 (2019); la primera versión no la trae (en su sección 2 da otra medida de la inflación).
  Por eso, donde se cita el «cinco», se cita la versión de 2019. La metodología se puso en producción en la plataforma
  de pruebas A/B donde trabajaban dos de los autores (Optimizely).
- **Armitage, McPherson y Rowe 1969:** «Repeated significance tests on accumulating data», J. R. Statist. Soc. A 132,
  235-244 (referencia confirmada en la lista de referencias de JRSS B 51(3), <https://academic.oup.com/jrsssb/article/51/3/334/7027871>).
  No se leyó el artículo: el caso no cita cifras suyas.
