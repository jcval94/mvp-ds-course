/* Caso 3.9 (E09 de la estructura; el número 3.9 es provisional) · ¿Hasta dónde protegerías? (Fukushima, 2011) —
   se resuelve en la página (docs/casos-pagina/3-9-fukushima-tsunami-2011.md). Caso de «el costo del error», formato corto
   (~25 min). DATOS REALES (datos.js): alturas de tsunami estimadas para Fukushima Daiichi, terreno de la planta, lo que
   llegó en 2011 y el costo (NAS 2014, IAEA 2015, TEPCO 2011, Agencia de Reconstrucción). El asistente es una simulación
   con un error plantado y se avisa. Caso con víctimas: aviso de contenido, sin imágenes del tsunami ni de personas, una
   sola mención de las muertes (en la revelación), sin humor. Las claves de los retos viven solo en la base.
   Regla: la herramienta se nombra en «Lo que guarda la arena», después de sus retos. */
(function () {
  'use strict';
  var C = window.FukushimaCifras;
  var v = function (id) { return C[id].valor; };
  var NS = 'http://www.w3.org/2000/svg';
  var mil = function (x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---------- la regla: corte de la costa con las alturas estimadas (SVG 320 x 270) ----------
     o = { marcas: [ids], muro: número o null, ola: bool (lo de 2011) } */
  var MARCAS = {
    diseno_1966: { col: 0, txt: function () { return v('diseno_1966').toFixed(1) + ' m · 1966'; }, c: 'var(--tq-crema)' },
    jsce_2002: { col: 1, txt: function () { return v('jsce_2002') + ' m · 2002'; }, c: 'var(--tq-crema)' },
    revision_2009: { col: 0, txt: function () { return v('revision_2009') + ' m · 2009'; }, c: 'var(--tq-crema)' },
    prueba_2008_frente: { col: 0, txt: function () { return v('prueba_2008_frente') + ' m · 2008, prueba'; }, c: 'var(--tq-naranja)' },
    prueba_2008_sur: { col: 1, txt: function () { return v('prueba_2008_sur') + ' m · 2008, al sur'; }, c: 'var(--tq-naranja)' },
    jogan: { col: 0, txt: function () { return 'Jogan: ' + v('prueba_2008_jogan_min') + '–' + v('prueba_2008_jogan_max') + ' m'; }, c: 'var(--tq-naranja)' }
  };
  function regla(o) {
    var W = 320, H = 270, X0 = 44, XT = 214, Y = function (m) { return 240 - m * 13; };
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.style.width = '100%'; svg.style.maxWidth = '560px';
    var s = '<rect x="' + X0 + '" y="' + Y(0) + '" width="' + (XT - X0) + '" height="' + (H - Y(0)) + '" fill="var(--anil)" opacity=".55"/>';
    s += '<rect x="' + XT + '" y="' + Y(10) + '" width="' + (W - XT) + '" height="' + (H - Y(10)) + '" fill="var(--tq-piedra-oscura)"/>';
    s += '<rect x="282" y="' + Y(13) + '" width="38" height="' + (Y(10) - Y(13)) + '" fill="var(--tq-piedra)"/>';
    s += '<text x="' + (XT + 6) + '" y="' + (Y(10) + 16) + '" font-size="11" fill="var(--tq-crema)">terreno 10 m</text>';
    s += '<text x="' + (XT + 6) + '" y="' + (Y(10) + 30) + '" font-size="11" fill="var(--tq-crema)">(unidades 1 a 4)</text>';
    s += '<text x="285" y="' + (Y(13) + 15) + '" font-size="11" fill="var(--tq-comal-texto)">13 m</text>';
    s += '<line x1="' + (X0 - 4) + '" y1="' + Y(0) + '" x2="' + (X0 - 4) + '" y2="' + Y(16) + '" stroke="var(--tinta-suave)" stroke-width="1.5"/>';
    for (var m = 0; m <= 16; m += 2) s += '<line x1="' + (X0 - 8) + '" y1="' + Y(m) + '" x2="' + (X0 - 4) + '" y2="' + Y(m) + '" stroke="var(--tinta-suave)"/>' +
      '<text x="' + (X0 - 11) + '" y="' + (Y(m) + 4) + '" font-size="11" text-anchor="end" fill="var(--tinta-suave)">' + m + '</text>';
    s += '<text x="' + (X0 + 4) + '" y="' + (H - 8) + '" font-size="11" fill="var(--tq-crema)">mar (0 m = nivel O.P.)</text>';
    (o.marcas || []).forEach(function (id) {
      var k = MARCAS[id], x = k.col ? 130 : X0 + 4;
      if (id === 'jogan') {
        s += '<rect x="' + X0 + '" y="' + Y(v('prueba_2008_jogan_max')) + '" width="' + (XT - X0) + '" height="' + (Y(v('prueba_2008_jogan_min')) - Y(v('prueba_2008_jogan_max'))) + '" fill="var(--tq-naranja)" opacity=".35"/>';
        s += '<text x="' + x + '" y="' + (Y(v('prueba_2008_jogan_max')) - 4) + '" font-size="11" fill="' + k.c + '">' + k.txt() + '</text>';
        return;
      }
      var y = Y(v(id));
      s += '<line x1="' + X0 + '" y1="' + y + '" x2="' + XT + '" y2="' + y + '" stroke="' + k.c + '" stroke-width="2"' + (id.indexOf('prueba') === 0 ? ' stroke-dasharray="5 3"' : '') + '/>';
      s += '<text x="' + x + '" y="' + (y - 4) + '" font-size="11" fill="' + k.c + '">' + k.txt() + '</text>';
    });
    if (o.ola) {
      var yi = Y(v('inundacion_2011')), yo = Y(v('ola_2011'));
      s += '<line x1="' + X0 + '" y1="' + yo + '" x2="' + W + '" y2="' + yo + '" stroke="var(--tq-salsa-clara)" stroke-width="2.5"/>';
      s += '<text x="' + (W - 4) + '" y="' + (yo - 4) + '" font-size="11" text-anchor="end" fill="var(--tq-salsa-clara)">2011: ola de unos ' + v('ola_2011') + ' m</text>';
      s += '<line x1="' + XT + '" y1="' + yi + '" x2="' + W + '" y2="' + yi + '" stroke="var(--tq-salsa-clara)" stroke-width="2" stroke-dasharray="2 2"/>';
      s += '<text x="' + (W - 4) + '" y="' + (yi + 13) + '" font-size="11" text-anchor="end" fill="var(--tq-salsa-clara)">inundación hasta ' + v('inundacion_2011') + ' m</text>';
    }
    if (o.muro != null) {
      s += '<line x1="' + X0 + '" y1="' + Y(o.muro) + '" x2="' + W + '" y2="' + Y(o.muro) + '" stroke="var(--comal)" stroke-width="3"/>';
      s += '<text x="' + (W - 4) + '" y="14" font-size="11" text-anchor="end" fill="var(--comal)">tu altura: ' + o.muro.toFixed(1) + ' m</text>';
    }
    svg.setAttribute('aria-label', 'Corte de la costa con una regla de 0 a 16 metros, el terreno de la planta a 10 m y ' + (o.marcas || []).length +
      ' alturas estimadas' + (o.ola ? ', y lo que llegó en 2011' : '') + '. Las cifras están en el texto.');
    svg.innerHTML = s; return svg;
  }

  /* ---------- línea de tiempo de 800 a 2060 (SVG 320 x 150). o = { registro: bool, futuro: bool } ---------- */
  function linea(o) {
    var W = 320, H = 150, x0 = 20, x1 = 306, yE = 96, X = function (a) { return Math.round(x0 + (a - 800) / (2060 - 800) * (x1 - x0)); };
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.style.width = '100%'; svg.style.maxWidth = '560px';
    var s = '';
    if (o.registro) s += '<rect x="' + X(v('registro_desde')) + '" y="30" width="' + (X(2009) - X(v('registro_desde'))) + '" height="' + (yE - 30) + '" fill="var(--anil)" opacity=".35"/>' +
      '<text x="' + x1 + '" y="24" font-size="11" text-anchor="end" fill="var(--tinta)">datos usados: desde 1611</text>';
    if (o.futuro) s += '<rect x="' + X(2009) + '" y="44" width="' + (X(2049) - X(2009)) + '" height="' + (yE - 44) + '" fill="var(--comal)" opacity=".6"/>' +
      '<text x="' + (X(2049)) + '" y="40" font-size="11" text-anchor="end" fill="var(--comal)">próximos 40 años</text>';
    s += '<line x1="' + x0 + '" y1="' + yE + '" x2="' + x1 + '" y2="' + yE + '" stroke="var(--tinta-suave)" stroke-width="1.5"/>';
    for (var a = 800; a <= 2000; a += 200) s += '<line x1="' + X(a) + '" y1="' + yE + '" x2="' + X(a) + '" y2="' + (yE + 4) + '" stroke="var(--tinta-suave)"/>' +
      '<text x="' + X(a) + '" y="' + (yE + 16) + '" font-size="11" text-anchor="middle" fill="var(--tinta-suave)">' + a + '</text>';
    s += '<rect x="' + (X(v('jogan')) - 3) + '" y="50" width="6" height="' + (yE - 50) + '" fill="var(--tq-naranja)"/>' +
      '<text x="' + (X(v('jogan')) - 3) + '" y="45" font-size="11" fill="var(--tq-naranja)">869: Jogan</text>';
    s += '<rect x="' + (X(1960) - 1) + '" y="' + (yE - 22) + '" width="3" height="22" fill="var(--tinta)"/>' +
      '<text x="' + X(1960) + '" y="' + (yE + 32) + '" font-size="11" text-anchor="end" fill="var(--tinta)">Chile 1960</text>';
    s += '<rect x="' + (X(2009) - 1) + '" y="' + (yE - 30) + '" width="3" height="30" fill="var(--comal)"/>' +
      '<text x="' + (W - 2) + '" y="' + (yE + 46) + '" font-size="11" text-anchor="end" fill="var(--comal)">hoy: 2009</text>';
    svg.setAttribute('aria-label', 'Línea de tiempo de 800 a 2060: el tsunami de Jogan en 869, el tsunami de Chile en 1960 y hoy, 2009' +
      (o.registro ? '; sombreados, los datos sísmicos usados desde 1611' : '') + (o.futuro ? '; y los próximos 40 años' : '') + '.');
    svg.innerHTML = s; return svg;
  }

  /* ---------- calculadora con potencia (sin eval): escribe la expresión completa y pulsa = ---------- */
  function calcPotencia(ctx, dentro) {
    var c = ctx.el('div', 'calc'); c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Calculadora con potencia');
    var pant = ctx.el('div', 'calc-pantalla', '0'); pant.style.overflowX = 'auto'; pant.style.whiteSpace = 'nowrap'; c.appendChild(pant);
    var teclas = ctx.el('div', 'calc-teclas'), expr = '', hecho = false;
    function mostrar(t) { pant.textContent = t || '0'; }
    function calcular(t) {
      var i = 0, s = t.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
      function num() { var m = /^\d*\.?\d+|^\d+\./.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]); }
      function prim() { if (s[i] === '(') { i++; var x = suma(); if (s[i] !== ')') throw 0; i++; return x; } if (s[i] === '-') { i++; return -prim(); } return num(); }
      function pot() { var b = prim(); if (s[i] === '^') { i++; var e = un(); return Math.pow(b, e); } return b; }
      function un() { if (s[i] === '-') { i++; return -un(); } return pot(); }
      function prod() { var x = un(); while (s[i] === '*' || s[i] === '/') { var o = s[i++], y = un(); x = o === '*' ? x * y : x / y; } return x; }
      function suma() { var x = prod(); while (s[i] === '+' || s[i] === '-') { var o = s[i++], y = prod(); x = o === '+' ? x + y : x - y; } return x; }
      var r = suma(); if (i !== s.length || !isFinite(r)) throw 0; return r;
    }
    [['7'], ['8'], ['9'], ['÷', 'entre'], ['4'], ['5'], ['6'], ['×', 'por'], ['1'], ['2'], ['3'], ['−', 'menos'], ['0'], ['.', 'punto'], ['(', 'abre paréntesis'], ['+', 'más'],
      [')', 'cierra paréntesis'], ['^', 'elevado a', 'xʸ'], ['C', 'borrar'], ['=', 'igual']].forEach(function (k) {
      var b = ctx.el('button', /[0-9.]/.test(k[0]) ? '' : 'op', k[2] || k[0]); b.type = 'button'; b.setAttribute('aria-label', k[1] || k[0]);
      b.addEventListener('click', function () {
        if (k[0] === 'C') { expr = ''; hecho = false; mostrar(''); return; }
        if (k[0] === '=') {
          if (!expr) return;
          try { var r = calcular(expr); var t = String(Math.round(r * 1e8) / 1e8); mostrar(expr + ' = ' + t); expr = t; ctx.anunciar('Resultado: ' + t); }
          catch (e) { mostrar('ERROR'); expr = ''; ctx.anunciar('La expresión no está completa.'); }
          hecho = true; return;
        }
        if (hecho && /[0-9.(]/.test(k[0])) expr = '';
        hecho = false; expr = (expr + k[0]).slice(0, 40); mostrar(expr);
      });
      teclas.appendChild(b);
    });
    c.appendChild(teclas);
    var ayuda = ctx.el('p', 'nota', 'Escribe la cuenta completa, con paréntesis, y pulsa =. Por ejemplo, 2 xʸ 3 = 8.');
    dentro.appendChild(c); dentro.appendChild(ayuda); return c;
  }

  /* la ficha con lo que se sabe en 2009 (apuesta y firma) */
  var FICHA = function (ctx, dentro, completa) {
    var n = ctx.el('div', 'pieza'); n.appendChild(ctx.el('b', null, 'FICHA · FUKUSHIMA DAIICHI · 2009'));
    n.appendChild(ctx.el('p', null, 'Terreno de las unidades 1 a 4: ' + v('terreno_u1_4') + ' m sobre el mar (nivel O.P.). Estimación oficial del tsunami más alto: ' + v('revision_2009') + ' m.'));
    if (completa) {
      n.appendChild(ctx.el('p', null, 'Cálculo de prueba de 2008 (no oficial): ' + v('prueba_2008_frente') + ' m frente a la planta y ' + v('prueba_2008_sur') + ' m de alcance al sur; con la fuente de Jogan, de ' + v('prueba_2008_jogan_min') + ' a ' + v('prueba_2008_jogan_max') + ' m.'));
      n.appendChild(ctx.el('p', null, 'Arena del año 869 al norte de la planta. Un estudio de 2001 sugiere tsunamis así cada ' + v('recurrencia_min') + ' a ' + mil(v('recurrencia_max')) + ' años.'));
    }
    dentro.appendChild(n);
  };
  var hecho = function (ctx, id) { return !!(ctx.S.retos[id] || (ctx.S.datos._luego || {})[id]); };

  window.CASO_PAGINA = {
    id: '3.9', version: 'pagina-1.0', titulo: '¿HASTA DONDE PROTEGERIAS?', intro: './', minutos: 25,
    secciones: [

      { id: 'preparacion', titulo: 'EL EXPEDIENTE', render: function (ctx, cuerpo) {
        ctx.aviso('<b>Aviso de contenido.</b> Este caso trata sobre el terremoto y el tsunami del 11 de marzo de 2011 en Japón, que causaron miles de muertes. Trabajamos con alturas, años y probabilidades; no hay imágenes del tsunami ni de personas.');
        ctx.p('Es 2009. Trabajas en la revisión de seguridad de Fukushima Daiichi, una planta nuclear en la costa del Pacífico. Hay que decidir si la altura que protege la planta alcanza. Llegó el expediente.');
        ctx.expediente([['LA FICHA DE LA PLANTA', 'La altura del terreno y la estimación oficial del tsunami.'], ['LA REGLA', 'Todas las alturas de tsunami estimadas para esta costa, una por una.'],
          ['LA CAJA DE ARENA', 'Lo que encontraron los geólogos en la costa. Cerrada.'], ['EL ASISTENTE', 'Le vas a encargar una cuenta. Todavía no.', true]]);
        ctx.aviso('<b>Datos reales.</b> Las alturas y los años vienen de los informes de las Academias Nacionales de EE. UU. (2014), el OIEA (2015) y TEPCO (2011). Las alturas están en metros sobre O.P., el nivel de marea del puerto de Onahama.');
      } },

      { id: 'apuesta', titulo: 'TU APUESTA', render: function (ctx, cuerpo) {
        FICHA(ctx, cuerpo, false);
        ctx.p('Supón que un tsunami mucho más grande que el oficial llega, en promedio, <b>una vez cada 1,000 años</b>. ¿Qué tan probable es que llegue en los próximos 40 años, si la planta sigue operando ese tiempo?');
        ctx.apuesta(['Muy baja: menos de 1 de cada 100', 'Baja pero no despreciable: de 1 a 10 de cada 100', 'Alta: más de 10 de cada 100', 'No sé: necesito ver el registro']);
      } },

      { id: 'registro', titulo: 'LA REGLA DEL MAR', render: function (ctx, cuerpo) {
        ctx.p('Pon en la regla cada altura que se estimó para esta costa, en el orden en que llegó. Debajo queda de dónde salió cada una.');
        var PASOS = [
          ['diseno_1966', 'DISENO ORIGINAL', 'El diseño usa el tsunami de Chile de 1960, medido en el puerto de Onahama, a unos 50 km: ' + v('diseno_1966').toFixed(1) + ' m. Datos: un tsunami ya medido.'],
          ['jsce_2002', '2002 · METODO JSCE', 'Reevaluación con el método de la Sociedad Japonesa de Ingenieros Civiles: ' + v('jsce_2002') + ' m. Datos: registros históricos de unos pocos cientos de años.'],
          ['revision_2009', '2009 · REVISION', 'La estimación oficial de este año: ' + v('revision_2009') + ' m. Datos: los mismos registros históricos, con mapas del fondo del mar y mareas más recientes.'],
          ['prueba_2008_frente', '2008 · CALCULO DE PRUEBA', 'Un comité del gobierno dijo en 2002 que un sismo de magnitud 8.2 podría ocurrir en cualquier punto de la fosa de Japón, también frente a Fukushima. Con ese escenario, TEPCO calculó ' + v('prueba_2008_frente') + ' m frente a la planta.'],
          ['prueba_2008_sur', '2008 · EL MISMO CALCULO, AL SUR', 'Con el mismo escenario, el agua alcanzaría ' + v('prueba_2008_sur') + ' m en la parte sur del sitio. Este cálculo no es oficial.']];
        var puestas = ctx.controles('marca').map(function (x) { return x.id; });
        var muro = ctx.controles('muro').map(function (x) { return x.m; }).pop();
        var graf = ctx.el('div'), libreta = ctx.el('div'), botones = ctx.el('div', 'acciones');
        cuerpo.appendChild(graf); cuerpo.appendChild(botones); cuerpo.appendChild(libreta);
        function pintar() {
          graf.innerHTML = ''; graf.appendChild(regla({ marcas: puestas, muro: muro == null ? null : muro }));
          libreta.innerHTML = '';
          PASOS.forEach(function (p) { if (puestas.indexOf(p[0]) >= 0) { var d = ctx.el('div', 'pieza'); d.appendChild(ctx.el('b', null, p[1])); d.appendChild(ctx.el('p', null, p[2])); libreta.appendChild(d); } });
          botones.innerHTML = '';
          var sig = PASOS.filter(function (p) { return puestas.indexOf(p[0]) < 0; })[0];
          if (sig) ctx.boton('PONER: ' + sig[1], function () { puestas.push(sig[0]); ctx.registrar('marca', { id: sig[0] }); pintar(); ctx.anunciar(sig[2]); }, 'sec', botones);
          else paso2();
        }
        var r = ctx.el('div'); cuerpo.appendChild(r);
        function paso2() {
          if (r.childNodes.length) return;
          var l = ctx.el('label', 'campo'); l.appendChild(ctx.el('span', null, 'Mueve tu altura de protección (de 0 a 16 m)'));
          var inp = ctx.el('input'); inp.type = 'range'; inp.min = '0'; inp.max = '16'; inp.step = '0.1'; inp.value = String(muro == null ? v('revision_2009') : muro);
          inp.addEventListener('input', function () { muro = parseFloat(inp.value); graf.innerHTML = ''; graf.appendChild(regla({ marcas: puestas, muro: muro })); });
          inp.addEventListener('change', function () { ctx.registrar('muro', { m: muro }); ctx.anunciar('Tu altura: ' + muro.toFixed(1) + ' metros.'); });
          l.appendChild(inp); r.appendChild(l);
          ctx.reto({ id: 'reto_lo_mas_alto', titulo: '★ RETO 1', dificultad: 1, tipo: 'opcion', dentro: r,
            pregunta: '¿Qué tienen en común las tres estimaciones oficiales (1966, 2002 y 2009)?',
            opciones: ['Salen de lo ya registrado: unas décadas o pocos siglos', 'Todas usan el tsunami del año 869 como referencia',
              'Todas suponen un sismo en cualquier punto de la fosa', 'Todas quedan por encima del terreno de la planta'],
            pista: 'Lee el renglón «Datos» de las tres piezas oficiales y compáralo con el del cálculo de prueba.',
            alResponder: function () { ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        pintar();
        if (hecho(ctx, 'reto_lo_mas_alto')) ctx.listo();
      } },

      { id: 'arena', titulo: 'LO QUE GUARDA LA ARENA', render: function (ctx, cuerpo) {
        ctx.p('Se abre la caja de arena. En la costa al norte de la planta, los geólogos encontraron capas de arena de mar tierra adentro.');
        var caja = ctx.el('div', 'expediente');
        [['LA ARENA', 'Capas que dejó el tsunami de Jogan, del año ' + v('jogan') + ', uno de los mayores del noreste de Japón. Aparecen al norte de la planta; en los sondeos al sur, no.'],
          ['CADA CUANTO', 'Desde 2001, un estudio de esa arena sugiere que tsunamis así se repiten cada ' + v('recurrencia_min') + ' a ' + mil(v('recurrencia_max')) + ' años.'],
          ['2008 · CON LA FUENTE DE JOGAN', 'TEPCO calcula de ' + v('prueba_2008_jogan_min') + ' a ' + v('prueba_2008_jogan_max') + ' m con modelos de ese sismo. La fuente no está bien determinada y pide más estudios.']]
          .forEach(function (p) { var d = ctx.el('div', 'pieza'); d.appendChild(ctx.el('b', null, p[0])); d.appendChild(ctx.el('p', null, p[1])); caja.appendChild(d); });
        cuerpo.appendChild(caja);
        var ventanas = ctx.controles('ventana').map(function (x) { return x.v; });
        var tl = ctx.el('div'), bt = ctx.el('div', 'acciones'); cuerpo.appendChild(tl); cuerpo.appendChild(bt);
        function pintarTL() { tl.innerHTML = ''; tl.appendChild(linea({ registro: ventanas.indexOf('registro') >= 0, futuro: ventanas.indexOf('futuro') >= 0 })); }
        [['registro', 'SOMBREAR LOS DATOS USADOS', 'Los datos sísmicos que se usaron empiezan en 1611: unos 400 años. El año 869 queda fuera.'],
          ['futuro', 'SOMBREAR LOS PROXIMOS 40 AÑOS', 'Los próximos 40 años son una franja muy delgada junto a 1,000 años.']].forEach(function (b) {
          var bot = ctx.boton(b[1], function () { if (ventanas.indexOf(b[0]) < 0) { ventanas.push(b[0]); ctx.registrar('ventana', { v: b[0] }); } bot.disabled = true; pintarTL(); ctx.anunciar(b[2]); }, 'sec', bt);
          bot.disabled = ventanas.indexOf(b[0]) >= 0;
        });
        pintarTL();
        ctx.p('Ventana y evento no tienen la misma escala. Para medir qué tan raro es no ver algo en 400 años, empieza con algo pequeño.', 'nota');

        ctx.h3('UN DADO, MUCHAS TIRADAS');
        ctx.p('Sacar un 6 tiene probabilidad 1/6 en cada tirada, como un tsunami grande que tiene 1/1,000 cada año. Tira el dado y mira cuándo <b>no</b> sale ningún 6.');
        var n = ctx.controles('tirada').length, lab = ctx.el('div', 'pieza'), salida = ctx.el('p'), cadena = ctx.el('p', 'nota');
        salida.setAttribute('role', 'status'); lab.appendChild(cadena); lab.appendChild(salida); cuerpo.appendChild(lab);
        function pintarDado() {
          if (!n) { cadena.textContent = 'Todavía no tiras.'; salida.textContent = ''; return; }
          var f = []; for (var i = 0; i < Math.min(n, 6); i++) f.push('5/6'); if (n > 6) f.push('… (' + n + ' veces)');
          var nada = Math.pow(5 / 6, n);
          cadena.textContent = 'Ningún 6 en ' + n + (n === 1 ? ' tirada: ' : ' tiradas: ') + f.join(' × ') + ' = ' + ctx.fmt(nada * 100, 1) + ' %';
          salida.textContent = 'Al menos un 6 en ' + n + (n === 1 ? ' tirada' : ' tiradas') + ': 100 % − ' + ctx.fmt(nada * 100, 1) + ' % = ' + ctx.fmt((1 - nada) * 100, 1) + ' %';
        }
        var tirar = ctx.boton('+1 TIRADA', function () { if (n >= 12) return; n++; ctx.registrar('tirada', { n: n }); pintarDado(); ctx.anunciar(salida.textContent); if (n >= 12) tirar.disabled = true; }, 'sec');
        tirar.disabled = n >= 12;
        pintarDado();

        ctx.h3('TU CUENTA');
        ctx.p('Ahora con el tsunami: cada año, la probabilidad de que <b>no</b> llegue es 1 − 1/1,000 = 0.999.');
        calcPotencia(ctx, cuerpo);
        var r1 = ctx.el('div'), r2 = ctx.el('div'), nom = ctx.el('div'); cuerpo.appendChild(r1); cuerpo.appendChild(r2); cuerpo.appendChild(nom);
        ctx.reto({ id: 'reto_registro_400', titulo: '★★ RETO 2', dificultad: 2, tipo: 'numero', dentro: r1,
          pregunta: 'Si un tsunami como el de Jogan llega en promedio una vez cada 1,000 años, ¿qué probabilidad hay de que aparezca al menos uno en 400 años de datos?',
          etiqueta: 'Tu respuesta (en %, con un decimal)',
          pista: 'Igual que con el dado: primero la probabilidad de que no llegue en ningún año (0.999 multiplicado 400 veces); después réstala de 1 y pásala a %.',
          alResponder: paso3, alSaltar: paso3 });
        function paso3() {
          if (r2.childNodes.length) return;
          ctx.reto({ id: 'reto_ausencia', titulo: '★★ RETO 3', dificultad: 2, tipo: 'opcion', dentro: r2,
            pregunta: 'En los datos que se usaron (desde 1611) no aparece un tsunami así. ¿Qué dice esa ausencia?',
            opciones: ['Poco: con algo tan raro, lo normal es no verlo en 400 años', 'Que en esa costa no pueden ocurrir tsunamis tan grandes',
              'Que el siguiente tardará por lo menos otros 400 años', 'Que la arena del año 869 debe ser un error de medición'],
            pista: 'Compara tu resultado del reto 2 con la probabilidad de no verlo.',
            alResponder: function () { nombrar(); ctx.listo(); }, alSaltar: function () { ctx.listo(); } });
        }
        function nombrar() {
          if (nom.childNodes.length) return;
          ctx.nombre(['«Una vez cada 1,000 años» es un <b>periodo de retorno</b> (T): el tiempo promedio entre eventos de ese tamaño. Quiere decir 1/T de probabilidad cada año, no un calendario que avisa cuándo toca.',
            'Para la probabilidad de <b>al menos uno en N años</b> hiciste lo del dado: 1 − (1 − 1/T)<sup>N</sup>. Multiplicas lo que no pasa y lo restas de 1.',
            'Los tsunamis como el de 869 son <b>eventos de cola</b>: raros y grandes, casi nunca caben en un registro corto. Diseñar para algo más alto que todo lo registrado es <b>extrapolar</b> fuera de tus datos; quedarte con lo registrado también es una decisión, y supone que el registro alcanza.'],
            null, nom);
        }
        if (hecho(ctx, 'reto_registro_400')) paso3();
        if (ctx.S.retos.reto_ausencia) { nombrar(); ctx.listo(); } else if ((ctx.S.datos._luego || {}).reto_ausencia) ctx.listo();
      } },

      { id: 'asistente', titulo: 'EL ENCARGO AL ASISTENTE', render: function (ctx, cuerpo) {
        ctx.p('Delegas la cuenta para varias ventanas de tiempo. Un buen encargo dice <b>qué quieres, con qué datos, cómo sabrás que está bien y qué no debe hacer</b>.');
        ctx.campo({ id: 'e_que', etiqueta: 'Qué quiero', renglones: 2, max: 300 });
        ctx.campo({ id: 'e_datos', etiqueta: 'Con qué datos', renglones: 2, max: 300 });
        ctx.campo({ id: 'e_bien', etiqueta: 'Cómo sabré que está bien', renglones: 2, max: 300 });
        ctx.campo({ id: 'e_no', etiqueta: 'Qué no debe hacer', renglones: 2, max: 300 });
        var g, res = ctx.el('div');
        ctx.boton('MANDAR EL ENCARGO', function () {
          var d = ctx.datos;
          if (!(d.e_que || '').trim() || !(d.e_bien || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Escribe al menos qué quieres y cómo sabrás que está bien.'; return; }
          var t = 'Qué quiero: ' + d.e_que.trim() + '. Con qué datos: ' + (d.e_datos || '').trim() + '. Cómo sabré que está bien: ' + d.e_bien.trim() + '. Qué no debe hacer: ' + (d.e_no || '').trim();
          ctx.marcarGuardado(g, ctx.responder('encargo', t, 'delegar')); borrador();
        });
        g = ctx.guardado(); cuerpo.appendChild(res);
        function borrador() {
          if (res.childNodes.length) return;
          ctx.aviso('<b>Simulación.</b> El asistente de este caso es una respuesta preparada para la clase, no un modelo en vivo. <b>Puede tener un error.</b> Revisa antes de usarla.', res);
          var pz = ctx.el('div', 'pieza borrador'); pz.appendChild(ctx.el('b', null, 'PROBABILIDAD DE AL MENOS UN TSUNAMI TIPO JOGAN (1 EN 1,000 CADA AÑO)'));
          pz.appendChild(ctx.el('span', 'sello-mini', 'BORRADOR'));
          pz.appendChild(ctx.tabla(['Años', 'Cuenta', 'Probabilidad'], [40, 100, 400, 1000].map(function (a) {
            return [mil(a), mil(a) + ' × 1/1,000', ctx.fmt(a / 10, 0) + ' %'];
          }), { caja: 'Tabla del asistente' }));
          pz.appendChild(ctx.el('p', null, 'Conclusión del asistente: en 1,000 años es seguro que llega uno (100 %); en los próximos 40 años, apenas 4 %. Con un riesgo tan bajo, recomiendo quedarse con la estimación oficial.'));
          res.appendChild(pz);
          res.appendChild(ctx.el('h3', null, 'TU MESA DE VERIFICACION'));
          var lib, f = ctx.el('div', 'acciones'); res.appendChild(f);
          function anotar(a, t) { if (lib.notas.indexOf(t) < 0) ctx.registrar('comprobacion', { accion: a, texto: t }); lib.anotar(t); }
          ctx.boton('PROBAR SU REGLA CON DOS VOLADOS', function () { anotar('volados', 'Con su regla, en 2 volados la probabilidad de al menos un sol sería 1/2 + 1/2 = 100 %. Los 4 resultados igual de probables son sol-sol, sol-águila, águila-sol y águila-águila.'); }, 'sec', f);
          ctx.boton('USAR SU REGLA PARA 2,000 AÑOS', function () { anotar('dosmil', 'Con su regla, en 2,000 años: 2,000 × 1/1,000 = 200 %.'); }, 'sec', f);
          ctx.boton('COMPARAR CON TU CUENTA DE 400 AÑOS', function () { anotar('cuatrocientos', 'La tabla dice 40 % para 400 años. Compárala con lo que calculaste tú en «Lo que guarda la arena».'); }, 'sec', f);
          lib = ctx.libreta(ctx.controles('comprobacion').map(function (x) { return x.texto; }).filter(Boolean), res, 'Todavía no compruebas nada.');
          calcPotencia(ctx, res);
          var verif = ctx.el('div'); verif.hidden = !hecho(ctx, 'reto_error_suma') && !ctx.S.respuestas.verificacion;
          ctx.reto({ id: 'reto_error_suma', titulo: '★★ RETO 4', dificultad: 2, tipo: 'opcion', dentro: res,
            pregunta: '¿Dónde está el error de la tabla del asistente?',
            opciones: ['Suma lo de cada año; debía multiplicar lo de que no llegue', 'Usa 1,000 años cuando la arena sugiere de 800 a 1,100 años',
              'Divide entre 1,000 cuando debía dividir entre los 400 años', 'No tiene ningún error: las cuentas por año están bien'],
            pista: 'Aplica su regla a una ventana muy larga y a dos volados. ¿Puede una probabilidad pasar de 100 %?',
            alResponder: function () { verif.hidden = false; }, alSaltar: function () { verif.hidden = false; } });
          res.appendChild(verif);
          ctx.verificacion({ dentro: verif, texto: 'Escribe qué revisaste para confiar o no en la tabla y qué encontraste. Busca dos comprobaciones distintas.' });
        }
        if (ctx.S.respuestas.encargo) borrador();
      } },

      { id: 'firma', titulo: 'FIRMA TU DECISION', render: function (ctx, cuerpo) {
        FICHA(ctx, cuerpo, true);
        ctx.p('Decide y firma como si fuera 2009. Una decisión firmada dice <b>qué decides, con qué certeza, qué no sabes y qué te haría cambiar</b>. Lo que pasó viene después.');
        var OPC = ['Quedarme con la estimación oficial de 6.1 m', 'Proteger hasta los 10 m del terreno de la planta', 'Proteger por encima de los 15.7 m del cálculo de 2008',
          'Pedir más estudios antes de fijar una altura', 'Otra'];
        var sel = ctx.opciones({ lista: OPC.map(function (o) { return [o, o === 'Otra' ? 'Otra (la escribo abajo)' : o]; }), clave: 'decision', etiqueta: 'Tu decisión' });
        ctx.campo({ id: 'otra', etiqueta: 'Si elegiste otra, ¿cuál?', renglones: 1, max: 160 });
        ctx.campo({ id: 'altura', etiqueta: 'Qué altura protegerías y por qué', renglones: 2, max: 300 });
        ctx.campo({ id: 'aceptable', etiqueta: 'Qué probabilidad en 40 años te parece aceptable para una planta nuclear y por qué', renglones: 2, max: 300 });
        ctx.campo({ id: 'frase', etiqueta: 'Una frase para quien decide', renglones: 2, max: 300 });
        ctx.h3('CERTEZA');
        if (!ctx.datos.certeza) ctx.datos.certeza = 'Media';
        ctx.opciones({ lista: [['Baja', 'Baja'], ['Media', 'Media'], ['Alta', 'Alta']], clave: 'certeza', clase: 'zonas', etiqueta: 'Certeza' });
        ctx.campo({ id: 'nose', etiqueta: 'Lo que no sé', renglones: 2, max: 400 });
        ctx.campo({ id: 'cambiar', etiqueta: 'Qué me haría cambiar de decisión', renglones: 2, max: 400 });
        ctx.campo({ id: 'algo', etiqueta: '¿Necesitas algo más que una cuenta de probabilidad? ¿Qué?', renglones: 2, max: 400 });
        var res = ctx.el('div'), g;
        ctx.boton('FIRMAR MI DECISION', function () {
          var d = ctx.datos, o = sel.valor()[0];
          if (!o || !(d.frase || '').trim()) { g.className = 'guardado mal'; g.textContent = 'Elige una decisión y escribe la frase para quien decide. Nadie firma por ti.'; return; }
          var dec = o === 'Otra' ? 'Otra: ' + (d.otra || '') : o;
          var texto = 'Decido: ' + dec + '. Altura y por qué: ' + (d.altura || '') + '. Probabilidad aceptable en 40 años: ' + (d.aceptable || '') + '. Para quien decide: ' + d.frase.trim() +
            '. Certeza: ' + (d.certeza || 'Media') + '. Lo que no sé: ' + (d.nose || '') + '. Me haría cambiar: ' + (d.cambiar || '') + '. ¿Algo más que una cuenta?: ' + (d.algo || '');
          var ok = ctx.responder('firma', texto, 'firma');
          res.innerHTML = ''; ctx.sello('DECISION FIRMADA', dec + ', con certeza ' + (d.certeza || 'Media').toLowerCase() + '. La firma es tuya, no del asistente.', 'anil', res);
          ctx.marcarGuardado(g, ok); ctx.listo();
        });
        cuerpo.appendChild(res); g = ctx.guardado();
        if (ctx.S.respuestas.firma) { ctx.sello('DECISION FIRMADA', 'Ya firmaste. Si firmas otra vez, cuenta la más reciente.', 'anil', res); ctx.listo(); }
        else ctx.p('La revelación se abre cuando firmes.', 'nota');
      } },

      { id: 'revelacion', titulo: 'LA REVELACION', puerta: function (S) { return !!S.respuestas.firma; }, render: function (ctx, cuerpo) {
        ctx.h3('LO QUE SE DECIDIO Y LO QUE LLEGO');
        cuerpo.appendChild(ctx.lista([
          '2008: TEPCO no toma medidas inmediatas con su cálculo de prueba. Sus razones: no había registro de sismos de magnitud 8 frente a Fukushima, las normas no consideraban una fuente grande ahí y la de Jogan pedía más estudios.',
          '2009: la estimación oficial queda en ' + v('revision_2009') + ' m.',
          '11 de marzo de 2011: terremoto de magnitud ' + v('magnitud_2011').toFixed(1) + '. La ola llega a unos ' + v('ola_2011') + ' m y el agua cubre el terreno de la planta hasta ' + v('inundacion_2011') + ' m, con hasta ' + v('profundidad_max_2011') + ' m de agua sobre el piso.',
          'Tres de los seis reactores sufren daño grave en el núcleo. Unas ' + mil(v('evacuados')) + ' personas son evacuadas de una zona de 20 km.',
          'El terremoto y el tsunami dejaron ' + mil(v('muertes')) + ' muertes confirmadas, que incluyen las relacionadas con el desastre, y ' + mil(v('desaparecidos')) + ' personas desaparecidas (cifras oficiales a marzo de 2023).']));
        var muro = ctx.controles('muro').map(function (x) { return x.m; }).pop();
        cuerpo.appendChild(regla({ marcas: ['diseno_1966', 'jsce_2002', 'revision_2009', 'prueba_2008_frente', 'prueba_2008_sur'], muro: muro == null ? null : muro, ola: true }));
        ctx.p('El cálculo de prueba de 2008, el que no era oficial, se parecía mucho a lo que llegó.', 'nota');
        var fig = ctx.el('figure', 'pieza'); fig.style.margin = '0';
        var img = document.createElement('img'); img.src = 'medios/nucleo-arahama.webp'; img.width = 500; img.height = 1159; img.loading = 'lazy';
        img.alt = 'Núcleo de sedimento vertical: arriba, la capa de arena del tsunami del 11 de marzo de 2011; abajo, con una escala de 3 cm, la capa de arena del tsunami de Jogan del año 869.';
        img.style.width = '100%'; img.style.maxWidth = '160px'; img.style.height = 'auto'; img.style.display = 'block'; img.style.margin = '0 auto';
        fig.appendChild(img);
        var cap = document.createElement('figcaption');
        cap.innerHTML = '<b>Dos tsunamis en la misma arena.</b> Núcleo tomado en 2011 en Arahama, a 1.6 km de la costa: la arena de 869 queda unos 40 cm debajo de la de 2011. <small>Foto: USGS, Pacific Coastal and Marine Science Center · Dominio público</small>';
        fig.appendChild(cap); cuerpo.appendChild(fig);
        ctx.verificado('FUKUSHIMA · VERIFICADO', [
          ['LO QUE DIJERON', 'La comisión de la Dieta de Japón (2012) concluyó que fue un desastre provocado por el ser humano, que pudo y debió preverse. El OIEA (2015) concluyó que se subestimó el peligro de tsunami por usar solo datos históricos de unos cientos de años.'],
          ['DESPUES', 'Con más arena estudiada, un trabajo del AIST (2013) encontró que, en la llanura de Sendai, el tsunami de 869 y el de 2011 inundaron zonas parecidas y habló de intervalos de unos 500 años.'],
          ['LO QUE SE DISCUTE', 'Cada cuánto llegan tsunamis así: con tan pocos eventos, el periodo de retorno tiene mucha incertidumbre. Sobre la radiación, UNSCEAR (2021) no documentó efectos en la salud de los residentes atribuibles directamente a la exposición del accidente.']]);
        var m = /^Decido: (.+?)\. Altura y por qué/.exec(ctx.S.respuestas.firma || '');
        var tu = ctx.el('div', 'tarjeta'); tu.appendChild(ctx.el('h3', null, 'TU APUESTA Y TU FIRMA'));
        tu.appendChild(ctx.el('p', null, 'Tu apuesta: ' + (ctx.S.hip || '(no la anotaste)') + '. Tu firma: ' + (m ? m[1] : '(todavía no firmas)') + (muro == null ? '.' : '. Tu altura en la regla: ' + muro.toFixed(1) + ' m.')));
        tu.appendChild(ctx.el('p', null, 'Con una vez cada 1,000 años, la probabilidad de al menos uno en 40 años es 1 − 0.999^40: unos 4 de cada 100. Poco probable no es imposible, y en una planta nuclear el costo de ese 4 % es enorme.'));
        cuerpo.appendChild(tu);
        ctx.listo();
      } },

      { id: 'cierre', titulo: 'TU PROPIA DECISION', render: function (ctx, cuerpo) {
        ctx.h3('LA MISMA IDEA EN LA TAQUERIA');
        cuerpo.appendChild(ctx.tabla(['En la taquería', 'En Fukushima'], [
          ['Don Juan compra una planta de luz para el apagón más largo de sus 3 años abiertos: 2 horas', 'El diseño usó el tsunami más alto ya medido: Chile, 1960'],
          ['Supón que un apagón de un día entero llega, en promedio, una vez cada 20 años', 'La arena sugería un tsunami grande cada 800 a 1,100 años'],
          ['Su renta es por 10 años: 1 − (19/20)^10, unos 40 de cada 100 de vivir al menos uno', 'Los próximos 40 años: unos 4 de cada 100, en una planta nuclear']]));
        ctx.cierre({ codigo: '3.9', pregunta: 'Piensa en algo que diseñas o decides con lo que ya pasó: un inventario, un presupuesto, un respaldo. ¿<b>Cuántos años mide tu registro</b>? ¿Qué evento raro podría no estar en él y <b>cuánto costaría</b> si llega?',
          etiqueta: 'Mi decisión: qué tan largo es mi registro y qué evento raro podría faltar',
          frase: '¿Funciona fuera de mis datos? Antes de diseñar con el peor caso que ya viste, mide tu registro contra el evento que buscas y calcula la probabilidad de verlo al menos una vez.' });
        ctx.desplegable('Glosario', [
          'Periodo de retorno: el tiempo promedio entre dos eventos de cierto tamaño. «Una vez cada 1,000 años» quiere decir 1 en 1,000 cada año, no que llegue cada 1,000 años exactos.',
          'Al menos uno en N años: 1 − (1 − 1/T)^N. Se multiplica la probabilidad de que no llegue en cada año y se resta de 1. Sumar 1/T por año solo se acerca cuando N es mucho menor que T.',
          'Evento de cola: un evento raro y grande, del extremo de la distribución. Casi nunca aparece en un registro corto.',
          'Extrapolar: estimar más allá de los datos que tienes, como un tsunami más alto que todos los del registro.',
          'O.P.: el nivel de referencia de las alturas de la planta, la marea del puerto de Onahama.']);
        ctx.desplegable('Fuentes', [
          ['https://nap.nationalacademies.org/read/18294/chapter/6', 'National Academies (2014), Lessons Learned from the Fukushima Nuclear Accident…, cap. 3: alturas de diseño, cálculos de 2008, Jogan y 2011.'],
          ['https://www.nationalacademies.org/read/18294/chapter/4', 'National Academies (2014), resumen: reactores dañados y evacuación.'],
          ['https://www-pub.iaea.org/MTCD/Publications/PDF/AdditionalVolumes/P1710/Pub1710-TV2-Web.pdf', 'OIEA (2015), The Fukushima Daiichi Accident, volumen técnico 2: registros históricos y subestimación del peligro.'],
          ['https://www.tepco.co.jp/en/press/corp-com/release/betu11_e/images/111202e13.pdf', 'TEPCO (2011), informe intermedio: estimaciones y alturas de inundación.'],
          ['https://warp.ndl.go.jp/en/waid/12748', 'Comisión Independiente de la Dieta (NAIIC, 2012): su sitio oficial, archivado por la Biblioteca de la Dieta.'],
          ['https://www.slideshare.net/slideshow/naiic-report-hires4/13688768', 'NAIIC (2012), informe en inglés (copia publicada en SlideShare): «un desastre profundamente provocado por el ser humano».'],
          ['https://www.aist.go.jp/pdf/aist_e/synthesiology_e/vol5_no4/vol05_04_p241_p250.pdf', 'Okamura (AIST, 2013), Synthesiology: la arena de 869 y de 2011.'],
          ['https://www.reconstruction.go.jp/english/topics/Progress_to_date/250404_c1_s1.pdf', 'Agencia de Reconstrucción de Japón: muertes y desaparecidos (FDMA, marzo de 2023).'],
          ['https://unis.unvienna.org/unis/en/pressrels/2021/unisous419.html', 'UNSCEAR (2021), comunicado sobre los efectos de la radiación.'],
          ['https://www.usgs.gov/media/images/tsunami-evidence-arahama-ad-869-and-2011', 'USGS: núcleo de arena de Arahama (dominio público).']]);
      } }
    ]
  };
})();
