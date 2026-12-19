# Caso 6.3 en la página · «El salario mínimo en Nueva Jersey» (1992)

**Estado:** construido el 17 dic 2026 como propuesta para el autor (sitio: `site/casos/6-3/`). Sigue el patrón de
`docs/CASO_EN_PAGINA.md` en formato completo, como `docs/casos-pagina/2-2-nightingale.md`. Lo privado (claves de los retos,
rúbricas, plan docente y el bloque de `casos/caso_6_3.py`) vive en `docs/casos-pagina/6-3-salario-minimo-nj-1992-privado.md`
de `agentic-ds-backen`. Aquí no hay respuestas ni rúbricas.

- **Ficha:** `casos/staging/salario-minimo-nj-1992.json` (estado `candidate`; falta la revisión independiente).
- **Datos reales:** `casos/data/salario-minimo-nj-1992/tabla3.csv`, los promedios por tienda de empleo equivalente de tiempo
  completo publicados por Card y Krueger (AER 1994, tabla 3), con sus errores estándar; `cifras.csv` con las cifras sueltas
  (salarios, fechas, tiendas entrevistadas, tabla 2, la réplica de Neumark y Wascher) y su fuente. No se usan los
  microdatos de la encuesta: la página de David Card no declara licencia y el entorno no llegó a su servidor. Los únicos
  números inventados son los de la taquería del cierre, y el caso lo dice en pantalla.
- **Clase:** 8 (Módulo 4 «Comparaciones justas», «Causas sin experimento»), caso principal.
- **Hábito:** `comparar` (¿contra qué lo comparo?). **Nivel:** 10 (ancla). **Peldaño:** 4, una comparación justa: dos
  restas con cuatro números; no hace falta un modelo.
- **Tipo:** ingenio · formato completo: intro de 5 escenas (~1 min) y caso en la página (~45 min).
- **Prerrequisitos:** restar con signo y usar la calculadora 8 bits; leer una tabla de dos por dos.
- **Objetivo observable:** ante un cambio antes y después que parece resolver la pregunta, el alumno nota que mezcla el
  aumento con la temporada y la economía, usa al estado vecino como espejo, resta dos veces, dibuja la línea de «qué habría
  pasado», encuentra la resta al revés en el informe del asistente, prueba un segundo espejo dentro de Nueva Jersey,
  nombra el supuesto que sostiene su número y firma su recomendación.
- **Herramienta (se usa antes de nombrarse):** diferencias en diferencias, con grupo de control, contrafactual y
  experimento natural. Se nombra en la sección `vecino`, después del reto 4. Su supuesto (tendencias paralelas) se nombra
  en `supuesto`, después del reto 6.
- **Trabajo con IA (nivel 10):** encargo al asistente (qué quiero, con qué datos, cómo sabré que está bien, qué no debe
  hacer), verificación de su informe con cuatro comprobaciones y error plantado (el orden de la resta).
- **Sin cambios en el motor:** la gráfica de líneas y el control deslizante son del caso (`lineas()` en `caso-escenas.js`).

## 1. Cuidado con el tema

El salario mínimo es un tema político. El caso no discute si es justo: pregunta qué dicen estos números, contra qué hay
que compararlos y qué no pueden decir. La revelación cuenta la réplica de Neumark y Wascher y la respuesta de Card y
Krueger, sin declarar ganador más allá de lo publicado. Sin víctimas: el reto del informe lleva una opción con humor de
oficina sobre la confianza ciega en el asistente. El papel del alumno (asesor de la comisión de trabajo de otro estado
en 1993) es inventado y la página lo dice.

## 2. Recorrido · «¿Costó empleos el aumento?»

| # | Sección (id) | Qué pasa en pantalla | Qué hace el alumno |
| --- | --- | --- | --- |
| 1 | EL EXPEDIENTE (`preparacion`) | Primavera de 1993: tres piezas (las llamadas de febrero, las de noviembre, el informe del asistente con sello BORRADOR); qué es un empleo equivalente; avisos de datos reales y de tema político | Abrir el expediente |
| 2 | TU APUESTA (`apuesta`) | El mostrador con el cartel de $5.05 | Elegir qué le pasó al empleo y por qué |
| 3 | ANTES Y DESPUES (`antes_despues`) | Nueva Jersey en las dos rondas: tabla, barras desde cero y salario inicial | **Reto 1** (★): el cambio de Nueva Jersey. Tarjeta de fricción: la temporada y la recesión. **Reto 2** (★): qué falta para saber |
| 4 | AL OTRO LADO DEL RIO (`vecino`) | Aparece el este de Pensilvania (salario sin cambio): tabla de dos por dos y barras | **Reto 3** (★): el cambio de Pensilvania. Mover la línea punteada de «qué habría pasado» y anotarla. **Reto 4** (★★): el efecto. Tarjeta que nombra la herramienta |
| 5 | EL INFORME DEL ASISTENTE (`asistente`) | Encargo en cuatro partes; el informe con sello BORRADOR (tabla, porcentaje, recomendación); mesa de verificación | Escribir el encargo; comprobar (orden de la resta, caso inventado, sus cuentas, alcance de la recomendación); **reto 5** (★★, error plantado) |
| 6 | EL SUPUESTO (`supuesto`) | Las tiendas de Nueva Jersey por salario inicial en febrero ($4.25, $4.26-$4.99, $5.00 o más) | **Reto 6** (★★★): el segundo espejo. Tarjeta «Dos espejos» que nombra el supuesto. Verificación con dos comprobaciones |
| 7 | FIRMA TU DECISION (`firma`) | La recomendación a la comisión | Recomendación, número en una frase, certeza, lo que no sé, qué me haría cambiar, el supuesto |
| 8 | LA REVELACION (`revelacion`) | Puerta: se abre con la firma. La gráfica con la línea de qué habría pasado; Card y Krueger; el segundo espejo; la discusión; el Nobel de 2021; lo que no se sabe; mitos | Comparar su apuesta y su firma |
| 9 | LABORATORIO (`laboratorio`) | Cuatro comparaciones (solo NJ, NJ contra PA, dentro de NJ, solo noviembre) y un control para apartarse de las tendencias paralelas | Ver cuánto cambia el número según el espejo y el supuesto |
| 10 | TU PROPIA DECISION (`cierre`) | La taquería: dos sucursales, una abre una hora antes (números inventados); **reto 7** (★) | Mi decisión: el cambio, el espejo y el supuesto |

**Criterio en una frase** (propuesta): «¿Contra qué lo comparo? Antes de atribuirle un cambio a una decisión, busca quién
vivió lo mismo sin ella y resta dos veces: el antes y el después de cada uno.»

**Biblioteca:** no hay laboratorio de nivel 10 todavía; la tarjeta que nombra la herramienta no enlaza ninguno.
**Siguiente caso:** E16 Hoy No Circula (`../4-9/`, pendiente de confirmar la carpeta).

## 3. Intro (5 escenas, ~1 min)

Un restaurante de comida rápida de noche (tocar el cartel: de $4.25 a $5.05) · la cocina (tocar a cada empleado: tiempo
completo cuenta 1, medio tiempo 1/2) · la oficina del gerente (tocar la calculadora: 80 centavos más por hora) · el
teléfono y el calendario (febrero de 1992: 20.4 por tienda; tocar el calendario: noviembre, «?») · expediente «SIN
RESOLVER»: «¿Qué le hizo el aumento a esos empleos?». Prueba de spoiler: no dice qué pasó en noviembre, no nombra a
Pensilvania, a los autores ni las herramientas (`herramientasOcultas: 3`); las fuentes de la ficha cortan el título del
artículo antes de «and Pennsylvania». Material real: los dos candidatos de `medios.json` (foto del puente de Trenton y
encabezado de la ley de 1990), sin archivo todavía.

## 4. Pendiente para el autor

- Aprobar los textos visibles (avisos, papel inventado, opciones de la apuesta, del reto 2, del reto 5 con su opción
  irónica y de la firma, criterio en una frase).
- Material real: confirmar licencia y bajar la foto del puente de Trenton; decidir si se usa el encabezado de la ley.
- Generar la voz de la intro: `python scripts/tts_intros 6-3` (necesita `OPENAI_API_KEY`; sin ella el harness falla).
- Confirmar la carpeta del siguiente caso (E16 Hoy No Circula).
