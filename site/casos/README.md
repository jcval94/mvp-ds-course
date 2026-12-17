# Intros de caso (página) · The Agentic Data Scientist

Gancho público de cada caso: escenas tipo videojuego de 8 bits, sin login, sin cookies, sin servidor. **Todo caso tiene
intro**, también los de «el costo del error», y **toda intro muestra material real del caso** (ver abajo).

| Formato | Para qué caso | Escenas | Duración |
| --- | --- | --- | --- |
| Completo | Caso principal de la clase (ingenio o mixto) | 5: lugar, personas, cifras, interacción, expediente | ~1 min |
| Corto | Caso de «el costo del error» | 3: el material real, el número que no cuadra, el expediente del costo | ~40 s |

La resolución (hipótesis calificada, datos, giro, rúbrica) vive en el cuaderno de Colab. Reparto completo en la skill
`tads-caso-reparto-pagina-colab`; cómo construir una intro con este motor, en `tads-intro-cinematica-8bits`.

## Contrato página ↔ cuaderno

| Página (esta carpeta) | Cuaderno de Colab (repo privado `agentic-ds-backen`, `docs/CINE.md`) |
| --- | --- |
| Termina con el expediente «SIN RESOLVER» y el botón «Abrir el caso en Colab» | Abre con `cine.portada(…, "EXPEDIENTE ABIERTO", …)` y termina con `cine.cierre(…, "CASO X.Y RESUELTO", …)` |
| Una o dos cifras del enigma, redondeadas con honestidad | Las mismas cifras, completas, con su fuente |
| Micro-interacciones sin nota; no guarda nada; sin opciones de respuesta | La apuesta (hipótesis) y las respuestas se piden y registran solo aquí, con `tdd` |
| Una pregunta abierta de cierre, distinta de la explicación calificada | Empieza donde termina la intro y no repite ninguna de sus frases (`PAGINA` del caso) |
| Paleta `--tq-*` de `design/tokens/tokens.css` (sin verde) | Paleta de la Taquería del paquete del alumno (`taqueria/__init__.py`) |

El botón de cada intro apunta al cuaderno vigente (`CUADERNO_URL` del caso en el backend). Si el cuaderno cambia de
archivo en Drive, cambia `colab` en `escenas.js`, el enlace del `noscript` de su `index.html` y `CUADERNOS` en
`site/alumno.js`; `python -m harness all` falla si los tres no coinciden o si un caso que se resuelve en la página tiene
enlace de Colab. Vigentes: 4.1 v1.5 (`1FDzSRkcmVMEQfqrs2Q2MKSXPcZt5HsNT`) y 4.2 v2.7 (`1CLjP6uv1SOg-pBDUEfU-gMqNADigZjrw`).

**No repetir.** El cuaderno copia las líneas de narración de cada intro en `PAGINA["frases"]` y el generador rechaza
el cuaderno si repite alguna. Si cambias las líneas de una intro, avisa en el PR para actualizar `PAGINA` en el
backend. Las piezas que la página ya mostró (rejillas de 100, balanza 44/35) no se repiten en el cuaderno.

## Qué sigue después de la intro (`despues`)
Toda intro termina diciendo qué va a pasar después, para que el paso al caso no tome por sorpresa. La ficha final
pinta, antes del botón, el bloque «QUE SIGUE» con los 2 o 3 títulos de `CASO.despues` (en `escenas.js`):

1. **Dónde** se abre el caso (aquí mismo en la página, o Google Colab en otra pestaña).
2. **Qué se hace primero** (apostar; en Colab, guardar la copia y ejecutar la primera celda).
3. **Qué decisión** se va a tomar o firmar.

Cada título es un texto corto o un objeto `{ t, u, n }` (texto, enlace de ayuda y rótulo del enlace; se abre en otra
pestaña). Los casos que siguen en Colab enlazan así la guía `../../colab.html`. Si un caso no define `despues`, el motor
usa un texto por omisión según tenga `resolver` (página) o `colab`. Los títulos pasan la prueba de spoiler: no nombran la
herramienta ni adelantan el giro. No son líneas de narración. Son textos visibles: los aprueba el autor en el PR.

## Material real del caso (`medios.json`)
Cada carpeta de caso trae `medios.json` con las fotos, grabados, recortes de noticias, documentos o videos reales del
caso. El motor los carga antes de la primera escena (`CASO.medios = 'medios.json'` en `escenas.js`) y las escenas los
muestran con `g.archivo(id, {lado, ms, ancho})` (una pieza «clavada» sobre la escena, con etiqueta FOTO REAL, IMAGEN DE
EPOCA, NOTICIA REAL o DOCUMENTO REAL, pie y crédito) o `g.video(id)` (póster local; YouTube en modo de privacidad
mejorada se carga solo si la persona toca reproducir, y la escena deja de avanzar sola). La ficha final lista los
créditos. Un medio que no está `listo` no se muestra y la escena sigue igual.

| Campo | Qué es |
| --- | --- |
| `id`, `tipo` | Nombre en minúsculas con guiones; `foto`, `grabado`, `recorte`, `documento`, `video` o `recreacion` (dibujo propio que recrea una escena real; la intro lo marca RECREACION) |
| `estado` | `listo` (se muestra) o `candidato` (verificado, falta el archivo) |
| `archivo` / `poster` | Imagen local en `medios/` (webp, jpg, png o avif, hasta 400 KB; ideal 1200 px y ≤ 350 KB). Nunca un enlace a otro sitio |
| `video` | Solo `https://www.youtube-nocookie.com/embed/ID?start=…&end=…`: un fragmento corto. El video no se versiona en el repo |
| `alt`, `pie` | Texto alternativo y pie corto en pantalla |
| `credito`, `licencia`, `fuente` | Autor o archivo; Dominio público, CC0, CC BY x.x, CC BY-SA x.x, Permiso escrito o Cita breve; enlace https de origen |
| `nota` | Obligatoria en una cita breve: qué parte se muestra (un titular, un encabezado) y por qué |
| `spoiler` | La prueba de spoiler de ese medio: qué no revela |
| `pendiente` | Si ningún medio está `listo`, qué falta para tenerlos |

Reglas:
- **Prueba de spoiler** también para el material: la foto o el titular no adelanta el giro ni la herramienta (en 4.1 no
  aparece el retrato de Semmelweis; en 4.2 se recorta solo el encabezado del artículo, no su resumen).
- **Licencia antes que gusto:** dominio público o Creative Commons con crédito; una noticia con derechos solo como cita
  breve (titular o encabezado, con referencia). Nada de capturas de video ni fotos de agencia sin permiso.
- **Casos con víctimas:** el material no muestra víctimas ni escenas de dolor; documentos, lugares y titulares sí.
- Las imágenes se sirven desde el sitio (nada de enlazar en caliente). Con movimiento reducido no hay efecto de
  acercamiento y la pieza se queda hasta que la persona la cierra.
- Si un caso usa video, el aviso de privacidad debe mencionar que YouTube se carga solo a petición de la persona.
- `python -m harness all` valida cada `medios.json`.

## Estructura
- `motor.css`, `motor.js`, `pixel.js`, `comun.js`: motor compartido (no se toca por caso).
  - `motor.js`: bucle de animación, cámara (zoom y paneo con parallax), transiciones de persiana, partículas,
    sacudida y destello, contadores, narración por líneas con avance automático, sonido 8 bits (apagado por defecto).
  - `pixel.js`: primitivas de dibujo (rectángulos, sprites, personajes que caminan, rejillas de 100 cuadros, expediente).
  - `comun.js`: piezas que se repiten (tablero de dos rejillas con contadores, escena final del expediente).
- `4-1/`, `4-2/`: un caso = `index.html` + `escenas.js` (arte, guion y datos de la ficha) + `medios.json` y `medios/`
  (material real del caso).
- `fuentes/`: Press Start 2P y Atkinson Hyperlegible (OFL), servidas desde el propio sitio.
- Colores: solo variables `--tq-*` de `design/tokens/tokens.css` (el harness rechaza colores literales en `site/`).
  `motor.css` las importa con una ruta relativa que funciona en el sitio publicado (`dist/`), donde `design/` queda junto
  a `casos/`. Para ver una intro en local, construye primero (`python -m harness all`) y sirve `dist/`.

## Narración con voz (`voz/`)
- Un MP3 por línea, llamado como el hash de su texto, y `voz/indice.json` con cada línea, su hash y su archivo.
  Voz `onyx` de OpenAI TTS (`gpt-4o-mini-tts`), recomprimida a mono 48 kbps. Límite: 2 MB por intro.
- Si cambias, agregas o quitas una línea, regenera en el mismo cambio: `python scripts/tts_intros <id>` (o `--todos`).
  Solo pide las líneas nuevas, borra las que ya no existen y necesita `OPENAI_API_KEY` en el entorno (nunca en el repo).
  Sin llave local: sube tu rama y el flujo «Voz de intros» (`.github/workflows/voz-intros.yml`) genera los audios con el
  secreto `OPENAI_API_KEY` del repositorio y los sube a la misma rama. También se puede correr a mano desde Actions.
- `python -m harness all` falla si alguna línea no tiene su audio al día, si sobran audios o si la intro pasa de 2 MB.

## Qué hace dinámica cada escena
Cada escena combina un **plano** (la cámara se mueve o hay capas con parallax), un **gesto** (algo se mueve solo: gente
que camina, reloj, pájaros, monedas), una **sorpresa** (sello que golpea, sacudida, cascada de cuadros, contador que
sube) y, cada ~20 s, una **acción del alumno** que nunca se califica. La narración son líneas cortas que avanzan solas y
cada línea dispara un cambio visual. Entre escenas, una persiana de 16 tiras.

## Transiciones entre escenas
Cada escena elige cómo se entra a ella. El motor busca, en orden: `transicion` en la escena, `CASO.transiciones[n]`,
`CASO.transicion` y, si no hay nada, `persiana`. El valor es un nombre o un objeto con opciones:
`{ tipo: 'iris', x: 80, y: 45 }`, `{ tipo: 'titulo', texto: 'CASO 4.1' }` (por omisión «CASO <id>»).

| Nombre | Para qué | Dura (cubrir + pausa) |
| --- | --- | --- |
| `persiana`, `mosaico`, `barrido`, `giro` | Generales: cambio de lugar, de personas a cifras, de pizarrón a mapa | 360–420 ms + 60–80 ms |
| `iris` | Cerrar sobre un punto de interés (`x`, `y` en coordenadas de pantalla) | 480 + 100 ms |
| `titulo` | Barras de cine y título; se usa para entrar al expediente final | 380 + 900 ms |
| `puerta` (4.1), `periodico` (1.2), `humo` (1.1), `agua` (2.1), `apagon` (1.4), `cabina` (13.11), `escarcha` (2.3), `sobres` (4.2) | Ligadas a un caso: usan algo de su historia | 520–760 + 140–200 ms |

Reglas: cada caso usa la suya al menos una vez (hoy, al entrar a la escena 2) y `titulo` al entrar al expediente.
Una transición de caso nunca adelanta el giro ni contradice un dato (la de 13.11 deja los indicadores en blanco, como
en la cabina real; no muestra una aguja que cae). Se dibujan en una capa encima del escenario con `var(--tq-…)`,
sin destellos ni parpadeo rápido; con movimiento reducido la escena cambia en seco. Si `Px` o `requestAnimationFrame`
no están, el motor usa la cortina de CSS de antes. Para una nueva: agrégala a `TRANS` en `motor.js` con `ms`, `pausa`
y `pintar(k, fase, t, op)`, donde `k` va de 0 a 1 al cubrir y de 1 a 0 al descubrir.

## Controles y accesibilidad
- **AUTO: SI/NO** pausa el avance automático (WCAG 2.2.2). Tocar un elemento de la escena también lo detiene.
- **SONIDO** apagado por defecto. **SALTAR** lleva a la ficha final. Teclado: flechas, Enter y Espacio sobre lo tocable.
- **VOZ** apagada por defecto: lee cada línea con su audio de `voz/` (o con la voz es-MX del navegador si falta).
  Mientras habla, el sonido 8 bits baja y el avance automático espera a que termine la línea. La ficha avisa que es
  voz sintética.
- `prefers-reduced-motion`: sin animación ni máquina de escribir, sin avance automático; todo queda en su estado final.
- Texto real en el DOM con región `aria-live`, contraste alto, `noscript` con el resumen y el enlace a Colab.

## Caso nuevo
1. Copia `4-1/` a `X-Y/`; en `index.html` cambia título, descripción, `noscript` y enlace de Colab.
2. En `escenas.js` cambia `CASO` (id, título, `colab`, duraciones, `despues`, herramientas, fuentes, `medios`) y reescribe las
   escenas: formato completo para un caso principal y corto (3 escenas) para uno de «el costo del error».
   Escribe `medios.json`, guarda las imágenes en `medios/` y llama `g.archivo`/`g.video` donde la historia lo pide
   (normalmente en la primera escena, después de la portada).
   Colores solo con `var(--tq-…)`; si hace falta un tono nuevo, agrégalo en `tokens.css` y `tokens.json` (sin verde).
3. Sin apuesta en la página: no ofrezcas opciones de hipótesis ni preguntes lo mismo que la explicación calificada del
   cuaderno; la página siembra la duda y el cuaderno pide la apuesta.
4. Prueba de spoiler: quien solo vea la página no debe poder adivinar el giro. Si la pregunta detonadora o las
   herramientas lo delatan, usa una pregunta más suave y `herramientasOcultas: N`.
5. Cifras: solo con fuente consultada; que coincidan con el cuaderno y que ningún contador termine en un número
   que contradiga el dato (2.8 % se muestra como «menos de 3», nunca «3»).
6. Agrega el caso a `INTROS` en `site/alumno.js` para que su tarjeta muestre «Ver la intro (1 min)».
7. Pruebas (ver abajo) y `python -m harness all`. Publicar a nombre del docente requiere su permiso.

## Pruebas
El motor expone `window.__intro` (`ir(n)`, `estado()`, `g`) para pruebas automáticas. Con Playwright sobre `dist/`:
sin errores de consola; recorrido completo simulado (~45–50 s hasta el botón a Colab, jugando de corrido);
60 fps; móvil 390×844 sin desborde horizontal; modo reducido (`document.getAnimations().length === 0` y estados
finales correctos); teclado; con AUTO apagado se llega a la ficha.

## Modelo y nivel de razonamiento recomendados (puntos de partida; detalle en la skill de reparto)
| Fase | Modelo | Nivel |
| --- | --- | --- |
| Diseñar el caso: reparto página/Colab, gancho, prueba de spoiler, rúbrica | Opus 5.5 (Fable 5.1 si el caso es delicado) | high |
| Construir escenas, motor y cuaderno (trabajo ya especificado) | Sonnet 5.5 | medium; high para motor nuevo o una animación que no sale en 2 intentos |
| QA mecánico: capturas, desbordes, consola, enlaces, formato | Haiku 5.5 (subagente) | low–medium |
| Revisión independiente de cifras, spoilers y accesibilidad | Opus 5.5, agente aparte que no vio el trabajo | high |

## Pendiente
- Material real: el grabado del hospital (4.1) y el campanario (4.2) ya están `listo` (2 nov 2026). Falta el encabezado
  del artículo de Science (4.2, cita breve).
- `volver: '../../index.html'` lleva a la portada del sitio; cambiarlo si el área del alumno debe ser el destino.
- Duración del cuaderno (`~50 min`) es la estimación base; ajustar por caso.
