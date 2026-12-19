/* Caso 7.1 · ¿Qué número compra victorias? (Oakland, invierno de 2001) — se resuelve en la página
   (docs/casos-pagina/7-1-moneyball-oakland-2002.md). Caso principal de la clase 11, formato completo (~45 min).
   Hábito: ¿qué mide realmente este número? DATOS REALES (datos.js = casos/data/moneyball-oakland-2002, Lahman Baseball
   Database, CC BY-SA 3.0): conteos por equipo y temporada; las tasas las calcula el caso y una la calcula el alumno a mano.
   El informe del asistente se arma al vuelo con esos conteos y trae un error plantado. Las claves de los retos viven solo
   en la base. Regla: la herramienta se nombra en «Lo que no se contó», después del reto 4. Sin víctimas: el reto del
   informe lleva una opción con humor de oficina. */
(function () {
  'use strict';
  var D = window.DatosMoneyball, CF = D.cifras;
  var E = D.equipos.map(function (a) { var o = {}; D.campos.forEach(function (c, i) { o[c] = a[i]; }); return o; });
  var anio = function (lista) { return E.filter(function (e) { return lista.indexOf(String(e.anio)) >= 0; }); };
  var T01 = anio(['2001']);
  var eq = function (lista, id) { return lista.filter(function (e) { return e.equipo === id; })[0]; };
  var OAK = eq(T01, 'OAK'), KC = eq(T01, 'KCA'), COL = eq(T01, 'COL'), SEA = eq(T01, 'SEA');
  var tasa = function (v) { var t = v.toFixed(3); return t.charAt(0) === '0' ? t.slice(1) : t; };   // .264, como se escribe en béisbol
  var miles = function (v) { return Number(v).toLocaleString('es-MX'); };
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };

  /* Los números de cada equipo. Las tasas salen de los conteos (README de los datos). */
  var NUM = {
    avg: { nombre: 'Promedio de bateo', corto: 'promedio', f: function (e) { return e.hits / e.turnos_al_bat; }, fmt: tasa },
    obp: { nombre: 'Embase por visita', corto: 'embase', f: function (e) { return (e.hits + e.bases_por_bolas + e.golpeados) / (e.turnos_al_bat + e.bases_por_bolas + e.golpeados + e.elevados_de_sacrificio); }, fmt: tasa },
    slg: { nombre: 'Bases por turno (slugging)', corto: 'slugging', f: function (e) { return (e.hits + e.dobles + 2 * e.triples + 3 * e.jonrones) / e.turnos_al_bat; }, fmt: tasa },
    hr: { nombre: 'Jonrones', corto: 'jonrones', f: function (e) { return e.jonrones; }, fmt: miles },
    sb: { nombre: 'Bases robadas', corto: 'robos', f: function (e) { return e.bases_robadas; }, fmt: miles }
  };
  function acompana(lista, fx, fy) {
    var xs = lista.map(fx), ys = lista.map(fy), n = xs.length, mx = 0, my = 0, sxy = 0, sxx = 0, syy = 0, i;
    for (i = 0; i < n; i++) { mx += xs[i] / n; my += ys[i] / n; }
    for (i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); }
    return { r: sxy / Math.sqrt(sxx * syy), pendiente: sxy / sxx };
  }
  function marcas(a, b, n) {
    var paso = (b - a) / n, mag = Math.pow(10, Math.floor(Math.log(paso) / Math.LN10)), f = paso / mag;
    paso = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
    var out = []; for (var v = Math.ceil(a / paso) * paso; v <= b + 1e-9; v += paso) out.push(+v.toFixed(6));
    return out;
  }

  /* Nube de puntos, un punto por equipo. o = { puntos: [{x, y, e}], fx, fy (formatos), xlab, ylab, alt, resaltar: {id: [color, rótulo]}, sel } */
  function nube(o) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), W = 320, H = 240, x0 = 50, x1 = 306, y0 = 198, y1 = 24;
    var xs = o.puntos.map(function (p) { return p.x; }), ys = o.puntos.map(function (p) { return p.y; });
    var ax = Math.min.apply(null, xs), bx = Math.max.apply(null, xs), ay = Math.min.apply(null, ys), by = Math.max.apply(null, ys);
    var mx = (bx - ax) * 0.06 || 1, my = (by - ay) * 0.08 || 1; ax -= mx; bx += mx; ay -= my; by += my;
    var X = function (v) { return Math.round(x0 + (v - ax) / (bx - ax) * (x1 - x0)); }, Y = function (v) { return Math.round(y0 - (v - ay) / (by - ay) * (y0 - y1)); };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', o.alt);
    svg.style.width = '100%'; svg.style.maxWidth = '560px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
    var s = '<rect width="' + W + '" height="' + H + '" fill="var(--tq-papel)"/>';
    marcas(ay, by, 4).forEach(function (v) {
      s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--tq-papel-sombra)" stroke-width="1"/>' +
        '<text x="' + (x0 - 5) + '" y="' + (Y(v) + 4) + '" font-size="11" text-anchor="end" fill="var(--tq-comal-texto)">' + o.fy(v) + '</text>';
    });
    marcas(ax, bx, 4).forEach(function (v) {
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + y0 + '" y2="' + (y0 + 4) + '" stroke="var(--tq-comal-texto)" stroke-width="1"/>' +
        '<text x="' + X(v) + '" y="' + (y0 + 16) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + o.fx(v) + '</text>';
    });
    s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y0 + '" y2="' + y0 + '" stroke="var(--tq-comal-texto)" stroke-width="1.5"/>';
    s += '<text x="' + ((x0 + x1) / 2) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="var(--tq-comal-texto)">' + o.xlab + '</text>' +
      '<text x="8" y="14" font-size="11" fill="var(--tq-comal-texto)">' + o.ylab + '</text>';
    var res = o.resaltar || {}, arriba = [];
    o.puntos.forEach(function (p) {
      if (res[p.e.equipo]) { arriba.push(p); return; }
      s += '<rect x="' + (X(p.x) - 3) + '" y="' + (Y(p.y) - 3) + '" width="6" height="6" fill="var(--tq-anil)" opacity=".6"><title>' + p.e.nombre + '</title></rect>';
    });
    arriba.forEach(function (p) {
      var c = res[p.e.equipo], x = X(p.x), y = Y(p.y), izq = x > 240;
      s += '<rect x="' + (x - 5) + '" y="' + (y - 5) + '" width="10" height="10" fill="' + c[0] + '" stroke="var(--tq-tinta)" stroke-width="1.5"><title>' + p.e.nombre + '</title></rect>' +
        '<text x="' + (izq ? x - 9 : x + 9) + '" y="' + (y + 4) + '" font-size="11" text-anchor="' + (izq ? 'end' : 'start') + '" fill="var(--tq-tinta)">' + c[1] + '</text>';
    });
    if (o.sel) o.puntos.forEach(function (p) {
      if (p.e.equipo === o.sel) s += '<rect x="' + (X(p.x) - 8) + '" y="' + (Y(p.y) - 8) + '" width="16" height="16" fill="none" stroke="var(--tq-tinta)" stroke-width="2"/>';
    });
    svg.innerHTML = s; return svg;
  }
  /* Un panel con la nube, un selector de equipo y la lectura del equipo elegido. o = { lista, numero (clave de NUM o 'mezcla'),
     y: 'carreras' | 'ganados', xnum (opcional: {nombre, f, fmt} para el eje x), resaltar, clave (dónde se guarda el equipo elegido) } */
  function panel(ctx, dentro, o) {
    var caja = ctx.el('div'), zona = ctx.el('div'), lectura = ctx.el('p', 'nota'); lectura.setAttribute('role', 'status');
    var d = ctx.datos, l = ctx.el('label', 'campo'); l.appendChild(ctx.el('span', null, 'Ver un equipo en la gráfica'));
    var sel = document.createElement('select'), vacio = document.createElement('option'); vacio.value = ''; vacio.textContent = 'Ninguno'; sel.appendChild(vacio);
    o.lista.slice().sort(function (a, b) { return a.nombre < b.nombre ? -1 : 1; }).forEach(function (e) {
      if (o.lista.length > 30) return;
      var op = document.createElement('option'); op.value = e.equipo; op.textContent = e.nombre; sel.appendChild(op);
    });
    sel.style.minHeight = '44px'; sel.value = d[o.clave] || '';
    if (o.lista.length <= 30) l.appendChild(sel);
    function pintar() {
      var x = o.x(), fy = function (e) { return e[o.y]; };
      zona.innerHTML = '';
      zona.appendChild(nube({ puntos: o.lista.map(function (e) { return { x: x.f(e), y: fy(e), e: e }; }), fx: x.fmt, fy: miles,
        xlab: x.nombre, ylab: o.y === 'ganados' ? 'Partidos ganados' : 'Carreras anotadas', resaltar: o.resaltar, sel: d[o.clave],
        alt: 'Un punto por equipo: ' + x.nombre.toLowerCase() + ' contra ' + (o.y === 'ganados' ? 'partidos ganados' : 'carreras anotadas') + '. ' + (o.alt || '') }));
      var e = d[o.clave] && o.lista.filter(function (z) { return z.equipo === d[o.clave]; })[0];
      if (e && o.ocultar && o.ocultar(x, e)) { lectura.textContent = o.ocultar(x, e); return; }
      lectura.textContent = e ? e.nombre + ' (' + e.anio + '): ' + x.nombre.toLowerCase() + ' ' + x.fmt(x.f(e)) + '; ' + miles(e[o.y]) + (o.y === 'ganados' ? ' partidos ganados.' : ' carreras anotadas.')
        : (o.pie || 'Elige un equipo para leer sus números.');
    }
    sel.addEventListener('change', function () { d[o.clave] = sel.value; ctx.guardar(); pintar(); });
    caja.appendChild(zona); caja.appendChild(l); caja.appendChild(lectura); dentro.appendChild(caja);
    pintar(); return { pintar: pintar };
  }

  window.CASO_PAGINA = {
    id: '7.1', version: 'pagina-1.0', titulo: '¿QUE NUMERO COMPRA VICTORIAS?', intro: './', minutos: 45,
    secciones: [

      /* 1 · el expediente */
      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx) {
        ctx.p('Invierno de 2001. Trabajas en la oficina de los Atléticos de Oakland. La dirección te pide una sola cosa: qué número mirar para contratar bateadores con el poco dinero que hay. <i>Tu papel es inventado; los datos, no.</i>');
        ctx.expediente([['LAS SALIDAS', 'Jason Giambi firmó con los Yankees de Nueva York, Johnny Damon con Boston y Jason Isringhausen con San Luis. Abierta.'],
          ['LA TABLA DE LA LIGA', 'Los 30 equipos de la temporada 2001: lo que bateó cada uno, cuántas carreras anotó y cuántos partidos ganó. Cerrada.'],
          ['EL INFORME DEL ASISTENTE', 'Un análisis con recomendación incluida. Todavía no lo abres.', true]]);
        ctx.desplegable('¿Cómo se gana un partido de béisbol?', ['Cada equipo batea por turnos hasta acumular tres outs en cada entrada. El bateador que llega a base puede avanzar y anotar una carrera cuando cruza el home. Gana quien anota más carreras en nueve entradas.',
          'Visita al plato: cada vez que un bateador pasa a batear. Puede terminar en hit, en out, en base por bolas (cuatro lanzamientos malos), en golpe (el lanzador le pega con la bola) o en sacrificio.']);
        ctx.aviso('<b>Datos reales.</b> Son las estadísticas oficiales de los 30 equipos de Grandes Ligas, del Lahman Baseball Database (licencia CC BY-SA 3.0). Las fuentes están al final del caso.');
      } },

      /* 2 · la apuesta, antes de ver la tabla */
      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 160 60'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Un bateador en el home, con el bate listo, frente a un tablero apagado.');
        svg.style.width = '100%'; svg.style.maxWidth = '480px'; svg.setAttribute('shape-rendering', 'crispEdges');
        var s = '<rect width="160" height="60" fill="var(--tq-noche)"/><rect y="40" width="160" height="20" fill="var(--tq-arena)"/><rect y="40" width="160" height="1" fill="var(--tq-crema-suave)"/>';
        s += '<rect x="100" y="6" width="50" height="22" fill="var(--tq-panel)"/><rect x="100" y="6" width="50" height="1" fill="var(--tq-piedra)"/>';
        for (var i = 0; i < 4; i++) s += '<rect x="' + (104 + i * 11) + '" y="12" width="8" height="10" fill="var(--tq-sombra)"/>';
        s += '<rect x="66" y="44" width="10" height="3" fill="var(--tq-blanco)"/>';
        s += '<rect x="56" y="18" width="6" height="6" fill="var(--tq-piel)"/><rect x="55" y="16" width="8" height="3" fill="var(--tq-salsa)"/><rect x="54" y="24" width="10" height="11" fill="var(--tq-crema)"/>' +
          '<rect x="55" y="35" width="3" height="6" fill="var(--tq-anil-gris)"/><rect x="60" y="35" width="3" height="6" fill="var(--tq-anil-gris)"/><rect x="63" y="10" width="2" height="16" fill="var(--tq-madera-clara)"/>';
        svg.innerHTML = s; cuerpo.appendChild(svg);
        ctx.p('<b>Antes de abrir la tabla: ¿qué número de un bateador crees que va más de la mano con las carreras que anota su equipo?</b>');
        ctx.apuesta(['El promedio de bateo: cuántos hits conecta', 'Los jonrones: cuántas veces la saca del parque',
          'Las bases robadas: qué tan rápido corre', 'Las veces que llega a base, como sea que llegue']);
      } },

      /* 3 · el promedio: la lectura obvia y su fricción */
      { id: 'promedio', titulo: 'EL PROMEDIO', render: function (ctx, cuerpo) {
        ctx.p('Se abre la tabla de la liga. El número que trae cada equipo junto a su nombre es su promedio de bateo. Así quedaron los 30 equipos de 2001, del mejor promedio al peor:');
        ctx.desplegable('¿Qué es cada columna?', ['Hits: veces que el bateador conectó y llegó a base sin error ni out.',
          'Turnos al bat: visitas al plato que no terminaron en base por bolas, golpe ni sacrificio.',
          'Bases por bolas: veces que el lanzador tiró cuatro bolas malas y el bateador pasó a primera.',
          'Promedio de bateo: hits entre turnos al bat. En béisbol se escribe sin el cero: .264 quiere decir 0.264.']);
        var orden = T01.slice().sort(function (a, b) { return NUM.avg.f(b) - NUM.avg.f(a); });
        cuerpo.appendChild(ctx.tabla(['EQUIPO', 'PROMEDIO', 'CARRERAS', 'HITS', 'TURNOS', 'BASES POR BOLAS'], orden.map(function (e) {
          return [e.nombre, tasa(NUM.avg.f(e)), miles(e.carreras), miles(e.hits), miles(e.turnos_al_bat), miles(e.bases_por_bolas)];
        }), { caja: 'Los 30 equipos de 2001, ordenados por promedio de bateo' }));
        panel(ctx, cuerpo, { lista: T01, x: function () { return NUM.avg; }, y: 'carreras', clave: 'sel_promedio',
          resaltar: { OAK: ['var(--tq-comal)', 'Oakland'], KCA: ['var(--tq-salsa)', 'Kansas City'] },
          alt: 'Oakland y Kansas City quedan casi en la misma columna, pero a distinta altura.' });
        ctx.calculadora();
        var friccion = ctx.el('div'), r2 = ctx.el('div');
        ctx.reto({ id: 'reto_carreras_kc', titulo: '★ RETO 1', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (carreras)',
          pregunta: 'Kansas City bateó para ' + tasa(NUM.avg.f(KC)) + ' y Oakland para ' + tasa(NUM.avg.f(OAK)) + '. ¿Cuántas carreras más anotó Oakland que Kansas City en 2001?',
          pista: 'Busca a los dos equipos en la tabla y resta sus carreras.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(friccion); cuerpo.appendChild(r2);
        function mostrar() {
          if (friccion.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'MEJOR PROMEDIO, MENOS CARRERAS'));
          t.appendChild(ctx.el('p', null, 'Kansas City conectó más hits por turno que Oakland y aun así anotó muchas menos carreras. Si el promedio midiera lo que produce carreras, eso no tendría que pasar.'));
          t.appendChild(ctx.el('p', null, 'Antes de pagar por un número, conviene leer con calma cómo se calcula. Vuelve a abrir «¿Qué es cada columna?».'));
          friccion.appendChild(t);
          ctx.reto({ id: 'reto_que_mide', titulo: '★ RETO 2', dificultad: 1, tipo: 'opcion', dentro: r2,
            pregunta: 'Con su definición en la mano: ¿qué mide realmente el promedio de bateo?',
            opciones: ['Qué tan seguido un turno al bat termina en hit', 'Qué tan seguido un bateador llega a primera base',
              'Cuántas carreras produce un bateador por partido', 'Cuántas bases recorre un bateador con cada hit'],
            pista: 'Mira qué va arriba y qué va abajo de la división, y qué visitas al plato no entran en ninguna de las dos.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (hecho(ctx, 'reto_carreras_kc')) mostrar();
        if (hecho(ctx, 'reto_que_mide')) ctx.listo();
      } },

      /* 4 · lo que el promedio no cuenta: la herramienta, nombrada después del reto 4 */
      { id: 'embase', titulo: 'LO QUE NO SE CONTO', render: function (ctx, cuerpo) {
        ctx.p('Una visita al plato que termina en base por bolas pone al bateador en primera, igual que un sencillo, y no gasta un out. El promedio de bateo no la ve: no es hit ni turno al bat.');
        ctx.p('Cuenta todas las veces que un equipo llegó a base, como haya llegado, y divídelas entre todas sus visitas al plato. Las visitas que cuentan son los turnos al bat más las bases por bolas, los golpes y los elevados de sacrificio.');
        cuerpo.appendChild(ctx.tabla(['2001', 'HITS', 'BASES POR BOLAS', 'GOLPEADOS', 'TURNOS AL BAT', 'ELEVADOS DE SACRIFICIO'], [OAK, KC].map(function (e) {
          return [e.nombre, miles(e.hits), miles(e.bases_por_bolas), miles(e.golpeados), miles(e.turnos_al_bat), miles(e.elevados_de_sacrificio)];
        }), { caja: 'Oakland y Kansas City en 2001: cómo llegaron a base' }));
        ctx.calculadora();
        var expl = ctx.el('div'), r4 = ctx.el('div'), nom = ctx.el('div');
        ctx.reto({ id: 'reto_embase_oak', titulo: '★★★ RETO 3', dificultad: 3, tipo: 'numero', etiqueta: 'Tu respuesta (con tres decimales, por ejemplo .250)',
          pregunta: '¿En qué fracción de sus visitas al plato llegó a base Oakland en 2001? Escríbela con tres decimales.',
          pista: 'Arriba: hits + bases por bolas + golpeados. Abajo: turnos al bat + bases por bolas + golpeados + elevados de sacrificio. Divide y redondea a tres decimales.',
          alResponder: function () { explorar(); }, alSaltar: function () { explorar(); } });
        cuerpo.appendChild(expl); cuerpo.appendChild(r4); cuerpo.appendChild(nom);
        function explorar() {
          if (expl.childNodes.length) return;
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'CAMBIA EL NUMERO DE LA GRAFICA'));
          t.appendChild(ctx.el('p', null, 'La misma cuenta, ya hecha para los 30 equipos, junto con otros números de la tabla. Elige uno y mira qué tan de cerca sigue a las carreras, equipo por equipo.'));
          var d = ctx.datos; d.num = d.num || 'avg';
          var vistos = ctx.controles('explorador').map(function (x) { return x.numero; });
          var p;
          ctx.opciones({ lista: ['avg', 'obp', 'slg', 'hr', 'sb'].map(function (k) { return [k, NUM[k].nombre]; }), clave: 'num', clase: 'zonas', etiqueta: 'Número de la gráfica', dentro: t,
            alCambiar: function (v) {
              if (!v[0]) { d.num = 'avg'; ctx.guardar(); }
              if (vistos.indexOf(d.num) < 0) { vistos.push(d.num); ctx.registrar('explorador', { numero: d.num }); }
              p.pintar();
            } });
          p = panel(ctx, t, { lista: T01, x: function () { return NUM[d.num || 'avg']; }, y: 'carreras', clave: 'sel_embase',
            resaltar: { OAK: ['var(--tq-comal)', 'Oakland'], KCA: ['var(--tq-salsa)', 'Kansas City'] },
            pie: 'Busca dónde quedan Oakland y Kansas City con cada número.',
            ocultar: function (x, e) { return x === NUM.obp && e.equipo === 'OAK' && !ctx.S.retos.reto_embase_oak ? 'La cifra de Oakland se lee aquí después de tu intento del reto 3.' : ''; } });
          expl.appendChild(t);
          ctx.reto({ id: 'reto_mejor_acompana', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: r4,
            pregunta: 'En 2001, equipo por equipo, ¿cuál de estos números sigue más de cerca a las carreras?',
            opciones: ['Las veces que se embasa por cada visita al plato', 'El promedio de bateo: hits por cada turno al bat',
              'Los jonrones que conectó el equipo en la temporada', 'Las bases que robó el equipo en la temporada'],
            pista: 'Con el mejor de los cuatro, los puntos se acercan a una línea que sube y Oakland deja de verse raro junto a Kansas City.',
            alResponder: function () { nombrar(); }, alSaltar: function () { nombrar(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          var r = {}; ['obp', 'avg', 'slg', 'hr', 'sb'].forEach(function (k) { r[k] = acompana(T01, NUM[k].f, function (e) { return e.carreras; }).r.toFixed(2); });
          ctx.nombre(['La cuenta que hiciste a mano se llama <b>porcentaje de embase</b> (OBP, por sus siglas en inglés): las veces que el bateador llega a base, por hit, base por bolas o golpe, entre sus visitas al plato.',
            'El promedio de bateo es un <b>indicador sustituto</b>: un número fácil de contar que se usa en lugar de lo que de verdad importa (llegar a base sin gastar outs y anotar). Un sustituto sirve mientras acompañe a la meta; cuando deja fuera algo que cuenta, como las bases por bolas, puede engañar.',
            'Qué tan de cerca sigue un número a otro, punto por punto, se mide con la <b>correlación</b>. Va de −1 a 1: cerca de 1, los puntos forman una línea que sube; cerca de 0, una nube sin forma. En 2001, contra las carreras: embase ' + r.obp + ', slugging ' + r.slg + ', promedio ' + r.avg + ', jonrones ' + r.hr + ' y bases robadas ' + r.sb + '. Correlación no es causa: dice qué tan juntos se mueven, no por qué.'], null, nom);
          ctx.listo();
        }
        if (hecho(ctx, 'reto_embase_oak')) explorar();
        if (hecho(ctx, 'reto_mejor_acompana')) nombrar();
      } },

      /* 5 · el encargo y el informe del asistente (trae un error plantado; la clave vive en la base) */
      { id: 'asistente', titulo: 'EL INFORME DEL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('La dirección quiere el porcentaje de embase de los 30 equipos en una tabla lista para leer. Se lo vas a pedir al asistente, pero primero escribe el encargo: lo que no pidas, no lo va a cuidar.');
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
          var suyo = function (e) { return (e.hits + e.bases_por_bolas + e.golpeados) / e.turnos_al_bat; };
          var orden = T01.slice().sort(function (a, b) { return suyo(b) - suyo(a); });
          var lugar = function (e) { return orden.indexOf(e) + 1; };
          var aviso = ctx.el('p'); aviso.innerHTML = 'Esto entregó el asistente. <b>Puede tener un error.</b> Revísalo antes de usarlo.'; informe.appendChild(aviso);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'INFORME DEL ASISTENTE')); pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.el('p', null, '«Porcentaje de embase de 2001: los ocho primeros de la liga y Kansas City.»'));
          pz.appendChild(ctx.tabla(['LUGAR', 'EQUIPO', 'EMBASE'], orden.slice(0, 8).concat([KC]).map(function (e) { return [String(lugar(e)), e.nombre, tasa(suyo(e))]; }),
            { caja: 'Tabla del informe del asistente' }));
          pz.appendChild(ctx.el('p', null, '«Conclusión: Oakland llegó a base en ' + tasa(suyo(OAK)) + ' de sus visitas, el lugar ' + lugar(OAK) + ' de la liga. Con un equipo que ya se embasa así, recomiendo gastar el poco dinero en lanzadores y no en bateadores.»'));
          informe.appendChild(pz);
          informe.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var notas = ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean);
          var acc = ctx.el('div', 'acciones'); informe.appendChild(acc);
          var lib = ctx.libreta(notas, informe);
          function anotar(a, t) { if (notas.indexOf(t) < 0) { notas.push(t); ctx.registrar('comprobacion', { accion: a, texto: t }); } lib.anotar(t); }
          var maxBien = Math.max.apply(null, T01.map(NUM.obp.f)), arribaMal = T01.filter(function (e) { return suyo(e) > 0.38; }).length;
          ctx.boton('COMPARAR CON TU RETO 3', function () { anotar('reto', 'El informe dice ' + tasa(suyo(OAK)) + ' para Oakland. Lo comparo con lo que calculé a mano en el reto 3.'); }, 'sec', acc);
          ctx.boton('REHACER LA CUENTA DE KANSAS CITY', function () {
            anotar('kc', 'Kansas City con mi fórmula: (' + miles(KC.hits) + ' + ' + miles(KC.bases_por_bolas) + ' + ' + miles(KC.golpeados) + ') ÷ (' + miles(KC.turnos_al_bat) + ' + ' + miles(KC.bases_por_bolas) + ' + ' + miles(KC.golpeados) + ' + ' + miles(KC.elevados_de_sacrificio) + ') = ' + tasa(NUM.obp.f(KC)) + '. El informe dice ' + tasa(suyo(KC)) + '.');
          }, 'sec', acc);
          ctx.boton('REVISAR EL RANGO', function () { anotar('rango', 'En la gráfica de la sección anterior, ningún equipo de 2001 pasó de ' + tasa(maxBien) + ' en embase por visita. En el informe, ' + arribaMal + ' equipos pasan de .380.'); }, 'sec', acc);
          ctx.boton('PREGUNTAR COMO LO CALCULO', function () { anotar('como', 'El asistente responde con la cuenta de Oakland: «(' + miles(OAK.hits) + ' + ' + miles(OAK.bases_por_bolas) + ' + ' + miles(OAK.golpeados) + ') ÷ ' + miles(OAK.turnos_al_bat) + ' = ' + tasa(suyo(OAK)) + '. Hice lo mismo con cada equipo».'); }, 'sec', acc);
          ctx.reto({ id: 'reto_error_denominador', titulo: '★★ RETO 5', dificultad: 2, tipo: 'opcion', dentro: informe,
            pregunta: 'Compara el informe con tus cuentas. ¿Dónde está el error del asistente?',
            opciones: ['Divide solo entre los turnos al bat: deja fuera de abajo las visitas que no son turno',
              'Suma los golpeados, que no dependen de lo que haga el bateador en su visita al plato',
              'Usa la temporada 2001, y para contratar en 2002 hacían falta los números de 2002',
              'No tiene ningún error: las cifras, el orden de la liga y la conclusión cuadran',
              'Ninguno: si el asistente lo dio con tres decimales y en tabla, ya está revisado'],
            pista: 'Rehaz la cuenta de un equipo con la fórmula de tu reto 3 y compara qué va abajo de la división.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        if (ctx.S.respuestas.encargo) { ctx.marcarGuardado(g, true); abrir(); }
        if (hecho(ctx, 'reto_error_denominador')) ctx.listo();
      } },

      /* 6 · la meta: de carreras a victorias, y la verificación */
      { id: 'meta', titulo: 'LA META', render: function (ctx, cuerpo) {
        ctx.p('Las carreras tampoco son la meta: la meta es ganar partidos. En 2001, Seattle anotó ' + miles(SEA.carreras) + ' carreras y ganó ' + SEA.ganados + ' partidos. Colorado anotó ' + miles(COL.carreras) + ', apenas ' + (SEA.carreras - COL.carreras) + ' menos, y ganó ' + COL.ganados + '.');
        var d = ctx.datos; d.eje = d.eje || 'carreras'; if (!hecho(ctx, 'reto_diferencia_col')) d.eje = 'carreras';
        var EJE = { carreras: { nombre: 'Carreras anotadas', f: function (e) { return e.carreras; }, fmt: miles },
          dif: { nombre: 'Anotadas menos permitidas', f: function (e) { return e.carreras - e.carreras_permitidas; }, fmt: function (v) { return (v > 0 ? '+' : '') + miles(Math.round(v)); } } };
        var p = panel(ctx, cuerpo, { lista: T01, x: function () { return EJE[d.eje || 'carreras']; }, y: 'ganados', clave: 'sel_meta',
          resaltar: { SEA: ['var(--tq-anil-gris)', 'Seattle'], COL: ['var(--tq-salsa)', 'Colorado'], OAK: ['var(--tq-comal)', 'Oakland'] } });
        cuerpo.appendChild(ctx.tabla(['2001', 'ANOTADAS', 'PERMITIDAS', 'GANADOS'], [SEA, COL, OAK].map(function (e) { return [e.nombre, miles(e.carreras), miles(e.carreras_permitidas), String(e.ganados)]; }),
          { caja: 'Carreras anotadas, permitidas y partidos ganados en 2001' }));
        var carta = ctx.el('div'), verif = ctx.el('div'); verif.style.display = 'grid'; verif.style.gap = '14px';
        ctx.reto({ id: 'reto_diferencia_col', titulo: '★ RETO 6', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (carreras, con su signo)',
          pregunta: '¿Cuántas carreras más anotó Colorado de las que le anotaron en 2001? Anotadas menos permitidas, con su signo.',
          pista: 'Busca a Colorado en la tabla: carreras anotadas menos carreras permitidas.',
          alResponder: function () { mostrar(); }, alSaltar: function () { mostrar(); } });
        cuerpo.appendChild(carta); cuerpo.appendChild(verif);
        function mostrar() {
          if (carta.childNodes.length) return;
          var rc = acompana(T01, EJE.carreras.f, function (e) { return e.ganados; }), rd = acompana(T01, EJE.dif.f, function (e) { return e.ganados; });
          var t = ctx.el('div', 'tarjeta'); t.appendChild(ctx.el('h3', null, 'EL NUMERO QUE MANDA'));
          t.appendChild(ctx.el('p', null, 'Cambia el eje de la gráfica de arriba: pon las carreras que anotó cada equipo menos las que le anotaron.'));
          ctx.opciones({ lista: [['carreras', 'Solo las carreras anotadas'], ['dif', 'Anotadas menos permitidas']], clave: 'eje', clase: 'zonas', etiqueta: 'Eje horizontal de la gráfica', dentro: t,
            alCambiar: function (v) { if (!v[0]) { d.eje = 'carreras'; ctx.guardar(); } ctx.registrar('eje', { eje: d.eje }); p.pintar(); } });
          t.appendChild(ctx.el('p', null, 'Las carreras anotadas también son un sustituto. A Colorado le anotaron casi tantas como anotó. Con anotadas menos permitidas, los puntos casi forman una línea: correlación de ' + rd.r.toFixed(2) + ' con los partidos ganados, contra ' + rc.r.toFixed(2) + ' de las anotadas solas.'));
          var p2 = ctx.el('p'); p2.innerHTML = 'Al número que de verdad persigue una organización, y contra el que se revisan todos los demás, se le llama <b>métrica norte</b>. Aquí son los partidos ganados. En 2001, cerca de ' + (1 / rd.pendiente).toFixed(1) + ' carreras de diferencia valieron, en promedio, una victoria. Un bateador que se embasa más ayuda en el lado de las anotadas; el otro lado lo cuidan los lanzadores y la defensa.';
          t.appendChild(p2); carta.appendChild(t);
          ctx.verificacion({ texto: 'Escribe dos comprobaciones de tus cuentas o del informe: qué revisaste y qué encontraste. Que no salgan de la misma cuenta.', dentro: verif });
        }
        if (hecho(ctx, 'reto_diferencia_col')) mostrar();
      } },

      /* 7 · la firma */
      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        ctx.p('La dirección sale a contratar mañana. Lo que pasó de verdad en 2002 viene después de que firmes.');
        var OPC = ['Cuántas veces se embasa por visita: no gastar outs es lo que da carreras',
          'El promedio de bateo: es el número que más se usa para comparar bateadores',
          'Los jonrones: una sola jugada puede valer hasta cuatro carreras de golpe',
          'Ninguno de la tabla: que decida lo que ven los visores en el campo'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o]; }), clave: 'decision', etiqueta: 'El número que miras primero' });
        ctx.campo({ id: 'frase', etiqueta: 'Qué número le enseñas a la dirección y qué dice, en una frase', renglones: 2, max: 400 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'queno', etiqueta: '¿Qué no mide tu número?', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige un número y escribe tu frase. Nadie firma por ti.'; return; }
          var texto = 'El número que miro primero: ' + o + '. Mi número, en una frase: ' + d.frase.trim().replace(/\.+$/, '') + '. Certeza: ' + (d.certeza || 'Media') +
            '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. Lo que no mide: ' + (d.queno || '');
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
        var T02 = anio(['2002']), O2 = eq(T02, 'OAK');
        ctx.verificado('OAKLAND 2002 · VERIFICADO', [
          ['LO QUE PASO', 'Oakland empezó 2002 con una nómina de ' + CF.nomina_oak_2002 + ' millones de dólares, la tercera más baja de 30 (lugar ' + CF.lugar_nomina_oak_2002 + '); la de los Yankees fue de ' + CF.nomina_nya_2002 + ' millones. Los dos equipos ganaron ' + CF.ganados_oak_2002 + ' partidos. Oakland ganó ' + CF.racha_2002 + ' seguidos (el último, el 4 de septiembre) y fue campeón de su división; en la primera ronda de los playoffs perdió contra Minnesota en cinco juegos.'],
          ['EL QUE LLEGO', 'Para la primera base llegó Scott Hatteberg, que había jugado siete temporadas de receptor en Boston. En 2002 llegó a base en ' + tasa(CF.hatteberg_embase_2002) + ' de sus visitas al plato, y el 4 de septiembre conectó el jonrón que dio la victoria ' + CF.racha_2002 + ' seguida.'],
          ['EL ESTUDIO', 'Los economistas Jahn Hakes y Raymond Sauer (2006) usaron los ' + CF.hs_temporadas + ' equipos-temporada de 1999 a 2003: un punto de porcentaje de embase pesaba en las victorias más del doble que un punto de slugging (' + CF.hs_embase_victorias.toFixed(2) + ' contra ' + CF.hs_slugging_victorias.toFixed(2) + '). Escribieron que el promedio de bateo es «un índice burdo».'],
          ['EL PRECIO', 'En el mercado de jugadores pasaba lo contrario: de 2000 a 2003 el salario subía con el slugging, y con el embase subía tan poco que no se distinguía de cero. En 2004, un año después del libro Moneyball de Michael Lewis (2003), el embase empezó a pagarse por primera vez de forma clara. Otros equipos copiaron la idea y contrataron a asistentes de Oakland.'],
          ['LO QUE NO SE SABE', 'Cuánto de las victorias se debe a esta idea: en 2002 Oakland también fue el sexto equipo de 30 que menos carreras permitió (' + miles(O2.carreras_permitidas) + '). Una correlación entre equipos no dice qué causa qué. Los playoffs son series cortas. Y una réplica de 2020 (una tesis de licenciatura) encontró que, después de 2004, lo que paga el mercado por cada número sube y baja de un año a otro.'],
          ['MITOS', 'Oakland ganó la Serie Mundial (perdió en la primera ronda) · El promedio de bateo no sirve (acompaña a las carreras, pero deja fuera las bases por bolas) · Un número barato lo es para siempre (en 2004 el mercado ya lo pagaba) · Los números sustituyeron a los visores (el estudio mide precios y victorias, no cómo se contrató a cada jugador)']]);
        ctx.h3('LO QUE PAGABA EL MERCADO');
        var Y = ['2000', '2001', '2002', '2003', '2004'];
        ctx.barras({ categorias: Y, decimales: 2,
          series: [{ nombre: 'Embase', color: 'var(--anil)', valores: Y.map(function (y) { return CF['hs_salario_embase_' + y]; }) },
            { nombre: 'Slugging', color: 'var(--comal)', valores: Y.map(function (y) { return CF['hs_salario_slugging_' + y]; }) }],
          pie: 'Cuánto subía el salario de un bateador con cada número, según el modelo de Hakes y Sauer (2006, tabla 3). Más larga la barra, más pagaba el mercado por ese número. Las barras de embase de 2000 a 2003 tienen tanto margen de error que no se distinguen de cero; la de 2004 sí. La escala empieza en cero.' });
        var m = /^El número que miro primero: (.+?)\. Mi número/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + '.'));
        tu.appendChild(ctx.el('p', null, 'El promedio de bateo no estaba mal calculado: medía otra cosa. Contaba hits por turno y dejaba fuera las visitas que terminan en base sin gastar un out. Lo barato no era un jugador escondido: era una habilidad, llegar a base sin hit, que el mercado casi no pagaba.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      /* 9 · laboratorio: otros años, otros números y una mezcla */
      { id: 'laboratorio', titulo: 'LABORATORIO', render: function (ctx, cuerpo) {
        ctx.p('Prueba si lo que viste en 2001 se sostiene en otros años. Elige las temporadas y el número; con la mezcla, decide cuánto pesa el embase frente al slugging.');
        var d = ctx.datos; d.anios = d.anios || '2001'; d.lab = d.lab || 'obp'; if (d.peso == null) d.peso = 1;
        var ANIOS = { '2001': ['2001'], '1999-2003': ['1999', '2000', '2001', '2002', '2003'], '2021-2025': ['2021', '2022', '2023', '2024', '2025'] };
        var zona = ctx.el('div'), marc = ctx.el('dl', 'marcador'), frase = ctx.el('p', 'frase'); frase.setAttribute('role', 'status');
        var ultimo = null, temp = null;
        ctx.h3('TEMPORADAS');
        ctx.opciones({ lista: [['2001', '2001'], ['1999-2003', '1999 a 2003'], ['2021-2025', '2021 a 2025']], clave: 'anios', clase: 'zonas', etiqueta: 'Temporadas',
          alCambiar: function (v) { if (!v[0]) d.anios = '2001'; ctx.guardar(); pintar(); } });
        ctx.h3('NUMERO');
        ctx.opciones({ lista: [['avg', 'Promedio'], ['obp', 'Embase'], ['slg', 'Slugging'], ['hr', 'Jonrones'], ['mezcla', 'Mezcla']], clave: 'lab', clase: 'zonas', etiqueta: 'Número',
          alCambiar: function (v) { if (!v[0]) d.lab = 'obp'; ctx.guardar(); pintar(); } });
        var l = ctx.el('label', 'campo'), sp = ctx.el('span'); l.appendChild(sp);
        var r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 4; r.step = 0.1; r.value = d.peso; l.appendChild(r);
        r.addEventListener('input', function () { d.peso = Math.round(+r.value * 10) / 10; ctx.guardar(); pintar(); });
        cuerpo.appendChild(l); cuerpo.appendChild(zona); cuerpo.appendChild(marc); cuerpo.appendChild(frase);
        function pintar() {
          var lista = anio(ANIOS[d.anios]), w = d.peso;
          var x = d.lab === 'mezcla' ? { nombre: 'Mezcla de embase y slugging', f: function (e) { return (w * NUM.obp.f(e) + NUM.slg.f(e)) / (w + 1); }, fmt: tasa } : NUM[d.lab];
          l.hidden = d.lab !== 'mezcla';
          sp.textContent = 'El embase pesa ' + w.toFixed(1) + ' veces lo que pesa el slugging';
          zona.innerHTML = '';
          zona.appendChild(nube({ puntos: lista.map(function (e) { return { x: x.f(e), y: e.carreras, e: e }; }), fx: x.fmt, fy: miles, xlab: x.nombre, ylab: 'Carreras anotadas',
            alt: 'Laboratorio: ' + x.nombre.toLowerCase() + ' contra carreras anotadas, ' + lista.length + ' equipos-temporada.' }));
          var c = acompana(lista, x.f, function (e) { return e.carreras; }).r;
          marc.innerHTML = '<div><dt>CORRELACION CON LAS CARRERAS</dt><dd>' + c.toFixed(2) + '</dd></div><div><dt>EQUIPOS-TEMPORADA</dt><dd>' + lista.length + '</dd></div>';
          frase.textContent = d.lab === 'mezcla' ? 'Busca el peso con la correlación más alta en 1999 a 2003 y compáralo con el «más del doble» de Hakes y Sauer, que midieron contra las victorias.'
            : d.anios === '2021-2025' ? 'Veinte años después, con otro béisbol: ¿qué número sigue más de cerca a las carreras?'
            : 'Un año solo puede engañar; cinco años de 30 equipos dan 150 puntos.';
          var clave = d.anios + '·' + d.lab + '·' + (d.lab === 'mezcla' ? w : '');
          if (clave !== ultimo) { ultimo = clave; clearTimeout(temp); temp = setTimeout(function () { ctx.registrar('laboratorio', { anios: d.anios, numero: d.lab, peso: d.lab === 'mezcla' ? w : null }); }, 10000); }
        }
        pintar(); ctx.listo();
      } },

      /* 10 · transferir */
      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        ctx.p('Números inventados para practicar. Don Juan premia cada semana al turno que más tacos sirve por hora. Pero no todos los tacos servidos se cobran: algunos regresan a la cocina mal hechos y se regalan.');
        cuerpo.appendChild(ctx.tabla(['TURNO', 'TACOS SERVIDOS POR HORA', 'REGRESADOS POR HORA'], [['Mañana', '120', '24'], ['Tarde', '104', '2']], { caja: 'Tacos por hora en dos turnos (números inventados)' }));
        ctx.reto({ id: 'reto_taqueria_cobrados', titulo: '★ RETO 7', dificultad: 1, tipo: 'numero', etiqueta: 'Tu respuesta (tacos cobrados por hora)',
          pregunta: '¿Cuántos tacos cobrados por hora más hace el turno de la tarde que el de la mañana?',
          pista: 'Cobrados = servidos − regresados, para cada turno. Luego resta.', alResponder: function () {}, alSaltar: function () {} });
        ctx.cierre({ codigo: '7.1', pregunta: 'Piensa en un número con el que se mide tu trabajo o tu negocio: ventas, visitas, horas, calificaciones. <b>¿Qué mide realmente?</b> ¿Qué deja fuera, y contra qué meta lo revisarías antes de pagar o premiar por él?',
          etiqueta: 'Mi decisión: el número, lo que deja fuera y la meta contra la que lo reviso',
          frase: '¿Qué mide realmente este número? Antes de pagar por un número, lee cómo se calcula, qué deja fuera y qué tan de cerca sigue a la meta.' });
        ctx.desplegable('Glosario', ['Promedio de bateo: hits entre turnos al bat. No cuenta las bases por bolas ni los golpes.',
          'Porcentaje de embase: veces en base (hits, bases por bolas y golpes) entre visitas al plato.',
          'Slugging: bases totales entre turnos al bat; un sencillo vale 1, un doble 2, un triple 3 y un jonrón 4.',
          'Indicador sustituto: un número fácil de medir que se usa en lugar de lo que de verdad importa.',
          'Correlación: qué tan de cerca se mueven juntos dos números, de −1 a 1. No dice qué causa qué.',
          'Métrica norte: el número que de verdad persigue una organización y contra el que se revisan los demás.',
          'Diferencia de carreras: carreras anotadas menos carreras permitidas.']);
        ctx.desplegable('Fuentes', [
          ['https://sabr.org/lahman-database/', 'Lahman Baseball Database (SABR), versión publicada en enero de 2026: estadísticas por equipo y temporada.'],
          ['https://github.com/seanlahman/SABR-datasets', 'Sean Lahman, SABR-datasets: la licencia CC BY-SA 3.0 de la base.'],
          ['https://cdalzell.r-universe.dev/Lahman/doc/manual.html', 'Paquete de R Lahman: la copia de la base que usamos (tabla Teams).'],
          ['https://www.baseball-reference.com/leagues/AL/2001.shtml', 'Baseball-Reference, Liga Americana 2001: cotejo de Oakland, Kansas City y Seattle.'],
          ['https://www.baseball-reference.com/leagues/NL/2001.shtml', 'Baseball-Reference, Liga Nacional 2001: cotejo de Colorado.'],
          ['https://www.espn.com/mlb/news/2002/0403/1362817.html', 'Associated Press en ESPN.com (3 de abril de 2002): las nóminas del día inaugural de 2002.'],
          ['https://ideas.repec.org/a/aea/jecper/v20y2006i3p173-186.html', 'Hakes, J. K. y Sauer, R. D. (2006). An Economic Evaluation of the Moneyball Hypothesis. Journal of Economic Perspectives 20(3): 173-186.'],
          ['https://sabr.org/gamesproj/game/september-4-2002-moneyball-oakland-as-win-20th-game-in-a-row-on-scott-hattebergs-walk-off-homer/', 'SABR Games Project: la victoria 20 seguida del 4 de septiembre de 2002 y la temporada de Oakland.'],
          ['https://core.ac.uk/download/481527981.pdf', 'Audette, J. R. (2020). Réplica de Hakes y Sauer (tesis de licenciatura, Universidad de Vermont).']
        ]);
      } }
    ]
  };
})();
