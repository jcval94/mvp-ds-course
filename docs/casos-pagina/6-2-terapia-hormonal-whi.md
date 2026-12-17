# Caso 6.2 en la página · «La terapia hormonal en la menopausia» (1996–2002)

**Estado:** propuesta de diseño del 17 dic 2026 para el autor. Sigue el patrón de `docs/CASO_EN_PAGINA.md` en formato
corto, como `docs/casos-pagina/2-3-challenger.md`. Lo privado (claves de los retos, rúbricas, cifras resueltas, plan
docente y el bloque de `casos/caso_6_2.py`) vive en `docs/casos-pagina/6-2-terapia-hormonal-whi-privado.md` de
`agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/terapia-hormonal-whi.json` (estado `candidate`; dudas en `uncertainties`).
- **Datos reales:** `casos/data/terapia-hormonal-whi/` con tres CSV: los dos estudios y su resultado coronario
  (`estudios.csv`), quién estaba en cada grupo, rasgo por rasgo (`grupos.csv`: NHS según Hernán et al. 2008, tabla 2; WHI
  según su tabla 1) y los desenlaces del ensayo (`whi_desenlaces.csv`). Procedencia, hash y licencia en su `README.md`.
  No hay datos simulados.
- **Clase:** 7 (Módulo 4 «Comparaciones justas»), caso de «el costo del error» junto a 4.2 Berkeley (Colab).
- **Hábito:** `verificar` (¿cómo lo verifico?). **Nivel:** 4. **Peldaño:** 4, una comparación justa: antes de creer un
  resultado, comparar cómo eran los grupos antes del tratamiento.
- **Tipo:** costo del error · formato corto: intro de 3 escenas (~40 s) y caso en la página (~22 min).
- **Prerrequisitos:** leer una tabla de porcentajes y restar con la calculadora; haber visto en 4.2 (misma clase) qué es
  una variable de confusión.
- **Objetivo observable:** ante un resultado que viene de comparar a quienes eligieron algo con quienes no, el alumno pone
  lado a lado cómo eran los grupos antes de empezar, mide la diferencia en puntos, explica por qué no coinciden dos
  estudios, encarga al asistente un resumen con criterios de verificación, encuentra el error de columnas de ese resumen y
  firma qué evidencia usaría el comité.
- **Herramienta (se usa antes de nombrarse):** comparar cómo eran los grupos antes del tratamiento. Al final de la sección
  `grupos`, después del reto 4, se nombra: la **variable de confusión** (ya vista en Berkeley, se reconoce como tal), el
  **sesgo de la usuaria sana** y el **ensayo aleatorizado** como comparación justa. No repite la herramienta de 4.2: allí
  se estratifica; aquí se mira el diseño de dónde salen los grupos.
- **Relación con 4.2:** el nombre «variable de confusión» se presenta como algo ya visto («como el departamento en
  Berkeley»), no como nuevo.

### Indicadores (`docs/GUIA_CASOS.md`, propuesta)

| Pop | Did | Sus | Gan | Dat | Sol | Duración |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 4 | 5 | 4 | 4 | 5 | 4 | 22 min |

Prueba del caso: (1) la respuesta obvia es creerle al estudio grande y largo (las enfermeras); (2) el giro se descubre
poniendo lado a lado cómo eran los grupos, sin que nadie lo cuente; (3) la solución cabe en una frase («antes de creer
que algo funciona porque a quienes lo usan les va mejor, revisa en qué eran distintos desde antes») y cambia qué
evidencia usa el comité.

## 1. Cuidado con el tema (caso de salud)

- **Aviso** al entrar al caso y en la intro: es un caso de salud con estudios publicados y **no es una recomendación sobre
  tratamientos**; cada decisión de salud se toma con un médico y la evidencia se ha seguido matizando desde 2002.
- Sin humor ni ironía sobre las pacientes, ni opciones irónicas en los retos. Sin fotos de personas. La enfermera de la
  intro es un dibujo genérico, sin nombre.
- La revelación cuenta qué dice la evidencia hoy (NIH, 2024) con sus matices: no se usa para prevenir enfermedades
  crónicas; para síntomas, la decisión es individual. No se dan dosis ni consejos.
- Datos de personas: ninguno. Los CSV tienen cifras resumidas de artículos.

## 2. Recorrido · «La terapia hormonal»

Hábito `verificar` · Nivel 4 · peldaño 4 · ~22 min · **datos reales**. Ocho secciones.

| # | Sección (id) | Min | Qué pasa en pantalla | Qué hace el alumno | Qué se registra |
| --- | --- | ---: | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | 1 | Aviso de salud. La pregunta del comité: ¿la terapia con estrógeno y progestina previene enfermedades del corazón en mujeres sanas después de la menopausia? Expediente con cuatro piezas (el estudio de las enfermeras, el segundo estudio cerrado, las tablas de cada grupo cerradas y la comparación del asistente con sello BORRADOR). Aviso de datos reales | Abrir el expediente | Sección |
| 2 | TU APUESTA (`apuesta`) | 2 | El resultado de las enfermeras en palabras (menos de la mitad de eventos coronarios) y que un segundo estudio probó la misma terapia en 16,608 mujeres. Pregunta: ¿qué crees que encontró? | Elegir y escribir su razón; sello «APUESTA ANOTADA» | Hipótesis y `hipotesis_razon` |
| 3 | LOS DOS ESTUDIOS (`resultados`) | 4 | Tabla lado a lado: publicación, mujeres, cómo se formaron los grupos (el estudio de las enfermeras solo registraba quién usaba hormonas; en el WHI un sorteo decidía terapia o placebo), seguimiento y resultado coronario (RR 0.39 contra HR 1.29, con IC). Desplegable «¿Qué son RR, HR e IC?». Tabla de eventos del ensayo (164 de 8,506 y 122 de 8,102) y calculadora. Después del reto, barras con el porcentaje anual publicado (0.37 % y 0.30 %, escala fija de 0 a 0.4 %) | **Reto 1** (★, número): eventos coronarios por cada 1,000 mujeres del grupo con terapia, en todo el seguimiento | Sección y el intento |
| 4 | QUIEN ESTABA EN CADA GRUPO (`grupos`) | 7 | **Fricción:** los dos estudios dicen lo contrario. Gráfica de mancuernas (con terapia en cuadro comal, sin terapia en círculo anil, escala fija de 0 a 40 %) que se cambia entre el estudio de las enfermeras y el ensayo. Dos tablas chicas (edad, fumaban, presión alta, diabetes, IMC de 30 o más) con un botón por fila: PARECIDOS o DISTINTOS. Contador de filas marcadas | Marcar las 10 filas; **reto 2** (★, número): cuántos puntos más fumaban las enfermeras que no empezaron; **reto 3** (★★, número): la diferencia más grande del ensayo en las filas en porcentaje; **reto 4** (★★, opción): qué explica mejor que no coincidan. Al cerrar el reto 4 aparece la tarjeta que nombra lo que hicieron | Sección, cada fila marcada (control `marcar_fila`) y los intentos |
| 5 | EL ENCARGO Y EL ASISTENTE (`asistente`) | 4 | Primero, el encargo al asistente en cuatro campos (qué quiero, con qué datos, cómo sabré que está bien, qué no debe hacer). Al enviarlo cae la comparación del asistente con sello BORRADOR y el aviso «puede tener un error» (nunca dónde). Mesa de verificación con tres comprobaciones y libreta | Escribir el encargo; comprobar; **reto 5** (★★, opción, error plantado); escribir dos comprobaciones | `encargo`, cada comprobación (control `comprobacion`), el intento y `verificacion` |
| 6 | FIRMA TU DECISION (`firma`) | 2 | Qué evidencia usaría el comité: el ensayo para la pregunta de prevenir (y las enfermeras como pista) · el estudio de las enfermeras · promediar los dos · otra. Frase para el comité, certeza, lo que no sé, qué me haría cambiar y qué dato pediría antes de usar un estudio donde cada quien eligió | Firmar. Sin decisión y sin frase no se firma | `firma` |
| 7 | LA REVELACION (`revelacion`) | 2 | Bloqueada hasta firmar. Lo que pasó en 2002 (31 de mayo: recomendación de detener; 9 de julio: anuncio del NHLBI; JAMA en julio). Tabla por cada 10,000 mujeres al año con HR e IC. Las recetas en EE. UU. (58 millones en 1995, 90 millones en 1999; −66 % en 2003). Tarjeta «TERAPIA HORMONAL · VERIFICADO»: antes de empezar (Matthews 1996), el momento (Hernán 2008), la edad (Rossouw 2007), hoy (NIH 2024) y lo que se discute. Su apuesta y su firma | Leer y comparar con su firma | Sección |
| 8 | TU PROPIA DECISION (`cierre`) | 1 | La taquería: Don Juan y la salsa nueva que piden los clientes de siempre; la regala por sorteo a la mitad de las mesas. Mi decisión, glosario y fuentes | Escribir en qué eran distintos desde antes los que usan algo que «funciona» en su trabajo y cómo lo verificaría; sello «CASO 6.2 RESUELTO» | `mi_decision` y completo |

**El criterio en una frase:** «¿Cómo lo verifico? Antes de creer que algo funciona porque a quienes lo usan les va mejor,
revisa en qué eran distintos desde antes y si alguien sorteó quién lo recibía.»

**Biblioteca:** desde `grupos`, «Para practicar lo que acabas de usar»: `labs/level-4/confusion.html` (opcional).

### Detalle de piezas (lo que la página muestra; sin claves)

**Opciones de la apuesta:** Menos enfermedad coronaria con la terapia, como en las enfermeras · Ninguna diferencia clara
entre la terapia y el placebo · Más enfermedad coronaria con la terapia que con el placebo · No sé: necesito ver cómo se
formó cada grupo.

**Tablas de grupos** (sección `grupos`; con terapia frente a sin terapia):

| Rasgo | Enfermeras que empezaron | Que no empezaron | WHI terapia | WHI placebo |
| --- | ---: | ---: | ---: | ---: |
| Edad (años, media) | 59.0 | 61.9 | 63.2 | 63.3 |
| Fumaban (%) | 16.2 | 22.0 | 10.5 | 10.5 |
| Presión alta (%) | 27.3 | 33.3 | 35.7 | 36.4 |
| Diabetes (%) | 3.5 | 5.3 | 4.4 | 4.4 |
| IMC de 30 o más (%) | 13.8 | 18.7 | 34.2 | 34.0 |

Las definiciones no son idénticas entre estudios: la página compara solo dentro de cada estudio.

**Opciones del reto 4:** Las que empezaban la terapia ya eran distintas antes de tomarla: más jóvenes y con menos riesgo ·
Con tantas mujeres en el estudio, cualquier diferencia que aparezca tiene que deberse a la terapia · Los dos tienen razón:
la terapia protege a unas mujeres y daña a otras, repartidas al azar · El ensayo se detuvo antes de lo planeado, así que
su resultado no debería contar todavía.

**Comparación del asistente** (sección `asistente`, con sello BORRADOR): las dos tablas de grupos, con las columnas del
estudio de las enfermeras intercambiadas, y la conclusión: «entre las enfermeras, las que empezaron la terapia eran
mayores y tenían más factores de riesgo. Si aun así tuvieron menos eventos coronarios, la terapia protege todavía más de lo
que parece. Recomiendo usar el estudio de las enfermeras: es más grande y siguió a las mujeres durante más años.»

**Opciones del reto 5** (la correcta no se marca aquí): Invirtió las columnas de las enfermeras: lo de las que no
empezaron quedó como de las que sí · Copió mal los porcentajes del ensayo: en el grupo con terapia fumaban muchas más
mujeres · Comparó bien las tablas, pero las enfermeras eran muy pocas para concluir algo sobre ellas · No tiene ningún
error: las cifras y la conclusión coinciden con las dos tablas originales.

**Prueba de que los retos no se regalan:** ninguna pieza calcula diferencias ni tasas; la gráfica muestra posiciones y los
valores publicados. Las barras del reto 1 son el porcentaje anual del artículo, no la tasa que se pide. El error del
asistente no repite la tabla de `grupos`: es la misma tabla con las columnas cambiadas y una conclusión que «suena» bien,
así que hay que volver a la fuente.

### Prueba de no repetición con la intro

- La intro muestra el encabezado del NEJM de 1996, una enfermera que deja su cuestionario en el buzón y el marcador «10
  contra menos de 4». El caso no vuelve a mostrar el encabezado ni el marcador: da las cifras como RR e IC en una tabla.
- La intro no dice qué encontró el segundo estudio, ni cómo se formaron los grupos, ni nombra herramientas
  (`herramientasOcultas: 3`).
- La intro cierra con «¿Qué revisarías antes de creerle a un número tan bueno?»; el caso abre con la apuesta «¿Qué crees
  que encontró?», que es otra pregunta.
- Ninguna línea de `escenas.js` se repite en `caso-escenas.js` (el harness lo revisa).

### Registro en la base (mismo contrato que 1.1)

`caso = "6.2"`, `version = "pagina-1.0"`. Retos: `reto_eventos_por_mil`, `reto_fumadoras_puntos`,
`reto_ensayo_diferencia`, `reto_por_que_difieren`, `reto_error_columnas`. Preguntas abiertas: `hipotesis_razon`,
`encargo` (etapa `delegar`), `verificacion`, `firma`, `mi_decision`. Controles: `marcar_fila` (en `grupos`) y
`comprobacion` (en `asistente`).

## 3. Intro corta de 3 escenas

Título «LAS DOS RESPUESTAS». Transiciones: `sobres` a la escena 2 y `titulo` al expediente.

| # | Escena | Narración | Material real | Acción del alumno (sin nota) |
| --- | --- | --- | --- | --- |
| 1 | Una calle de EE. UU. al anochecer | «Estados Unidos, agosto de 1996. Sale un estudio muy esperado.» · «Siguió a 59,337 enfermeras hasta por 16 años.» · «Cada dos años, por correo, contaban si usaban hormonas.» | Encabezado del NEJM del 15 ago 1996, redibujado (`encabezado-nejm-1996`, cita breve) tras la portada | Ninguna: la enfermera camina, deja el sobre y la bandera del buzón sube |
| 2 | La oficina del estudio | «Compararon a las que usaban estrógeno con progestina con las que no.» · «Toca las dos bandejas.» | — | Tocar las dos bandejas: «10» y «<4» eventos en marcos de HUD |
| 3 | El expediente | «En 1999 se surtían en EE. UU. unos 90 millones de recetas de hormonas.» · «En 1993 había empezado otro estudio, con 16,608 mujeres.» · «¿Qué revisarías antes de creerle a un número tan bueno?» | — | RESOLVER EL CASO |

Dirección de arte: cielo tramado, árboles lejanos en un tono, casas de madera, banqueta y reja en primer plano (5 capas);
farol con cono escalonado; la enfermera (uniforme comal) camina con 6 cuadros, respira y parpadea; oficina con foco y
penumbra; marcos de HUD con bisel; golpe con anticipación.

| id | tipo | Qué se muestra | Crédito | Licencia | Fuente | Prueba de spoiler |
| --- | --- | --- | --- | --- | --- | --- |
| `encabezado-nejm-1996` | recorte (listo) | Título, revista, volumen y fecha del artículo, redibujados en 8 bits; el resumen va en barras grises | Grodstein et al., NEJM · dibujo propio | Cita breve | <https://doi.org/10.1056/NEJM199608153350701> | El título no dice el resultado ni menciona el segundo estudio |
| `cuestionario-nhs-1976` | documento (candidato) | Encabezado del cuestionario de 1976 y la pregunta 3 sobre hormonas | Nurses' Health Study, Harvard Medical School | Requiere permiso escrito («All rights are reserved») | <https://nurseshealthstudy.org/sites/default/files/questionnaires/1976long.pdf> | Muestra la pregunta, no las respuestas |

## 4. Dudas para el autor

1. **El costo.** El expediente final da la escala (90 millones de recetas en 1999), no el daño. ¿Prefieres que la intro
   diga «unos 15 millones de mujeres al año» (Hersh et al. 2004)?
2. **Fuente de las tablas del NHS.** Son de Hernán et al. (2008), que compara a quienes empiezan con quienes no, y no de
   1996. La página lo dice en una nota. ¿Basta?
3. **Matiz de Hernán.** La revelación cuenta que Hernán et al. atribuyen la mayor parte del desacuerdo a los años desde la
   menopausia y al seguimiento, y que lo no ajustado pesaba poco. Es honesto, pero matiza la herramienta. ¿Se queda así?
4. **Transición propia.** El caso usa `sobres`; una transición «buzón» sería más propia del caso (cambio al motor, fuera
   de este PR).

## 5. Revisión independiente (17 dic 2026)

- Cifras comprobadas contra el resumen de Grodstein et al. (1996), la copia en PDF de JAMA 2002 (tablas 1 y 2 y
  resumen), Hernán et al. (2008, tabla 2 y conclusiones), Grodstein et al. (2000), Matthews et al. (1996), Hersh et al.
  (2004), Rossouw et al. (2007), Fred Hutch (2002) y NIH (2024): coinciden.
- Cambios: la apuesta habla de «menos de la mitad del riesgo» (el 0.39 es un riesgo relativo ajustado, no un conteo);
  la tabla «Los dos estudios lado a lado» ya no va en caja de desplazamiento (tenía celdas de casi 90 caracteres sin
  salto de línea; ahora se ajusta a 390 px); Matthews et al. estudiaron el uso de estrógeno, y la revelación lo dice así;
  la tercera decisión de la firma ya no dice «recomendar la terapia» («Promediar los dos estudios y quedarse con un
  resultado intermedio»), para que ninguna opción se lea como recomendación de tratamiento; la descripción de
  `caso.html` ya no anticipa las tablas de cada grupo.

## 6. Construcción y revisión

1. **Backend:** `casos/caso_6_2.py` y `sql/casos/caso_6_2.sql` (generado).
2. **Sitio:** `site/casos/6-2/`, más `INTROS`, `EN_PAGINA`, `site/tiempos.json` y las entradas del test (fragmentos en el
   PR).
3. **Revisión independiente:** cifras contra los CSV y la ficha, spoiler y no repetición, ninguna clave en el repo, aviso
   de salud, recorrido completo a 390 × 844 con «Probar sin guardar».
