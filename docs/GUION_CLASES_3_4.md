# Guion docente · clases 3 y 4 (Módulo 2 · Ver para decidir)

**Estado:** propuesta del 27 dic 2026 para el autor, con el mismo formato que `GUION_CLASES_1_2.md` y
`GUION_CLASES_5_8.md`. Es material docente: vive en `docs/` y no entra a `dist/`. Aquí no hay claves de retos ni
rúbricas (están en el backend privado y en el panel docente). Qué caso va en cada clase: `ESTRUCTURA_GENERACION_1.md`.
Diseño de cada caso en la página (sin claves): `docs/casos-pagina/`.

**Lo nuevo en estas dos clases:**

- **Todo en la página, sin Colab.** Las clases 1 a 4 nunca usan Colab (`PAGINA_O_COLAB.md`). El primer cuaderno llega en
  la clase 5.
- **Los cuatro casos tienen aviso de contenido:** 2.1 «John Snow: ¿el agua o el aire?» (muertes por cólera en Londres,
  1854), 2.3 «Challenger: ¿lanzarías mañana?» (siete astronautas), 2.2 «Nightingale: ¿de qué mueren los soldados?»
  (soldados en Crimea) y 2.4 «Hyde: ¿cuándo habría sonado la alarma?» (homicidios reales). El docente lee el aviso en voz
  alta antes de abrir la intro. No hay chistes ni opción irónica, ni rostros o testimonios de víctimas.
- **Datos reales:** las cifras de Snow (1855 y 1856), la tabla de Nightingale (1858), los 23 vuelos del informe de la
  Comisión Rogers y los registros del caso Shipman. La rosa del asistente en 2.2 es una reconstrucción con esas mismas
  cifras; la página lo avisa.
- **Primer encargo de gráficas al asistente.** El trabajo con IA del módulo es pedir una gráfica y revisar ejes,
  denominadores y filas antes de usarla. Conviene decirlo en voz alta al abrir la clase 3.

**Tiempos de referencia** (`site/tiempos.json`): 2.1 ~40 min · 2.3 ~25 · 2.2 ~40 · 2.4 ~25. El mínimo de cada clase es su
caso principal; el de costo pasa a tarea si no alcanza el tiempo.

## Antes de la clase 3 (checklist del docente)

| Cuándo | Qué | Dónde |
| --- | --- | --- |
| 2 semanas antes | Confirmar que 2.1, 2.2, 2.3 y 2.4 siguen en la base (ya estaban cargados al 27 dic 2026) | Supabase → tabla `casos` |
| 2 semanas antes | Clases 3 y 4 del calendario con su caso y su liga de Meet | `admin.html` → Clases |
| 1 día antes | Recorrer el caso principal y el de costo del día con una cuenta de prueba, en celular y en laptop | `casos/<carpeta>/` |
| 1 día antes | Imprimir el expediente y la firma de cada caso del día (plan sin internet) | `docs/casos-pagina/` |
| 30 min antes | Dos pestañas: `practica/vivo.html` (proyector) y el panel docente (avance por sección) | — |

## Clase 3 · vie 26 feb · «El mapa que detuvo una epidemia» (180 min con dos descansos de 10)

Hábitos del día: `comparar` (¿contra qué lo comparo?) en «John Snow» y `faltan` (¿qué falta en mis datos y por qué?) en
«Challenger».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html` → «5 de lo que ya vio el grupo». Apuesta rápida de 1.2: «¿quién no contestó la encuesta?» | Contesta desde el celular | Mano alzada |
| 10–15 | Abre el Módulo 2 | Dice la regla del módulo: una gráfica sirve si responde una pregunta, con el denominador correcto | Escucha | — |
| 15–55 | **John Snow** en la página (`casos/2-1/`) | Lee el aviso de contenido. Proyecta la intro. En el mapa de la calle, pide que digan en voz alta qué explica las muertes antes del primer reto; no corrige | Resuelve el caso: la calle, el asilo, el sur de Londres, la gráfica del asistente, firma | Si alguien se atora en la tasa, que lo deje para la tarea y siga a la firma |
| 55–65 | Descanso | | | |
| 65–95 | Laboratorio de comparación visual | Parejas | `labs/level-2/comparacion-visual.html` | Si sobra tiempo, `labs/level-2/distribuciones.html` |
| 95–105 | Descanso | | | |
| 105–130 | **Challenger** en la página (`casos/2-3/`) | Lee el aviso de contenido antes de abrir la intro. En la gráfica, no adelanta qué vuelos faltan | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 130–165 | Transferir: tu gráfica y su denominador | En parejas: elegir una gráfica de su trabajo y escribir contra qué compara, qué denominador usa y qué filas deja fuera | Comparte su pieza de «Mi decisión» | Usa la taquería de 2.1 |
| 165–180 | Cierre | El criterio en una frase de cada caso. Tarea con fecha | — | — |

## Clase 4 · sáb 27 feb · «La rosa que cambió un hospital»

Hábitos del día: `mide` (¿qué mide realmente este número?) en «Nightingale» y `comparar` en «Hyde».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 2.3: «¿qué vuelos faltaban en la gráfica?» | Contesta | Mano alzada |
| 10–50 | **Nightingale** en la página (`casos/2-2/`) | Lee el aviso de contenido. Proyecta la intro. En la tabla, pide que digan de qué creen que morían más los soldados antes del primer reto | Resuelve el caso: la tabla, el año completo, la tasa de un mes, la rosa del asistente, firma | Si alguien se atora en la tasa anual, que lo deje para la tarea y siga a la firma |
| 50–60 | Descanso | | | |
| 60–90 | Laboratorio de resumen numérico | Parejas | `labs/level-2/resumen-numerico.html` | Si sobra tiempo, `labs/level-2/valores-atipicos.html` |
| 90–100 | Descanso | | | |
| 100–125 | **Hyde** en la página (`casos/2-4/`) | Lee el aviso de contenido antes de abrir la intro. En lo esperado, no adelanta cuándo habría sonado la alarma | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 125–160 | Transferir: lo esperado contra lo observado | En parejas: elegir un número de su trabajo y escribir qué valor esperarían, contra qué lo comparan y cuándo encenderían una alarma | Comparte su pieza de «Mi decisión» | Usa la taquería de 2.4 |
| 160–180 | Cierre del módulo 2 | Repasa `comparar`, `faltan` y `mide` con «Cómo va la práctica del grupo». Avisa que la clase 5 abre el primer cuaderno de Colab y que hay que traer la cuenta de Gmail lista. Tarea con fecha | — | — |

## Plan sin internet

Igual que en las clases 1 y 2: los casos de la página guardan en el navegador y suben al volver la red. Si nadie tiene
red, el docente proyecta la intro y el expediente desde su laptop y el grupo trabaja la apuesta y la firma en papel.

## Después de cada clase

- Panel docente: quién no terminó el caso principal (va a la tarea) y qué respuestas abiertas calificar.
- `practica/vivo.html` → «Cómo va la práctica del grupo»: los micro-casos con menor acierto a la primera son los temas de
  la sesión de dudas.

## Pendiente para el autor

- No hay micro-casos de práctica marcados para las clases 3 y 4 en `sql/practica/microcasos.sql` (backend): la
  recuperación usa «5 de lo que ya vio el grupo».
