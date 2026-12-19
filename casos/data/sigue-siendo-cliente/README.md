# Datos del caso 6.10 (S18) · ¿Sigue siendo cliente? · datos simulados de la taquería

**No son datos reales.** La libreta de pedidos de Tacos Don Juan es inventada para practicar: la taquería, sus clientes,
sus fechas y sus pedidos los generó una simulación. El caso lo dice en pantalla al abrir el expediente (página) y en la
primera celda del cuaderno.

| Archivo | Qué es | Licencia |
| --- | --- | --- |
| `libreta_doce.csv` | Las visitas de los doce clientes con nombre que la página dibuja, en los seis meses (182 días) anteriores al corte de la libreta (domingo 28 de junio de 2026): `cliente`, `dias_antes_del_corte` y `fecha` | CC0 1.0 (creación propia) |

SHA-256 de `libreta_doce.csv`: `059ec2d3ad9645828f828f98e239e831e43f8cdfbd191c4976dfd5ddedf30140`
(debe coincidir con `dataset.sha256` en `casos/staging/sigue-siendo-cliente.json`).

`site/casos/6-10/datos.js` copia estas visitas tal cual (en días antes del corte). La libreta completa (7,090 pedidos de
1,200 clientes entre el 30 de junio de 2025 y el 28 de junio de 2026, y lo que pasó en las doce semanas siguientes) la
genera el cuaderno del caso con una semilla fija, en el backend del curso: no se versiona aquí porque lo que pasó después
del corte es la revelación del caso. Los doce clientes con nombre son los mismos en la página y en el cuaderno.

## Por qué la libreta es simulada

Los tres negocios reales del caso (una aerolínea, una tienda de ropa y la tienda de discos en línea CDNOW) se estudiaron
con sus datos cliente por cliente (Wübben y von Wangenheim, *Journal of Marketing* 72(3), 2008), pero los de la aerolínea
y la tienda de ropa no son públicos. Los de CDNOW circulan en la página de Bruce Hardie
(<https://brucehardie.com/notes/026>), que no declara licencia de uso; por eso no se versionan ni se usan en el cuaderno.
Si el autor confirma una licencia para la muestra de CDNOW, el tramo de Colab puede pasar a datos reales.

## Qué respeta la simulación (y qué no)

- Cada cliente llega un día del año, compra a su propio ritmo (unos cada semana, otros cada varios meses) y, sin avisar,
  un día deja de venir: la misma idea que los modelos de la literatura de marketing (compras al azar mientras el cliente
  sigue activo, y un abandono que no se ve). Los parámetros son inventados.
- No pretende reproducir ninguna cifra del estudio real. Las cifras reales (clientes de cada negocio y aciertos de cada
  método) están en `casos/staging/sigue-siendo-cliente.json`, con su fuente.
