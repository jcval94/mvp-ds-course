/* Caso 10.7 (S01 del temario; el id es provisional) · El siguiente despegue (Boeing Modelo 299, Wright Field, 1935) — se
   resuelve en la página (docs/casos-pagina/10-7-boeing-299-wright-field-1935.md). Caso principal de la clase 22, la
   última del curso, formato completo (~40 min). Hábito: ¿alcanza con algo simple? Peldaño 3: una regla simple.
   HECHOS REALES (casos/staging/boeing-299-wright-field-1935.json y casos/data/boeing-299-wright-field-1935/, con fuente
   por renglón): los hallazgos de la junta de oficiales del 15 de noviembre de 1935 que resume el Museo Nacional de la
   USAF, el comunicado del 5 de julio de 1935, la Base Aérea Hill, Air & Space Forces Magazine (2004 y 2013), el Comando de
   Combate Aéreo (2012) y una hoja de cabina de un B-17F de la guerra (transcripción de Hangar Thirteen). No hay cálculo:
   el alumno arma una pausa de cabina, la prueba contra el caso conocido y firma. El borrador del asistente trae un error
   plantado. Las claves de los retos viven solo en la base. Regla: la herramienta se nombra en «La pausa antes de
   despegar», después del reto 3. Caso con víctimas (docs/GUIA_CASOS.md): aviso de contenido, una sola mención de las
   muertes (en el informe), sin humor ni opción irónica, sin fotos del accidente. */
(function () {
  'use strict';
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };
  var NS = 'http://www.w3.org/2000/svg';

  /* Diez pasos de un despegue (adaptados de la hoja de cabina del B-17F, más el de la palanca del seguro). El paso que atrapa
     las tres explicaciones no va primero, para que el orden no lo delate. */
  var PASOS = ['Trabar la rueda de cola', 'Soltar la palanca de los seguros de los controles', 'Ajustar el giróscopo',
    'Encender los generadores', 'Revisar la presión hidráulica', 'Mover los controles de tope a tope y ver que se muevan libres',
    'Apagar la calefacción de la cabina', 'Llenar el formulario del avión', 'Encender el radio', 'Revisar cuánto combustible hay'];
  /* Lo que la junta dejó como explicaciones de por qué el seguro seguía puesto. */
  var FORMAS = ['Nadie intentó soltar el seguro.', 'La palanca del seguro quedó a medio camino.',
    'La palanca bajó completa, pero el perno que traba los controles no se soltó.'];
  /* El avión de lado, en la cabecera de la pista, al amanecer (sin accidente). */
  function pista() {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img'); svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-label', 'Un avión plateado de cuatro motores, quieto en la cabecera de una pista, al amanecer.');
    svg.style.width = '100%'; svg.style.maxWidth = '480px';
    var r = function (x, y, w, h, c, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; };
    var s = r(0, 0, 160, 60, 'var(--tq-morado)') + r(0, 20, 160, 14, 'var(--tq-rosa-oscuro)', '.5') + r(0, 30, 160, 6, 'var(--tq-comal)', '.35');
    s += r(0, 36, 160, 24, 'var(--tq-vacio)') + r(0, 36, 160, 1, 'var(--tq-gris)');
    for (var x = 4; x < 160; x += 14) s += r(x, 47, 7, 1, 'var(--tq-crema)', '.6');
    s += r(40, 30, 52, 6, 'var(--tq-piedra)') + r(40, 30, 52, 1, 'var(--tq-papel)') + r(37, 31, 3, 4, 'var(--tq-piedra)') + r(36, 32, 1, 2, 'var(--tq-vidrio)');
    s += r(84, 22, 8, 8, 'var(--tq-piedra)') + r(86, 19, 6, 3, 'var(--tq-piedra)') + r(83, 32, 14, 2, 'var(--tq-piedra-oscura)');
    s += r(46, 29, 9, 2, 'var(--tq-vidrio)') + r(52, 33, 24, 2, 'var(--tq-piedra-oscura)');
    s += r(49, 32, 9, 4, 'var(--tq-piedra)') + r(63, 32, 9, 4, 'var(--tq-piedra)') + r(47, 28, 1, 12, 'var(--tq-gris)') + r(61, 28, 1, 12, 'var(--tq-gris)');
    s += r(54, 36, 2, 4, 'var(--tq-cafe-oscuro)') + r(52, 39, 6, 4, 'var(--tq-negro)') + r(88, 36, 1, 3, 'var(--tq-cafe-oscuro)') + r(87, 38, 3, 2, 'var(--tq-negro)');
    svg.innerHTML = s; return svg;
  }

  window.CASO_PAGINA = {
    id: '10.7', version: 'pagina-1.0', titulo: 'EL SIGUIENTE DESPEGUE', intro: './', minutos: 40,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Noviembre de 1935, Wright Field, en Dayton, Ohio. Trabajas en la oficina de pruebas del Air Corps y te piden una recomendación: qué cambiar antes de que otro piloto vuelva a despegar un avión como el Modelo 299. <i>Tu papel es inventado; los hechos, no.</i>');
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata de un accidente aéreo real de 1935 en el que murieron dos personas. Lo decimos una sola vez, en el informe, con lo que dicen las fuentes. No mostramos el accidente.');
        ctx.expediente([['LA COMPETENCIA', 'En 1934 el Air Corps pidió un bombardero multimotor que cargara 2,000 libras de bombas (unos 900 kg). La prueba de vuelo fue en Wright Field, en octubre de 1935. Abierto.'],
          ['EL MODELO 299', 'Comunicado del 5 de julio de 1935: cuatro motores Hornet de más de 700 caballos, unos 100 pies de envergadura (cerca de 30 m), unas 15 toneladas, tren que se guarda en vuelo, hélices de velocidad constante, frenos de aire y piloto automático. Abierto.'],
          ['EL INFORME DE LA JUNTA', 'Lo que encontró la junta de oficiales que investigó el despegue del 30 de octubre. Cerrado.'],
          ['EL BORRADOR DEL ASISTENTE', 'Una propuesta para la cabina, hecha con un asistente. Todavía no la abres.', true]]);
        ctx.desplegable('¿Qué era el Air Corps?', ['Air Corps: la aviación del Ejército de EE. UU. en esos años; la Fuerza Aérea como rama aparte llegó después.',
          'Wright Field: el campo del Air Corps en Dayton, Ohio, donde se hizo la competencia y donde trabajaban sus pilotos de pruebas.',
          'Bombardero multimotor: un avión de bombardeo con más de un motor. El de Douglas, su rival, tenía dos; el 299, cuatro.']);
        ctx.aviso('<b>Hechos reales.</b> Vienen del Museo Nacional de la Fuerza Aérea de EE. UU. (que resume el informe de la junta y reproduce el comunicado de 1935), de la Base Aérea Hill y de revistas de historia de la aviación. Aquí no hay una tabla que calcular: se trabaja con un informe, una hoja de cabina y una decisión. Las fuentes están al final del caso.');
      } },

      /* 2 · la apuesta, antes del informe */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        cuerpo.appendChild(pista());
        ctx.p('<b>Antes de leer el informe: un avión nuevo, pilotos de pruebas con mucha experiencia y un despegue que terminó en accidente. ¿Qué recomendarías para el siguiente despegue?</b>');
        ctx.apuesta(['Más horas de práctica en el avión para cada piloto', 'Un avión más sencillo, con menos controles en la cabina',
          'Más gente en la cabina, vigilando cada control', 'Una rutina fija de pasos, la misma en cada despegue']);
      } },

      /* 3 · el informe de la junta: mirar y la fricción */
      { id: 'informe', titulo: 'EL INFORME DE LA JUNTA', render: function (ctx, cuerpo) {
        ctx.p('Se abre la tercera pieza del expediente. Los hallazgos de la junta de oficiales llevan fecha del 15 de noviembre de 1935. Esto es lo que dicen las fuentes sobre el despegue y sobre lo que encontró la junta.');
        cuerpo.appendChild(ctx.tabla(['QUE', 'LO QUE DICEN LAS FUENTES'], [
          ['A bordo', 'Cinco personas. Al mando, el mayor Ployer P. Hill, jefe de los pilotos de pruebas de Wright Field; de copiloto, el teniente Donald L. Putt; detrás de ellos, Leslie R. Tower, el piloto de pruebas de Boeing que había llevado este avión de Seattle a Dayton; además, un ingeniero y un mecánico.'],
          ['El despegue', 'Hacia las 9:30 de la mañana. Al dejar el suelo, la nariz subió cada vez más; el avión perdió sustentación a poca altura y cayó en el campo.'],
          ['Lo que costó', 'Hill y Tower murieron por sus heridas. Los otros tres sobrevivieron.'],
          ['Lo que descartó', 'La estructura, los motores, las hélices y el piloto automático no causaron el accidente.']],
          { caja: 'El despegue del 30 de octubre de 1935' }));
        var hall = ctx.el('div', 'tarjeta'); hall.appendChild(ctx.el('h3', null, 'LO QUE ENCONTRO LA JUNTA'));
        [['La causa', 'Los controles del timón de profundidad y del de dirección estaban trabados, sobre todo el de profundidad: quedó en la primera posición «hacia arriba». Al ganar velocidad, levantó la nariz hasta que el avión perdió sustentación.'],
          ['Los seguros', 'Eran piezas nuevas en el avión: traban los controles en tierra para que el viento no los golpee, y se sueltan con una palanca desde la cabina.'],
          ['¿Se podía notar?', 'La junta juzgó «improbable» que un piloto, despegando así, descubriera a tiempo que los controles estaban trabados.'],
          ['Tres explicaciones', '1) ' + FORMAS[0] + ' 2) ' + FORMAS[1] + ' 3) ' + FORMAS[2] + ' No había pruebas de que el seguro hubiera fallado antes, pero por su diseño la tercera era posible.']].forEach(function (f) {
          var p = ctx.el('p'); p.appendChild(ctx.el('b', null, f[0] + ': ')); p.appendChild(document.createTextNode(f[1])); hall.appendChild(p);
        });
        var cita = ctx.el('p', 'nota'); cita.innerHTML = 'El copiloto, Donald Putt, lo resumió en una entrevista de 1974: «We took off with the controls [elevator and rudder] locked» («Despegamos con los controles [de profundidad y de dirección] trabados»).';
        hall.appendChild(cita); cuerpo.appendChild(hall);
        ctx.desplegable('¿Qué son el timón de profundidad y el de dirección?', ['Timón de profundidad: la superficie móvil de la cola horizontal; sube y baja la nariz del avión.',
          'Timón de dirección: la superficie móvil de la cola vertical; lleva la nariz a la izquierda o a la derecha.',
          'Perder sustentación: el ala deja de sostener al avión porque la nariz va demasiado arriba para su velocidad.']);
        var friccion = ctx.el('div', 'tarjeta'); friccion.appendChild(ctx.el('h3', null, 'TU APUESTA, CONTRA EL INFORME'));
        friccion.appendChild(ctx.el('p', null, 'El piloto al mando había volado casi todos los aviones del Air Corps desde 1918. Detrás de él iba quien mejor conocía ese avión. Nadie en esa cabina tenía poca práctica.'));
        friccion.appendChild(ctx.el('p', null, 'Y aun así, un paso que todos conocían se quedó sin hacer, o sin comprobar.'));
        cuerpo.appendChild(friccion);
        ctx.reto({ id: 'reto_mas_practica', titulo: '★ RETO 1', dificultad: 1, tipo: 'opcion',
          pregunta: 'Con lo que dice el informe, ¿qué le falta a la propuesta de «más horas de práctica para cada piloto»?',
          opciones: ['La práctica no evita olvidar un paso que ya se conoce de memoria', 'La práctica sirve, pero solo para quien vuela aviones de dos motores',
            'La práctica no hace falta: el informe culpa al diseño del avión', 'La práctica no cambia nada: el piloto automático hacía el despegue'],
          pista: 'Mira quién iba en la cabina y qué descartó la junta.',
          alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        if (hecho(ctx, 'reto_mas_practica')) ctx.listo();
      } },

      /* 4 · la pausa antes de despegar: la herramienta, nombrada después del reto 3 */
      { id: 'pasos', titulo: 'LA PAUSA ANTES DE DESPEGAR', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        ctx.p('Te toca proponer qué se revisa en la cabina, y cuándo. Abajo hay diez pasos de un despegue, adaptados de hojas de cabina de bombarderos de esos años (no es una lista de 1935). Elige los que pondrías en una pausa justo antes de despegar, con el avión ya en la cabecera de la pista. <b>Hasta cuatro.</b>');
        var cuenta = ctx.el('p', 'nota'); cuenta.setAttribute('role', 'status');
        var sel = ctx.opciones({ lista: PASOS.map(function (x) { return [x, x]; }), max: 4, clave: 'mia', etiqueta: 'Tu pausa antes de despegar',
          alCambiar: function (v) { cuenta.textContent = 'En tu pausa: ' + v.length + ' de 4 pasos.'; anotar.disabled = !v.length; } });
        cuerpo.appendChild(cuenta);
        var res = ctx.el('div'), r2 = ctx.el('div'), hoja = ctx.el('div'), r3 = ctx.el('div'), nom = ctx.el('div'), g;
        var anotar = ctx.boton('ANOTAR MI PAUSA', function () {
          var v = sel.valor(); if (!v.length) return;
          d.anotada = v.slice(); ctx.guardar(); ctx.registrar('pausa', { pasos: v });
          res.innerHTML = ''; ctx.sello('PAUSA ANOTADA', 'Tu pausa: ' + v.length + (v.length === 1 ? ' paso.' : ' pasos.'), 'comal', res);
          g.className = 'guardado ok'; g.textContent = 'Anotada. Puedes cambiarla y volver a anotarla.'; mostrar();
        });
        cuenta.textContent = 'En tu pausa: ' + sel.valor().length + ' de 4 pasos.'; anotar.disabled = !sel.valor().length;
        cuerpo.appendChild(res); g = ctx.guardado();
        cuerpo.appendChild(r2); cuerpo.appendChild(hoja); cuerpo.appendChild(r3); cuerpo.appendChild(nom);
        function mostrar() {
          if (r2.childNodes.length) return;
          ctx.reto({ id: 'reto_todas_las_formas', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r2,
            pregunta: 'La junta dejó tres explicaciones de por qué el seguro seguía puesto. ¿Qué paso las atrapa las tres antes de que el avión ruede?',
            opciones: ['Mover los controles de tope a tope y ver que se muevan libres', 'Soltar la palanca de los seguros de los controles antes de rodar',
              'Revisar que la palanca del seguro quede en la posición de abierto', 'Preguntar al mecánico si ya quitó los seguros de los controles'],
            pista: 'Para cada paso, recorre las tres explicaciones del informe: ¿se daría cuenta quien lo hace?',
            alResponder: function () { verHoja(); }, alSaltar: function () { verHoja(); } });
        }
        function verHoja() {
          if (hoja.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA HOJA DE CABINA DE UN B-17F'));
          t.appendChild(ctx.el('p', null, 'Años después, en la Segunda Guerra Mundial, las tripulaciones del bombardero B-17F llevaban en la cabina una hoja con los pasos de cada momento del vuelo. Tres de sus pausas:'));
          t.appendChild(ctx.tabla(['PAUSA', 'QUE DICE'], [
            ['Antes de encender motores', '17 pasos. El 3, «revisión de controles y asientos»: el timón de dirección, el de profundidad y los alerones se comprueban moviéndolos libres y a la vista.'],
            ['Antes del despegue', '3 pasos: rueda de cola trabada, giróscopo ajustado y generadores.'],
            ['Fin de la misión', 'Entre sus pasos, «controles bloqueados»: el piloto lleva la columna de mando hasta adelante y sube el seguro con la palanca del piso.']],
            { caja: 'Tres pausas de la hoja de cabina del B-17F' }));
          t.appendChild(ctx.el('p', 'nota', 'Es una transcripción de una hoja original de la guerra que publica Hangar Thirteen; la de 1935 no aparece en las fuentes que consultamos.'));
          hoja.appendChild(t);
          ctx.reto({ id: 'reto_por_que_tres', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: r3,
            pregunta: 'En esa hoja, la pausa antes del despegue tiene solo tres pasos, y ninguno es de los controles. ¿Por qué tan pocos?',
            opciones: ['Lo demás ya se revisó en pausas anteriores, como antes de encender', 'En ese momento ya no queda nada importante que se pueda revisar',
              'El piloto recuerda lo demás porque lo repite en cada uno de sus vuelos', 'El copiloto revisa lo demás mientras el avión acelera por la pista'],
            pista: 'Busca en qué pausa quedó la revisión de los controles.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Lo que armaste se llama <b>lista de verificación</b> (en inglés, <i>checklist</i>): pasos escritos que se leen y se comprueban en un momento fijo, en vez de confiar en la memoria de quien los conoce de sobra.',
            'Se corta en <b>puntos de pausa</b>: antes de encender, antes de despegar, antes de aterrizar. Cada pausa lleva solo los <b>pasos críticos</b>: los que se olvidan con facilidad, cuestan caro si fallan y nada más te avisa. Por eso la de antes del despegue puede tener tres.',
            'Y cada paso comprueba el resultado, no solo la acción: «los controles se mueven libres», no «solté la palanca». La hoja del B-17F lo pide en su introducción: «Check each item and wait for proper indication» («Revisa cada paso y espera la indicación correcta»).',
            'Es el peldaño 3 de la escalera: una regla simple que cabe en una hoja. Antes de rediseñar el avión o de pedir más práctica, pregunta si alcanza con ella.'], null, nom);
          ctx.listo();
        }
        if (d.anotada || hecho(ctx, 'reto_todas_las_formas')) mostrar();
        if (hecho(ctx, 'reto_todas_las_formas')) verHoja();
        if (hecho(ctx, 'reto_por_que_tres')) nombrar();
      } },

      /* 5 · el encargo y el borrador del asistente (trae un error plantado; la clave vive en la base) */
      { id: 'asistente', titulo: 'EL BORRADOR DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Faltan los vuelos de prueba siguientes y la oficina quiere una lista de verificación completa para la cabina, por pausas. Se la vas a pedir al asistente, pero primero escribe el encargo: lo que no pidas, no lo va a cuidar.');
        var d = ctx.datos;
        ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero (qué lista y para qué decisión)', renglones: 2, max: 400 });
        ctx.campo({ id: 'con', etiqueta: 'Con qué fuentes', renglones: 2, max: 400 });
        ctx.campo({ id: 'bien', etiqueta: 'Cómo sabré que está bien', renglones: 2, max: 400 });
        ctx.campo({ id: 'no', etiqueta: 'Qué no debe hacer', renglones: 2, max: 400 });
        var borrador = ctx.el('div'), g;
        ctx.boton('MANDAR EL ENCARGO', function () {
          if (!['quiero', 'con', 'bien', 'no'].every(function (k) { return (d[k] || '').trim(); })) { g.className = 'guardado mal'; g.textContent = 'Llena las cuatro partes del encargo.'; return; }
          var tx = 'Quiero: ' + d.quiero.trim() + ' · Con: ' + d.con.trim() + ' · Sabré que está bien si: ' + d.bien.trim() + ' · No debe: ' + d.no.trim();
          ctx.marcarGuardado(g, ctx.responder('encargo', tx, 'delegar')); abrir();
        });
        g = ctx.guardado(); cuerpo.appendChild(borrador);
        function abrir() {
          if (borrador.childNodes.length) return;
          var av = ctx.el('p'); av.innerHTML = 'Esto entregó el asistente. <b>Puede tener un error.</b> Revísalo antes de mandarlo a la cabina.'; borrador.appendChild(av);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'BORRADOR DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, '«Lista de verificación para la cabina, basada en el informe de la junta. Corta: tres pausas, tres pasos en cada una.»'));
          pz.appendChild(ctx.tabla(['PAUSA', 'PASOS'], [
            ['Antes de encender', '1. Formulario del avión lleno · 2. Calefacción de la cabina apagada · 3. Combustible revisado'],
            ['Antes de despegar', '1. Rueda de cola trabada · 2. Giróscopo ajustado · 3. Generadores encendidos'],
            ['Después de despegar', '1. Tren de aterrizaje arriba · 2. Potencia reducida · 3. Controles: comprobar que respondan']],
            { caja: 'Lista del borrador del asistente' }));
          borrador.appendChild(pz);
          borrador.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); borrador.appendChild(acc);
          var lib = ctx.libreta(notas, borrador);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          ctx.boton('CONTAR LOS PASOS', function () { anotar('contar', 'Nueve pasos, tres por pausa: ninguna pausa pasa de tres.'); }, 'sec', acc);
          ctx.boton('COMPARAR CON EL INFORME', function () { anotar('informe', 'La junta juzgó improbable que un piloto, ya despegando, descubriera a tiempo que los controles estaban trabados.'); }, 'sec', acc);
          ctx.boton('COMPARAR CON LA HOJA DEL B-17F', function () { anotar('hoja', 'La hoja del B-17F revisa los controles antes de encender motores, moviéndolos libres y a la vista; antes del despegue lleva rueda de cola, giróscopo y generadores.'); }, 'sec', acc);
          ctx.boton('PREGUNTAR COMO LA ARMO', function () { anotar('como', 'El asistente responde: «Tomé pasos de la hoja de cabina y puse cada uno en la pausa en que se usa».'); }, 'sec', acc);
          ctx.reto({ id: 'reto_error_controles', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: borrador,
            pregunta: 'Compara el borrador con el informe y con la hoja. ¿Dónde está el error del asistente?',
            opciones: ['Deja la revisión de los controles para después de despegar, ya tarde', 'Pone la rueda de cola trabada antes de despegar, donde no hace falta',
              'Corta la lista en tres pausas, y debería ser una sola lista completa', 'No tiene ningún error: sus pasos, sus pausas y su orden son correctos'],
            pista: 'Busca en qué pausa quedó cada paso, y pregúntate si en esa pausa todavía sirve.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_error_controles')) ctx.listo();
      } },

      /* 6 · la prueba: contra el caso conocido, y lo simple contra lo complicado; la verificación */
      { id: 'prueba', titulo: 'LA PRUEBA DE LA LISTA', render: function (ctx, cuerpo) {
        ctx.p('Una lista también se prueba, como un modelo: contra un caso cuya respuesta ya conoces. Aquí, el 30 de octubre. Para cada lista, cuenta cuántas de las tres explicaciones de la junta habría atrapado antes de que el avión rodara.');
        cuerpo.appendChild(ctx.el('ol')).innerHTML = FORMAS.map(function (f) { return '<li>' + f + '</li>'; }).join('');
        var mia = (ctx.S.datos.pasos || {}).anotada;
        cuerpo.appendChild(ctx.el('p', 'nota', 'Tu pausa: ' + (mia && mia.length ? mia.join(' · ') : '(no la anotaste)') + '.'));
        [['mia', 'Tu pausa antes de despegar'], ['borr', 'El borrador del asistente, tal como vino'], ['b17', 'La hoja del B-17F, de encender a despegar']].forEach(function (l) {
          ctx.h3(l[1].toUpperCase().replace(/[ÁÉÍÓÚ]/g, function (c) { return 'AEIOU'['ÁÉÍÓÚ'.indexOf(c)]; }));
          ctx.opciones({ lista: [['0', '0 de 3'], ['1', '1 de 3'], ['2', '2 de 3'], ['3', '3 de 3']], clave: l[0], clase: 'zonas', etiqueta: 'Cuántas atrapa: ' + l[1],
            alCambiar: function (v) { if (v[0] != null) ctx.registrar('prueba', { lista: l[0], atrapa: +v[0] }); } });
        });
        ctx.p('Tú decides cada número: la página no lo calcula. Si dos listas atrapan lo mismo, quédate con la más corta.', 'nota');
        var mesa = ctx.el('div', 'tarjeta'); mesa.appendChild(ctx.el('h3', null, 'LA MESA DE PROPUESTAS'));
        mesa.appendChild(ctx.el('p', null, 'En la mesa hay cuatro propuestas: más horas de práctica, más gente en la cabina, rediseñar el seguro y volar con la lista de verificación en cada pausa. La junta escribió algo más: por su diseño, el seguro podía fallar aunque se bajara la palanca.'));
        cuerpo.appendChild(mesa);
        var r5 = ctx.el('div'), verif = ctx.el('div'); verif.style.display = 'grid'; verif.style.gap = '14px';
        cuerpo.appendChild(r5); cuerpo.appendChild(verif);
        ctx.reto({ id: 'reto_simple_o_rediseno', titulo: '★★★ RETO 5', dificultad: 3, tipo: 'opcion', dentro: r5,
          pregunta: 'Con lo que dijo la junta sobre el diseño del seguro, ¿qué recomiendas para los siguientes vuelos?',
          opciones: ['La lista desde el próximo vuelo, y el rediseño del seguro cuando esté', 'Solo el rediseño: mientras el seguro pueda fallar, una lista no sirve',
            'Solo la lista: si se lee siempre, el diseño del seguro deja de importar', 'Ni lista ni rediseño: más práctica, ahora que todos conocen el seguro'],
          pista: 'Piensa qué atrapa un paso que comprueba que los controles se mueven libres, y qué pasa con el avión mientras alguien rediseña el seguro.',
          alResponder: function () { verificar(); }, alSaltar: function () { verificar(); } });
        function verificar() {
          if (verif.childNodes.length) return;
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tu lista o del borrador: qué revisaste y qué encontraste. Que no salgan de la misma fuente: por ejemplo, una contra el caso del 30 de octubre y otra contra la hoja del B-17F.', dentro: verif });
        }
        if (hecho(ctx, 'reto_simple_o_rediseno')) verificar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La oficina espera tu recomendación para los vuelos que siguen. Lo que pasó después con este avión se cuenta cuando firmes.');
        var OPC = ['Volar con la lista en cada pausa desde el próximo vuelo, y rediseñar el seguro',
          'No volver a volar el avión hasta que el seguro esté rediseñado y probado',
          'Volar con más horas de práctica: ahora todos los pilotos conocen el seguro',
          'Volver a los bimotores: el 299 tiene más controles de los que se manejan bien'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Lo que recomiendas' });
        ctx.campo({ id: 'frase', etiqueta: 'Tu recomendación, en una frase', renglones: 2, max: 400 });
        ctx.campo({ id: 'pausa', etiqueta: 'Los pasos de tu pausa antes de despegar (uno por renglón)', renglones: 4, max: 600 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de recomendación', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige qué recomiendas y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'Mi decisión: ' + o + '. En una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. Mi pausa antes de despegar: ' + (d.pausa || '').trim().replace(/\s*\n\s*/g, ' · ') +
            '. Certeza: ' + (d.certeza || 'Media') + '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '');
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
        ctx.verificado('EL MODELO 299 · VERIFICADO', [
          ['LA JUNTA', 'La presidió el teniente coronel Frank D. Lackland; sus hallazgos llevan fecha del 15 de noviembre de 1935: ni la estructura, ni los motores, ni las hélices, ni el piloto automático; los controles trabados. No lo llamó de forma explícita error del piloto (Air & Space Forces Magazine, 2013); otros textos de la Fuerza Aérea sí lo llaman así (Comando de Combate Aéreo, 2012).'],
          ['LA COMPETENCIA', 'El Air Corps declaró ganador al DB-1 de Douglas, bimotor, que se volvió el B-18: se pidieron 133. El 299 costaba casi el doble que sus rivales (Air & Space Forces Magazine, 2013). Boeing recibió, por una vía legal aparte, un contrato por 13 aviones de prueba: los YB-17.'],
          ['LA LISTA', 'Después del accidente, el personal del Air Corps escribió listas de verificación para las tripulaciones, por fases: despegue, vuelo, antes de aterrizar y después de aterrizar. La idea no era nueva; el accidente hizo que su uso se volviera regla (Air & Space Forces Magazine, 2013). Las fuentes que consultamos no dicen quién las escribió.'],
          ['LOS 13 DE PRUEBA', 'Según Air & Space Forces Magazine (2004), los YB-17 volaron más de 9,200 horas sin un solo accidente mayor. Atul Gawande, cirujano, que contó esta historia en The New Yorker (2007) y en su libro «The Checklist Manifesto» (2009), habla de 1.8 millones de millas sin un accidente. Ninguna de las dos cifras viene de un informe oficial que hayamos leído.'],
          ['LO QUE VINO DESPUES', 'Del 299 salió el B-17: entre Boeing, Douglas y Vega se fabricaron más de 12,700 (HistoryLink). Su manual de entrenamiento llamaba a la lista de cabina «the only sure safeguard» («la única protección segura») contra el error del piloto (citado por el Comando de Combate Aéreo, 2012).'],
          ['EL COPILOTO', 'Donald Putt, que sobrevivió, lo dijo así en la entrevista de 1974: «Those were the days before the checklists» («Eran los días antes de las listas de verificación»).'],
          ['LO QUE NO SE SABE', 'Qué decían, paso por paso, las listas de 1935: no están en las fuentes que consultamos, y la hoja del B-17F que viste es de la guerra. Tampoco sabemos si el seguro se rediseñó ni cuándo. Y la lista no explica sola el futuro del avión: el presupuesto del Ejército pesó en cuántos se compraron (Museo Nacional de la USAF).'],
          ['MITOS', '«Era demasiado avión para un solo piloto»: la frase circula como titular de 1935, pero no encontramos el periódico ni a quien la escribió, así que no la citamos · «La lista se inventó en 1935»: ya existían; el accidente las volvió regla · «Fue solo error del piloto»: la junta juzgó improbable notarlo al despegar y dijo que el seguro, por su diseño, podía fallar · «El 299 perdió y nunca se compró»: Boeing recibió 13 de prueba y después vinieron miles']]);
        ctx.h3('LOS PEDIDOS DESPUES DE LA COMPETENCIA');
        ctx.barras({ categorias: ['B-18 de Douglas (ganó)', 'YB-17 de Boeing (de prueba)'], series: [{ nombre: 'Aviones pedidos', color: 'var(--anil)', valores: [133, 13] }],
          pie: 'Aviones pedidos al terminar la competencia (Air & Space Forces Magazine, 2004; Museo Nacional de la USAF). La escala empieza en cero.' });
        var m = /^Mi decisión: (.+?)\. En una frase/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Ni un avión más sencillo, ni más gente, ni más práctica: lo que se volvió regla después de este despegue fue algo que cabe en una hoja, leída en el momento justo y comprobando el resultado.'));
        tu.appendChild(ctx.el('p', null, 'El curso empezó con bombarderos que volvían agujereados (caso 1.1). Termina con otro bombardero, en 1935, y con la misma pregunta de fondo: qué tienes que revisar antes de decidir.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · laboratorio: tu propia pausa antes de firmar */
      { id: 'laboratorio', titulo: 'LABORATORIO', render: function (ctx, cuerpo) {
        var d = ctx.datos;
        ctx.h3('TU PAUSA ANTES DE FIRMAR');
        ctx.p('Tu proyecto Mi decisión también tiene un despegue: el momento de firmar. Arma tu pausa con las preguntas que practicaste en el curso. <b>Hasta cinco:</b> las que más se te olvidan, las que más cuestan si fallan y las que nada más te avisa.');
        var PREG = ['¿Qué decisión cambia con esto?', '¿Qué falta en mis datos y por qué?', '¿Contra qué lo comparo?', '¿Alcanza con algo simple?',
          '¿Qué mide realmente este número?', '¿Cuánto me puedo equivocar y cuánto cuesta?', '¿Funciona fuera de mis datos?', '¿Quién paga el error?',
          '¿Cómo lo verifico?', '¿Quién firma la decisión?', 'Dos comprobaciones anotadas: qué revisé y qué encontré', 'El encargo a la IA, con sus cuatro partes'];
        var hojaL = ctx.el('div', 'pieza'), temp = null;
        ctx.opciones({ lista: PREG.map(function (x) { return [x, x]; }), max: 5, clave: 'mias', etiqueta: 'Tu pausa antes de firmar', alCambiar: function () { pintar(); } });
        ctx.campo({ id: 'como', etiqueta: 'Para cada paso, cómo compruebas el resultado (no solo que lo hiciste)', renglones: 4, max: 900 });
        cuerpo.appendChild(hojaL);
        function pintar() {
          var v = d.mias || [];
          hojaL.innerHTML = ''; hojaL.appendChild(ctx.el('b', null, 'ANTES DE FIRMAR'));
          var ul = ctx.el('ul'); ul.style.listStyle = 'none'; ul.style.paddingLeft = '0';
          (v.length ? v : ['(elige hasta cinco pasos)']).forEach(function (x) { ul.appendChild(ctx.el('li', null, (v.length ? '☐ ' : '') + x)); });
          hojaL.appendChild(ul);
          clearTimeout(temp); if (v.length) temp = setTimeout(function () { ctx.registrar('laboratorio', { pasos: v.slice() }); }, 10000);
        }
        pintar();
        ctx.p('Si te salen más de cinco, pártela en dos pausas: antes de mandar el encargo y antes de firmar. Este laboratorio no se califica.', 'nota');
        ctx.listo();
      } },

      /* 10 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Situación inventada para practicar. Cada noche, Don Juan cierra la taquería: apaga el gas de la plancha, baja la cortina, cuenta la caja y barre el piso. Quiere una pausa de un solo paso, escrita junto a la puerta, antes de irse.');
        ctx.reto({ id: 'reto_taqueria_pausa', titulo: '★ RETO 6', dificultad: 1, tipo: 'opcion',
          pregunta: '¿Qué paso merece estar solo en esa pausa junto a la puerta?',
          opciones: ['Apagar el gas: si se olvida, nadie lo nota hasta que es tarde', 'Bajar la cortina: si se olvida, se ve desde la calle en seguida',
            'Contar la caja: si se olvida, se cuenta temprano al otro día', 'Barrer el piso: si se olvida, se barre en la mañana al abrir'],
          pista: 'Busca el paso que se olvida, cuesta caro y nada más te avisa.',
          alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '10.7', pregunta: 'Este es el último caso del curso. Piensa en la decisión de tu proyecto Mi decisión. <b>¿Alcanza con algo simple?</b> Escribe la pausa que vas a usar antes de firmar (hasta cinco pasos, cada uno con cómo compruebas el resultado) y qué solución más complicada consideraste, y por qué no hizo falta o por qué sí.',
          etiqueta: 'Mi decisión: mi pausa antes de firmar y lo simple que alcanza',
          frase: '¿Alcanza con algo simple? Antes de rediseñar o de pedir más, prueba una regla que quepa en una hoja y compruébala contra un caso que ya conoces.',
          siguiente: ['../10-8/', 'La directiva, el caso del costo del error de esta clase'] });
        ctx.desplegable('Glosario', ['Seguro de los controles: pieza que traba los controles en tierra para que el viento no los golpee; se suelta antes de volar.',
          'Timón de profundidad: la superficie móvil de la cola horizontal; sube y baja la nariz.',
          'Perder sustentación: el ala deja de sostener al avión porque la nariz va demasiado arriba para su velocidad.',
          'Junta de oficiales: el grupo de militares que investigó el accidente y firmó sus hallazgos.',
          'Lista de verificación: pasos escritos que se leen y se comprueban en un momento fijo, en vez de confiar en la memoria.',
          'Punto de pausa: el momento fijo en que se lee una parte de la lista (antes de encender, antes de despegar…).',
          'Pasos críticos: los que se olvidan con facilidad, cuestan caro si fallan y nada más te avisa.',
          'Comprobar el resultado: revisar que el efecto ocurrió (los controles se mueven), no solo que se hizo la acción (solté la palanca).',
          'Caso conocido: un caso cuya respuesta ya sabes y contra el que pruebas una lista, un modelo o un asistente.']);
        ctx.desplegable('Fuentes', [
          ['https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/610002/model-299-crash/', 'Museo Nacional de la USAF: hallazgos de la junta de oficiales sobre el accidente del Modelo 299 (15 de noviembre de 1935).'],
          ['https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/610003/model-299-press-release/', 'Museo Nacional de la USAF: comunicado del Departamento de Guerra sobre el Modelo 299 (5 de julio de 1935).'],
          ['https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196929/four-engine-bomber/', 'Museo Nacional de la USAF: el bombardero de cuatro motores, los pedidos de YB-17 y de B-18.'],
          ['https://www.nationalmuseum.af.mil/Upcoming/Photos/igphoto/2000572052/', 'Museo Nacional de la USAF: foto del Modelo 299 en 1935 (dominio público), referencia de la recreación de la intro.'],
          ['https://www.hill.af.mil/News/Article-Display/Article/838204/commentary-lets-remember-hill-afb-namesake/', 'Base Aérea Hill: el mayor Ployer P. Hill y el accidente.'],
          ['https://www.airandspaceforces.com/article/1004fortress/', 'Air & Space Forces Magazine (2004): «When the Fortress Went Down».'],
          ['https://www.airandspaceforces.com/article/0813checklist/', 'Air & Space Forces Magazine (2013): «The Checklist».'],
          ['https://www.acc.af.mil/News/Article-Display/Article/200135/where-did-checklists-come-from/', 'Comando de Combate Aéreo de la USAF (2012): «Where did checklists come from?», con las palabras de Donald Putt y del manual del B-17.'],
          ['https://www.historylink.org/file/2004', 'HistoryLink: el Modelo 299 y los B-17 fabricados.'],
          ['https://hangarthirteen.org/?p=11566', 'Hangar Thirteen: transcripción de la hoja de cabina (amplified check list) de un B-17F de la guerra.'],
          ['https://www.cjr.org/behind_the_news/checklist_charlie.php', 'Columbia Journalism Review: cita lo que escribió Atul Gawande en The New Yorker (2007) sobre el Modelo 299.'],
          ['https://github.com/jcval94/mvp-ds-course/tree/main/casos/data/boeing-299-wright-field-1935', 'Los hechos del caso con su fuente, renglón por renglón.']
        ]);
      } }
    ]
  };
})();
