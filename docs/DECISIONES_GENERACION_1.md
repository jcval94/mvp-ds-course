# Decisiones confirmadas · Generación 1

Registro de lo que José Carlos confirmó para la oferta publicada en learninglabs.pages.dev (inicio, planes y términos). Si algo cambia, se actualiza aquí y en el sitio a la vez.

| Tema | Decisión | Confirmado | Dónde se publica |
| --- | --- | --- | --- |
| Fechas | Del viernes 19 de febrero al sábado 8 de mayo de 2027, sin clases en Semana Santa (26 y 27 mar). Antes: 8 ene a 20 mar; se movió para afinar las clases y la difusión | 12 oct 2026 · 17 dic 2026 | Inicio, términos |
| Horario | Viernes 18:00–21:00 y sábados 8:00–11:00, hora de la Ciudad de México | 12 oct 2026 | Inicio, términos |
| Duración | 11 semanas · 22 clases de 3 horas · **66 horas** en vivo · **2 clases y 6 horas por semana** | 17 oct 2026 | Inicio (fechas, horario, plan), términos |
| Modalidad | En línea por Google Meet (reunión recurrente) | 17 oct 2026 | Inicio, términos, aviso de privacidad |
| Requisitos | Laptop con Windows o macOS (Mac con chip Apple M1 o posterior; Intel o Chromebook se revisan antes de pagar), permiso para instalar programas, internet estable, cuentas gratuitas de Google (Gmail personal), GitHub, ChatGPT y **Claude**, y GitHub Desktop y Codex instalados. Sin tableta ni celular. **La Sesión 0 es la guía escrita** `instalacion.html`; a quien le falte una cuenta se le recuerda al final de la clase 1 | 25 oct 2026 · 1 nov 2026 | Inicio, términos, inscripción, `instalacion.html` |
| Grabaciones | Cada clase se graba y se guarda en Drive (Google Workspace); el alumno la ve 12 meses a partir de la fecha de esa clase | 17 oct 2026 | Inicio, términos, Mi avance (`mis_clases()`) |
| Precio | $9,900 MXN con IVA (precio Generación 1) · regular $14,900 | 12 oct 2026 | Inicio, términos |
| Pagos (todas las generaciones) | **Pago único con 10 % de descuento** (G1: $8,910), que es la opción que se promueve; **3 meses sin intereses** con tarjeta de crédito mexicana al precio completo (G1: $9,900; Stripe deposita todo y el banco asume el cobro mensual; comisión extra de Stripe 5 %); o **3 pagos iguales** a la tarjeta para débito o tarjetas sin meses (G1: $3,300 el 19 feb, 19 mar y 19 abr 2027; el riesgo de impago lo asume la escuela). Un pago atrasado de los 3 pagos suspende las clases en vivo | 17 oct 2026 · 1 nov 2026 | Inicio (calculado por `site/cursos.js` con la generación más próxima), inscripción, términos |
| Studio → curso | Lo pagado de Augmented Studio **en los 12 meses anteriores a la inscripción** se descuenta del precio del curso en vivo | 17 oct 2026 | Inicio (plan Studio y precio), términos |
| Acceso incluido | 12 meses de Augmented Studio con el curso (niveles 3+ hasta 12 meses después del fin del grupo) | 17 oct 2026 | Inicio, `tengo_acceso_pago()` |
| Docentes y grupos | Un solo grupo y un solo docente (José Carlos) | 17 oct 2026 | — |
| Procesador de pagos | **Stripe**, conectado a Supabase: el pago (o la tarjeta guardada de los 3 pagos) da de alta al alumno en su grupo, le manda la bienvenida con su TDD_ID y el tutorial de Colab, y todo queda en la base (inscripciones, pagos y eventos de Stripe) y en admin.html → Inscripciones. La alta manual desde admin.html sigue disponible | 24 oct 2026 | Inicio, inscripción, términos, aviso de privacidad |
| Formas de pago | Pago único: tarjeta y OXXO en Stripe; **SPEI solo en pago único**, a mano mientras Stripe lo activa (el alumno escribe por correo y administración registra el pago). Meses sin intereses: solo tarjeta de crédito, plazo de 3 meses. Los 3 pagos se cobran solos a la tarjeta registrada | 24 oct 2026 · 1 nov 2026 · 12 dic 2026 | Inscripción, términos |
| Descuento de contado | El 10 % aplica siempre, pero **si y solo si** se paga todo de contado | 24 oct 2026 | Inicio, inscripción, términos |
| Cobro fallido | Aviso al alumno (correo y Mi avance) y a administración; conserva el acceso mientras Stripe reintenta. **Después del último reintento, 2 días más** (hasta las 23:59, Ciudad de México, del segundo día) con un último aviso por correo; tope de 21 días desde el primer fallo. Vencido sin pagar, se pausan Meet, grabaciones y niveles de pago; se **restablece el acceso al confirmar la regularización**, sin borrar avance o bits | 24 oct 2026 · 2 nov 2026 · 12 dic 2026 | Términos, Mi avance |
| Grupo mínimo y máximo | **Mínimo 6**, máximo 30. Si no se llega al mínimo, el grupo no abre, se reembolsa el 100 % y **se ofrece una nueva edición con inicio viernes 9 de abril de 2027** (reinscripción voluntaria, sin transferir automáticamente pagos) | 24 oct 2026 · 1 nov 2026 · 2 nov 2026 | Inicio, inscripción, términos |
| Lista de espera | Sí: con el grupo lleno o cerrado, la página de inscripción ofrece la lista de espera | 24 oct 2026 | Inscripción |
| Cierre de inscripciones | **Jueves 18 feb 2027 a las 23:59** (CDMX), la víspera de la primera clase (decisión del 12 dic 2026: un minuto antes del día de inicio). Puede cambiar: se ajusta en admin.html → Inscripciones → Venta del grupo | 24 oct 2026 | Inscripción, términos |
| Precio de fundador | Solo para la Generación 1 | 24 oct 2026 | Inicio, inscripción, términos |
| Código de recomendación | Cada alumno pagado recibe un código. **Cualquiera** puede usarlo (menos su dueño): 10 % de descuento que **se multiplica** con el de contado ($9,900 × 0.9 × 0.9 = $8,019). Quien recomienda recibe de vuelta 10 % del precio por persona, **tope 30 %**, como reembolso parcial que administración hace desde Stripe (admin.html → Inscripciones → Recomendaciones). No se combina con códigos de promoción de Stripe | 1 nov 2026 | Inicio, inscripción, términos, Mi avance, bienvenida |
| Clase que no se da | Se repone todo el tiempo que no se dio **agregando semanas al final** del curso, en el mismo horario | 1 nov 2026 | Términos |
| Calificación | **Solo bits** de los casos, en la página o en Colab. Las prácticas de la taquería dan bits pero no cuentan. El proyecto final no pondera: es requisito de la constancia. Las misiones web no cuentan | 1 nov 2026 · 13 nov 2026 | Términos, Mi avance |
| Constancia | No depende de la asistencia ni de la calificación: se emite con el **proyecto final en GitHub**, individual, con datos reales, un problema real y un video breve. El repositorio puede ser **privado con acceso al profesor**; hacerlo público o desplegar para el CV es opcional | 1 nov 2026 · 2 nov 2026 | Términos |
| Retención de avance | Guardar avance, respuestas, bits y calificaciones hasta **dos años desde la conclusión efectiva de la generación**, incluidas reposiciones. Al término, borrar/anonimizar salvo conservación legal. **Pendiente comprobar que lo implemente el backend.** | 2 nov 2026 | Aviso de privacidad | 
| Reembolsos | Procesar y ordenar devoluciones procedentes por el mismo medio de pago en **máximo 15 días hábiles** desde solicitud procedente o aviso de cancelación; distinguir tiempo de acreditación bancario y respetar derechos irrenunciables. **Pendiente validar con Stripe y abogado mexicano.** | 2 nov 2026 | Términos | 
| Domicilio y contacto | **Código postal 06900** para el domicilio ya publicado. Canal de atención: **WhatsApp del negocio + augmentedlearninglabs@gmail.com, respuesta en máximo 24 h hábiles**. Falta el número para publicarlo en términos, pie e inscripción (`docs/revisiones/p24-revision-2026-11-13.md`, A1) | 2 nov 2026 · 13 nov 2026 | Términos, aviso de privacidad, inscripción |
| Difusión | Facebook Ads, LinkedIn, WhatsApp y, más adelante, YouTube. Público: estudiantes, profesionistas que buscan cambiar de carrera y gente interesada en IA. Plan en `docs/DIFUSION_G1.md` | 24 oct 2026 | — |
| Presupuesto de Facebook Ads | **50 USD** por ahora, repartidos por semana hasta el cierre del 18 feb: pausa hasta el 10 ene, 15 de prueba, 20 al público ganador y 15 de cierre (plan en `docs/DIFUSION_G1.md`) | 30 oct 2026 · 18 dic 2026 | — |
| Clase abierta gratuita | **No habrá** por ahora | 30 oct 2026 | — |
| Facebook Ads | **En pausa** desde el 13 nov 2026; se retoma cuando el autor lo indique | 13 nov 2026 | — |
| Casos en la página: invitados | Quien entra sin sesión **no registra nada** en la página; en clase trabaja en pareja con alguien con sesión | 13 nov 2026 | Mi avance, guion de clase |
| Casos en la página: revelación | **Sin firma no hay revelación**, tampoco para invitados | 13 nov 2026 | Casos en la página |
| Práctica de la taquería | Nombre visible «Práctica de la taquería»; ids `T5`, `T12`…; dan bits con dificultad 1 pero **no cuentan para la calificación**; por ahora solo existe la de la clase 5 | 13 nov 2026 | Cuadernos, Mi avance, términos |

## Cómo se calculan precio y fechas en el sitio

`site/cursos.js` guarda la lista de generaciones (inicio, fin, precio y precio regular) y muestra la más próxima: la primera cuyo inicio no ha pasado; si todas pasaron, la última. De ahí calcula el pago único (precio − 10 %), la cuota (precio ÷ 3) y las 3 fechas (inicio, +1 mes, +2 meses; si el día no existe en ese mes, el último día del mes). Para abrir una generación nueva basta agregarla a la lista.

## Cómo funciona la inscripción en línea

`site/inscripcion.html` pide el precio, las fechas y el cupo a la base (`oferta_inscripcion()`), aparta el lugar y abre Stripe Checkout por la Edge Function `tdd-inscripcion` del backend. Al volver, `site/inscripcion-lista.html` confirma el estado. El precio que se cobra lo decide la base (`grupos.precio`, abierto en admin.html → Inscripciones → Venta del grupo), no esta página; `site/cursos.js` solo lo muestra en el inicio, así que si cambias el precio, cámbialo en los dos lugares. Detalle técnico y pasos para conectar Stripe: `docs/PAGOS.md` del backend.

## Pendientes de definir

- Facturación: CFDI y régimen fiscal (tablero p04).
- Cómo se descuenta lo pagado de Augmented Studio en la inscripción en línea: por ahora, con un código de promoción de Stripe que creas para esa persona (solo en pago único) o con un pago registrado a mano.
