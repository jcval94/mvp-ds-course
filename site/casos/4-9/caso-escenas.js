/* Caso 4.9 (provisional; E16 de la estructura) · ¿Limpió el aire? El Hoy No Circula (Ciudad de México, 1989) — se resuelve en
   la página (docs/casos-pagina/4-9-hoy-no-circula.md). Caso de «el costo del error», formato corto (~25 min). Hábito: ¿qué mide
   realmente este número? Sin víctimas.
   DATOS (datos.js): «cifras» son reales (Davis 2008, JPE 116(1); Davis 2017, Scientific Reports 7). «serie» es una serie semanal
   ILUSTRATIVA de monóxido de carbono (casos/data/hoy-no-circula/generar.py): respeta lo que publica Davis (media 4.78 ppm, invierno
   peor, subida en 1990, sin salto en la fecha), pero no son mediciones; el caso lo dice. Las claves de los retos viven solo en la base.
   Regla: la herramienta se nombra en «La fecha de corte», después de sus retos. */
(function () {
  'use strict';
  var D = window.HoyNoCircula, SERIE = D.serie, CIF = D.cifras;
  function idx(fecha) { for (var i = 0; i < SERIE.length; i++) if (SERIE[i][0] === fecha) return i; return -1; }
  var CORTE = idx(CIF.inicio), FALSO = idx('1988-11-21');
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function fecha(i) { var p = SERIE[i][0].split('-'); return +p[2] + ' de ' + MESES[+p[1] - 1] + ' de ' + p[0]; }
  function media(a, b) { var s = 0, n = 0; for (var i = Math.max(0, a); i < Math.min(SERIE.length, b); i++) { s += SERIE[i][1]; n++; } return n ? s / n : NaN; }
  function anio(y) { var s = 0, n = 0; SERIE.forEach(function (f) { if (+f[0].slice(0, 4) === y) { s += f[1]; n++; } }); return { m: s / n, n: n }; }
  var VENTANAS = [[104, '2 AÑOS'], [52, '1 AÑO'], [13, '13 SEMANAS'], [4, '4 SEMANAS']];

  /* La serie completa con la fecha de la regla, y la ventana elegida con sus dos promedios. o = { c: índice del corte, w } */
  function grafica(o) {
    var ns = 'http://www.w3.org/2000/svg', W = 320, H = 204, x0 = 28, x1 = 314, yT = 30, yB = 172, lo = 3, hi = 7.5, N = SERIE.length;
    var X = function (i) { return x0 + i / (N - 1) * (x1 - x0); }, Y = function (v) { return yB - (v - lo) / (hi - lo) * (yB - yT); };
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    var desc = 'Monóxido de carbono semana por semana, 1986 a 1993 (serie ilustrativa), con la fecha de inicio de la regla marcada.';
    var s = '';
    if (o.w) {
      var a = o.c - o.w, b = o.c + o.w, ma = media(a, o.c), mb = media(o.c, b);
      s += '<rect x="' + X(Math.max(0, a)).toFixed(1) + '" y="' + yT + '" width="' + (X(Math.min(N - 1, b - 1)) - X(Math.max(0, a))).toFixed(1) + '" height="' + (yB - yT) + '" fill="var(--tq-suelo)"/>';
      desc += ' Ventana de ' + o.w + ' semanas a cada lado del ' + fecha(o.c) + ': promedio antes ' + ma.toFixed(2) + ', después ' + mb.toFixed(2) + ' ppm.';
    }
    for (var v = 3; v <= 7; v++) s += '<line x1="' + x0 + '" y1="' + Y(v) + '" x2="' + x1 + '" y2="' + Y(v) + '" stroke="var(--vacio)" stroke-width="0.6"/>' +
      '<text x="' + (x0 - 4) + '" y="' + (Y(v) + 4) + '" font-size="11" text-anchor="end" fill="var(--tinta-suave)">' + v + '</text>';
    s += '<text x="' + x0 + '" y="' + (yT - 6) + '" font-size="11" fill="var(--tinta-suave)">ppm</text>';
    for (var y = 1986, k = 0; y <= 1993; y++) {
      while (k < N && +SERIE[k][0].slice(0, 4) < y) k++;
      var xm = X(Math.min(N - 1, k + 26));
      s += '<line x1="' + X(k).toFixed(1) + '" y1="' + yB + '" x2="' + X(k).toFixed(1) + '" y2="' + (yB + 4) + '" stroke="var(--tinta-suave)"/>' +
        '<text x="' + xm.toFixed(1) + '" y="' + (yB + 16) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">\'' + String(y).slice(2) + '</text>';
    }
    s += '<polyline fill="none" stroke="var(--tq-vidrio)" stroke-width="1.2" points="' + SERIE.map(function (f, i) { return X(i).toFixed(1) + ',' + Y(f[1]).toFixed(1); }).join(' ') + '"/>';
    s += '<line x1="' + X(CORTE).toFixed(1) + '" y1="' + yT + '" x2="' + X(CORTE).toFixed(1) + '" y2="' + yB + '" stroke="var(--tq-salsa-clara)" stroke-width="2" stroke-dasharray="4 3"/>' +
      '<text x="' + (X(CORTE) + 4).toFixed(1) + '" y="' + (yT - 6) + '" font-size="11" fill="var(--tq-salsa-clara)">20 nov 1989: la regla</text>';
    if (o.c !== CORTE) s += '<line x1="' + X(o.c).toFixed(1) + '" y1="' + yT + '" x2="' + X(o.c).toFixed(1) + '" y2="' + yB + '" stroke="var(--comal)" stroke-width="2" stroke-dasharray="2 2"/>' +
      '<text x="' + (X(o.c) - 4).toFixed(1) + '" y="' + (yT + 12) + '" font-size="11" text-anchor="end" fill="var(--comal)">21 nov 1988</text>';
    if (o.w) {
      s += '<line x1="' + X(Math.max(0, a)).toFixed(1) + '" y1="' + Y(ma).toFixed(1) + '" x2="' + X(o.c).toFixed(1) + '" y2="' + Y(ma).toFixed(1) + '" stroke="var(--tq-crema)" stroke-width="2.5"/>' +
        '<line x1="' + X(o.c).toFixed(1) + '" y1="' + Y(mb).toFixed(1) + '" x2="' + X(Math.min(N - 1, b - 1)).toFixed(1) + '" y2="' + Y(mb).toFixed(1) + '" stroke="var(--comal)" stroke-width="2.5"/>';
    }
    svg.setAttribute('aria-label', desc + ' Los promedios están en la tabla.');
    svg.style.width = '100%'; svg.style.maxWidth = '620px';
    svg.innerHTML = s; return svg;
  }
  function pieRegla(ctx, dentro) {
    var n = ctx.el('div', 'pieza'); n.appendChild(ctx.el('b', null, 'LA REGLA · DESDE EL 20 DE NOVIEMBRE DE 1989'));
    n.appendChild(ctx.el('p', null, 'De lunes a viernes, de 5 a. m. a 10 p. m., la mayoría de los vehículos descansa un día según el último dígito de su placa. Por ejemplo, las placas que terminan en 5 no circulan los lunes.'));
    n.appendChild(ctx.el('p', null, 'Entran a la regla 2.3 millones de vehículos: 460,000 cada día entre semana. Quedan fuera taxis, autobuses, patrullas, ambulancias, bomberos y algunos vehículos de carga.'));
    dentro.appendChild(n);
  }

  window.CASO_PAGINA = {
    id: '4.9', version: 'pagina-1.0', titulo: '¿LIMPIO EL AIRE?', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx, cuerpo) {
        ctx.p('Imagina que es 1990. La regla lleva unos meses y te piden una recomendación: ¿mantenerla, ampliarla o retirarla? Llegó el expediente.');
        ctx.expediente([['LA REGLA', 'Qué vehículos descansan, qué día y a qué horas.'], ['LAS MEDICIONES', 'Monóxido de carbono, semana por semana, de 1986 a 1993. Cerradas.'],
          ['EL INFORME DEL ASISTENTE', 'Una recomendación lista para firmar. Todavía no la abres.', true], ['LA SEMANA DE UNA CASA', 'Una familia con un auto de placa terminada en 5.']]);
        ctx.aviso('<b>Cifras reales y una serie ilustrativa.</b> La fecha, la regla y las cifras del estudio que verás al final son reales. Las mediciones semana por semana que vas a mover son una <b>reconstrucción ilustrativa</b>: la armamos para que se comporte como las mediciones que describe ese estudio (promedio de 4.78 ppm, peor en invierno), porque no encontramos los registros originales con una licencia que nos deje publicarlos.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        pieRegla(ctx, cuerpo);
        ctx.p('<b>¿Qué le pasará al aire de la ciudad con la regla?</b> Todavía no hay mediciones sobre la mesa.');
        ctx.apuesta(['Mejora: con menos autos, menos contaminación', 'Mejora, pero menos de lo que dice la cuenta de autos', 'No cambia o empeora', 'No sé: necesito ver las mediciones']);
      } },

      { id: 'corte', titulo: 'LA FECHA DE CORTE', render: function (ctx, cuerpo) {
        ctx.p('Se abren las mediciones: el monóxido de carbono (lo echan sobre todo los escapes de los autos), semana por semana. La línea punteada marca el lunes en que empezó la regla.');
        ctx.p('Serie ilustrativa: se comporta como las mediciones del estudio, pero no son las mediciones.', 'nota');
        var probadas = ctx.controles('ventana');
        var estado = { c: CORTE, w: probadas.length ? probadas[probadas.length - 1].semanas : 0 };
        if (probadas.length && probadas[probadas.length - 1].corte === '1988-11-21') estado.c = FALSO;
        var graf = ctx.el('div'); cuerpo.appendChild(graf);
        ctx.p('Elige cuántas semanas tomar a cada lado de la fecha. La gráfica sombrea la ventana y traza el promedio de antes (claro) y el de después (naranja).');
        var acc = ctx.el('div', 'acciones'); acc.setAttribute('role', 'group'); acc.setAttribute('aria-label', 'Semanas a cada lado de la fecha'); cuerpo.appendChild(acc);
        var tablaCaja = ctx.el('div'); cuerpo.appendChild(tablaCaja);
        var r1 = ctx.el('div'), r2 = ctx.el('div'), r3 = ctx.el('div'), nom = ctx.el('div');
        [r1, r2, r3, nom].forEach(function (x) { cuerpo.appendChild(x); });
        function pintar() {
          graf.innerHTML = ''; graf.appendChild(grafica(estado));
          tablaCaja.innerHTML = '';
          if (!probadas.length) { tablaCaja.appendChild(ctx.el('p', 'nota', 'Todavía no pruebas ninguna ventana.')); return; }
          tablaCaja.appendChild(ctx.tabla(['Fecha', 'Semanas a cada lado', 'Promedio antes', 'Promedio después'], probadas.map(function (p) {
            var c = idx(p.corte);
            return [fecha(c), String(p.semanas), ctx.fmt(media(c - p.semanas, c), 2) + ' ppm', ctx.fmt(media(c, c + p.semanas), 2) + ' ppm'];
          }), { caja: 'Ventanas que probaste' }));
        }
        VENTANAS.forEach(function (v) {
          ctx.boton(v[1], function () {
            estado.w = v[0]; var p = { corte: SERIE[estado.c][0], semanas: v[0] };
            if (!probadas.some(function (x) { return x.corte === p.corte && x.semanas === p.semanas; })) probadas.push(p);
            ctx.registrar('ventana', p); pintar(); avanzar();
            ctx.anunciar(v[0] + ' semanas a cada lado del ' + fecha(estado.c) + ': antes ' + ctx.fmt(media(estado.c - v[0], estado.c), 2) + ', después ' + ctx.fmt(media(estado.c, estado.c + v[0]), 2) + ' partes por millón.');
          }, 'sec', acc);
        });
        function probo(corte, w) { return probadas.some(function (x) { return x.corte === corte && x.semanas === w; }); }
        function avanzar() {
          if (probo(CIF.inicio, 4) && !r1.childNodes.length) {
            r1.appendChild(ctx.el('p', null, 'Con una ventana angosta, la temporada y la tendencia casi no tienen tiempo de cambiar. Cuenta tú.'));
            ctx.calculadora(r1);
            ctx.reto({ id: 'reto_ventana_cuatro', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', dentro: r1,
              pregunta: 'Con 4 semanas a cada lado del 20 de noviembre de 1989, ¿en qué porcentaje cambia el promedio de después respecto al de antes?',
              etiqueta: 'Tu respuesta (por ciento, con un decimal; negativo si baja)',
              pista: 'Resta el promedio de antes al de después, divide entre el de antes y multiplica por 100.',
              alResponder: paso2, alSaltar: paso2 });
          }
          if (probo('1988-11-21', 4) || probo('1988-11-21', 13)) reto2();
        }
        function paso2() {
          if (r2.childNodes.length) return;
          r2.appendChild(ctx.el('p', null, 'En 1988 no había regla. ¿Qué pasa en la misma época del año, un año antes?'));
          var b = ctx.boton('PROBAR LA MISMA FECHA EN 1988, SIN REGLA', function () {
            estado.c = estado.c === CORTE ? FALSO : CORTE;
            b.textContent = estado.c === CORTE ? 'PROBAR LA MISMA FECHA EN 1988, SIN REGLA' : 'VOLVER AL 20 DE NOVIEMBRE DE 1989';
            pintar(); ctx.anunciar(estado.c === CORTE ? 'Fecha: 20 de noviembre de 1989.' : 'Fecha: 21 de noviembre de 1988, un año antes de la regla. Elige una ventana.');
          }, 'sec', r2);
          if (estado.c === FALSO) b.textContent = 'VOLVER AL 20 DE NOVIEMBRE DE 1989';
        }
        function reto2() {
          if (r3.querySelector('.reto')) return;
          ctx.reto({ id: 'reto_corte_falso', titulo: '★★ RETO 2', dificultad: 2, tipo: 'opcion', dentro: r3,
            pregunta: 'Compara la subida de fin de noviembre en 1988, sin regla, con la de 1989. ¿Qué te dice?',
            opciones: ['Que esa subida de fin de noviembre pasa cada año, haya regla o no', 'Que la regla en realidad empezó en 1988, un año antes de lo dicho',
              'Que la regla empeoró el aire de 1989 justo en esa misma proporción', 'Que con cuatro semanas de datos nunca se puede concluir nada'],
            pista: 'Prueba la misma ventana en las dos fechas y compara cuánto sube el promedio en cada una.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['Comparaste justo antes y justo después del día en que empezó la regla, con una ventana angosta para que la temporada y la tendencia casi no cambien. Esa es la idea de la <b>regresión discontinua</b>: si la regla tuvo efecto, en la fecha de corte la serie debe dar un salto, una <b>discontinuidad</b>. A eso se le llama también <b>comparar justo alrededor del corte</b>.',
            'Después probaste la misma fecha en un año sin regla: es una <b>prueba placebo</b>. Si el salto falso se parece al verdadero, el salto no es de la regla.',
            '<b>El supuesto que la sostiene:</b> que nada más cambió justo en esa fecha. Y solo ve el efecto inmediato: lo que la gente cambie poco a poco no aparece como un salto.'],
            ['../../labs/level-9/series-tiempo.html', 'Laboratorio: series de tiempo'], nom);
        }
        pintar(); avanzar();
        if (ctx.S.retos.reto_ventana_cuatro || (ctx.S.datos._luego || {}).reto_ventana_cuatro) paso2();
        if (ctx.S.retos.reto_corte_falso) { nombrar(); ctx.listo(); } else if ((ctx.S.datos._luego || {}).reto_corte_falso) ctx.listo();
      } },

      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Te piden un informe de una página para quien decide. Le encargas los números al asistente.');
        ctx.p('Un buen encargo dice <b>qué quieres, con qué datos, cómo sabrás que está bien y qué no debe hacer</b>.', 'nota');
        ctx.campo({ id: 'encargo', etiqueta: 'Tu encargo al asistente', renglones: 4, max: 800, inicial: ctx.S.respuestas.encargo || '' });
        var g = ctx.guardado(), inf = ctx.el('div');
        ctx.boton('ENVIAR EL ENCARGO', function () {
          var t = (ctx.datos.encargo || '').trim();
          if (!t) { g.className = 'guardado mal'; g.textContent = 'Escribe tu encargo antes de enviarlo.'; return; }
          ctx.marcarGuardado(g, ctx.responder('encargo', t, 'delegar')); informe();
        });
        cuerpo.appendChild(inf);
        var a88 = anio(1988), a90 = anio(1990), cambio = (a90.m / a88.m - 1) * 100;
        function informe() {
          if (inf.childNodes.length) return;
          var aviso = ctx.el('p'); aviso.innerHTML = 'El asistente entregó esto. <b>Puede tener un error.</b> Revisa antes de firmarlo. Sus promedios y los de tu mesa salen de la serie ilustrativa del expediente, no de mediciones reales.'; inf.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME: EL AIRE ANTES Y DESPUES DE LA REGLA'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.tabla(['Periodo', 'Semanas', 'Monóxido de carbono, promedio'], [
            ['1988, sin regla', String(a88.n), ctx.fmt(a88.m, 2) + ' ppm'], ['1990, con regla', String(a90.n), ctx.fmt(a90.m, 2) + ' ppm']]));
          pz.appendChild(ctx.el('p', null, 'Cambio: +' + ctx.fmt(cambio, 1) + ' %. Conclusión del asistente: con la regla, el monóxido de carbono subió casi ' + Math.round(cambio) + ' %. El programa empeoró el aire. Recomiendo retirarlo.'));
          inf.appendChild(pz);
          inf.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var lib, f = ctx.el('div', 'acciones'); inf.appendChild(f);
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          function par(x, y) { var A = anio(x), B = anio(y); return x + ': ' + ctx.fmt(A.m, 2) + ' ppm; ' + y + ': ' + ctx.fmt(B.m, 2) + ' ppm (' + (B.m >= A.m ? '+' : '') + ctx.fmt((B.m / A.m - 1) * 100, 1) + ' %).'; }
          ctx.boton('COMPARAR 1987 CONTRA 1988 (LOS DOS SIN REGLA)', function () { anotar('sin_regla', 'Dos años sin regla. ' + par(1987, 1988)); }, 'sec', f);
          ctx.boton('COMPARAR 1990 CONTRA 1992 (LOS DOS CON REGLA)', function () { anotar('con_regla', 'Dos años con regla. ' + par(1990, 1992)); }, 'sec', f);
          ctx.boton('MEDIR QUE TAN CERCA DE LA FECHA ESTAN LAS SEMANAS DEL INFORME', function () {
            var cerca = 0, min = 1e9;
            SERIE.forEach(function (s, i) { var y = +s[0].slice(0, 4); if (y !== 1988 && y !== 1990) return; var d = Math.abs(i - CORTE); if (d < min) min = d; if (d <= 4) cerca++; });
            anotar('distancia', 'De las ' + (a88.n + a90.n) + ' semanas del informe, ' + cerca + ' quedan a 4 semanas o menos del 20 de noviembre de 1989; la más cercana está a ' + min + ' semanas.');
          }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (v) { return v.texto; }).filter(Boolean), inf, 'Todavía no compruebas nada.');
          var verif = ctx.el('div'); verif.hidden = !ctx.S.retos.reto_error_anios_enteros && !(ctx.S.datos._luego || {}).reto_error_anios_enteros && !ctx.S.respuestas.verificacion;
          ctx.reto({ id: 'reto_error_anios_enteros', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: inf,
            pregunta: '¿Dónde está el error del informe?',
            opciones: ['Compara años lejos de la fecha: mide la tendencia, no la regla', 'Promedia mal 1990 porque ese año trae 53 semanas y no 52',
              'Debió comparar el peor día de cada año y no el promedio', 'No tiene error: un año entero es lo más justo que hay',
              'Ninguno: lo firmó el asistente y trae dos decimales, es oficial'],
            pista: 'Mira cuánto cambia el aire entre dos años que tienen la misma regla, y qué tan lejos de la fecha quedan las semanas del informe.',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          inf.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar o desconfiar del informe y qué encontraste. Busca dos comprobaciones distintas.' });
        }
        if (ctx.S.respuestas.encargo) informe();
      } },

      { id: 'placas', titulo: 'LO QUE CUENTA LA REGLA', render: function (ctx, cuerpo) {
        ctx.p('La regla se presenta con un número: <b>460,000 vehículos parados cada día</b>. Mira una semana de una casa con un auto de placa terminada en 5: los lunes, de 5 a. m. a 10 p. m., no circula.');
        ctx.p('Es una familia inventada para pensar. Decide tú qué hace con cada viaje del lunes.', 'nota');
        var VIAJES = [['trabajo', '7:00 a. m. · Ir al trabajo'], ['escuela', '7:30 a. m. · Llevar a los niños a la escuela'],
          ['compras', '6:30 p. m. · Las compras de la semana'], ['visita', '8:00 p. m. · Visitar a la familia']];
        var OPC = [['transporte', 'Metro, camión o pesero'], ['otro_dia', 'Lo cambio a otro día'], ['horario', 'Antes de las 5 a. m. o después de las 10 p. m.'], ['otro_auto', 'En otro auto de la casa, con otra placa']];
        var plan = {}; ctx.controles('plan_lunes').forEach(function (c) { plan[c.viaje] = c.opcion; });
        var res = ctx.el('div', 'tarjeta'); res.setAttribute('role', 'status');
        VIAJES.forEach(function (v) {
          ctx.h3(v[1].toUpperCase().replace(/[ÁÉÍÓÚ]/g, function (c) { return 'AEIOU'['ÁÉÍÓÚ'.indexOf(c)]; }));
          if (plan[v[0]] && !ctx.datos['viaje_' + v[0]]) ctx.datos['viaje_' + v[0]] = plan[v[0]];
          ctx.opciones({ lista: OPC, clave: 'viaje_' + v[0], etiqueta: 'Qué hace la familia con el viaje: ' + v[1], alCambiar: function (sel) {
            if (!sel[0]) return; plan[v[0]] = sel[0]; ctx.registrar('plan_lunes', { viaje: v[0], opcion: sel[0] }); resumen();
          } });
        });
        cuerpo.appendChild(res);
        var rr = ctx.el('div'), nom = ctx.el('div'); cuerpo.appendChild(rr); cuerpo.appendChild(nom);
        function resumen() {
          var hechos = VIAJES.filter(function (v) { return plan[v[0]]; }).length;
          var sinAuto = VIAJES.filter(function (v) { return plan[v[0]] === 'transporte'; }).length;
          var otro = VIAJES.some(function (v) { return plan[v[0]] === 'otro_auto'; });
          res.innerHTML = '';
          res.appendChild(ctx.el('h3', null, 'LA SEMANA DE LA CASA'));
          res.appendChild(ctx.el('p', null, 'Lo que cuenta la regla: 1 auto parado el lunes.'));
          res.appendChild(ctx.el('p', null, 'Viajes del lunes que decidiste: ' + hechos + ' de 4. Viajes en auto que desaparecen de la semana: ' + sinAuto + ' de ' + hechos + '.'));
          if (otro) res.appendChild(ctx.el('p', 'nota', 'Para tener otro auto con otra placa, alguien en la casa tuvo que conseguirlo. Ese auto circula también los otros días.'));
          if (hechos === 4) reto();
        }
        function reto() {
          if (rr.querySelector('.reto')) return;
          ctx.reto({ id: 'reto_que_mide_placas', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: rr,
            pregunta: 'Entonces, ¿qué mide en realidad «460,000 vehículos parados cada día»?',
            opciones: ['Placas que ese día tienen prohibido circular, no viajes evitados', 'Viajes en auto que dejaron de hacerse cada día entre semana',
              'Personas que cada día cambiaron el auto por el metro o el camión', 'La quinta parte de la contaminación que dejan de echar los autos'],
            pista: 'Compara lo que cuenta la regla con lo que pasó con los viajes de la casa.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['El número de la regla cuenta <b>placas con prohibición</b>, no viajes, kilómetros ni humo. Lo que importa para el aire depende de lo que la gente hace con sus viajes.',
            'Cuando una regla cambia lo que hace la gente y eso cambia el resultado, se llama <b>respuesta conductual</b>. Por eso un número de cumplimiento («cuántos acataron») no mide el efecto («qué cambió en el aire»).'], null, nom);
        }
        resumen();
        if (ctx.S.retos.reto_que_mide_placas) { nombrar(); ctx.listo(); } else if ((ctx.S.datos._luego || {}).reto_que_mide_placas) ctx.listo();
      } },

      { id: 'firma', titulo: 'FIRMA TU RECOMENDACION', render: function (ctx, cuerpo) {
        pieRegla(ctx, cuerpo);
        ctx.p('Recomienda y firma. Una decisión firmada dice <b>qué decides, con qué certeza, qué no sabes y qué te haría cambiar</b>. Lo que encontró el estudio viene después.');
        var OPC = ['Mantener la regla como está', 'Mantenerla y medir con una comparación justa antes de ampliarla', 'Retirarla y buscar otras medidas contra la contaminación', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu recomendación' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para quien decide', renglones: 2, max: 300 });
        ctx.campo({ id: 'metrica', etiqueta: 'Qué número pedirías para saber si la regla funciona, en lugar de los vehículos parados', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de recomendación', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI RECOMENDACION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una recomendación y escribe la frase para quien decide. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Recomiendo: ' + dec + '. Para quien decide: ' + d.frase.trim() + '. Número que pediría: ' + (d.metrica || '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('RECOMENDACION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('RECOMENDACION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE MIDIO EL ESTUDIO');
        cuerpo.appendChild(ctx.lista([
          'Lucas W. Davis (Journal of Political Economy, 2008) usó las lecturas de cada hora de las estaciones de la red de monitoreo, de 1986 a 1993, para cinco contaminantes: monóxido de carbono, dióxido de nitrógeno, ozono, óxidos de nitrógeno y dióxido de azufre.',
          'Comparó justo antes y justo después del 20 de noviembre de 1989, con controles de clima (temperatura, humedad y viento), de mes, día de la semana y hora, y una tendencia flexible.',
          'Monóxido de carbono: +0.048 en logaritmos (cerca de +5 %), con un error estándar de 0.100. No se distingue de cero. Los cinco contaminantes juntos: +0.037 (error estándar 0.075).',
          'Su conclusión: en ninguna de sus especificaciones hay evidencia de que la regla mejorara la calidad del aire.',
          'Con regresiones simples, sin la tendencia flexible, el monóxido sale cerca de +0.30 (+0.296 con 1989-1990 y +0.310 con 1986-1993): tomado literalmente, cerca de 30 % más. Davis advierte que esas regresiones pueden estar sesgadas por factores que cambian con el tiempo; por eso compara justo alrededor de la fecha. Es el mismo tropiezo del informe del asistente.']));
        ctx.h3('LO QUE HIZO LA GENTE');
        cuerpo.appendChild(ctx.lista([
          'La contaminación de las noches entre semana y de los fines de semana, cuando la regla no aplica, subió en relación con las horas pico. Davis lo interpreta como viajes movidos a horas y días sin regla.',
          'Unos 325,000 vehículos registrados de más después de la regla (intervalo de confianza al 95 % de 51,000 a 597,000).',
          'Las ventas de autos nuevos dan solo evidencia débil de un aumento (cerca de 15 %, una estimación imprecisa), muy poco para explicar tantos vehículos de más. Por eso el estudio infiere que fueron sobre todo usados, traídos de otras partes de México o de Estados Unidos, y los autos viejos suelen contaminar más.',
          'Las ventas de gasolina no muestran evidencia de haber bajado.',
          'La agencia ambiental había calculado las emisiones evitadas suponiendo 20 % menos emisiones de los vehículos entre semana: la cuenta de «uno de cada cinco», sin respuesta de la gente.']));
        ctx.verificado('HOY NO CIRCULA · VERIFICADO', [
          ['LO QUE SI PASO', 'La regla se cumplía casi siempre (retención del vehículo 48 horas y multa de unos 200 dólares), pero no hay evidencia de que limpiara el aire: la gente se adaptó.'],
          ['DESPUES', 'El 5 de julio de 2008 la regla se amplió a los sábados. Davis (Scientific Reports, 2017) no encontró un efecto discernible en ocho contaminantes. Atenas, Santiago, São Paulo, Bogotá, Beijing y Delhi, entre otras, también han restringido por placa.'],
          ['LO QUE SE DISCUTE', 'Los estudios miden aire, gasolina y vehículos registrados, no otros efectos ni las versiones posteriores del programa. Que los autos extra fueran usados es una inferencia.']]);
        ctx.p('La serie que moviste era ilustrativa: la armamos para que se comportara como las mediciones del estudio, sin salto en la fecha. Lo que sí es real es lo que dice esta sección.', 'nota');
        var m = /^Recomiendo: (.+?)\. Para quien decide/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, '«460,000 vehículos parados» medía cuántas placas tenían prohibición, no cuánto aire limpio había. El aire se mide en el aire, y justo alrededor de la fecha.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En 1989'], [
          ['Don Juan empieza una promoción el 1 de diciembre', 'La regla empieza el 20 de noviembre'],
          ['Compara todo noviembre contra todo diciembre, con posadas y aguinaldo de por medio', 'El informe compara 1988 contra 1990, con todo lo que cambió en medio'],
          ['Lo justo: la semana antes contra la semana después, y las mismas fechas del año pasado', 'Justo antes y justo después de la fecha, y la misma fecha en 1988'],
          ['Cuenta cupones repartidos, no clientes nuevos', 'Cuenta placas con prohibición, no aire limpio']]));
        ctx.cierre({ codigo: '4.9', pregunta: 'Piensa en un número que se usa en tu trabajo para decir que algo funcionó. ¿<b>Qué mide realmente</b>: lo que querías cambiar o cuántos cumplieron? ¿Y contra qué lo comparas: justo antes del cambio o un periodo distinto en todo lo demás?',
          etiqueta: 'Mi decisión: qué mide mi número y contra qué lo comparo',
          frase: '¿Qué mide realmente este número? Contar cuántos cumplen una regla no dice si funcionó: mide el resultado que importa y compáralo justo antes y justo después.' });
        ctx.desplegable('Glosario', [
          'Monóxido de carbono: gas que sale sobre todo de los escapes de los vehículos; se mide en partes por millón (ppm).',
          'Temporada: lo que se repite cada año en la misma época, como el aire peor en invierno.',
          'Tendencia: el cambio lento de varios años, que no depende de una fecha.',
          'Regresión discontinua: comparar justo antes y justo después de un corte para ver si hay un salto que la regla explique.',
          'Prueba placebo: repetir la comparación en una fecha sin regla; si también sale un salto, el salto no es de la regla.',
          'Respuesta conductual: cómo cambia la gente lo que hace por una regla, y con eso el resultado.',
          'Logaritmo: escala en la que una diferencia pequeña se lee casi como un porcentaje (+0.048 es cerca de +5 %).',
          'Intervalo de confianza: el rango de valores compatibles con los datos; si incluye el cero, no se distingue un efecto.']);
        ctx.desplegable('Fuentes', [
          ['https://faculty.haas.berkeley.edu/ldavis/Davis%20JPE%202008.pdf', 'Davis, L. W. (2008). The Effect of Driving Restrictions on Air Quality in Mexico City. Journal of Political Economy 116(1), 38-81.'],
          ['https://pmc.ncbi.nlm.nih.gov/articles/PMC5289101', 'Davis, L. W. (2017). Saturday Driving Restrictions Fail to Improve Air Quality in Mexico City. Scientific Reports 7, 41652 (CC BY 4.0).'],
          ['https://www.aire.cdmx.gob.mx/datos.php', 'Dirección de Monitoreo Atmosférico de la Ciudad de México: datos históricos de la red automática (desde 1986).']
        ]);
      } }
    ]
  };
})();
