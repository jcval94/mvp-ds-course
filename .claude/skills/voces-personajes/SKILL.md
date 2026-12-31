---
name: voces-personajes
description: Da «voz» a los personajes del curso The Agentic Data Scientist con un pitido corto por letra, al estilo de los juegos de rol retro, hecho en el navegador con Web Audio, sin audios ni proveedores ni costo. Úsala siempre que José Carlos pida una voz, un sonido al hablar, pitidos, «que hable como en un juego» o una prueba de voz para un personaje (Don Juan, Paco, el asistente, personajes de casos o lecciones), que agregue o ajuste un personaje, o que lleve estas voces a una lección, lab o caso. No es para el narrador con voz humana ni para las intros con MP3 (eso vive en site/casos/*/voz/).
---

# Voces de personajes

Cada personaje «habla» con un pitido corto por letra mientras su texto aparece. El sonido lo genera el navegador
(`scripts/voces.js`), así que no hay archivos de audio, ni proveedores, ni costo. La receta de sonido está aprobada
por el autor (30 dic 2026): suave, con filtro y a volumen moderado. **No la cambies** sin que él lo pida;
el porqué de cada número está en `references/receta-sonido.md`.

`$V` = `python .claude/skills/voces-personajes/scripts/voces.py` (desde la raíz del repo; solo biblioteca estándar).

## 1. ¿Qué te pide?

| Pide | Haz |
|---|---|
| Voz para un personaje nuevo | paso 2, luego paso 4 |
| Ajustar una voz («más grave», «más lento») | cambia `hz`, `ms`, `vr` o `timbre` en `personajes.json` con `$V agregar` (mismo id), luego paso 4 |
| Escuchar o comparar voces | paso 4 |
| Leer lo que calificó en una página de prueba | `db_list` de la página, colección `notas` (paso 4) |
| Llevar las voces al sitio | paso 5 |

## 2. Diseñar la voz de un personaje

Parte de quién es en la historia, no de un juego. Una voz se distingue por cuatro perillas:

- **Tono (`hz`, 60–900):** grave para mayores o figuras de autoridad (180–260), medio para adultos (300–420),
  agudo para jóvenes, máquinas o personajes ligeros (420–600). Debajo de 150 Hz casi no se oye en bocinas de laptop.
- **Ritmo (`ms` por letra, 20–120):** 55–65 pausado o solemne, 40–50 normal, 30–38 nervioso o con prisa.
- **Variación (`vr`, 0–30 %):** 0 para algo mecánico (el asistente), 4–8 para un adulto, 10–14 para alguien animado.
- **Timbre:** `sine` (redondo) y `triangle` (suave) por omisión. `square` (8 bits) y `sawtooth` (áspero) solo si el
  autor lo pide: aun filtrados son los que más cansan.

Ningún personaje repite el par tono-timbre de otro: entre dos voces del mismo timbre deja al menos 60 Hz.
La frase de prueba sale del curso (lección, lab o caso del personaje), nunca inventada para la ocasión;
si el personaje aún no tiene texto, escribe una línea neutra y dilo.

`$V agregar --id … --nombre … --linea … --timbre … --hz … --ms … --vr … --color "#rrggbb"`. El color solo pinta
la carita de la página de prueba. `$V validar` revisa rangos, ids y que nada suene demasiado fuerte.

## 3. Reglas que no se negocian

- **Originales.** Nunca copies, samplees ni imites sonidos, melodías o voces de un juego existente; «como en los
  juegos de rol retro» describe la técnica, no un juego en particular.
- **Suaves.** Todo pitido pasa por el motor: filtro pasa-bajos (700–1800 Hz), compresor, ataque de 8 ms y caída
  rápida, pico según timbre y tono, volumen general de 60 %. No hagas un `OscillatorNode` suelto en otra parte.
- **Apagadas por defecto en el sitio** (como la VOZ de las intros) y solo después de un toque: el navegador no deja
  sonar audio antes.
- **Accesibles.** El texto va en el DOM con `aria-live`; con `prefers-reduced-motion` el texto aparece completo y sin
  pitidos (el motor ya lo hace).
- **Calificación.** Los pitidos no dan bits ni cuentan para nada.

## 4. Página de prueba (resultados como los que aprobó)

1. `$V validar` y `$V pagina -o /tmp/voces` (con `--solo id1,id2` para mostrar solo los nuevos).
2. Publica `/tmp/voces/index.html` como página nueva o republica la anterior, y declara `capabilities: {db: {}}`:
   las calificaciones y notas se guardan solas en la colección `notas` (un documento por personaje: `calificacion`,
   `notas` y `voz` con su ajuste). El autor pidió que sus notas se guarden sin exportarlas.
3. Lee sus notas con `db_list` antes de cambiar una voz, y pasa su ajuste de `voz` a `personajes.json` solo si él
   dice que se quede.

La página tiene: cada personaje con su carita, su línea escrita letra por letra, botón Hablar, Volver al original,
controles de tono, ritmo, variación y timbre, calificación 1–5, notas y un volumen general.

## 5. Llevarlo al sitio (cuando él lo pida)

Es un cambio de motor de `site/` y es decisión del autor; hazlo en rama y PR. Copia `scripts/voces.js` junto a los
demás motores (`site/casos/` o el que corresponda), lee `personajes.json` en el build, usa solo colores `var(--tq-*)`
y agrega el interruptor «VOZ DE PERSONAJES: NO/SÍ», apagado por defecto. `python -m harness all` antes de cerrar.
