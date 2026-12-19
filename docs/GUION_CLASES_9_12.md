# Guion docente · clases 9 a 12 (Módulo 5 · ¿Funcionó? y apertura del Módulo 6 · Dónde viven los datos)

**Estado:** propuesta del 19 dic 2026 para el autor, con el mismo formato que `GUION_CLASES_5_8.md`. Es material docente:
vive en `docs/` y no entra a `dist/`. Aquí no hay claves de retos ni rúbricas (están en el backend privado y en el panel
docente). Qué caso va en cada clase: `ESTRUCTURA_GENERACION_1.md`. Diseño de cada caso en la página (sin claves):
`docs/casos-pagina/`.

**Lo nuevo en estas cuatro clases:**

- **Los primeros casos mixtos:** 5.6 Optimizely (clase 10) y S18 ¿Sigue siendo cliente? (clase 12) empiezan en la página
  (intro, expediente, apuesta y la primera lectura que falla) y terminan en un cuaderno corto de Colab (unos 20 minutos)
  con el tramo que necesita código: repetir cientos de pruebas en 5.6 y escribir una consulta SQL en S18. La página
  termina con el botón al cuaderno. **Mientras los cuadernos no estén en Drive, ese botón dice «Cuaderno en
  preparación»**: subirlos y poner su enlace es lo primero de la lista de pendientes.
- **Dos casos con aviso de contenido:** E15 «Scared Straight» (un programa real con adolescentes; no hay rostros, nombres
  ni testimonios) y 13.3 (casos de COVID; la revelación da una estimación de muertes una sola vez). El docente lee el aviso
  en voz alta antes de abrir la intro. En estos dos casos no se hacen chistes ni se usa la opción irónica.
- **Datos simulados que el caso avisa:** las 506 comunidades de 5.7 en cuatro secciones, el botón y las pruebas espejo de
  5.6, la libreta de la taquería de S18 y los archivos de los laboratorios de 13.3. Las cifras de los estudios sí son
  reales. Conviene repetir el aviso en voz alta cuando aparece.
- **Cinco ids provisionales:** S06 Progresa es `5.7`, E15 Scared Straight `5.8`, S09 las cartas del fisco `5.9`,
  E19 Volkswagen `5.10` y S18 ¿Sigue siendo cliente? `6.10`, hasta que el autor los confirme. En Mi avance aparecen con
  esos números.
- **Semana Santa:** no hay clase el 26 y 27 de marzo. La clase 11 abre con una recuperación más larga.

**Tiempos de referencia** (`site/tiempos.json`): 5.7 ~45 min · 5.8 ~25 · 5.9 ~45 · 5.6 ~30 (10 en la página y 20 en
Colab) · 7.1 ~45 · 5.10 ~25 · 6.10 ~35 (15 en la página y 20 en Colab) · 13.3 ~25. El mínimo de cada clase es su caso
principal; el de costo pasa a tarea si no alcanza el tiempo. En un caso mixto, si la clase se alarga, el cuaderno pasa a
tarea desde la consulta o la simulación del asistente.

## Antes de la clase 9 (checklist del docente)

| Cuándo | Qué | Dónde |
| --- | --- | --- |
| 2 semanas antes | SQL de los casos 5.6, 5.7, 5.8, 5.9, 5.10, 6.10, 7.1 y 13.3 cargado | Supabase → SQL Editor, o el instalador |
| 2 semanas antes | Cuadernos de 5.6 y 6.10 subidos a Drive y su enlace puesto en la página (`CUADERNO_URL`) y en el backend | Drive, `site/casos/5-6/` y `6-10/` |
| 2 semanas antes | Clases 9 a 12 del calendario con su caso y su liga de Meet | `admin.html` → Clases |
| 1 semana antes de la clase 10 | Recordatorio: la clase 10 vuelve a usar Colab con el mismo Gmail de Mi avance | Mi avance → Mensajes |
| 1 día antes | Recorrer el caso principal y el de costo del día con una cuenta de prueba, en celular y en laptop; en las clases 10 y 12, correr el cuaderno de punta a punta | `casos/<carpeta>/`, Colab |
| 1 día antes | Imprimir el expediente y la firma de cada caso del día (plan sin internet) | `docs/casos-pagina/` |
| 30 min antes | Dos pestañas: `practica/vivo.html` (proyector) y el panel docente (avance por sección) | — |

## Clase 9 · vie 19 mar · «El sorteo que convenció al mundo» (180 min con dos descansos de 10)

Hábitos del día: `comparar` (¿contra qué lo comparo?) en Progresa y `quien` (¿quién paga el error?) en Scared Straight.

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html` → «5 de lo que ya vio el grupo». Apuesta rápida de 6.3: «¿contra qué comparaste a Nueva Jersey?» | Contesta desde el celular | Mano alzada |
| 10–60 | **Progresa** en la página (`casos/5-7/`) | Proyecta la intro. Antes de la sección del sorteo, pide que cada quien diga en voz alta cuáles 320 comunidades elegiría y por qué. Cuando aparezcan las comunidades simuladas, repite el aviso | Resuelve el caso: la necesidad, el sorteo, el asistente, las escuelas, cuántas comunidades hacen falta, firma | Si alguien se atora en el laboratorio de tamaño de muestra, que lo deje para la tarea y siga a la firma |
| 60–70 | Descanso | | | |
| 70–95 | **Scared Straight** en la página (`casos/5-8/`) | Lee el aviso de contenido antes de abrir la intro. No da respuestas | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea de la semana |
| 95–105 | Descanso | | | |
| 105–130 | Laboratorio de experimentación | Parejas | `labs/level-9/experimentacion.html` | — |
| 130–165 | Transferir: la ética del sorteo | En parejas: «¿qué programa o cambio de tu trabajo se podría probar con un sorteo?», «¿a quién le tocaría esperar?» y «si el programa hace daño, ¿quién lo paga?» | Comparte su pieza de «Mi decisión» | Usa la taquería de Progresa (la salsa nueva) |
| 165–180 | Cierre | El criterio en una frase de cada caso. Tarea: 3 sesiones de práctica y lo que no cupo | — | — |

## Clase 10 · sáb 20 mar · «A/B: el botón, la carta y la paciencia»

Hábitos del día: `simple` (¿alcanza con algo simple?) en las cartas del fisco y `verificar` (¿cómo lo verifico?) en
Optimizely.

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de Progresa: «¿por qué no sirve comparar a las más pobres con las demás?» | Contesta | Mano alzada |
| 10–60 | **Las cartas del fisco** en la página (`casos/5-9/`) | Proyecta la intro. Cuando el grupo llegue al sorteo de la misma carta dos veces, pregunta: «¿cuánto se mueve la diferencia cuando no cambiaste nada?» | Resuelve el caso: los pagos, el azar, el asistente, ¿cambia la decisión?, firma | — |
| 60–70 | Descanso | | | |
| 70–80 | **Optimizely**, tramo en la página (`casos/5-6/`) | Proyecta la intro. Repite que el botón y las pruebas espejo son simulados | Expediente, apuesta, el tablero y las pruebas espejo, hasta el botón al cuaderno | — |
| 80–100 | **Optimizely**, tramo en Colab | Pide abrir el cuaderno desde el botón de la página y correr la primera celda. Camina el panel | La simulación de 500 pruebas, el asistente, firma y revelación | Si el cuaderno aún no está en Drive o Colab no responde, el grupo discute en voz alta qué esperaría ver en 500 pruebas y el cuaderno pasa a la tarea |
| 100–110 | Descanso | | | |
| 110–135 | Laboratorio de pruebas A/B | Parejas | `labs/level-9/ab-testing.html` | — |
| 135–165 | Transferir | Pregunta: «¿qué tablero de tu trabajo miras todos los días esperando un ganador?» y «¿con qué prueba A/A sabrías cuánto se mueve solo?» | Comparte su pieza de «Mi decisión» | Usa la taquería de las cartas (el mensaje de los pedidos) |
| 165–180 | Cierre | Frases del día. Tarea con fecha, que cubre la semana de Semana Santa: lo que no cupo y 3 sesiones de práctica | — | — |

## Clase 11 · vie 2 abr · «La métrica que mentía»

Hábitos del día: `mide` (¿qué mide realmente este número?) en Moneyball y `verificar` en «Dos mediciones» (Volkswagen).

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–15 | Recuperación sin notas (más larga, después de dos semanas sin clase) | `practica/vivo.html` → «5 de lo que ya vio el grupo», más dos apuestas rápidas: Optimizely («¿por qué espiar cada día llena de ganadores falsos?») y las cartas | Contesta | Mano alzada |
| 15–65 | **Moneyball** en la página (`casos/7-1/`) | Proyecta la intro. Cuando el grupo llegue a Kansas City, pide que cada quien diga qué mide el promedio de bateo y qué deja fuera. En el reto de la cuenta a mano, no adelanta el denominador | Resuelve el caso: el promedio, el embase, el asistente, la meta, firma, laboratorio | Si alguien no sigue de béisbol, el expediente tiene un glosario; que no se detenga en las reglas |
| 65–75 | Descanso | | | |
| 75–100 | **Dos mediciones** en la página (`casos/5-10/`) | La intro no nombra la marca a propósito: no la nombra el docente hasta la revelación | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 100–110 | Descanso | | | |
| 110–150 | Transferir: la métrica de tu equipo | En parejas: elegir una métrica de su trabajo y escribir qué mide de verdad, cómo se podría «ganar» sin mejorar nada y qué guardarraíl la acompañaría | Comparte su pieza de «Mi decisión» | Usa la taquería de Moneyball (los pedidos cobrados) |
| 150–180 | Cierre del módulo 5 | Repasa `comparar`, `quien`, `simple`, `verificar` y `mide` con «Cómo va la práctica del grupo». Tarea con fecha | — | — |

## Clase 12 · sáb 3 abr · «La consulta que perdió 16,000 casos»

Hábitos del día: `simple` en ¿Sigue siendo cliente? y `verificar` en «Los casos que no llegaron» (13.3).

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de Moneyball: «¿qué deja fuera el promedio de bateo?» | Contesta | Mano alzada |
| 10–25 | **¿Sigue siendo cliente?**, tramo en la página (`casos/6-10/`) | Proyecta la intro. En la libreta, pide que cuenten a mano antes de mover el corte, y que digan en voz alta qué pasa con 2 semanas y con 12. Repite que la libreta es simulada | Expediente, apuesta, la libreta y el corte, hasta el botón al cuaderno | — |
| 25–50 | **¿Sigue siendo cliente?**, tramo en Colab | Pide leer la consulta renglón por renglón antes de ejecutarla | La consulta, la del asistente, las filas que entran y salen, firma y revelación | Si el cuaderno aún no está en Drive o Colab no responde, el docente proyecta la consulta y el grupo la lee en voz alta; el cuaderno pasa a la tarea |
| 50–60 | Descanso | | | |
| 60–90 | Laboratorio de SQL | Parejas | `labs/level-5/sql-preguntas.html` | — |
| 90–100 | Descanso | | | |
| 100–125 | **Los casos que no llegaron** en la página (`casos/13-3/`) | Lee el aviso de contenido. La intro no nombra el programa de hojas de cálculo: no lo nombra el docente hasta la revelación. En los retos numéricos, recuerda escribir las cifras sin comas | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 125–165 | Transferir: el total de control de tu proceso | En parejas: elegir un proceso de su trabajo que mueve datos de un lugar a otro y escribir qué conteo compararían cada noche y contra qué | Comparte su pieza de «Mi decisión» | Usa la taquería de 13.3 |
| 165–180 | Cierre | Frases del día. Tarea con fecha | — | — |

## Plan sin internet

Igual que en las clases anteriores: los casos de la página guardan en el navegador y suben al volver la red. Si nadie
tiene red, el docente proyecta la intro y el expediente desde su laptop y el grupo trabaja la apuesta y la firma en papel.
El tramo de Colab de los casos mixtos (5.6 y 6.10) necesita red: si se cae, ese tramo pasa a la tarea y el bloque se usa
para el laboratorio o para el caso de costo del día.

## Después de cada clase

- Panel docente: quién no terminó el caso principal (va a la tarea) y qué respuestas abiertas calificar. En los casos
  mixtos, revisar que quien terminó la página también abrió el cuaderno.
- `practica/vivo.html` → «Cómo va la práctica del grupo»: los micro-casos con menor acierto a la primera son los temas de
  la sesión de dudas.

## Pendiente para el autor

- Subir los cuadernos de 5.6 y 6.10 a Drive y poner su enlace en `CUADERNO_URL` (página) y en el backend.
- Confirmar los ids 5.7 (S06), 5.8 (E15), 5.9 (S09), 5.10 (E19) y 6.10 (S18).
- Los retos de 13.3 piden escribir 10900 y 4677 sin comas, porque la base lee la coma como punto decimal («10,900» se
  calificaría como 10.9). Lo mismo afecta a 13.11. Conviene decidir si se cambia `tdd_acierta` en el esquema.
- No hay micro-casos de práctica marcados para las clases 9 a 12 en `sql/practica/microcasos.sql` (backend): la
  recuperación usa «5 de lo que ya vio el grupo».
- No existe un laboratorio de Nivel 10 (métricas); la clase 11 usa el laboratorio de la propia página de 7.1.
- Las clases 3 y 4 tampoco tienen guion todavía.
