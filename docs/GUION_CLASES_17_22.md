# Guion docente · clases 17 a 22 (Módulo 8 · Patrones y futuro, Módulo 9 · Tu equipo de agentes y Módulo 10 · Firmar la decisión)

**Estado:** propuesta del 27 dic 2026 para el autor, con el mismo formato que `GUION_CLASES_13_16.md`. Es material
docente: vive en `docs/` y no entra a `dist/`. Aquí no hay claves de retos ni rúbricas (están en el backend privado y en
el panel docente). Qué caso va en cada clase: `ESTRUCTURA_GENERACION_1.md`. Diseño de cada caso en la página (sin
claves): `docs/casos-pagina/`.

**Lo nuevo en estas seis clases:**

- **Dos casos mixtos:** 9.1 «Lo que sabe la tarjeta» (clase 17) y 10.3 «Google Flu Trends» (clase 18). Empiezan en la
  página y terminan en un cuaderno corto de Colab: agrupar la tabla completa de clientes de la taquería en 9.1 y comparar
  un pronóstico contra una regla simple semana por semana en 10.3. **Mientras los cuadernos no estén en Drive, el botón
  de la página dice «Cuaderno en preparación».** El cuaderno de 10.3 descarga la serie de Google al correr: hay que
  probarlo antes de la clase.
- **14.1 «¿Justo para quién?» se resuelve completo en la página**, aunque `PAGINA_O_COLAB.md` lo planeó mixto: el archivo
  de ProPublica no declara licencia y trae nombres de personas, así que la página trabaja con conteos agregados. Desde la
  clase 19 ya no hay Colab.
- **El Módulo 9 trabaja con un asistente de verdad.** En 9.6 «¿Qué le delego al asistente?» (clase 19) el alumno prueba
  una tarea con Claude en otra pestaña. Si alguien no tiene acceso, la página tiene la opción «No pude probarlo» y el
  caso sigue.
- **Seis casos con aviso de contenido:** 9.2 «87 meses» (inversores que lo perdieron todo), 8.10 «¿Cerrar o esperar?»
  (la influenza de 2009), 14.1 (personas acusadas), 10.6 «Sin nombre» (el expediente médico de una persona real), 10.7
  «El siguiente despegue» (dos pilotos muertos en 1935) y 10.8 «¿Quién firmó?» (los dos accidentes del 737 MAX). El
  docente lee el aviso en voz alta antes de abrir la intro. En estos casos no se hacen chistes ni se usa la opción
  irónica, y no hay rostros ni testimonios de víctimas. En 10.6 nadie dice ni adivina datos de salud de nadie.
- **Datos simulados que el caso avisa:** los clientes de la taquería en 9.1, el padrón de votantes de 10.6, las acciones
  del agente en 15.4, las tareas y la cafetería de 9.6 y los pedidos de la taquería de 8.10. Las cifras de los estudios y
  de los expedientes sí son reales. Conviene repetir el aviso en voz alta cuando aparece.
- **Seis ids provisionales:** D08 «Cerrar la ciudad con pocos datos» es `8.10`, S20 «La frontera irregular» `9.6`, S21
  «Más lentos con IA» `9.7`, E66 Sweeney `10.6`, S01 «El bombardero que nadie podía volar de memoria» `10.7` y E61
  «737 MAX» `10.8`, hasta que el autor los confirme. En Mi avance aparecen con esos números.
- **La clase 22 cierra el curso** con la presentación del proyecto «Mi decisión» y un guiño al primer caso (los
  bombarderos de Wald).

**Tiempos de referencia** (`site/tiempos.json`): 9.1 ~35 min (15 en la página y 20 en Colab) · 9.2 ~20 · 8.10 ~45 ·
10.3 ~35 (15 y 20) · 9.6 ~45 · 12.7 ~25 · 9.7 ~45 · 15.4 ~20 · 14.1 ~45 · 10.6 ~25 · 10.7 ~40 · 10.8 ~25. El mínimo de
cada clase es su caso principal; el de costo pasa a tarea si no alcanza el tiempo. En un caso mixto, si la clase se
alarga, el cuaderno pasa a tarea desde el encargo al asistente.

## Antes de la clase 17 (checklist del docente)

| Cuándo | Qué | Dónde |
| --- | --- | --- |
| 2 semanas antes | SQL de los doce casos cargado (9.1, 9.2, 8.10, 10.3, 9.6, 12.7, 9.7, 15.4, 14.1, 10.6, 10.7 y 10.8) | Supabase → SQL Editor, o el instalador |
| 2 semanas antes | Cuadernos de 9.1 y 10.3 subidos a Drive y su enlace puesto en la página (`CUADERNO_URL`) y en el backend | Drive, `site/casos/9-1/` y `10-3/` |
| 2 semanas antes | Clases 17 a 22 del calendario con su caso y su liga de Meet. La clase 20 cae el sábado 1 de mayo (día feriado): confirmar si se da | `admin.html` → Clases |
| 1 semana antes de la clase 18 | Correr el cuaderno de 10.3 en una cuenta nueva de Colab: descarga la serie de Google de una copia en GitHub | Colab |
| 1 semana antes de la clase 19 | Confirmar que cada alumno puede abrir un asistente (Claude) en otra pestaña; probar la tarea de la cafetería | `casos/9-6/` |
| 1 semana antes de la clase 22 | Recordar el formato de la presentación de «Mi decisión» (5 min por persona: decisión, dos verificaciones, firma) | Mensaje al grupo |
| 1 día antes | Recorrer el caso principal y el de costo del día con una cuenta de prueba, en celular y en laptop; en las clases 17 y 18, correr el cuaderno de punta a punta | `casos/<carpeta>/`, Colab |
| 1 día antes | Imprimir el expediente y la firma de cada caso del día (plan sin internet) | `docs/casos-pagina/` |
| 30 min antes | Dos pestañas: `practica/vivo.html` (proyector) y el panel docente (avance por sección) | — |

## Clase 17 · vie 23 abr · «Encontrar lo raro» (180 min con dos descansos de 10)

Hábitos del día: `decision` (¿qué decisión cambia con esto?) en «Lo que sabe la tarjeta» y `verificar` (¿cómo lo
verifico?) en «87 meses».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html` → «5 de lo que ya vio el grupo». Apuesta rápida de 8.8: «¿a quién le cayó el error que no se contaba?» | Contesta desde el celular | Mano alzada |
| 10–25 | **Lo que sabe la tarjeta**, tramo en la página (`casos/9-1/`) | Proyecta la intro. Repite que los clientes de la taquería son simulados. Antes de mover los centros, pide que cada quien diga cuántos tipos de cliente cree que tiene Don Juan | Expediente, apuesta, la libreta y los centros, hasta el botón al cuaderno | Si alguien queda con los centros atorados, que empiece de nuevo con el botón de la tarjeta |
| 25–45 | **Lo que sabe la tarjeta**, tramo en Colab | Pide abrir el cuaderno desde el botón y leer el encargo al asistente antes de ejecutar. Camina el panel | La tabla completa, el encargo, sus dos comprobaciones, firma y revelación | Si el cuaderno aún no está en Drive o Colab no responde, el grupo decide los volantes con la nube de la página y el cuaderno pasa a la tarea |
| 45–55 | Descanso | | | |
| 55–85 | Laboratorio de grupos | Parejas | `labs/level-8/clustering.html` | Si sobra tiempo, `labs/level-8/reduccion-dimensional.html` |
| 85–95 | Descanso | | | |
| 95–115 | **87 meses** en la página (`casos/9-2/`) | Lee el aviso de contenido antes de abrir la intro. No nombra el fondo ni a las personas: aparecen en la revelación | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 115–145 | Laboratorio de anomalías | Parejas | `labs/level-8/deteccion-anomalias.html` | — |
| 145–170 | Transferir: lo raro que vale una revisión | En parejas: «¿qué número de tu trabajo es demasiado bueno para ser cierto?» y «¿contra qué referencia lo compararías?» | Comparte su pieza de «Mi decisión» | Usa la taquería de 9.2 (la caja que cuadra al peso) |
| 170–180 | Cierre | El criterio en una frase de cada caso. Tarea con fecha | — | — |

## Clase 18 · sáb 24 abr · «Pronosticar la próxima ola»

Hábitos del día: `decision` en «¿Cerrar o esperar?» y `fuera` (¿funciona fuera de mis datos?) en «Google Flu Trends».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 9.1: «¿qué volante cambió al agrupar?» | Contesta | Mano alzada |
| 10–55 | **¿Cerrar o esperar?** en la página (`casos/8-10/`) | Lee el aviso de contenido. Los partes llegan de uno en uno: pide que el grupo decida en voz alta cada día antes de ver el siguiente, y que nadie busque qué pasó | Decide día por día, el informe del asistente, la reapertura, firma | Si alguien se atora en las fechas, que lo deje para la tarea y siga a la firma |
| 55–65 | Descanso | | | |
| 65–80 | **Google Flu Trends**, tramo en la página (`casos/10-3/`) | Proyecta la intro. En la curva, pide que digan cuándo creen que llegará el pico del invierno siguiente | Expediente, apuesta, la curva y la regla de hace dos semanas, hasta el botón al cuaderno | — |
| 80–100 | **Google Flu Trends**, tramo en Colab | Pide correr la primera celda de inmediato, porque descarga datos. Mientras baja, que lean el encargo al asistente | La comparación semana por semana, la revisión del asistente, firma y revelación | Si la descarga falla o Colab no responde, el docente proyecta su cuaderno ya corrido; el cuaderno pasa a la tarea |
| 100–110 | Descanso | | | |
| 110–145 | Laboratorio de series de tiempo | Parejas | `labs/level-9/series-tiempo.html` | Si sobra tiempo, `labs/level-9/validacion-temporal.html` |
| 145–170 | Transferir: tu pronóstico contra lo ingenuo | En parejas: elegir algo que su trabajo pronostica y escribir cuál sería la regla ingenua y con qué semanas la compararían | Comparte su pieza de «Mi decisión» | Usa la taquería de 8.10 (los pedidos que llegan tarde) |
| 170–180 | Cierre del módulo 8 | Repasa `decision` y `fuera`. Avisa que la clase 19 usa un asistente en otra pestaña. Tarea con fecha | — | — |

## Clase 19 · vie 30 abr · «Cómo piensa (y alucina) un LLM»

Hábitos del día: `decision` en «¿Qué le delego al asistente?» y `verificar` en «Las citas del escrito».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 10.3: «¿contra qué regla comparaste el pronóstico?» | Contesta | Mano alzada |
| 10–15 | Abre el Módulo 9 | Dice la regla del módulo: la IA hace el trabajo y una persona verifica y firma | Escucha | — |
| 15–60 | **¿Qué le delego al asistente?** en la página (`casos/9-6/`) | Proyecta la intro. Antes de abrir el segundo marcador, pide una votación: ¿la ayuda del asistente es pareja en todas las tareas? En la prueba, cada quien abre Claude en otra pestaña con su propio encargo | Resuelve el caso: los marcadores, la prueba con el asistente, el plan de la semana, firma | Si alguien no puede abrir el asistente, elige «No pude probarlo» y sigue |
| 60–70 | Descanso | | | |
| 70–100 | Laboratorio del contexto | Parejas | `labs/level-13/contexto-conocimiento.html` | Si sobra tiempo, `labs/level-13/modelo-sistema.html` |
| 100–110 | Descanso | | | |
| 110–135 | **Las citas del escrito** en la página (`casos/12-7/`) | Proyecta la intro. Pide que nadie busque los nombres de las citas en internet hasta firmar | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 135–165 | Transferir: tu caso dorado | En parejas: elegir una tarea que delegarían y escribir una pregunta con respuesta conocida para probar al asistente antes de creerle | Comparte su pieza de «Mi decisión» | Usa la taquería de 9.6 |
| 165–180 | Cierre | Frases del día. Tarea con fecha | — | — |

## Clase 20 · sáb 1 may · «Delegar a un agente sin perder el control»

Hábitos del día: `mide` (¿qué mide realmente este número?) en «246 tareas y una moneda» y `firmar` (¿quién firma la
decisión?) en «Once veces».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 12.7: «¿qué comprobaste de cada cita?» | Contesta | Mano alzada |
| 10–55 | **246 tareas y una moneda** en la página (`casos/9-7/`) | Proyecta la intro. Antes de abrir el registro, cada quien anota su número en la apuesta; no se comentan en voz alta hasta la revelación | Resuelve el caso: el reloj, lo esperado, el informe del asistente, lo que creyeron, firma | Si alguien se atora en la cuenta de lo esperado, que lo deje para la tarea y siga a la firma |
| 55–65 | Descanso | | | |
| 65–95 | Laboratorio del entorno de un agente | Parejas | `labs/level-13/harness-entorno.html` | Si sobra tiempo, `labs/level-13/loops-estado.html` |
| 95–105 | Descanso | | | |
| 105–125 | **Once veces** en la página (`casos/15-4/`) | Proyecta la intro. Repite que las acciones del agente son ilustrativas y que las citas son de lo que se publicó | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 125–165 | Transferir: la tabla de permisos de tu agente | En parejas: elegir una tarea que darían a un agente y llenar qué puede hacer solo, qué nunca y dónde firma una persona | Comparte su pieza de «Mi decisión» | Usa la taquería de 15.4 |
| 165–180 | Cierre del módulo 9 | Repasa `mide` y `firmar`. Tarea con fecha | — | — |

## Clase 21 · vie 7 may · «Lo que el modelo no debía saber»

Hábitos del día: `quien` (¿quién paga el error?) en «¿Justo para quién?» y `verificar` en «Sin nombre».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 9.7: «¿qué número usarías para decidir?» | Contesta | Mano alzada |
| 10–15 | Abre el Módulo 10 | Dice que el módulo termina con la firma de «Mi decisión» en la clase 22 | Escucha | — |
| 15–60 | **¿Justo para quién?** en la página (`casos/14-1/`) | Lee el aviso de contenido. En la apuesta, cada quien elige qué tendría que ser igual entre los dos grupos; no se discute hasta la balanza. Recuerda que la clase 16 ya contó errores por grupo: hoy la pregunta es qué error se deja desparejo | Resuelve el caso: la marca, los errores, la balanza, el informe del asistente, firma | Si alguien se atora en la balanza, que lo deje para la tarea y siga a la firma |
| 60–70 | Descanso | | | |
| 70–100 | Laboratorio de ética y sesgo | Parejas | `labs/level-11/etica-sesgo.html` | Si sobra tiempo, `labs/level-11/reproducibilidad.html` |
| 100–110 | Descanso | | | |
| 110–135 | **Sin nombre** en la página (`casos/10-6/`) | Lee el aviso de contenido. Repite que el padrón es ilustrativo y que nadie dice ni adivina datos de salud | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 135–165 | Transferir: lo que tu archivo deja ver | En parejas: elegir un archivo de su trabajo sin nombres y escribir qué tres datos juntos bastarían para saber de quién es cada fila | Comparte su pieza de «Mi decisión» | Usa la taquería de 10.6 (el club de cumpleaños) |
| 165–180 | Cierre | Frases del día. Recuerda el formato de la presentación de la clase 22. Tarea: dejar lista la firma de «Mi decisión» | — | — |

## Clase 22 · sáb 8 may · «Firmo esta decisión» (última clase)

Hábitos del día: `simple` (¿alcanza con algo simple?) en «El siguiente despegue» y `firmar` en «¿Quién firmó?».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 14.1: «¿qué error dejaste desparejo y quién lo paga?» | Contesta | Mano alzada |
| 10–50 | **El siguiente despegue** en la página (`casos/10-7/`) | Lee el aviso de contenido. Antes de leer el informe de la junta, pide que digan qué cambiarían. Al cierre, menciona en una línea que el curso empezó con otros bombarderos | Resuelve el caso: el informe, los pasos, el borrador del asistente, la prueba, firma | — |
| 50–60 | Descanso | | | |
| 60–85 | **¿Quién firmó?** en la página (`casos/10-8/`) | Lee el aviso de contenido antes de abrir la intro. La cifra de víctimas se dice una sola vez, en el aviso | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea; la presentación va primero |
| 85–95 | Descanso | | | |
| 95–165 | Presentación de «Mi decisión» | Cronometra 5 min por persona: la decisión en una frase, dos verificaciones, lo que no se sabe y la firma. Pregunta una sola cosa: «¿qué te haría cambiar de decisión?» | Presenta y firma | Si el grupo es grande, se presenta en dos salas de Meet con un compañero que cronometra |
| 165–180 | Cierre del curso | Repasa los diez hábitos con «Cómo va la práctica del grupo». Explica qué sigue después del curso | — | — |

El laboratorio de la clase 22 (`labs/level-14/readiness-operativo.html`, y `labs/level-14/monitoreo.html` si sobra
tiempo) queda como tarea opcional, porque la presentación ocupa el bloque largo.

## Plan sin internet

Igual que en las clases anteriores: los casos de la página guardan en el navegador y suben al volver la red. Si nadie
tiene red, el docente proyecta la intro y el expediente desde su laptop y el grupo trabaja la apuesta y la firma en papel.
El tramo de Colab de los casos mixtos (9.1 y 10.3) y la prueba con el asistente de 9.6 necesitan red: si se cae, ese
tramo pasa a la tarea y el bloque se usa para el laboratorio o para el caso de costo del día. La presentación de «Mi
decisión» puede hacerse por teléfono o en la siguiente sesión de dudas.

## Después de cada clase

- Panel docente: quién no terminó el caso principal (va a la tarea) y qué respuestas abiertas calificar. En los casos
  mixtos, revisar que quien terminó la página también abrió el cuaderno.
- `practica/vivo.html` → «Cómo va la práctica del grupo»: los micro-casos con menor acierto a la primera son los temas de
  la sesión de dudas.
- Después de la clase 22: revisar en el panel quién tiene firmado «Mi decisión».

## Pendiente para el autor

- Subir los cuadernos de 9.1 y 10.3 a Drive y poner su enlace en `CUADERNO_URL` (página) y en el backend. En 10.3,
  elegir la fuente de la serie de Google (hoy, una copia en GitHub).
- Confirmar que 14.1 queda en la página. Con eso, desde la clase 19 no hay Colab; `PAGINA_O_COLAB.md` sugiere una
  práctica «taquería» en la clase 20 o 21.
- Confirmar los ids 8.10 (D08), 9.6 (S20), 9.7 (S21), 10.6 (E66), 10.7 (S01) y 10.8 (E61).
- Decidir si la clase 20 se da el sábado 1 de mayo (feriado).
- Las decisiones de diseño de esta tanda (errores plantados, licencias, cifras completadas de 9.2, material real) están
  en la descripción del PR.
- No hay micro-casos de práctica marcados para las clases 17 a 22 en `sql/practica/microcasos.sql` (backend): la
  recuperación usa «5 de lo que ya vio el grupo».
- El guion de las clases 3 y 4 está en `GUION_CLASES_3_4.md`.
