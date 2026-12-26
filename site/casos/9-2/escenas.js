/* Caso 9.2 · «87 meses» (Boston, 2001) — intro corta de 3 escenas (formato del costo del error).
   Solo la intro: gancho público. La apuesta, los 87 meses, el asistente y la revelación viven en caso.html.
   Hechos verificados (ficha del caso en casos/staging/): el 1 de marzo de 2001, un analista entregó a la SEC
   notas con una tabla de 87 meses de rendimientos de un fondo y del S&P 500 (anexo 137 del informe OIG-509); la tabla
   imprime el total de cada año (fondo de 13.12 a 16.69 %; S&P 500 de -1.54 a 34.11 %, 1993 a 1999); las notas describen
   la estrategia del fondo (30 a 35 acciones del S&P 100 y opciones sobre el índice); la oficina regional de la SEC
   decidió no investigar un día después de recibirla (OIG-509, resumen, p. 8) y la firma operó hasta diciembre de 2008.
   Prueba de spoiler: la intro no nombra el fondo ni a quien lo dirigía ni al analista, no cuenta meses con pérdida, no
   dice cómo se descubrió lo raro ni nombra herramientas (herramientasOcultas). El material es un redibujo de las tres
   primeras filas de la tabla, sin el sello del anexo.
   Caso con víctimas (inversionistas): aviso en la ficha, sin personas afectadas en pantalla, sin humor, sin monedas.
   Dirección de arte: cielo tramado, 5 capas con parallax, faroles con cono escalonado y parpadeo, una persona que camina
   con 6 cuadros, respira y parpadea, ventanas que se encienden, marcadores en marcos de HUD y golpes con anticipación. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var D = { mercado: [7.06, -1.54, 34.11, 20.26, 31.00, 26.67, 19.52], fondo: [14.55, 13.12, 16.68, 15.96, 16.52, 15.83, 16.69] };

  function tramado(id, a, b, nivel) {
    var s = '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + R(0, 0, 4, 4, a);
    for (var k = 0; k < 16; k++) if (BAYER[k] / 16 < nivel) s += R(k % 4, Math.floor(k / 4), 1, 1, b);
    return s + '</pattern>';
  }
  function cielo(pre, y0, y1, a, b) {
    var s = '<defs>', n = 5, h = (y1 - y0) / n;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(-80, y0 + Math.round(i * h), 320, Math.min(Math.ceil(h) + 1, y1 - y0 - Math.round(i * h)), 'url(#' + pre + i + ')');
    return s;
  }
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".5"');
    if (cartucho) s += R(x + 3, y - 4, Math.round(cartucho.length * 3.6) + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }
  /* golpe: anticipación (sube y se encoge), caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
  function golpe(g, el, fin) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.sfx('golpe');
        g.chispas(cx, cy, { n: 10, color: 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir();
        g.espera(100, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* cono de luz: franjas escalonadas que se abren hacia el piso */
  function cono(id, x, y, pasos, piso) {
    var s = '';
    for (var k = 0; k < pasos; k++) s += R(x - 2 * k, y + 5 * k, 6 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.2 - 0.02 * k).toFixed(3) + '"');
    return P.g(id, 0, 0, s + R(x - 2 * pasos - 4, piso, 14 + 4 * pasos, 2, 'var(--tq-luz)', 'opacity=".2"'), 'pointer-events="none"');
  }
  function farol(x, y0, alto) {
    return R(x, y0, 2, alto, 'var(--tq-negro)') + R(x - 3, y0 - 2, 8, 3, 'var(--tq-negro)') + R(x - 2, y0 + 1, 6, 2, 'var(--tq-luz)');
  }
  function parpadeo(g, el) {
    if (g.reducir) return;
    g.cada(110, function () { if (Math.random() < 0.86) return; g.op(el, 0.7); g.espera(110, function () { g.op(el, 1); }); });
  }

  /* ---------- una persona de 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ---------- */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(k, o) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 7, o.oscuro, 'opacity=".9"');                                    // brazo de atrás
    s += R(6 + p[0], 21, 2, 6, 'var(--tq-traje)') + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, 'var(--tq-traje)') + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(4, 10 + b, 8, 12, o.saco) + R(4, 10 + b, 1, 12, o.claro) + R(11, 10 + b, 1, 12, o.oscuro) + R(7, 10 + b, 2, 5, 'var(--tq-blanco)') + R(7, 11 + b, 1, 4, 'var(--tq-salsa)');
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, o.pelo) + R(4, 3 + b, 2, 4, o.pelo);
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, o.saco) + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');              // brazo de enfrente
    s += '<g data-s="1">' + R(11 + a, 13 + b, 6, 5, 'var(--tq-manila)') + R(11 + a, 13 + b, 6, 1, 'var(--tq-manila-clara)') + R(12 + a, 15 + b, 4, 1, 'var(--tq-papel-sombra)') + '</g>';
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function persona(id, x, y, o, extra) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k, o);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    return P.g(id, x, y, sombra + '<g data-id="' + id + '-cuerpo">' + c + '</g>', extra);
  }
  function verCuadro(g, id, k) { g.qa('[data-id="' + id + '-cuerpo"] [data-f]').forEach(function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* caminar de x0 a x1: 3 unidades por cuadro (los pies no patinan); al llegar frena y descansa */
  function caminar(g, id, x0, x1, y, fin) {
    var el = g.q(id), x = x0, dir = x1 > x0 ? 1 : -1;
    if (g.reducir) { g.pos(el, x1, y); verCuadro(g, id, 2); if (fin) fin(); return; }
    var t = g.cada(110, function (n) {
      x += 3 * dir;
      if ((x - x1) * dir >= 0) {
        x = x1; clearInterval(t); g.pos(el, Math.round(x), y); verCuadro(g, id, 5);
        g.espera(140, function () { verCuadro(g, id, 2); reposo(g, id); if (fin) fin(); });
        return;
      }
      g.pos(el, Math.round(x), y); verCuadro(g, id, n % 6); if (n % 3 === 0) g.sfx('paso');
    });
  }
  /* reposo: respira cada ~2 s y parpadea cada 3 a 5 s */
  function reposo(g, id) {
    if (g.reducir) return;
    var cuerpo = g.q(id + '-cuerpo');
    g.cada(2000, function () { g.pos(cuerpo, 0, -1); g.espera(500, function () { g.pos(cuerpo, 0, 0); }); });
    (function parpadear() {
      g.espera(3000 + Math.round(Math.random() * 2000), function () {
        var ojos = g.qa('[data-id="' + id + '-cuerpo"] [data-ojo]');
        ojos.forEach(function (o) { o.setAttribute('opacity', 0); });
        g.espera(120, function () { ojos.forEach(function (o) { o.setAttribute('opacity', 1); }); parpadear(); });
      });
    })();
  }
  var ANALISTA = { saco: 'var(--tq-anil)', claro: 'var(--tq-cielo)', oscuro: 'var(--tq-traje)', pelo: 'var(--tq-cafe-oscuro)' };

  /* ---------- escena 1: Boston de noche, la torre de oficinas y la calle ---------- */
  function torreOficinas(x, base, w, h, color, claro, oscuro, marca) {        // torre de oficinas con pisos de ventanas
    var s = R(x, base - h, w, h, color) + R(x, base - h, 1, h, claro) + R(x + w - 1, base - h, 1, h, oscuro);
    s += R(x - 1, base - h - 2, w + 2, 2, oscuro);
    for (var y = base - h + 3; y < base - 8; y += 5) for (var xx = x + 2; xx < x + w - 3; xx += 4) s += R(xx, y, 2, 3, 'var(--tq-ventana-noche)', marca ? 'data-v="1"' : '');
    return s;
  }
  function ciudad() {
    var s = P.capa(0.25, cielo('c92-e1-c', -16, 62, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [96, 8], [132, 4], [170, 9], [-24, 6], [206, 5], [118, 13]]) + P.luna(24, 9) +
      P.g('nube', 0, 0, R(14, 16, 30, 3, 'var(--tq-morado)') + R(20, 14, 16, 2, 'var(--tq-morado)') + R(110, 20, 26, 2, 'var(--tq-morado)')));
    var lejos = '';                                                    // torres lejanas en un solo tono
    [[-70, 14, 30], [-54, 10, 40], [-42, 16, 24], [-24, 12, 46], [-8, 14, 30], [8, 10, 38], [22, 12, 28], [138, 12, 34], [152, 16, 44], [170, 10, 30], [182, 14, 48], [198, 12, 26]]
      .forEach(function (e) { lejos += R(e[0], 60 - e[2], e[1], e[2] + 4, 'var(--tq-gris)'); });
    lejos += R(-26, 6, 2, 8, 'var(--tq-gris)') + R(186, 4, 2, 8, 'var(--tq-gris)');
    s += P.capa(0.5, lejos);
    var m = '';                                                        // el edificio de oficinas al centro, entre dos torres de ladrillo
    m += torreOficinas(30, 60, 26, 44, 'var(--tq-ladrillo)', 'var(--tq-salsa-clara)', 'var(--tq-ladrillo-oscuro)', false);
    m += torreOficinas(104, 60, 26, 40, 'var(--tq-ladrillo)', 'var(--tq-salsa-clara)', 'var(--tq-ladrillo-oscuro)', false);
    m += torreOficinas(56, 60, 48, 52, 'var(--tq-piedra-oscura)', 'var(--tq-piedra)', 'var(--tq-sombra)', true);
    m += R(74, 48, 12, 12, 'var(--tq-cafe-oscuro)') + R(74, 48, 12, 1, 'var(--tq-piedra)') + R(79, 48, 2, 12, 'var(--tq-sombra)'); // puerta
    m += R(70, 45, 20, 2, 'var(--tq-piedra)');
    s += P.capa(0.8, m + R(-80, 60, 320, 2, 'var(--tq-anil-gris)'));
    var c = R(-80, 62, 320, 30, 'var(--tq-suelo)') + R(-80, 62, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (var x = -76; x < 240; x += 10) c += R(x, 72, 5, 1, 'var(--tq-papel-sombra)', 'opacity=".22"');
    c += farol(30, 36, 27) + cono('cono1', 29, 39, 5, 61) + farol(132, 36, 27) + cono('cono2', 131, 39, 5, 61);
    c += persona('analista', -20, 34, ANALISTA, 'pointer-events="none"');
    s += P.capa(1, c);
    var reja = function (x0, n) { var r = R(x0, 74, n * 6, 1, 'var(--tq-anil-gris)'); for (var j = 0; j <= n; j++) r += R(x0 + j * 6, 74, 1, 18, 'var(--tq-anil-gris)'); return r; };
    s += P.capa(1.35, reja(-30, 6) + reja(152, 6));
    return s;
  }

  /* ---------- escena 2: la oficina de noche y los dos marcadores de siete años ---------- */
  var ESC = 0.6, CERO = 25;                                           // escala fija: -5 a 35 % en 24 unidades
  function barras(pre, x0, y0, valores, color) {
    var s = '';
    valores.forEach(function (v, i) {
      var h = Math.max(1, Math.round(Math.abs(v) * ESC)), x = x0 + 5 + i * 7;
      var y = v >= 0 ? y0 + CERO - h : y0 + CERO + 1;
      s += P.g(pre + i, 0, 0, R(x, y, 5, h, v >= 0 ? color : 'var(--tq-salsa)') + R(x, y, 1, h, 'var(--tq-blanco)', 'opacity=".35"'), 'opacity="0"');
    });
    return s;
  }
  function oficina() {
    var s = P.capa(0.25, cielo('c92-e2-c', -10, 40, 'var(--tq-noche)', 'var(--tq-morado-claro)') + P.estrellas([[20, 30], [60, 26], [128, 32], [170, 28]]));
    var lejos = '';
    for (var x = -60; x < 230; x += 12) lejos += R(x, 22 + (x * 7 % 11), 10, 30, 'var(--tq-gris)') + R(x + 3, 26 + (x * 7 % 11), 2, 2, 'var(--tq-ventana)', 'opacity=".5"');
    s += P.capa(0.5, lejos);
    var m = R(-80, -10, 320, 6, 'var(--tq-pared)') + R(-80, 52, 320, 6, 'var(--tq-pared)');
    for (x = -80; x < 240; x += 40) m += R(x, -4, 4, 56, 'var(--tq-pared)') + R(x, -4, 1, 56, 'var(--tq-crema-suave)', 'opacity=".4"');
    s += P.capa(0.8, m);
    var c = R(-80, 58, 320, 34, 'var(--tq-suelo)') + R(-80, 58, 320, 1, 'var(--tq-papel-sombra)', 'opacity=".4"');
    c += R(48, 66, 64, 4, 'var(--tq-madera)') + R(48, 66, 64, 1, 'var(--tq-madera-clara)') + R(52, 70, 3, 18, 'var(--tq-cafe-oscuro)') + R(105, 70, 3, 18, 'var(--tq-cafe-oscuro)');
    c += R(60, 63, 18, 3, 'var(--tq-papel)') + R(62, 62, 14, 1, 'var(--tq-blanco)') + R(80, 62, 12, 4, 'var(--tq-manila)');
    c += R(98, 50, 2, 16, 'var(--tq-negro)') + R(94, 48, 10, 3, 'var(--tq-comal)') + cono('cono3', 96, 51, 3, 65);
    c += persona('analista2', 2, 30, ANALISTA, 'pointer-events="none"');
    /* los dos marcadores, arriba: siete años de cada serie, en la misma escala */
    c += P.hot('panM', 'Tocar el marcador del mercado: siete años completos', 20, 0, 64, 42, P.g('panM-frente', 0, 0, marco(22, 6, 60, 32, 'MERCADO')));
    c += P.hot('panF', 'Tocar el marcador del fondo: siete años completos', 86, 0, 64, 42, P.g('panF-frente', 0, 0, marco(88, 6, 60, 32, 'FONDO')));
    c += R(24, 6 + CERO, 56, 1, 'var(--tq-crema)', 'opacity=".55" pointer-events="none"') + R(90, 6 + CERO, 56, 1, 'var(--tq-crema)', 'opacity=".55" pointer-events="none"');
    c += '<g pointer-events="none">' + barras('bm', 22, 6, D.mercado, 'var(--tq-comal)') + barras('bf', 88, 6, D.fondo, 'var(--tq-anil)') + '</g>';
    c += P.g('hudM', 0, 0, T(52, 36.4, 'DE -1.5 A 34', 3.8, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    c += P.g('hudF', 0, 0, T(118, 36.4, 'DE 13 A 17', 3.8, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    c += P.g('flecha', 0, 0, P.flecha(52, 44, true)) + P.g('flecha2', 0, 0, P.flecha(118, 44, true));
    s += P.capa(1, c);
    var planta = function (x0) { return R(x0, 74, 10, 18, 'var(--tq-cafe)') + R(x0, 74, 10, 1, 'var(--tq-madera-clara)') + R(x0 + 2, 60, 2, 14, 'var(--tq-anil-gris)') + R(x0 + 6, 62, 2, 12, 'var(--tq-anil-gris)') + R(x0 - 2, 58, 6, 3, 'var(--tq-anil-gris)') + R(x0 + 5, 60, 6, 3, 'var(--tq-anil-gris)'); };
    s += P.capa(1.35, planta(-4) + planta(154));
    return s;
  }
  function crecer(g, pre, n, fin) {
    var k = 0;
    if (g.reducir) { for (k = 0; k < n; k++) g.op(g.q(pre + k), 1); if (fin) fin(); return; }
    (function uno() {
      if (k >= n) { if (fin) fin(); return; }
      var el = g.q(pre + k); k++;
      g.pop(el, 160); g.op(el, 1); g.sfx('tic');
      g.espera(130, uno);
    })();
  }

  window.CASO = {
    id: '9.2',
    transiciones: { 1: 'mosaico', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: '87 MESES',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~20 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'Este caso trata de miles de personas reales que perdieron su dinero. No mostramos a ninguna de ellas.',
    despues: ['Abres el expediente aquí mismo, en esta misma página.', 'Apuestas qué revisarías antes de ver los 87 meses.', 'Firmas qué hace la oficina con el fondo antes de saber qué pasó.'],
    fuentes: [
      { t: 'Notas para una reunión con la SEC y tabla de rendimientos mensuales, enero de 1993 a marzo de 2000 (enviadas el 1 de marzo de 2001; publicadas por la SEC en 2009, anexo 137 del informe OIG-509)', u: 'https://sec.gov/news/studies/2009/oig-509/exhibit-0137.pdf',
        n: 'Las primeras filas de la primera escena, los 87 meses, la estrategia que decía seguir el fondo y los totales de cada año de la segunda escena.' },
      { t: 'Oficina del Inspector General de la SEC (2009). Informe OIG-509, resumen ejecutivo', u: 'https://SEC.gov/files/oig-509-exec-summary.pdf',
        n: 'Que la tabla llegó a la SEC en 2001 y que se decidió no investigar (p. 8); hasta cuándo siguió el fondo (p. 1).' }
    ],
    escenas: [
      { alt: 'Boston de noche. Entre dos torres de ladrillo, un edificio de oficinas de piedra con muchas ventanas. Una persona de saco azul camina por la calle con una carpeta hacia la puerta, entre dos faroles, y las ventanas del edificio se encienden.',
        camara: { x: 0, y: 0, w: 160 },
        arte: ciudad,
        montar: function (g) {
          var nube = g.q('nube');
          parpadeo(g, g.q('cono1')); parpadeo(g, g.q('cono2'));
          if (!g.reducir) g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
        },
        lineas: [
          { t: 'Boston, 2001. Una oficina de la SEC, que vigila la bolsa de EE. UU.', al: function (g) { g.portada('2001', 'BOSTON', function () { g.archivo('tabla-mensual-2001', { lado: 'centro' }); }); } },
          { t: 'Un analista le entrega una tabla: 87 meses de un fondo de inversión.', al: function (g) { g.sfx('pop'); } },
          { t: 'El fondo dice comprar acciones grandes y cubrirlas con opciones.', al: function (g) {
            g.quitarArchivo();
            g.camara(24, 8, 112, 2600, g.E.sua);
            g.qa('[data-v]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 150 + i * 25, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'analista', -20, 70, 34, function () { g.qa('[data-id="analista-cuerpo"] [data-s]').forEach(function (x) { x.setAttribute('opacity', 0); }); g.sfx('puerta'); });
          } }
        ] },
      { alt: 'Una oficina de noche, con una ventana a la ciudad, un escritorio con papeles y una lámpara, y una persona de saco azul de pie. Arriba hay dos marcadores con la misma escala: al tocar el del mercado, siete barras de 1993 a 1999 suben y bajan mucho, una por debajo de cero, de -1.5 a 34 de cada 100; al tocar el del fondo, siete barras casi iguales, de 13 a 17.',
        interactiva: true,
        camara: { x: 0, y: 4, w: 144 },
        arte: oficina,
        montar: function (g) {
          var visto = {};
          parpadeo(g, g.q('cono3'));
          reposo(g, 'analista2');
          g.camara(0, 0, 160, 1800, g.E.sua);
          var DATO = {
            panM: function () {
              crecer(g, 'bm', 7, function () { golpe(g, g.q('hudM')); });
              return 'Mercado: cada año, entre -1.5 y 34 de cada 100.';
            },
            panF: function () {
              crecer(g, 'bf', 7, function () { golpe(g, g.q('hudF')); });
              return 'Fondo: cada año, entre 13 y 17 de cada 100.';
            }
          };
          g.enTocar(function (id) {
            if (!DATO[id] || visto[id]) return; visto[id] = true;
            g.op(g.q(id === 'panM' ? 'flecha' : 'flecha2'), 0);
            g.mover(g.q(id + '-frente'), 0, 1, 200, g.E.sal);
            var dicho = DATO[id]();
            if (visto.panM && visto.panF) { g.decir(dicho + ' En 1994 el mercado cerró abajo; el fondo, 13 arriba.'); g.listo(); }
            else g.decir(dicho + ' Falta el otro marcador.');
          });
        },
        lineas: [
          { t: 'Siete años completos de la tabla, de 1993 a 1999.', al: function () {} },
          { t: 'Cuánto ganó el fondo cada año, y cuánto el mercado de la bolsa.', al: function (g) { g.sfx('pop'); } },
          { t: 'Toca los dos marcadores.', al: function () {} }
        ] },
      C.final({
        codigo: '9.2',
        lineas: ['La SEC recibió la tabla y decidió no investigar.', 'El fondo siguió abierto casi ocho años más.', '¿Cómo comprobarías si esos números pueden ser reales?']
      })
    ]
  };
})();
