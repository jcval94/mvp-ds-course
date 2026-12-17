# Guion docente · clases 5 a 8 (Módulo 3 · ¿Azar o descubrimiento? y Módulo 4 · Comparaciones justas)

**Estado:** propuesta del 17 dic 2026 para el autor, con el mismo formato que `GUION_CLASES_1_2.md`. Es material docente:
vive en `docs/` y no entra a `dist/`. Aquí no hay claves de retos ni rúbricas (están en el backend privado y en el panel
docente). Qué caso va en cada clase: `ESTRUCTURA_GENERACION_1.md`. Diseño de cada caso en la página (sin claves):
`docs/casos-pagina/`.

**Lo nuevo en estas cuatro clases:**

- **Primeros cuadernos de Colab:** 4.1 Semmelweis (clase 5) y 4.2 Berkeley (clase 7) se resuelven en Colab. Es la primera
  vez que el grupo abre un cuaderno, así que la clase 5 dedica 10 minutos a entrar con su Gmail y correr la primera celda.
- **Tres casos con víctimas** (3.1 Sally Clark, 3.3 AF447 y E09 Fukushima) y **uno de salud** (6.2 terapia hormonal). Cada
  uno trae su aviso de contenido: el docente lo lee en voz alta antes de abrir la intro. En estos casos no se hacen chistes
  ni se usa la opción irónica, y en 6.2 se repite que el caso no es una recomendación sobre tratamientos.
- **Dos ids provisionales:** E09 Fukushima es `3.9` y E16 Hoy No Circula es `4.9` en el sitio y la base, hasta que el autor
  los confirme. En Mi avance aparecen con esos números.
- **Las intros de los seis casos nuevos todavía no tienen voz.** Se ven y se leen igual; la voz llega cuando se genere con
  `python scripts/tts_intros <carpeta>`.

**Tiempos de referencia** (`site/tiempos.json`): 4.1 ~80 min · 3.1 ~25 · 3.3 ~45 · E09 ~25 · 4.2 ~70 · 6.2 ~22 ·
6.3 ~45 · E16 ~25. El mínimo de cada clase es su caso principal; el de costo pasa a tarea si no alcanza el tiempo.

## Antes de la clase 5 (checklist del docente)

| Cuándo | Qué | Dónde |
| --- | --- | --- |
| 2 semanas antes | SQL de los casos 3.1, 3.3, 3.9, 6.2, 6.3 y 4.9 cargado (además de 4.1 y 4.2) | Supabase → SQL Editor, o el instalador |
| 2 semanas antes | Clases 5 a 8 del calendario con su caso y su liga de Meet | `admin.html` → Clases |
| 1 semana antes | Recordatorio: la clase 5 usa Colab; cada quien entra una vez a `colab.research.google.com` con el mismo Gmail de Mi avance | Mi avance → Mensajes |
| 1 día antes | Recorrer 3.1 y 4.1 con una cuenta de prueba, en celular y en laptop; correr el cuaderno 4.1 de punta a punta | `casos/3-1/`, Colab |
| 1 día antes | Imprimir el expediente y la firma de cada caso del día (plan sin internet) | `docs/casos-pagina/` |
| 30 min antes | Dos pestañas: `practica/vivo.html` (proyector) y el panel docente (avance por sección) | — |

## Clase 5 · vie 5 mar · «¿Azar o descubrimiento?» (180 min con dos descansos de 10)

Hábitos del día: `incertidumbre` (¿cuánto me puedo equivocar?) en 4.1 y `quien` (¿quién paga el error?) en 3.1.

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html` → «5 de lo que ya vio el grupo» | Contesta desde el celular | Mano alzada |
| 10–20 | Entrar a Colab | Proyecta Mi avance → 4.1 → «Abrir el caso en Colab». Pide correr la primera celda y escribir «listo» en el chat | Entra con su Gmail y corre la celda de preparación | Quien no pueda entrar sigue en pareja con alguien que sí; el docente lo anota para resolverlo después |
| 20–100 | **4.1 Semmelweis** en Colab | Proyecta la intro (1 min). Camina el panel: quién está en qué sección. Cuando varios se atoran en la lluvia de mil mundos, pregunta en voz alta: «¿cuántos de esos mundos se parecen a 1846?» | Resuelve el caso: apuesta, sospechosos, explicación, pista, revelación | Si Colab no responde, el grupo sigue con la intro y el expediente proyectados y la apuesta en papel |
| 100–110 | Descanso | | | |
| 110–140 | **3.1 Sally Clark** en la página | Lee el aviso de contenido antes de abrir la intro. No da respuestas | Resuelve el caso | Si no alcanza el tiempo, 3.1 pasa a la tarea de la semana |
| 140–150 | Descanso | | | |
| 150–170 | Transferir | Pregunta: «¿dónde en tu trabajo se multiplican probabilidades que quizá no son independientes?» y «¿quién pagaría ese error?». Dos o tres voluntarios | Comparte su pieza de «Mi decisión» | Si la discusión se seca, usa la taquería de 3.1 (el faltante de caja) |
| 170–180 | Cierre | El criterio en una frase de cada caso. Tarea: 3 sesiones de práctica, lo que no cupo y el laboratorio de independencia (`labs/level-3/probabilidad-basica.html?concept=independence`) | — | — |

## Clase 6 · sáb 6 mar · «Encontrar un avión en el fondo del mar»

Hábitos del día: `incertidumbre` en 3.3 y `fuera` (¿funciona fuera de mis datos?) en E09.

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html` → «5 de lo que ya vio el grupo». Una apuesta rápida de 4.1: «¿la brecha de 1846 era azar?» | Contesta | Mano alzada |
| 10–60 | **3.3 AF447** en la página | Lee el aviso de contenido. Proyecta la intro. Cuando el grupo llegue a la cuadrícula, pide que cada quien haga a mano la cuenta de una celda antes de seguir | Resuelve el caso: la cuadrícula, lo que no se encontró, el mapa del asistente, las balizas, firma | La cuadrícula funciona con teclado (flechas) si la pantalla táctil falla |
| 60–70 | Descanso | | | |
| 70–90 | Laboratorio de probabilidad condicional | Parejas | `labs/level-3/probabilidad-basica.html?concept=conditional-probability` | — |
| 90–120 | **E09 Fukushima** en la página (`casos/3-9/`) | Lee el aviso de contenido. Mismo modo que AF447 | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 120–130 | Descanso | | | |
| 130–160 | Transferir | Pregunta: «¿qué decisión de tu trabajo se diseñó con el peor caso que ya viste?» y «¿cuántos años de datos tienes contra el evento que te preocupa?» | Comparte su pieza de «Mi decisión» | Usa la taquería de E09 (la planta de luz de Don Juan) |
| 160–180 | Cierre del módulo 3 | Repasa los hábitos del módulo con «Cómo va la práctica del grupo». Tarea con fecha | — | — |

## Clase 7 · vie 12 mar · «La paradoja que absolvió a Berkeley»

Hábitos del día: `comparar` (¿contra qué lo comparo?) en 4.2 y `verificar` (¿cómo lo verifico?) en 6.2.

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 3.3: «¿qué le pasa a una zona donde buscaste y no encontraste nada?» | Contesta | Mano alzada |
| 10–85 | **4.2 Berkeley** en Colab | Proyecta la intro. Camina el panel. Cuando el grupo vea los seis departamentos, pregunta: «¿qué tan fácil era entrar a cada uno?» | Resuelve el caso en Colab | Mismo plan que en la clase 5 |
| 85–95 | Descanso | | | |
| 95–120 | **6.2 Terapia hormonal** en la página | Lee el aviso: el caso no es una recomendación sobre tratamientos, y quien tenga dudas de salud las lleva con su médico | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 120–130 | Descanso | | | |
| 130–145 | Laboratorio de confusión | Parejas | `labs/level-4/` (relaciones entre variables) | — |
| 145–170 | Transferir | Pregunta: «¿qué métrica de tu trabajo compara a quienes eligieron algo con quienes no?» | Comparte su pieza de «Mi decisión» | — |
| 170–180 | Cierre | Frases del día. Tarea | — | — |

## Clase 8 · sáb 13 mar · «Causas sin experimento»

Hábitos del día: `comparar` en 6.3 y `mide` (¿qué mide realmente este número?) en E16.

| Min | Bloque | Qué hace el docente | Qué hace el alumno | Si algo falla |
| ---: | --- | --- | --- | --- |
| 0–10 | Recuperación sin notas | `practica/vivo.html`. Apuesta rápida de 4.2 | Contesta | Mano alzada |
| 10–60 | **6.3 Salario mínimo** en la página | Proyecta la intro. Cuando el grupo llegue a la línea punteada de «qué habría pasado», pide que la muevan y digan qué supuesto están haciendo | Resuelve el caso: antes y después, el estado vecino, el asistente, el supuesto, firma, laboratorio | — |
| 60–70 | Descanso | | | |
| 70–100 | **E16 Hoy No Circula** en la página (`casos/4-9/`) | Aclara antes de empezar que la serie de la gráfica es ilustrativa (lo dice el caso): las cifras del estudio sí son reales | Resuelve el caso | Si no alcanza el tiempo, pasa a la tarea |
| 100–110 | Descanso | | | |
| 110–150 | Transferir: la evaluación de tu política | En parejas: elegir una decisión de su trabajo o de su ciudad y escribir contra qué la compararían y qué supuesto sostiene esa comparación | Comparte su pieza de «Mi decisión» | Usa la taquería de 6.3 (la sucursal) |
| 150–180 | Cierre del módulo 4 | Repasa `comparar`, `verificar` y `mide` con «Cómo va la práctica del grupo». Tarea con fecha | — | — |

## Plan sin internet

Igual que en las clases 1 y 2: los casos guardan en el navegador y suben al volver la red. Si nadie tiene red, el docente
proyecta la intro y el expediente desde su laptop y el grupo trabaja la apuesta y la firma en papel. Los cuadernos de
Colab (4.1 y 4.2) necesitan red: si se cae, ese bloque se cambia por el caso de costo del día y el cuaderno pasa a la tarea.

## Después de cada clase

- Panel docente: quién no terminó el caso principal (va a la tarea) y qué respuestas abiertas calificar.
- `practica/vivo.html` → «Cómo va la práctica del grupo»: los micro-casos con menor acierto a la primera son los temas de
  la sesión de dudas.

## Pendiente para el autor

- Confirmar los ids 3.9 (E09) y 4.9 (E16).
- Generar la voz de las seis intros nuevas.
- No hay micro-casos de práctica marcados para las clases 5 a 8 en `sql/practica/microcasos.sql` (backend): la
  recuperación usa «5 de lo que ya vio el grupo».
- No existe un laboratorio de Nivel 10 (causalidad); la clase 8 usa el laboratorio de la propia página de 6.3.
- Las clases 3 y 4 tampoco tienen guion todavía.
