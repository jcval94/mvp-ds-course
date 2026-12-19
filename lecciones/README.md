# Lecciones del formato nuevo

Las 63 lecciones «Nivel N · Tema» (estilo v2: gancho, apuesta, pistas, fricción,
herramienta, firma, revelación y taquería). Se escriben y revisan como páginas en
Claude; esta carpeta es su copia publicable.

- `nivel-NN/tK-nombre/`: `index.html` y su `arcade.js` (escenas propias de la lección).
- `comun/celebracion.js`: celebración final común (bits y medallas en el navegador,
  clave `tads-lecciones-v1`). Hoy la cargan las 8 lecciones de N1 y N2.
- `lecciones.json`: índice que lee el build y valida el harness.

## Publicación

`scripts/build_pages.py` copia cada lección a `labs/level-N/lecciones/tK-nombre/`.
Al vivir bajo `labs/level-N`, la puerta de Cloudflare (`deploy/cloudflare/functions/labs/_middleware.js`)
deja pasar N1 y N2 y pide acceso de pago desde N3, igual que al resto del nivel.
Como todas comparten origen, el avance local de la celebración ya junta las lecciones
de un mismo nivel. Registrar bits y medallas en Supabase es otra tarea (tablero, l06).

## Al actualizar una lección

1. Baja `index.html` y `arcade.js` de su página y reemplaza los de su carpeta.
2. Si cambia el título o si carga `celebracion.js`, actualiza `lecciones.json`.
3. `python -m harness all`.

Fechas de clase: calendario de la Generación 1 (19 feb a 8 may 2027, sin clases el
26 y 27 de marzo). Cambio local respecto a la página: en N7·T5 el enlace a Rik Huijzer
apunta a su dirección canónica (`huijzer.xyz`), porque el harness rechaza `.pages.dev`.
