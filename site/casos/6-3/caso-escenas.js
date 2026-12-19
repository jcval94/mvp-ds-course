/* Caso 6.3 · ¿Costó empleos el aumento? (Nueva Jersey, 1992) — se resuelve en la página (docs/casos-pagina/6-3-salario-minimo-nj-1992.md).
   Caso principal de la clase 8, formato completo (~45 min). Hábito: ¿contra qué lo comparo? DATOS REALES (datos.js =
   casos/data/salario-minimo-nj-1992): los promedios por tienda que se publicaron en 1994 (tabla 3), sin los cambios, que saca
   el alumno a mano. El informe del asistente se arma al vuelo con esas cifras y trae un error plantado. Las claves de los
   retos viven solo en la base. Regla: la herramienta se nombra en «Al otro lado del río», después del reto 4; su supuesto,
   en «El supuesto», después del reto 6. Sin víctimas: el reto del informe lleva una opción con humor de oficina. */
(function () {
  'use strict';
  var D = window.DatosSalario, T = D.tiendas, CI = D.cifras;
  var NJ = T.nj, PA = T.pa, B = T.nj_425, MED = T.nj_426_499, A = T.nj_500;
  var cambio = function (g) { return g.despues - g.antes; };
  var num = function (t) { var x = parseFloat(String(t || '').replace(',', '.').replace('−', '-')); return isFinite(x) ? x : null; };
  var con = function (ctx, v) { return (v > 0 ? '+' : '') + ctx.fmt(v, 2); };
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };

  /* Dos momentos, varias líneas en la misma escala fija (14 a 24 empleos por tienda). o.lineas: [{ nombre, a, b, color, punteada }] */
  function lineas(o) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    var x0 = 74, x1 = 262, y = function (v) { return Math.round(180 - (Math.max(14, Math.min(24, v)) - 14) * 15); };
    svg.setAttribute('viewBox', '0 0 320 214'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', o.alt);
    svg.style.width = '100%'; svg.style.maxWidth = '460px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var s = '<rect width="320" height="214" fill="var(--tq-papel)"/>';
    for (var v = 14; v <= 24; v += 2) s += '<line x1="56" x2="296" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/>' +
      '<text x="48" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">' + v + '</text>';
    s += '<text x="' + x0 + '" y="198" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">FEB-MAR 1992</text>' +
      '<text x="' + x1 + '" y="198" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">NOV-DIC 1992</text>' +
      '<text x="12" y="210" font-size="11" fill="var(--tq-comal-texto)">Empleos equivalentes por tienda</text>';
    o.lineas.forEach(function (l, i) {
      s += '<line x1="' + x0 + '" y1="' + y(l.a) + '" x2="' + x1 + '" y2="' + y(l.b) + '" stroke="' + l.color + '" stroke-width="4"' + (l.punteada ? ' stroke-dasharray="8 6"' : '') + '/>';
      s += '<rect x="' + (x0 - 4) + '" y="' + (y(l.a) - 4) + '" width="8" height="8" fill="' + l.color + '"/><rect x="' + (x1 - 4) + '" y="' + (y(l.b) - 4) + '" width="8" height="8" fill="' + (l.punteada ? 'var(--tq-papel)' : l.color) + '" stroke="' + l.color + '" stroke-width="2"/>';
      var lx = 8 + i * 100;
      s += '<line x1="' + lx + '" x2="' + (lx + 18) + '" y1="16" y2="16" stroke="' + l.color + '" stroke-width="4"' + (l.punteada ? ' stroke-dasharray="5 3"' : '') + '/>' +
        '<text x="' + (lx + 22) + '" y="20" font-size="11" fill="var(--tq-comal-texto)">' + l.nombre + '</text>';
    });
    svg.innerHTML = s; return svg;
  }
  var LNJ = { nombre: 'Nueva Jersey', a: NJ.antes, b: NJ.despues, color: 'var(--tq-anil)' };
  var LPA = { nombre: 'Pensilvania', a: PA.antes, b: PA.despues, color: 'var(--tq-comal)' };

  window.CASO_PAGINA = {
    id: '6.3', version: 'pagina-1.0', titulo: '¿COSTO EMPLEOS EL AUMENTO?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Primavera de 1993. Asesoras a la comisión de trabajo del congreso de otro estado, que discute si sube su propio salario mínimo. Te piden una sola cosa: saber qué pasó en Nueva Jersey. <i>Tu papel es inventado; los datos, no.</i>');
        ctx.expediente([['LAS LLAMADAS DE FEBRERO', 'Febrero y marzo de 1992, antes del aumento: cuántos empleos tenía cada restaurante de comida rápida. Abierta.'],
          ['LAS LLAMADAS DE NOVIEMBRE', 'Noviembre y diciembre de 1992, siete meses después del aumento: las mismas tiendas. Cerrada.'],
          ['EL INFORME DEL ASISTENTE', 'Un análisis con recomendación incluida. Todavía no lo abres.', true]]);
        ctx.desplegable('¿Qué es un empleo equivalente de tiempo completo?', ['Empleo equivalente de tiempo completo: los empleados de tiempo completo y los gerentes cuentan 1; los de medio tiempo cuentan 1/2. Así se suman personas con jornadas distintas.']);
        ctx.aviso('<b>Datos reales.</b> Son los promedios por tienda que publicaron en 1994 los dos economistas que hicieron la encuesta (sus nombres van en la revelación). Las cadenas de la encuesta fueron Burger King, KFC, Wendy’s y Roy Rogers. No usamos los datos tienda por tienda. Las fuentes están al final del caso.');
        ctx.aviso('<b>Un tema político.</b> Aquí no se discute si el salario mínimo es justo. Se pregunta qué dicen estos números, contra qué hay que compararlos y qué no pueden decir.');
      } },

      /* 2 · la apuesta, antes de ver una sola cifra */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'El mostrador de un restaurante de comida rápida con una caja registradora y un cartel que dice 5.05 dólares la hora.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-pared)"/><rect y="38" width="160" height="22" fill="var(--tq-madera)"/><rect y="38" width="160" height="2" fill="var(--tq-madera-clara)"/>';
        s += '<rect x="20" y="26" width="24" height="12" fill="var(--tq-piedra-oscura)"/><rect x="23" y="28" width="18" height="4" fill="var(--tq-vidrio)"/><rect x="26" y="20" width="12" height="6" fill="var(--tq-piedra)"/>';
        s += '<rect x="96" y="8" width="44" height="22" fill="var(--tq-crema)"/><rect x="96" y="29" width="44" height="1" fill="var(--tq-papel-sombra)"/>';
        s += '<text x="118" y="21" font-size="9" text-anchor="middle" fill="var(--tq-salsa)" font-family="Press Start 2P, monospace">$5.05</text>';
        [56, 66, 76].forEach(function (x) { s += '<rect x="' + x + '" y="32" width="8" height="6" fill="var(--tq-papel)"/><rect x="' + x + '" y="32" width="8" height="1" fill="var(--tq-salsa)"/>'; });
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de ver una sola cifra: ¿qué crees que le pasó al empleo en los restaurantes de comida rápida de Nueva Jersey después del aumento?</b>');
        ctx.apuesta(['Bajó: con la hora más cara, las tiendas contrataron menos', 'Se quedó más o menos igual que antes del aumento',
          'Subió: con más sueldo, la gente cambió menos de trabajo', 'No se puede saber con una encuesta por teléfono']);
      } },

      /* 3 · antes y después en Nueva Jersey: la lectura obvia y su fricción */
      { id: 'antes_despues', titulo: 'ANTES Y DESPUES', render: function (ctx, cuerpo) {
        ctx.p('Se abren las dos rondas de llamadas para las tiendas de Nueva Jersey (' + CI.entrevistadas_r1_nj + ' contestaron en la primera ronda y ' + CI.entrevistadas_r2_nj + ' en la segunda). Empleos equivalentes por tienda, en promedio:');
        cuerpo.appendChild(ctx.tabla(['', 'FEB-MAR 1992', 'NOV-DIC 1992'], [['Nueva Jersey', ctx.fmt(NJ.antes, 2), ctx.fmt(NJ.despues, 2)],
          ['Salario inicial promedio', '$' + ctx.fmt(CI.salario_inicial_nj_r1, 2), '$' + ctx.fmt(CI.salario_inicial_nj_r2, 2)]], { caja: 'Nueva Jersey antes y después del aumento' }));
        ctx.barras({ categorias: ['Feb-mar 1992', 'Nov-dic 1992'], decimales: 2,
          series: [{ nombre: 'Nueva Jersey', color: 'var(--anil)', valores: [NJ.antes, NJ.despues] }],
          pie: 'Empleos equivalentes de tiempo completo por tienda. La escala empieza en cero.' });
        ctx.calculadora();
        var friccion = ctx.el('div'), despues = ctx.el('div');
        ctx.reto({ id: 'reto_cambio_nj', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (empleos por tienda)',
          pregunta: '¿Cuánto cambió el empleo promedio por tienda en Nueva Jersey? Después menos antes; si bajó, escribe el signo menos.',
          pista: 'A la cifra de noviembre-diciembre réstale la de febrero-marzo.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(friccion); cuerpo.appendChild(despues);
        function mostrar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'ENTRE UNA LLAMADA Y LA OTRA'));
          t.appendChild(ctx.el('p', null, 'La lectura rápida dice: «subió el salario y el empleo no bajó; asunto resuelto». Pero entre febrero y noviembre pasaron más cosas que el aumento.'));
          t.appendChild(ctx.el('p', null, 'Cambió la temporada del año. Y la economía no estaba quieta: después de que se aprobó la ley, en 1990, Nueva Jersey entró en recesión. Una tienda pudo contratar o despedir por cualquiera de esas razones.'));
          friccion.appendChild(t);
          ctx.reto({ id: 'reto_que_falta', titulo: '★ RETO 2', dificultad: 1, tipo: 'opcion', dentro: despues,
            pregunta: 'Con solo estas dos cifras, ¿qué te falta para saber si el aumento costó empleos?',
            opciones: ['Cuánto habría cambiado Nueva Jersey sin el aumento', 'Más restaurantes de Nueva Jersey en la encuesta',
              'Una tercera llamada, un año después del aumento', 'El sueldo exacto de cada empleado de cada tienda'],
            pista: 'El cambio que mediste mezcla el aumento con todo lo demás que pasó en esos meses. ¿Qué número separaría las dos cosas?',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (hecho(ctx, 'reto_cambio_nj')) mostrar();
        if (hecho(ctx, 'reto_que_falta')) ctx.listo();
      } },

      /* 4 · el vecino: la herramienta, nombrada después del reto 4 */
      { id: 'vecino', titulo: 'AL OTRO LADO DEL RIO', render: function (ctx, cuerpo) {
        ctx.p('Las mismas llamadas incluyeron ' + CI.entrevistadas_r1_pa + ' restaurantes del este de Pensilvania, al otro lado del río Delaware: las mismas cadenas, en las mismas semanas, en la misma región. En Pensilvania el salario mínimo se quedó en $' + ctx.fmt(CI.salario_min_antes, 2) + '; su salario inicial promedio pasó de $' + ctx.fmt(CI.salario_inicial_pa_r1, 2) + ' a $' + ctx.fmt(CI.salario_inicial_pa_r2, 2) + '.');
        cuerpo.appendChild(ctx.tabla(['', 'FEB-MAR 1992', 'NOV-DIC 1992'], [['Nueva Jersey', ctx.fmt(NJ.antes, 2), ctx.fmt(NJ.despues, 2)],
          ['Pensilvania', ctx.fmt(PA.antes, 2), ctx.fmt(PA.despues, 2)]], { caja: 'Empleos equivalentes por tienda en los dos estados' }));
        ctx.barras({ categorias: ['Feb-mar 1992', 'Nov-dic 1992'], decimales: 2,
          series: [{ nombre: 'Nueva Jersey', color: 'var(--anil)', valores: [NJ.antes, NJ.despues] }, { nombre: 'Pensilvania', color: 'var(--comal)', valores: [PA.antes, PA.despues] }],
          pie: 'Empleos equivalentes de tiempo completo por tienda. La escala empieza en cero.' });
        ctx.calculadora();
        var linea = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        ctx.reto({ id: 'reto_cambio_pa', titulo: '★ RETO 3', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (empleos por tienda)',
          pregunta: '¿Cuánto cambió el empleo promedio por tienda en Pensilvania, donde el salario mínimo no subió? Después menos antes, con su signo.',
          pista: 'Igual que con Nueva Jersey: noviembre-diciembre menos febrero-marzo.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(linea); cuerpo.appendChild(r4); cuerpo.appendChild(nom);
        function mostrar() {
          if (linea.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'LA LINEA DE QUE HABRIA PASADO'));
          t.appendChild(ctx.el('p', null, 'Nadie vio a Nueva Jersey en noviembre sin el aumento. Dibuja tu mejor estimación: mueve la línea punteada hasta donde crees que habría llegado.'));
          var d = ctx.datos; if (d.delta == null) d.delta = 0;
          var zona = ctx.el('div'), lectura = ctx.el('p', 'nota'); lectura.setAttribute('role', 'status');
          var l = ctx.el('label', 'campo'), sp = ctx.el('span', null, 'Cambio de Nueva Jersey sin el aumento (empleos por tienda)'); l.appendChild(sp);
          var r = document.createElement('input'); r.type = 'range'; r.min = -4; r.max = 2; r.step = 0.01; r.value = d.delta; l.appendChild(r);
          function pintar() {
            var fin = NJ.antes + d.delta;
            zona.innerHTML = '';
            zona.appendChild(lineas({ lineas: [LNJ, LPA, { nombre: 'Sin aumento', a: NJ.antes, b: fin, color: 'var(--tq-anil-gris)', punteada: true }],
              alt: 'Nueva Jersey sube un poco entre las dos llamadas; Pensilvania baja. La línea punteada sale del mismo punto que Nueva Jersey y termina en ' + ctx.fmt(fin, 2) + '.' }));
            lectura.textContent = 'Tu línea: Nueva Jersey sin el aumento habría pasado de ' + ctx.fmt(NJ.antes, 2) + ' a ' + ctx.fmt(fin, 2) + ' empleos por tienda (cambio de ' + con(ctx, d.delta) + ').';
          }
          r.addEventListener('input', function () { d.delta = Math.round(+r.value * 100) / 100; ctx.guardar(); pintar(); });
          t.appendChild(zona); t.appendChild(l); t.appendChild(lectura);
          var notas = ctx.controles('linea').map(function (x) { return x.texto; });
          var lib = ctx.libreta(notas, t);
          ctx.boton('ANOTAR MI LINEA', function () {
            var tx = 'Mi línea: sin el aumento, Nueva Jersey habría cambiado ' + con(ctx, d.delta) + ' empleos por tienda.';
            if (notas.indexOf(tx) < 0) { notas.push(tx); ctx.registrar('linea', { valor: d.delta, texto: tx }); lib.anotar(tx); }
          }, 'sec', t);
          linea.appendChild(t); pintar();
          ctx.reto({ id: 'reto_efecto', titulo: '★★ RETO 4', dificultad: 2, tipo: 'numero', etiqueta: 'Tu respuesta (empleos por tienda)', dentro: r4,
            pregunta: 'Si Nueva Jersey sin el aumento hubiera cambiado igual que Pensilvania, ¿cuántos empleos por tienda le sumó (o le restó) el aumento? Con su signo.',
            pista: 'Al cambio de Nueva Jersey réstale el cambio de Pensilvania. Cuidado con los signos: restar un número negativo es sumar.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Lo que acabas de hacer se llama <b>diferencias en diferencias</b>: restas dos veces. Primero, el después menos el antes de cada estado. Luego, una diferencia menos la otra. Lo que los dos estados comparten (la temporada, la economía de la región) se cancela; queda lo que solo le pasó a Nueva Jersey.',
            'Pensilvania hace de <b>grupo de control</b>: tiendas parecidas que vivieron los mismos meses sin el aumento. La línea punteada que moviste es el <b>contrafactual</b>: lo que habría pasado en Nueva Jersey sin el aumento, que nadie puede observar y que solo se estima.',
            'Nadie sorteó qué estado subía el salario: lo decidió una ley. Una comparación así, armada con lo que el mundo ya hizo, se llama <b>experimento natural</b>.'], null, nom);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_cambio_pa')) mostrar();
        if (hecho(ctx, 'reto_efecto')) nombrar();
      } },

      /* 5 · el encargo y el informe del asistente: el orden de la resta está al revés (error plantado) */
      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('La comisión quiere un informe listo para leer. Se lo vas a pedir al asistente, pero primero escribe el encargo: lo que no pidas, no lo va a cuidar.');
        var d = ctx.datos;
        ctx.campo({ id: 'quiero', etiqueta: 'Qué quiero (el número y la pregunta que contesta)', renglones: 2, max: 400 });
        ctx.campo({ id: 'con', etiqueta: 'Con qué datos', renglones: 2, max: 400 });
        ctx.campo({ id: 'bien', etiqueta: 'Cómo sabré que está bien', renglones: 2, max: 400 });
        ctx.campo({ id: 'no', etiqueta: 'Qué no debe hacer', renglones: 2, max: 400 });
        var informe = ctx.el('div'), g;
        ctx.boton('MANDAR EL ENCARGO', function () {
          if (!['quiero', 'con', 'bien', 'no'].every(function (k) { return (d[k] || '').trim(); })) { g.className = 'guardado mal'; g.textContent = 'Llena las cuatro partes del encargo.'; return; }
          var tx = 'Quiero: ' + d.quiero.trim() + ' · Con: ' + d.con.trim() + ' · Sabré que está bien si: ' + d.bien.trim() + ' · No debe: ' + d.no.trim();
          ctx.marcarGuardado(g, ctx.responder('encargo', tx, 'delegar')); abrir();
        });
        g = ctx.guardado(); cuerpo.appendChild(informe);
        function abrir() {
          if (informe.childNodes.length) return;
          var dNJ = cambio(NJ), dPA = cambio(PA), mal = dPA - dNJ, pct = Math.round(100 * Math.abs(mal) / NJ.antes);
          var aviso = ctx.el('p'); aviso.innerHTML = 'Esto entregó el asistente. <b>Puede tener un error.</b> Revísalo antes de usarlo.'; informe.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.tabla(['MEDIDA', 'EMPLEOS POR TIENDA'], [['Cambio en Pensilvania (control)', con(ctx, dPA)], ['Cambio en Nueva Jersey (aumento)', con(ctx, dNJ)],
            ['Efecto del aumento (diferencia entre los dos cambios)', con(ctx, mal)]], { caja: 'Tabla del informe del asistente' }));
          pz.appendChild(ctx.el('p', null, '«Conclusión: el aumento le costó a cada tienda de Nueva Jersey ' + ctx.fmt(Math.abs(mal), 2) + ' empleos equivalentes, ' + pct + ' % de su plantilla de febrero. Recomendación: no subir el salario mínimo; el efecto sería el mismo en cualquier negocio.»'));
          informe.appendChild(pz);
          informe.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); informe.appendChild(acc);
          var lib = ctx.libreta(notas, informe);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          ctx.boton('LEER EL ORDEN DE LA RESTA', function () { anotar('orden', 'El informe resta así: cambio de Pensilvania menos cambio de Nueva Jersey.'); }, 'sec', acc);
          ctx.boton('PROBAR CON UN CASO INVENTADO', function () { anotar('prueba', 'Caso inventado: si el aumento sumara 1 empleo por tienda y todo lo demás fuera igual en los dos estados, la fórmula del informe daría ' + con(ctx, 0 - 1) + '.'); }, 'sec', acc);
          ctx.boton('COMPARAR CON TUS CUENTAS', function () { anotar('cuentas', 'Los cambios de cada estado del informe son los mismos que sacaste: Nueva Jersey ' + con(ctx, dNJ) + ' y Pensilvania ' + con(ctx, dPA) + '.'); }, 'sec', acc);
          ctx.boton('LEER LA RECOMENDACION', function () { anotar('alcance', 'La recomendación habla de cualquier negocio; los datos son de cuatro cadenas de comida rápida y de un aumento de 80 centavos.'); }, 'sec', acc);
          ctx.reto({ id: 'reto_error_signo', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: informe,
            pregunta: 'Compara el informe con tus cuentas. ¿Dónde está el error del asistente?',
            opciones: ['Resta el cambio de Nueva Jersey al de Pensilvania: el signo queda al revés',
              'Compara febrero con noviembre: mezcla dos temporadas distintas del año',
              'Usa promedios por tienda en lugar del total de empleados del estado',
              'No tiene ningún error: las cuentas y la tabla están bien hechas',
              'Ninguno: si trae tabla, porcentaje y negritas, ya está revisado'],
            pista: 'Usa el caso inventado: si el aumento sumara empleos, ¿qué signo debería dar la cuenta?',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_error_signo')) ctx.listo();
      } },

      /* 6 · el supuesto y un segundo espejo dentro de Nueva Jersey */
      { id: 'supuesto', titulo: 'EL SUPUESTO', render: function (ctx, cuerpo) {
        ctx.p('Tu resta descansa en una apuesta: que sin el aumento, las tiendas de Nueva Jersey habrían cambiado lo mismo que las de Pensilvania. ¿Y si cada estado iba por su propio camino? Una forma de dudar bien es buscar otro espejo.');
        ctx.p('Dentro de Nueva Jersey, en febrero, algunas tiendas ya pagaban $5.00 o más como salario inicial: el aumento casi no las tocó. Otras pagaban $4.25 y tuvieron que subir. En febrero, ' + ctx.fmt(CI.pct_425_nj_r1, 1) + ' % de las tiendas de Nueva Jersey pagaban $4.25; en noviembre, ' + ctx.fmt(CI.pct_505_nj_r2, 1) + ' % pagaban exactamente $5.05.');
        cuerpo.appendChild(ctx.tabla(['SALARIO INICIAL EN FEBRERO', 'TIENDAS', 'FEB-MAR', 'NOV-DIC'], [
          ['$4.25', String(B.tiendas), ctx.fmt(B.antes, 2), ctx.fmt(B.despues, 2)],
          ['$4.26 a $4.99', String(MED.tiendas), ctx.fmt(MED.antes, 2), ctx.fmt(MED.despues, 2)],
          ['$5.00 o más', String(A.tiendas), ctx.fmt(A.antes, 2), ctx.fmt(A.despues, 2)]], { caja: 'Tiendas de Nueva Jersey según su salario inicial en febrero' }));
        ctx.calculadora();
        var dos = ctx.el('div'), verif = ctx.el('div'); verif.style.display = 'grid'; verif.style.gap = '14px';
        ctx.reto({ id: 'reto_dentro_nj', titulo: '★★★ RETO 6', dificultad: 3, tipo: 'numero', etiqueta: 'Tu respuesta (empleos por tienda)',
          pregunta: 'Usa las tiendas que ya pagaban $5.00 o más como espejo. ¿Cuánto cambió el empleo de las tiendas que pagaban $4.25, comparado con ellas? Con su signo.',
          pista: 'Lo mismo que con los dos estados: el cambio de las de $4.25 menos el cambio de las de $5.00 o más.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(dos); cuerpo.appendChild(verif);
        var espejos = null;
        /* La cifra del reto 6 solo aparece cuando ya acertó (o en modo sin comprobar): saltar o fallar no la regala. */
        function textoEspejos() {
          var r6 = ctx.S.retos.reto_dentro_nj;
          espejos.textContent = 'Con Pensilvania como espejo, el aumento le suma ' + con(ctx, cambio(NJ) - cambio(PA)) + ' empleos por tienda a Nueva Jersey. ' +
            (r6 && (r6.acierto || r6.sinComprobar) ? 'Con las tiendas de Nueva Jersey que ya pagaban más, ' + con(ctx, cambio(B) - cambio(A)) + '. Dos comparaciones distintas apuntan al mismo lado.'
              : 'Con las tiendas de Nueva Jersey que ya pagaban más, ¿tu resta del reto 6 apunta al mismo lado?');
        }
        function mostrar() {
          if (espejos) { textoEspejos(); return; }
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'DOS ESPEJOS'));
          espejos = ctx.el('p'); t.appendChild(espejos); textoEspejos();
          var p = ctx.el('p'); p.innerHTML = 'La apuesta que sostiene cada resta se llama supuesto de <b>tendencias paralelas</b>: sin el aumento, el grupo que lo recibió y su espejo habrían seguido caminos paralelos. No se puede probar del todo, porque el camino sin aumento nunca ocurrió. Se cuida eligiendo espejos parecidos, revisando cómo se movían antes cuando hay más datos y probando con un segundo espejo, como acabas de hacer.';
          t.appendChild(p);
          dos.appendChild(t);
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tus cuentas o del informe: qué revisaste y qué encontraste. Que no salgan de la misma resta.', dentro: verif });
        }
        if (hecho(ctx, 'reto_dentro_nj')) mostrar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La comisión te da cinco minutos. Lo que pasó de verdad con este estudio viene después de que firmes.');
        var OPC = ['No hay señal de que costara empleos en la comida rápida de Nueva Jersey',
          'Costó empleos en la comida rápida de Nueva Jersey: no conviene copiarlo',
          'Sin tiendas sorteadas al azar, estos datos no permiten concluir nada',
          'Creó empleos: subirlo funciona en cualquier negocio y con cualquier monto'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'Tu recomendación' });
        ctx.campo({ id: 'frase', etiqueta: 'Qué número le enseñas a la comisión y qué dice, en una frase', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'supuesto', etiqueta: '¿Qué supuesto sostiene tu número?', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una recomendación y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'Le recomiendo a la comisión: ' + o + '. Mi número, en una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. El supuesto: ' + (d.supuesto || '');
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
        cuerpo.appendChild(lineas({ lineas: [LNJ, LPA, { nombre: 'Sin aumento', a: NJ.antes, b: NJ.antes + cambio(PA), color: 'var(--tq-anil-gris)', punteada: true }],
          alt: 'Nueva Jersey sube un poco; Pensilvania baja. La línea punteada, que cambia igual que Pensilvania, termina varios empleos por debajo de Nueva Jersey.' }));
        ctx.verificado('CARD Y KRUEGER · VERIFICADO', [
          ['LO QUE SI PASO', 'La encuesta la diseñaron y analizaron los economistas David Card y Alan Krueger. En 1994 publicaron que el empleo por tienda en Nueva Jersey creció casi tres empleos equivalentes más que en Pensilvania, cerca de 13 %, y escribieron que no encontraron ninguna señal de que el aumento redujera el empleo. El margen es amplio: su error estándar fue de 1.36 empleos.'],
          ['EL SEGUNDO ESPEJO', 'Dentro de Nueva Jersey, las tiendas que pagaban $4.25 ganaron empleo frente a las que ya pagaban $5.00 o más. Es tu reto 6, y fue su segunda comparación.'],
          ['LA DISCUSION', 'David Neumark y William Wascher revisaron el caso con registros de nómina de unos ' + CI.nw_restaurantes + ' restaurantes y encontraron lo contrario: una baja relativa de ' + ctx.fmt(CI.nw_baja_pct, 1) + ' % en Nueva Jersey. Card y Krueger respondieron con datos oficiales de empleo de la Oficina de Estadísticas Laborales: Nueva Jersey creció igual o un poco más que el este de Pensilvania, y parte de la diferencia venía de los restaurantes de un solo franquiciatario. Las dos réplicas salieron en 2000 en la American Economic Review.'],
          ['EL NOBEL', 'En 2021, David Card recibió la mitad del premio de economía en memoria de Alfred Nobel «por sus contribuciones empíricas a la economía laboral»; la otra mitad fue para Joshua Angrist y Guido Imbens, por sus aportes al análisis de relaciones causales. El material de divulgación de la Real Academia Sueca de Ciencias usa este estudio como ejemplo. Alan Krueger murió en 2019.'],
          ['LO QUE NO SE SABE', 'Si el resultado vale para un aumento más grande, para otros negocios o para otra economía. Una encuesta por teléfono tiene errores de medición. Y el supuesto de tendencias paralelas no se puede probar: el Nueva Jersey sin aumento nunca existió.'],
          ['MITOS', 'Demostraron que el salario mínimo nunca cuesta empleos (midieron un aumento, en una industria y una región) · El asunto quedó cerrado en 1994 (la discusión siguió por años) · Si el empleo subió en Nueva Jersey, lo subió el aumento (sin espejo no se sabe) · El Nobel premió una postura política (premió el trabajo empírico)']]);
        var m = /^Le recomiendo a la comisión: (.+?)\. Mi número/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'Solo con Nueva Jersey tenías un número que subía poco y que mezclaba el aumento con la temporada y la recesión. Con Pensilvania al lado, el mismo número cuenta otra historia. El cambio no estaba en los datos de Nueva Jersey: estaba en contra qué los comparaste.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · laboratorio: cuatro comparaciones y un supuesto que se mueve */
      { id: 'laboratorio', titulo: 'LABORATORIO', render: function (ctx, cuerpo) {
        ctx.p('Los mismos cuatro números (y los de las tiendas por salario), cuatro maneras de comparar. Elige una y, en la de los dos estados, mueve cuánto se apartaría Nueva Jersey del camino de Pensilvania sin el aumento.');
        var d = ctx.datos; d.comp = d.comp || 'estados'; if (d.desvio == null) d.desvio = 0;
        var zona = ctx.el('div'), marc = ctx.el('dl', 'marcador'), frase = ctx.el('p', 'frase'); frase.setAttribute('role', 'status');
        var ultimo = null, temp = null, rangoL;
        var COMP = [['solo_nj', 'Solo Nueva Jersey, antes y después'], ['estados', 'Nueva Jersey contra Pensilvania'],
          ['dentro', 'Tiendas de $4.25 contra las de $5.00 o más'], ['nivel', 'Los dos estados, solo en noviembre']];
        ctx.h3('QUE COMPARAR');
        var perilla = ctx.opciones({ lista: COMP, clave: 'comp', clase: 'zonas', etiqueta: 'Qué comparar', alCambiar: function (x) { if (!x[0]) { d.comp = 'estados'; ctx.guardar(); perilla.poner(['estados']); } pintar(); } });
        rangoL = ctx.el('label', 'campo'); var sp = ctx.el('span'); rangoL.appendChild(sp);
        var r = document.createElement('input'); r.type = 'range'; r.min = -3; r.max = 3; r.step = 0.25; r.value = d.desvio; rangoL.appendChild(r);
        r.addEventListener('input', function () { d.desvio = +r.value; ctx.guardar(); pintar(); });
        cuerpo.appendChild(rangoL); cuerpo.appendChild(zona); cuerpo.appendChild(marc); cuerpo.appendChild(frase);
        function pintar() {
          var est, ls, t, dNJ = cambio(NJ), dPA = cambio(PA);
          rangoL.hidden = d.comp !== 'estados';
          sp.textContent = 'Sin el aumento, Nueva Jersey habría cambiado ' + con(ctx, d.desvio) + ' empleos más que Pensilvania';
          if (d.comp === 'solo_nj') { est = dNJ; ls = [LNJ]; t = 'Solo el antes y el después: el número mezcla el aumento con la temporada y con la economía de la región.'; }
          else if (d.comp === 'nivel') { est = NJ.despues - PA.despues; ls = [LNJ, LPA]; t = 'Solo noviembre: compara estados que ya eran distintos antes del aumento. En febrero, Pensilvania tenía más empleos por tienda.'; }
          else if (d.comp === 'dentro') {
            est = cambio(B) - cambio(A); ls = [{ nombre: 'NJ a $4.25', a: B.antes, b: B.despues, color: 'var(--tq-anil)' }, { nombre: 'NJ a $5.00+', a: A.antes, b: A.despues, color: 'var(--tq-salsa)' }];
            t = 'Otro espejo, dentro del mismo estado: la misma ley, las mismas noticias y la misma recesión; distinta necesidad de subir sueldos.';
          } else {
            est = dNJ - dPA - d.desvio; ls = [LNJ, LPA, { nombre: 'Sin aumento', a: NJ.antes, b: NJ.antes + dPA + d.desvio, color: 'var(--tq-anil-gris)', punteada: true }];
            t = d.desvio === 0 ? 'Resta dos veces: lo que comparten los dos estados se cancela. Vale si sus caminos habrían sido paralelos.'
              : 'Si los caminos no fueran paralelos, el efecto cambia en la misma cantidad que te apartas: el supuesto pesa tanto como los datos.';
          }
          zona.innerHTML = '';
          zona.appendChild(lineas({ lineas: ls, alt: 'Gráfica del laboratorio: ' + COMP.filter(function (c) { return c[0] === d.comp; })[0][1] + '.' }));
          marc.innerHTML = '<div><dt>LO QUE DICE ESTA COMPARACION</dt><dd>' + con(ctx, est) + ' empleos por tienda</dd></div>';
          frase.textContent = t;
          var clave = d.comp + '·' + d.desvio;
          if (clave !== ultimo) { ultimo = clave; clearTimeout(temp); temp = setTimeout(function () { ctx.registrar('laboratorio', { comparacion: d.comp, desvio: d.desvio }); }, 10000); }
        }
        pintar(); ctx.listo();
      } },

      /* 10 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Números inventados para practicar. En marzo, la sucursal del centro empezó a abrir una hora más temprano; la del mercado siguió con su horario de siempre. Tacos vendidos al día, en promedio:');
        cuerpo.appendChild(ctx.tabla(['SUCURSAL', 'FEBRERO', 'ABRIL'], [['Centro (abre una hora antes)', '410', '440'], ['Mercado (mismo horario)', '380', '395']], { caja: 'Tacos al día en dos sucursales (números inventados)' }));
        ctx.reto({ id: 'reto_taqueria_sucursal', titulo: '★ RETO 7', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (tacos al día)',
          pregunta: 'Si sin el cambio el centro hubiera subido igual que el mercado, ¿cuántos tacos al día le sumó abrir una hora antes?',
          pista: 'El cambio del centro menos el cambio del mercado.', alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '6.3', pregunta: 'Piensa en un cambio que alguien decidió en tu trabajo o en tu vida: un precio, un horario, una regla. <b>¿Contra qué lo compararías?</b> ¿Quién vivió los mismos meses sin ese cambio, y qué tendrías que suponer para que la comparación sea justa?',
          etiqueta: 'Mi decisión: el cambio, mi espejo y el supuesto que necesito',
          frase: '¿Contra qué lo comparo? Antes de atribuirle un cambio a una decisión, busca quién vivió lo mismo sin ella y resta dos veces: el antes y el después de cada uno.',
          siguiente: ['../4-9/', '¿Funcionó el Hoy No Circula?'] });
        ctx.desplegable('Glosario', ['Diferencias en diferencias: el cambio del grupo que recibió la decisión menos el cambio de un grupo parecido que no la recibió.',
          'Grupo de control: el grupo que vivió lo mismo sin la decisión; sirve de espejo.',
          'Contrafactual: lo que habría pasado sin la decisión. Nunca se observa; se estima.',
          'Tendencias paralelas: el supuesto de que, sin la decisión, los dos grupos habrían cambiado lo mismo.',
          'Experimento natural: una comparación que aprovecha una decisión que el mundo ya tomó, sin sorteo.',
          'Empleo equivalente de tiempo completo: tiempo completo y gerentes cuentan 1; medio tiempo cuenta 1/2.']);
        ctx.desplegable('Fuentes', [
          ['https://fairmodel.econ.yale.edu/ec438/card1.pdf', 'Card, D. y Krueger, A. B. (1994). Minimum Wages and Employment: A Case Study of the Fast-Food Industry in New Jersey and Pennsylvania. American Economic Review 84(4): tablas 2 y 3.'],
          ['https://www.nber.org/papers/w4509', 'Card, D. y Krueger, A. B. (1993). NBER Working Paper 4509: la versión de trabajo, con las fechas de las dos rondas.'],
          ['https://davidcard.berkeley.edu/data_sets.html', 'Los datos de la encuesta, en la página de David Card (no los usamos tienda por tienda).'],
          ['https://www.nber.org/papers/w5224', 'Neumark, D. y Wascher, W. (1995). NBER Working Paper 5224: los registros de nómina de unos 230 restaurantes.'],
          ['https://ideas.repec.org/a/aea/aecrev/v90y2000i5p1362-1396.html', 'Neumark, D. y Wascher, W. (2000). Comment. American Economic Review 90(5): 1362-1396.'],
          ['https://www.nber.org/papers/w6386', 'Card, D. y Krueger, A. B. (1998). NBER Working Paper 6386: la respuesta con datos oficiales de empleo.'],
          ['https://ideas.repec.org/a/aea/aecrev/v90y2000i5p1397-1420.html', 'Card, D. y Krueger, A. B. (2000). Reply. American Economic Review 90(5): 1397-1420.'],
          ['https://www.nobelprize.org/prizes/economic-sciences/2021/card/facts/', 'Nobel Prize Outreach: David Card, premio de 2021.'],
          ['https://www.kva.se/app/uploads/2022/06/PostereconomyENG2021.pdf', 'Real Academia Sueca de Ciencias: cartel de divulgación del premio de 2021.'],
          ['https://www.npr.org/sections/money/2021/10/12/1045152279/a-nobel-prize-for-a-revolution-in-economics', 'NPR (2021): el premio y la muerte de Alan Krueger en 2019.']
        ]);
      } }
    ]
  };
})();
