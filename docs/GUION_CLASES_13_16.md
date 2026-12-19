# Guion docente · clases 13 a 16 (cierre del Módulo 6 · Dónde viven los datos y Módulo 7 · Predecir sin engañarse)

**Estado:** propuesta del 19 dic 2026 para el autor, con el mismo formato que `GUION_CLASES_9_12.md`. Es material
docente: vive en `docs/` y no entra a `dist/`. Aquí no hay claves de retos ni rúbricas (están en el backend privado y en
el panel docente). Qué caso va en cada clase: `ESTRUCTURA_GENERACION_1.md`. Diseño de cada caso en la página (sin
claves): `docs/casos-pagina/`.

**Lo nuevo en estas cuatro clases:**

- **Tres casos mixtos:** 13.8 «La pila que no cabe» (clase 13), 8.1 «El árbol del dolor de pecho» (clase 14) y 8.4 «El
  premio de Netflix» (clase 15). Empiezan en la página (intro, expediente, apuesta y la primera lectura que falla) y
  terminan en un cuaderno corto de Colab: contar una libreta completa con SQL en 13.8, encargar y revisar el primer
  modelo del curso en 8.1 y entrenar con cientos de miles de calificaciones en 8.4. **Mientras los cuadernos no estén en
  Drive, el botón de la página dice «Cuaderno en preparación»**: subirlos y poner su enlace es lo primero de la lista de
  pendientes.
- **El primer modelo.** La clase 14 abre el Módulo 7. Desde aquí, todo modelo se compara con una línea base simple con
  los mismos datos que no vio. Conviene decirlo en voz alta al abrir la clase.
- **Tres casos con aviso de contenido:** 6.11 «La sucursal que no cuadra» (personas acusadas por un sistema
  informático), 7.9 «La lista de ayuda extra» (pacientes que quedaron en desventaja por su raza) y 8.8 «La marca»
  (familias que perdieron un subsidio). El docente lee el aviso en voz alta antes de abrir la intro. En estos tres casos
  no se hacen chistes ni se usa la opción irónica. No hay rostros, nombres ni testimonios de víctimas.
- **Un caso de salud:** 8.1 usa fichas reales de pacientes anónimos. La página avisa que no es consejo médico; el
  docente lo repite y no opina sobre síntomas de nadie del grupo.
- **Datos simulados que el caso avisa:** la libreta de la taquería del cuaderno de 13.8, la cuenta de la sucursal de
  6.11, los agregados de 7.9 (reconstruidos a partir del estudio) y la muestra de 8.8. Las cifras de los estudios sí son
  reales. Conviene repetir el aviso en voz alta cuando aparece.
- **Tres ids provisionales:** E56 Horizon es `6.11`, E23 «La lista de ayuda extra» `7.9` y D04 «La cuarta y gol»
  `7.10`, hasta que el autor los confirme. En Mi avance aparecen con esos números.

**Tiempos de referencia** (`site/tiempos.json`): 13.8 ~35 min (15 en la página y 20 en Colab) · 6.11 ~25 · 8.1 ~35 (15
y 20) · 7.9 ~25 · 8.4 ~40 (15 y 25) · 8.6 ~25 · 7.10 ~45 · 8.8 ~25. El mínimo de cada clase es su caso principal; el de
costo pasa a tarea si no alcanza el tiempo. En un caso mixto, si la clase se alarga, el cuaderno pasa a tarea desde el
encargo al asistente.

## Antes de la clase 13 (checklist del docente)

| Cuándo | Qué | Dónde |
| --- | --- | --- |
| 2 semanas antes | SQL de los casos 13.8, 6.11, 8.1, 7.9, 8.4, 8.6, 7.10 y 8.8 cargado | Supabase → SQL Editor, o el instalador |
| 2 semanas antes | Cuadernos de 13.8, 8.1 y 8.4 subidos a Drive y su enlace puesto en la página (`CUADERNO_URL`) y en el backend | Drive, `site/casos/13-8/`, `8-1/` y `8-4/` |
| 2 semanas antes | Clases 13 a 16 del calendario con su caso y su liga de Meet | `admin.html` → Clases |
| 1 semana antes de la clase 15 | Correr el cuaderno de 8.4 en una cuenta nueva de Colab: descarga el archivo de calificaciones y tarda más que los otros | Colab |
| 1 día antes | Recorrer el caso principal y el de costo del día con una cuenta de prueba, en celular y en laptop; en las clases 13, 14 y 15, correr el cuaderno de punta a punta | `casos/<carpeta>/`, Colab |
| 1 día antes | Imprimir el expediente y la firma de cada caso del día (plan sin internet) | `docs/casos-pagina/` |
| 30 min antes | Dos pestañas: `practica/vivo.html` (proyector) y el panel docente (avance por sección) | — |

## Clase 13 · vie 9 abr · «Dividir, sumar y conciliar» (180 min con dos descansos de 10)

Hábitos del día: `simple` (¿alcanza con algo simple?) en «La pila que no cabe» y `verificar` (¿cómo lo verifico?) en
«La sucursal que no cuadra».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html` → «5 de lo que ya vio el grupo». Apuesta rápida de 13.3: «¿qué conteo habrías comparado cada noche?» | Contesta desde el celular | Mano alzada |
| 10–25 | **La pila que no cabe**, tramo en la página (`casos/13-8/`) | Proyecta la intro. En las tarjetas, pide que cada quien diga cómo repartiría el trabajo si tuviera tres ayudantes, antes de tocar nada | Expediente, apuesta, las tarjetas y los tres ayudantes, hasta el botón al cuaderno | — |
| 25–45 | **La pila que no cabe**, tramo en Colab | Pide abrir el cuaderno desde el botón y leer la consulta renglón por renglón antes de ejecutarla. Repite que la libreta de la taquería es simulada | La libreta completa, el encargo al asistente, sus dos comprobaciones, firma y revelación | Si el cuaderno aún no está en Drive o Colab no responde, el grupo hace la cuenta con las tarjetas de la página y el cuaderno pasa a la tarea |
| 45–55 | Descanso | | | |
| 55–85 | Laboratorio de relaciones entre tablas | Parejas | `labs/level-5/relaciones-joins.html` | Si sobra tiempo, `labs/level-5/calidad-procedencia.html` |
| 85–95 | Descanso | | | |
| 95–120 | **La sucursal que no cuadra** en la página (`casos/6-11/`) | Lee el aviso de contenido antes de abrir la intro. En la revisión línea por línea, no adelanta qué buscar | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 120–160 | Transferir: conciliar antes de acusar | En parejas: «¿qué número de tu trabajo se usa para culpar a alguien?» y «¿contra qué otra fuente lo cuadrarías antes?» | Comparte su pieza de «Mi decisión» | Usa la taquería de 6.11 (el corte de caja) |
| 160–180 | Cierre del módulo 6 | Repasa `simple` y `verificar` con «Cómo va la práctica del grupo». Avisa que la clase 14 empieza el primer modelo. Tarea con fecha | — | — |

## Clase 14 · sáb 10 abr · «El primer modelo y su etiqueta»

Hábitos del día: `simple` en «El árbol del dolor de pecho» y `mide` (¿qué mide realmente este número?) en «La lista de
ayuda extra».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 13.8: «¿por qué la suma no depende de cómo se repartió la pila?» | Contesta | Mano alzada |
| 10–15 | Abre el Módulo 7 | Dice la regla del módulo: todo modelo se compara con algo simple, con datos que no vio | Escucha | — |
| 15–30 | **El árbol del dolor de pecho**, tramo en la página (`casos/8-1/`) | Proyecta la intro y repite que no es consejo médico. En las fichas, pide que cada quien proponga en voz alta una sola pregunta para ordenar la fila, antes de armar las tres | Expediente, apuesta, las fichas y las tres preguntas, hasta el botón al cuaderno | — |
| 30–50 | **El árbol del dolor de pecho**, tramo en Colab | Pide leer el encargo al asistente antes de ejecutarlo. Camina el panel | El sobre sellado, el modelo del asistente contra las tres preguntas, firma y revelación | Si Colab no responde, el docente proyecta el cuaderno desde su laptop y el grupo vota cada comprobación; el cuaderno pasa a la tarea |
| 50–60 | Descanso | | | |
| 60–90 | Laboratorio de modelos que se pueden leer | Parejas | `labs/level-6/modelos-interpretables.html` | Si sobra tiempo, `labs/level-6/clasificacion.html` |
| 90–100 | Descanso | | | |
| 100–125 | **La lista de ayuda extra** en la página (`casos/7-9/`) | Lee el aviso de contenido. En la gráfica del puntaje, pide que digan en voz alta qué creen que mide el puntaje antes del reto 1 | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 125–165 | Transferir: la etiqueta de tu modelo | En parejas: elegir algo que su trabajo quiera predecir y escribir qué se mide en realidad, qué se quiere medir y a quién deja fuera la diferencia | Comparte su pieza de «Mi decisión» | Usa la taquería de 7.9 |
| 165–180 | Cierre | El criterio en una frase de cada caso. Tarea con fecha | — | — |

## Clase 15 · vie 16 abr · «Lo que no viste»

Hábitos del día: `simple` en «El premio de Netflix» y `fuera` (¿funciona fuera de mis datos?) en «La mantequilla de
Bangladesh y la bolsa».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 8.1: «¿contra qué comparaste el modelo del asistente?» | Contesta | Mano alzada |
| 10–25 | **El premio de Netflix**, tramo en la página (`casos/8-4/`) | Proyecta la intro. En las primeras calificaciones, pide que cada quien diga qué calificación le pondría a la película que falta y por qué | Expediente, apuesta, las calificaciones y las que no había visto, hasta el botón al cuaderno | — |
| 25–50 | **El premio de Netflix**, tramo en Colab | Pide correr la primera celda de inmediato, porque la descarga tarda. Mientras baja, que lean el encargo al asistente | La línea base, el modelo del asistente, lo que vio contra lo que no vio, firma y revelación | Si la descarga falla o Colab no responde, el docente proyecta su cuaderno ya corrido y el grupo lee los resultados en voz alta; el cuaderno pasa a la tarea |
| 50–60 | Descanso | | | |
| 60–90 | Laboratorio de generalización | Parejas | `labs/level-7/generalizacion.html` | Si sobra tiempo, `labs/level-7/particion-datos.html` |
| 90–100 | Descanso | | | |
| 100–125 | **La mantequilla de Bangladesh** en la página (`casos/8-6/`) | Proyecta la intro. Cuando el grupo llegue a lo que vino después, pide que digan su apuesta otra vez antes de mirar | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 125–165 | Transferir: el mejor de muchos | En parejas: «¿qué reporte de tu trabajo eligió la mejor de muchas pruebas?» y «¿con qué datos que no se usaron lo comprobarías?» | Comparte su pieza de «Mi decisión» | Usa la taquería de 8.6 |
| 165–180 | Cierre | Frases del día. Tarea con fecha | — | — |

## Clase 16 · sáb 17 abr · «Decidir con lo que cuesta el error»

Hábitos del día: `decision` (¿qué decisión cambia con esto?) en «La cuarta y gol» y `quien` (¿quién paga el error?) en
«La marca».

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 8.4: «¿por qué importa lo que el modelo no había visto?» | Contesta | Mano alzada |
| 10–55 | **La cuarta y gol** en la página (`casos/7-10/`) | Proyecta la intro. Antes de las cifras de la yarda 2, pide una votación a mano alzada: patear o ir. Si alguien no sigue el futbol americano, que use el glosario del expediente | Resuelve el caso: las cifras, cuánto vale cada opción, el informe del asistente, firma | Si alguien se atora en el valor de cada opción, que lo deje para la tarea y siga a la firma |
| 55–65 | Descanso | | | |
| 65–95 | Laboratorio de la matriz de confusión | Parejas | `labs/level-7/matriz-confusion.html` | — |
| 95–105 | Descanso | | | |
| 105–130 | **La marca** en la página (`casos/8-8/`) | Lee el aviso de contenido antes de abrir la intro. En «Quién carga el error», no adelanta la respuesta | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 130–160 | Transferir: el costo de cada error | En parejas: elegir una decisión de su trabajo con dos errores posibles y escribir cuánto cuesta cada uno y a quién | Comparte su pieza de «Mi decisión» | Usa la taquería de 8.8 |
| 160–180 | Cierre | Repasa `decision` y `quien`. Frases del día. Tarea con fecha | — | — |

## Plan sin internet

Igual que en las clases anteriores: los casos de la página guardan en el navegador y suben al volver la red. Si nadie
tiene red, el docente proyecta la intro y el expediente desde su laptop y el grupo trabaja la apuesta y la firma en papel.
El tramo de Colab de los casos mixtos (13.8, 8.1 y 8.4) necesita red: si se cae, ese tramo pasa a la tarea y el bloque se
usa para el laboratorio o para el caso de costo del día.

## Después de cada clase

- Panel docente: quién no terminó el caso principal (va a la tarea) y qué respuestas abiertas calificar. En los casos
  mixtos, revisar que quien terminó la página también abrió el cuaderno.
- `practica/vivo.html` → «Cómo va la práctica del grupo»: los micro-casos con menor acierto a la primera son los temas de
  la sesión de dudas.

## Pendiente para el autor

- Subir los cuadernos de 13.8, 8.1 y 8.4 a Drive y poner su enlace en `CUADERNO_URL` (página) y en el backend.
- Confirmar los ids 6.11 (E56), 7.9 (E23) y 7.10 (D04).
- Las decisiones de diseño de esta tanda (errores plantados, licencia de los datos de 7.9, cifras de 7.10 y 8.8) están en
  la descripción del PR.
- No hay micro-casos de práctica marcados para las clases 13 a 16 en `sql/practica/microcasos.sql` (backend): la
  recuperación usa «5 de lo que ya vio el grupo».
- Las clases 3 y 4 tampoco tienen guion todavía.
