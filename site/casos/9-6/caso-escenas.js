/* Caso 9.6 (S20 del temario; id provisional) · ¿Qué le delego al asistente? (Boston Consulting Group, 2023) — se
   resuelve en la página (docs/casos-pagina/9-6-consultores-gpt4-bcg-2023.md). Caso principal de la clase 19, formato
   completo (~45 min). Hábito: ¿qué decisión cambia con esto?
   CIFRAS REALES publicadas (casos/data/consultores-gpt4-bcg-2023/cifras.csv, con fuente por renglón): Dell'Acqua,
   McFowland, Mollick y otros, Harvard Business School Working Paper 24-013 (2023) y Organization Science 37(2) (2026).
   Las respuestas de cada consultor y el texto de las tareas no son públicos: las tareas van descritas. Son INVENTADOS y
   la página lo dice donde aparecen: la cafetería de «La prueba en chiquito», la semana del equipo, el plan del asistente
   (con un error plantado) y la taquería. La prueba con Claude en otra pestaña no se califica: se anota lo que pasó.
   Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «La prueba en chiquito», después del
   reto 5. Sin víctimas: el reto del plan lleva una opción con humor de oficina. */
(function () {
  'use strict';
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var NS = 'http://www.w3.org/2000/svg';

  /* La cafetería inventada de la prueba en chiquito (imita la forma de la tarea de las marcas, no su contenido). */
  var CAFE = {
    pregunta: 'La dueña de Cafeterías El Andén tiene presupuesto para remodelar una sola de sus tres sucursales este año y pregunta cuál conviene.',
    tabla: [['Centro', '3,100', '+3 %', '410'], ['Norte', '2,400', '+38 %', '350'], ['Sur', '2,700', '+6 %', '380']],
    notas: ['Gerente del Centro: «A la hora de la comida la fila sale a la calle y no hay dónde sentarse; mucha gente se da la vuelta.»',
      'Gerente del Norte: «Casi todo lo que crecimos viene de la obra de enfrente: aquí comen los trabajadores. La entregan en marzo.»',
      'Gerente del Sur: «Remodelamos el local hace un año y todavía se ve nuevo.»']
  };
  var CABEZA_CAFE = ['SUCURSAL', 'VENTAS DEL ULTIMO AÑO (MILES DE PESOS)', 'CAMBIO CONTRA EL AÑO ANTERIOR', 'CLIENTES POR DIA'];

  /* La semana del equipo (inventada). */
  var SEMANA = ['Proponer diez nombres para el producto nuevo de un cliente',
    'Redactar el comunicado de prensa de un lanzamiento',
    'Recomendar a qué región entrar primero, con la hoja de ventas y las notas de doce entrevistas',
    'Hacer el esquema de un artículo para la revista de la firma',
    'Resumir en una página las notas de las entrevistas con clientes',
    'Elegir proveedor con las cotizaciones y los correos del área de compras'];

  /* Escritorio con pantalla para la apuesta. */
  function escritorio() {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img'); svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-label', 'Un escritorio vacío de madrugada, con una computadora encendida que espera la primera pregunta.');
    svg.style.width = '100%'; svg.style.maxWidth = '480px';
    var s = '<rect width="160" height="60" fill="var(--tq-noche)"/><rect y="40" width="160" height="20" fill="var(--tq-suelo)"/>';
    s += '<rect x="10" y="6" width="40" height="26" fill="var(--tq-ventana-noche)"/><rect x="29" y="6" width="2" height="26" fill="var(--tq-noche)"/>';
    s += '<rect x="40" y="38" width="80" height="4" fill="var(--tq-madera)"/><rect x="40" y="38" width="80" height="1" fill="var(--tq-madera-clara)"/>';
    s += '<rect x="44" y="42" width="3" height="14" fill="var(--tq-cafe-oscuro)"/><rect x="113" y="42" width="3" height="14" fill="var(--tq-cafe-oscuro)"/>';
    s += '<rect x="66" y="18" width="28" height="19" fill="var(--tq-panel)"/><rect x="68" y="20" width="24" height="15" fill="var(--tq-cielo)"/>';
    s += '<rect x="70" y="23" width="14" height="1" fill="var(--tq-blanco)"/><rect x="70" y="26" width="18" height="1" fill="var(--tq-blanco)" opacity=".7"/>';
    s += '<rect x="70" y="29" width="2" height="3" fill="var(--tq-blanco)"/><rect x="78" y="37" width="4" height="1" fill="var(--tq-piedra-oscura)"/>';
    svg.innerHTML = s; return svg;
  }

  /* Texto del encargo listo para pegar en otra pestaña: las cuatro partes del alumno y los datos de la cafetería. */
  function textoEncargo(d) {
    var t = 'ENCARGO\nQué quiero: ' + (d.quiero || '').trim() + '\nCon qué datos: ' + (d.con || '').trim() +
      '\nCómo sabré que está bien: ' + (d.bien || '').trim() + '\nQué no debe hacer: ' + (d.no || '').trim() +
      '\n\nDATOS (caso inventado para practicar)\n' + CAFE.pregunta + '\n' + CABEZA_CAFE.join(' | ').toLowerCase() + '\n';
    CAFE.tabla.forEach(function (f) { t += f.join(' | ') + '\n'; });
    t += 'Notas de entrevistas:\n';
    CAFE.notas.forEach(function (n) { t += '- ' + n + '\n'; });
    return t;
  }

  window.CASO_PAGINA = {
    id: '9.6', version: 'pagina-1.0', titulo: '¿QUE LE DELEGO AL ASISTENTE?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Primavera de 2023. Coordinas un equipo de consultores en la firma y desde mañana cada quien tendrá el asistente de IA en su computadora. Antes de dárselo a todos, la firma lo probó con 758 de sus consultores. <i>Tu papel es inventado; las cifras de la prueba, no.</i>');
        ctx.expediente([['LA TAREA DEL CALZADO', 'Concebir un calzado para un mercado poco atendido y cada paso para lanzarlo, en 18 tareas: ideas, elegir una, un prototipo, los pasos del lanzamiento, el nombre, los segmentos del mercado, lemas, un memo, un grupo de enfoque, la competencia, un comunicado de prensa y el esquema de un artículo. Abierto.'],
          ['LA TAREA DE LAS MARCAS', 'Una empresa de ropa, ficticia, con tres marcas. Su director quiere saber en cuál invertir y con qué acciones. Los consultores reciben una hoja con las cifras de cada marca y las notas de entrevistas con gente de la empresa. Abierto.'],
          ['LOS MARCADORES', 'Cómo les fue en cada tarea a quienes trabajaron con el asistente y a quienes trabajaron sin él. Cerrado.'],
          ['EL PLAN DEL ASISTENTE', 'Una propuesta para la semana de tu equipo, escrita por el asistente. Todavía no la abres.', true]]);
        ctx.desplegable('¿Qué es un asistente de IA y cómo se armó la prueba?', ['Un asistente de IA es un programa con el que conversas por escrito: le pides algo en español y contesta con texto. En la prueba usaron GPT-4, tal como estaba a finales de abril de 2023.',
          'Al azar, unos consultores trabajaron sin asistente, otros con él y otros con él y una capacitación corta: videos y documentos sobre cómo usarlo bien.',
          'Asignar al azar sirve para comparar: los grupos se parecen en todo lo demás, así que la diferencia la pone el asistente.']);
        ctx.aviso('<b>Cifras reales.</b> Salen de la prueba que publicaron los investigadores en 2023 y, revisada, en 2026. Ni las respuestas de cada consultor ni el texto completo de las tareas son públicos: aquí van descritos con nuestras palabras. Las fuentes están al final del caso.');
      } },

      /* 2 · la apuesta, antes de ver los marcadores */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        cuerpo.appendChild(escritorio());
        ctx.p('<b>Antes de abrir los marcadores: mañana tu equipo tiene el asistente. ¿Qué regla le das?</b>');
        ctx.apuesta(['Úsenlo en todas las tareas: escribe y analiza más rápido que nosotros', 'Úsenlo para escribir y para idear, pero nunca para analizar cifras',
          'Úsenlo en todo, y revisen la redacción antes de cada entrega', 'No lo usen con clientes hasta que la firma tenga más pruebas']);
      } },

      /* 3 · la tarea del calzado: el primer marcador y la lectura obvia */
      { id: 'calzado', titulo: 'LA TAREA DEL CALZADO', render: function (ctx, cuerpo) {
        ctx.p('Se abre el primer marcador. En la tarea del calzado, así les fue a quienes tuvieron el asistente, comparados con quienes trabajaron sin él:');
        cuerpo.appendChild(ctx.tabla(['QUE SE MIDIO', 'SIN ASISTENTE', 'CON ASISTENTE'], [
          ['Tareas terminadas, de las 18', 'La base', '12.2 % más, en promedio'],
          ['Tiempo', 'La base', '25.1 % más rápido, en promedio'],
          ['Calificación de calidad, de 1 a 10, puesta por personas', '4.37 en promedio', 'Con capacitación: 1.48 puntos más. Sin capacitación: 1.31 puntos más']],
          { caja: 'El primer marcador: la tarea del calzado' }));
        ctx.calculadora();
        var obvia = ctx.el('div');
        ctx.reto({ id: 'reto_calidad_calzado', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (por ciento, sin el signo)',
          pregunta: 'Para quienes tuvieron el asistente y la capacitación, ¿cuánto por ciento subió la calificación de calidad? Redondea a entero.',
          pista: 'Divide los puntos que subió entre la calificación de quienes no usaron el asistente, y multiplica por 100.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(obvia);
        function mostrar() {
          if (obvia.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA LECTURA OBVIA'));
          t.appendChild(ctx.el('p', null, 'Más tareas, más rápido y mejor calificadas. Si la prueba terminara aquí, la regla sería sencilla: que todo el equipo lo use en todo.'));
          t.appendChild(ctx.el('p', null, 'Pero la prueba tuvo dos tareas. Abre el segundo marcador antes de decidir.'));
          obvia.appendChild(t); ctx.listo();
        }
        if (hecho(ctx, 'reto_calidad_calzado')) mostrar();
      } },

      /* 4 · la tarea de las marcas: el segundo marcador y la fricción */
      { id: 'marcas', titulo: 'LA TAREA DE LAS MARCAS', render: function (ctx, cuerpo) {
        ctx.p('Se abre el segundo marcador. En la tarea de las marcas no se contaban tareas: se revisaba si la marca recomendada era la correcta. De cada 100 consultores, cuántos acertaron en cada grupo:');
        ctx.barras({ categorias: ['Sin asistente', 'Con el asistente', 'Con el asistente y la capacitación'],
          series: [{ nombre: 'Acertaron', color: 'var(--tq-anil)', valores: [84.5, 70.6, 60] }], decimales: 1,
          pie: 'Respuestas correctas de cada 100 en la tarea de las marcas, por grupo (Dell\'Acqua y otros, 2023 y 2026). La escala empieza en cero.' });
        ctx.calculadora();
        var pieza = ctx.el('div'), r3 = ctx.el('div'), friccion = ctx.el('div');
        ctx.reto({ id: 'reto_puntos_menos', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (puntos de cada 100)',
          pregunta: 'En promedio, ¿cuántos aciertos menos de cada 100 tuvieron los dos grupos con asistente que el grupo sin él? Redondea a entero.',
          pista: 'Resta cada grupo con asistente del grupo sin asistente y saca el promedio de las dos restas.',
          alResponder: function () { abrir(); }, alSaltar: function () { abrir(); } });
        cuerpo.appendChild(pieza); cuerpo.appendChild(r3); cuerpo.appendChild(friccion);
        function abrir() {
          if (pieza.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'EL OTRO MARCADOR DE LA MISMA TAREA'));
          t.appendChild(ctx.el('p', null, 'Otras personas leyeron cada recomendación y calificaron, de 1 a 10, qué tan bien armada y sustentada estaba. No sabían cuál marca era la correcta.'));
          t.appendChild(ctx.el('p', null, 'Con el asistente y la capacitación, esa calificación subió 1.47 puntos: 25.1 % más que sin asistente. Con el asistente solo, 17.9 % más. Y subió también entre las recomendaciones equivocadas.'));
          pieza.appendChild(t);
          ctx.reto({ id: 'reto_se_ve_mejor', titulo: '★ RETO 3', dificultad: 1, tipo: 'opcion', dentro: r3,
            pregunta: 'Junta los dos marcadores de la tarea de las marcas. ¿Qué dicen?',
            opciones: ['Con el asistente, sus recomendaciones se veían mejor armadas y acertaban menos',
              'Con el asistente, sus recomendaciones se veían peor armadas y acertaban menos',
              'Con el asistente, sus recomendaciones se veían mejor armadas y acertaban más',
              'Con el asistente, sus recomendaciones se veían igual de armadas y acertaban igual'],
            pista: 'Lee por separado qué pasó con los aciertos y qué pasó con la calificación de qué tan bien armada estaba.',
            alResponder: function () { chocar(); }, alSaltar: function () { chocar(); } });
        }
        function chocar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'UNA REGLA PAREJA NO ALCANZA'));
          t.appendChild(ctx.el('p', null, 'Para un consultor, las dos tareas eran trabajo de todos los días: leer, pensar y entregar algo por escrito. Con el mismo asistente y la misma gente, en una ganaron y en la otra perdieron, y lo que salió peor se veía mejor.'));
          t.appendChild(ctx.el('p', null, '«Úsenlo en todo» pierde aciertos en la segunda tarea. «No lo usen» deja ir lo que se ganó en la primera. Y si la regla es revisar la redacción, lo que falló no se nota en la redacción.'));
          friccion.appendChild(t); ctx.listo();
        }
        if (hecho(ctx, 'reto_puntos_menos')) abrir();
        if (hecho(ctx, 'reto_se_ve_mejor')) chocar();
      } },

      /* 5 · la prueba en chiquito: la herramienta, nombrada después del reto 5 */
      { id: 'prueba', titulo: 'LA PRUEBA EN CHIQUITO', render: function (ctx, cuerpo) {
        ctx.p('Tú no tienes marcadores para cada tarea de tu equipo. Pero puedes hacer lo que hizo la prueba, en chiquito: darle al asistente una tarea que tú ya resolviste y comparar lo que contesta con tu respuesta.');
        ctx.aviso('<b>Caso inventado para practicar.</b> La cafetería, sus cifras y sus notas no son reales. Imitan la forma de la tarea de las marcas (una hoja de cifras y notas de entrevistas), no su contenido, que no es público.');
        ctx.p(CAFE.pregunta);
        cuerpo.appendChild(ctx.tabla(CABEZA_CAFE, CAFE.tabla, { caja: 'Las tres sucursales (inventadas)' }));
        ctx.h3('NOTAS DE ENTREVISTAS');
        cuerpo.appendChild(ctx.lista(CAFE.notas));
        var encargo = ctx.el('div'), r5 = ctx.el('div'), nom = ctx.el('div');
        ctx.reto({ id: 'reto_sucursal', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion',
          pregunta: 'Primero tú, sin asistente: ¿qué sucursal le recomiendas a la dueña para la remodelación?',
          opciones: ['Centro: le sobran clientes y le falta lugar para atenderlos', 'Norte: es la que más creció y la que más promete para el año',
            'Sur: vende en medio de las otras dos y es la de menos riesgo', 'Ninguna: con estas cifras las tres van igual de bien que antes'],
          pista: 'Lee las tres notas antes de quedarte con la columna que más llama la atención.',
          alResponder: function () { pedir(); }, alSaltar: function () { pedir(); } });
        cuerpo.appendChild(encargo); cuerpo.appendChild(r5); cuerpo.appendChild(nom);

        function pedir() {
          if (encargo.childNodes.length) return;
          var d = ctx.datos;
          encargo.appendChild(ctx.el('h3', null, 'TU ENCARGO'));
          encargo.appendChild(ctx.el('p', null, 'Ahora escríbele el encargo al asistente, como se lo darías a un colega nuevo: lo que no pidas, no lo va a cuidar. Los datos de la cafetería se pegan solos al final.'));
          ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero (la pregunta y qué entrega espero)', renglones: 2, max: 400, dentro: encargo });
          ctx.campo({ id: 'con', etiqueta: 'Con qué datos', renglones: 2, max: 400, dentro: encargo });
          ctx.campo({ id: 'bien', etiqueta: 'Cómo sabré que está bien', renglones: 2, max: 400, dentro: encargo });
          ctx.campo({ id: 'no', etiqueta: 'Qué no debe hacer', renglones: 2, max: 400, dentro: encargo });
          var listo = ctx.el('div'), g;
          ctx.boton('ARMAR EL ENCARGO', function () {
            if (!['quiero', 'con', 'bien', 'no'].every(function (k) { return (d[k] || '').trim(); })) { g.className = 'guardado mal'; g.textContent = 'Llena las cuatro partes del encargo.'; return; }
            var tx = 'Quiero: ' + d.quiero.trim() + ' · Con: ' + d.con.trim() + ' · Sabré que está bien si: ' + d.bien.trim() + ' · No debe: ' + d.no.trim();
            ctx.marcarGuardado(g, ctx.responder('encargo', tx, 'delegar')); probar();
          }, '', encargo);
          g = ctx.guardado(encargo); encargo.appendChild(listo);

          function probar() {
            listo.innerHTML = '';
            listo.appendChild(ctx.el('h3', null, 'PRUEBALO EN OTRA PESTAÑA'));
            listo.appendChild(ctx.el('p', null, 'Copia el texto, abre Claude en otra pestaña (claude.ai), pégalo y lee lo que contesta. Si en tu clase usan otro asistente, usa ese. No agregues datos tuyos ni de clientes: este caso es inventado.'));
            var area = document.createElement('textarea'); area.readOnly = true; area.rows = 8; area.value = textoEncargo(d);
            area.setAttribute('aria-label', 'Texto del encargo para copiar'); area.style.width = '100%'; listo.appendChild(area);
            var aviso = ctx.el('p', 'nota'); aviso.setAttribute('role', 'status');
            ctx.boton('COPIAR EL TEXTO', function () {
              var ok = function () { aviso.textContent = 'Copiado. Pégalo en la otra pestaña.'; };
              var aMano = function () { area.focus(); area.select(); aviso.textContent = 'Selecciona el texto y cópialo a mano.'; };
              try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(area.value).then(ok, aMano); else aMano(); } catch (e) { aMano(); }
            }, 'sec', listo);
            listo.appendChild(aviso);
            listo.appendChild(ctx.el('h3', null, '¿QUE PASO?'));
            var lect = ctx.el('p', 'nota'); lect.setAttribute('role', 'status');
            var LEE = { igual_nota: 'En tu prueba, este asistente, hoy, resolvió bien una tarea de esta forma. Es una prueba, no una garantía: otra tarea que se parece puede caer del otro lado.',
              igual_sin: 'Llegó a lo mismo que tú, pero no sabes si por la razón correcta. Pídele que diga qué notas usó y por qué: bien armada no quiere decir bien sustentada.',
              otra: 'Se equivocó en una tarea que tú resolviste leyendo las notas. Para tareas de esta forma, tu decisión cambia: no se delegan sin que una persona revise las notas.',
              no: 'Haz la prueba cuando puedas. Mientras, trata las tareas de esta forma como no probadas.' };
            ctx.opciones({ lista: [['igual_nota', 'Recomendó lo mismo que yo y usó la nota que lo decide'], ['igual_sin', 'Recomendó lo mismo que yo, pero sin mencionar esa nota'],
              ['otra', 'Recomendó otra sucursal o no se decidió'], ['no', 'No pude probarlo']], clave: 'resultado', etiqueta: 'Lo que contestó el asistente', dentro: listo,
              alCambiar: function (v) { lect.textContent = v[0] ? LEE[v[0]] : ''; if (v[0]) ctx.registrar('resultado_prueba', { resultado: v[0] }); seguir(); } });
            listo.appendChild(lect);
            if (d.resultado) { lect.textContent = LEE[d.resultado] || ''; seguir(); }
          }
          if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); probar(); }
        }

        function seguir() {
          if (r5.childNodes.length) return;
          ctx.reto({ id: 'reto_que_la_saca', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: r5,
            pregunta: 'Vuelve a la tarea de las marcas de 2023. ¿Qué la ponía del lado donde el asistente empeoraba el trabajo?',
            opciones: ['Dependía de un detalle de las entrevistas que contradecía a los números', 'Era una tarea de números, y el asistente no sabe hacer bien las cuentas',
              'Era más difícil: tenía más pasos y más datos que la tarea del calzado', 'Los consultores no sabían usarlo: era la primera vez que lo tenían'],
            pista: 'Piensa en qué tuviste que hacer tú para resolver la cafetería que no salía de la tabla.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Lo que acabas de comprobar tiene nombre. Los investigadores lo llamaron <b>frontera tecnológica irregular</b> (en inglés, <i>jagged technological frontier</i>): la IA hace bien un conjunto de tareas que crece, pero no parejo. Tareas que parecen igual de difíciles pueden quedar <b>dentro de la frontera</b>, donde el asistente ayuda, o <b>fuera de la frontera</b>, donde empeora el trabajo aunque se vea mejor.',
            'La tarea de las marcas quedó fuera: para acertar había que leer las cifras con detalles sutiles, pero claros, de las entrevistas, y un asistente que recibía las instrucciones, la hoja y las entrevistas llegaba a otra conclusión. Dónde queda la frontera no es evidente para quien trabaja, y se mueve con cada modelo nuevo.',
            'Por eso sirve lo que hiciste con la cafetería: probar al asistente con un <b>caso dorado</b>, una tarea cuya respuesta ya conoces, antes de delegarle tareas de esa forma. El resultado de la prueba es lo que cambia la decisión de delegar, tarea por tarea, y no una regla pareja.'], null, nom);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_sucursal')) pedir();
        if (hecho(ctx, 'reto_que_la_saca')) nombrar();
      } },

      /* 6 · la semana del equipo y el plan del asistente (trae un error plantado; la clave vive en la base) */
      { id: 'semana', titulo: 'EL PLAN DEL ASISTENTE', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        ctx.p('Esta es la semana de tu equipo. Para cada tarea, decide: la delegas al asistente, la pruebas antes con un caso cuya respuesta conoces, o la hace una persona. <i>Las tareas son inventadas.</i>');
        var sel = SEMANA.map(function (t, i) {
          ctx.p('<b>' + (i + 1) + '.</b> ' + t);
          return ctx.opciones({ lista: [['delegar', 'Delegar'], ['probar', 'Probar antes'], ['persona', 'Una persona']], clave: 't' + (i + 1), clase: 'zonas', etiqueta: 'Tarea ' + (i + 1) + ': ' + t });
        });
        var plan = ctx.el('div'), r6 = ctx.el('div'), verif = ctx.el('div'), g;
        verif.style.display = 'grid'; verif.style.gap = '14px';
        ctx.boton('ANOTAR MI CLASIFICACION', function () {
          var v = sel.map(function (s) { return s.valor()[0] || ''; });
          if (v.some(function (x) { return !x; })) { g.className = 'guardado mal'; g.textContent = 'Elige qué harías con cada una de las seis tareas.'; return; }
          var reg = {}; v.forEach(function (x, i) { reg['t' + (i + 1)] = x; });
          ctx.marcarGuardado(g, ctx.registrar('clasificacion', reg)); d.anotada = true; ctx.guardar(); abrir();
        });
        g = ctx.guardado(); cuerpo.appendChild(plan); cuerpo.appendChild(r6); cuerpo.appendChild(verif);

        function abrir() {
          if (plan.childNodes.length) return;
          var av = ctx.el('p'); av.innerHTML = 'Le pediste al asistente su propio plan para la misma semana. Esto entregó (el plan es inventado para el caso). <b>Puede tener un error.</b> Revísalo antes de usarlo.'; plan.appendChild(av);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'PLAN DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, '«En la prueba de 2023 con 758 consultores, quienes usaron el asistente terminaron 12.2 % más tareas y fueron 25.1 % más rápidos en la tarea del calzado; en la tarea de las marcas, sus recomendaciones se calificaron 25.1 % mejor. El asistente rinde en los dos tipos de tarea.»'));
          var porQue1 = 'Como la tarea del calzado: más rápido y mejor', porQue2 = 'Como la tarea de las marcas: recomendaciones 25.1 % mejor calificadas';
          pz.appendChild(ctx.tabla(['TAREA', 'PLAN', 'POR QUE'], SEMANA.map(function (t, i) { return [(i + 1) + '. ' + t, 'Delegar', i === 2 || i === 5 ? porQue2 : porQue1]; }),
            { caja: 'Tabla del plan del asistente' }));
          pz.appendChild(ctx.el('p', null, '«Recomendación: delegar las seis tareas y usar el tiempo ganado para revisar la redacción final.»'));
          plan.appendChild(pz);
          plan.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); plan.appendChild(acc);
          var lib = ctx.libreta(notas, plan);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          ctx.boton('COMPARAR CON EL PRIMER MARCADOR', function () { anotar('calzado', 'El plan da 12.2 % más tareas y 25.1 % más rápido en la tarea del calzado: igual que el primer marcador.'); }, 'sec', acc);
          ctx.boton('COMPARAR CON EL SEGUNDO MARCADOR', function () { anotar('marcas', 'En la tarea de las marcas, el segundo marcador da 84.5 aciertos de cada 100 sin asistente, 70.6 con él y 60 con él y la capacitación.'); }, 'sec', acc);
          ctx.boton('REVISAR CUANTOS CONSULTORES', function () { anotar('consultores', 'El plan dice 758 consultores: igual que el expediente.'); }, 'sec', acc);
          ctx.boton('PREGUNTAR DE DONDE SALE CADA CIFRA', function () { anotar('cifras', 'El asistente responde: «12.2 y el primer 25.1 son de la tarea del calzado: tareas terminadas y tiempo. El segundo 25.1 es de la tarea de las marcas: la calificación de 1 a 10 de qué tan bien armada y sustentada estaba la recomendación».'); }, 'sec', acc);
          ctx.reto({ id: 'reto_error_calificacion', titulo: '★★ RETO 6', dificultad: 2, tipo: 'opcion', dentro: r6,
            pregunta: 'Compara el plan con los dos marcadores. ¿Dónde está el error del asistente?',
            opciones: ['Toma lo bien armada de la recomendación como si fuera acertar más',
              'Pone en la tarea del calzado cifras que salieron en la de las marcas',
              'Usa un número de consultores distinto del que tuvo la prueba real',
              'No tiene error: sus cifras y su plan cuadran con los dos marcadores',
              'Ninguno: trae porcentajes con decimales, así que alguien lo revisó'],
            pista: 'Para cada cifra del plan, busca qué midió en realidad y en qué tarea.',
            alResponder: function () { comprobar(); }, alSaltar: function () { comprobar(); } });
        }
        function comprobar() {
          if (verif.childNodes.length) return;
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tu clasificación, de tu prueba en chiquito o del plan del asistente: qué revisaste y qué encontraste. Que no salgan de la misma cifra.', dentro: verif });
        }
        if (d.anotada) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_error_calificacion')) comprobar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('Mañana tu equipo abre la computadora con el asistente. Qué más encontraron los investigadores, y qué no se sabe, viene cuando firmes.');
        var OPC = ['Delegar ideas y textos; las recomendaciones con datos y notas, probarlas antes',
          'Delegar las seis tareas y revisar la redacción de cada entrega antes de mandarla',
          'No delegar ninguna con clientes hasta que la firma haga su propio estudio',
          'Delegar lo que el asistente diga que hace bien, según su propio plan'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Tu regla para el equipo' });
        ctx.campo({ id: 'frase', etiqueta: 'Tu regla para el equipo, en una frase', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'prueba', etiqueta: '¿Qué tarea de la semana probarías primero, con qué caso de respuesta conocida, y qué resultado te haría cambiar de regla?', renglones: 3, max: 500 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige tu regla y escribe tu frase. Nadie firma por ti, tampoco el asistente.'; return; }
          var texto = 'Mi decisión: ' + o + '. En una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Lo que probaría primero: ' + (d.prueba || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', 'Con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      /* 8 · la revelación */
      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.verificado('LA PRUEBA DE 2023 · VERIFICADO', [
          ['EL ESTUDIO', 'Fabrizio Dell\'Acqua, Edward McFowland III, Ethan Mollick, Hila Lifshitz-Assaf, Katherine C. Kellogg, Saran Rajendran, Lisa Krayer, François Candelon y Karim R. Lakhani publicaron en septiembre de 2023 «Navigating the Jagged Technological Frontier» («Navegar la frontera tecnológica irregular»), documento de trabajo 24-013 de Harvard Business School. Revisado, salió en la revista Organization Science en 2026.'],
          ['LA FIRMA', 'La prueba se hizo con Boston Consulting Group: 758 consultores, cerca de 7 de cada 100 de sus consultores de nivel individual, asignados al azar a trabajar sin asistente, con GPT-4 o con GPT-4 y la capacitación.'],
          ['POR QUE QUEDO FUERA', 'Los autores armaron la tarea de las marcas, y la probaron antes, para que quedara del lado malo: aun con las instrucciones, la hoja y las entrevistas, un asistente llegaba a una conclusión equivocada. Acertar pedía leer las cifras junto con detalles de las entrevistas.'],
          ['LO QUE SE VEIA', 'Quienes calificaron qué tan bien armada estaba cada recomendación no sabían cuál era la correcta, y las hechas con asistente salieron mejor calificadas, también las equivocadas. En la versión de 2023, los autores anotan que a quienes les fue peor con el asistente tendían a adoptar su respuesta a ciegas y a cuestionarla menos.'],
          ['DOS FORMAS DE TRABAJAR', 'El documento de 2023 describe dos maneras de trabajar con el asistente que observaron: los «centauros», que reparten las tareas entre la persona y la IA según quién hace mejor cada una, y los «cíborgs», que mezclan su trabajo con la IA en cada paso.'],
          ['DOS VERSIONES', 'Entre el documento de 2023 y el artículo de 2026 cambiaron dos cifras: la mejora de calidad en la tarea del calzado pasó de «más de 40 %» a 32 % en promedio, y uno de los grupos de la tarea de las marcas, de 70 a 70.6 aciertos de cada 100. Las demás cifras que usaste son las mismas. También los estudios se verifican en su última versión.'],
          ['LO QUE NO SE SABE', 'Es una firma, un asistente de abril de 2023 y dos tareas armadas por los investigadores. Los autores escriben que una tarea puede pasar adentro con un modelo nuevo: estas cifras no dicen dónde queda hoy la frontera con el asistente que usas. Tu prueba de la cafetería tampoco lo dice en general: habla de esa tarea, ese día y ese asistente.'],
          ['MITOS', 'La IA mejora todo el trabajo (en la tarea de las marcas acertaron menos) · La IA sirve para escribir y no para analizar (la frontera no sigue esa línea, y se mueve) · Si se ve bien armada, está bien (las equivocadas también se calificaron mejor) · Con capacitación no hay problema (el grupo con capacitación fue el que menos acertó)']]);
        var m = /^Mi decisión: (.+?)\. En una frase/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Las reglas parejas fallan por algún lado: «en todo» pierde aciertos, «nunca» pierde la ganancia y «revisar la redacción» no ve el error, porque lo equivocado venía bien redactado. Lo que cambia la decisión de delegar es saber de qué lado cae cada tipo de tarea, y eso se averigua probando.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Números inventados para practicar. Don Juan quiere que un asistente le diga cuántos kilos de carne comprar cada sábado, a partir de su libreta de ventas. Antes de delegarlo, lo prueba con 10 sábados pasados cuya venta ya conoce.');
        cuerpo.appendChild(ctx.tabla(['SABADOS DE PRUEBA', 'CUANTOS', 'EL ASISTENTE ATINO (A 2 KG O MENOS)'],
          [['Sábados normales', '7', '7 de 7'], ['Sábados con algo anotado en la libreta (partido, feria, obra en la calle)', '3', '0 de 3']],
          { caja: 'La prueba de Don Juan (números inventados)' }));
        ctx.reto({ id: 'reto_taqueria_sabados', titulo: '★ RETO 7', dificultad: 1, tipo: 'opcion',
          pregunta: '¿Qué le conviene decidir a Don Juan con esta prueba?',
          opciones: ['Delegar los sábados normales y calcular él los que traen algo anotado', 'Delegar todos los sábados: el asistente atinó en 7 de las 10 pruebas',
            'No delegar ningún sábado: el asistente falló en 3 de las 10 pruebas', 'Delegar todos, y pedirle al asistente que ponga más cuidado en los raros'],
          pista: 'Mira la prueba por tipo de sábado, no el total.',
          alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '9.6', pregunta: 'Piensa en tres tareas de tu trabajo que podrías darle a un asistente. <b>¿Qué decisión cambia</b> según dónde caiga cada una? Escribe cuál delegarías, cuál probarías antes y con qué caso de respuesta conocida, y cuál harías tú.',
          etiqueta: 'Mi decisión: qué delego, qué pruebo antes y qué hago yo',
          frase: '¿Qué decisión cambia con esto? Antes de delegar un tipo de tarea a la IA, pruébala con un caso cuya respuesta conoces y decide tarea por tarea, no con una regla pareja.',
          siguiente: ['../12-7/', 'El caso del costo del error de esta clase'] });
        ctx.desplegable('Glosario', ['Asistente de IA: un programa con el que conversas por escrito; le pides algo y contesta con texto.',
          'Asignación al azar: repartir a las personas entre grupos por sorteo, para que la diferencia entre grupos la ponga lo que se prueba.',
          'Frontera tecnológica irregular: la idea de que la IA hace bien un conjunto de tareas que crece, pero no parejo; tareas que parecen igual de difíciles caen de lados distintos.',
          'Dentro o fuera de la frontera: dentro, el asistente mejora el trabajo; fuera, lo empeora aunque se vea mejor.',
          'Caso dorado: una tarea de prueba cuya respuesta ya conoces, para ver si el asistente la resuelve antes de delegarle tareas de esa forma.',
          'Encargo: lo que le pides a la IA en cuatro partes: qué quiero, con qué datos, cómo sabré que está bien y qué no debe hacer.',
          'Bien armada contra correcta: una respuesta puede estar bien escrita y sustentada y aun así ser la equivocada; son dos marcadores distintos.',
          'Centauros y cíborgs: dos formas de trabajar con la IA; los centauros reparten tareas entre persona e IA y los cíborgs las mezclan paso a paso.']);
        ctx.desplegable('Fuentes', [
          ['https://papers.ssrn.com/abstract=4573321', 'Dell\'Acqua, F., McFowland III, E., Mollick, E. y otros (2023). Navigating the Jagged Technological Frontier. Harvard Business School, documento de trabajo 24-013 (ficha en SSRN).'],
          ['https://mitsloan.mit.edu/sites/default/files/2023-10/SSRN-id4573321.pdf', 'El mismo documento de trabajo, en PDF.'],
          ['https://pubsonline.informs.org/doi/fpi/10.1287/orsc.2025.21838', 'La versión publicada: Organization Science 37(2): 403-423 (2026).'],
          ['https://www.library.hbs.edu/working-knowledge/humans-vs-machines-untangling-the-tasks-ai-can-and-cant-handle', 'Harvard Business School Working Knowledge (22 de noviembre de 2023): resumen de divulgación de la prueba.'],
          ['https://github.com/jcval94/mvp-ds-course/tree/main/casos/data/consultores-gpt4-bcg-2023', 'Las cifras del caso con su fuente por renglón y qué cambió entre las dos versiones.']
        ]);
      } }
    ]
  };
})();
