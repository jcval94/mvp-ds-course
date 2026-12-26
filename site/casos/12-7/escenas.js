/* Caso 12.7 · «Las citas del escrito» (temario: Los precedentes inventados del caso Avianca, Nueva York, 2023) — intro
   corta de 3 escenas (formato del costo del error). Solo la intro: gancho público. La apuesta, el registro, el asistente y
   la revelación viven en caso.html.
   Hechos verificados (casos/staging/avianca-precedentes-2023.json): expediente 1:22-cv-01461 (PKC), Tribunal de Distrito
   de EE. UU. para el Distrito Sur de Nueva York; un pasajero demandó a una aerolínea porque un carrito de servicio de metal
   le golpeó la rodilla izquierda (ECF 55); el 1 de marzo de 2023 sus abogados presentaron un escrito de oposición con
   citas de resoluciones (ECF 54, párr. 5); el 15 de marzo la aerolínea respondió que no pudo localizar la mayor parte y
   listó siete (párr. 7); el 22 de junio de 2023 hubo una multa y cartas obligatorias a jueces (conclusión de ECF 54).
   Prueba de spoiler: la intro no nombra a las partes, no dice que las resoluciones no existan ni de dónde salieron, no
   nombra herramientas (herramientasOcultas) ni el desenlace de la demanda. El encabezado redibujado oculta partes,
   título y texto. Las fuentes listadas no cuentan el desenlace en su título.
   Sin víctimas: no lleva aviso de contenido. Dirección de arte: cielo tramado de noche, 5 capas con parallax, transeúntes
   de 6 cuadros con sombra y reposo, farol con cono escalonado, torre del juzgado con ventanas que se encienden, despacho
   con lámpara y penumbra, reloj y lluvia en la ventana, cifras en marcos de HUD con odómetro y golpe con anticipación. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* tramado ordenado 4 x 4 entre dos tonos: un <pattern> por nivel, un nodo por franja */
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
  /* golpe con anticipación, caída, aplastar y estirar, polvo, sacudida y rebote (sonido opcional, sin destello) */
  function golpe(g, el, fin) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.chispas(cx, cy, { n: 10, color: 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir(); g.sfx('golpe');
        g.espera(100, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* luz de la lámpara: velo de penumbra con un hueco escalonado que parpadea a pasos */
  function velo(pre) {
    var hueco = P.disco(0, 0, 34, 'var(--tq-gris)') + P.disco(0, 0, 25, 'var(--tq-pared)') + P.disco(0, 0, 17, 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".55" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }

  /* ---------- una persona de 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ----------
     ropa: { t: torso, c: luz, o: sombra, p: pantalón, largo: cabello largo }. Hombres en anil, mujeres en comal. */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  var ANIL = { t: 'var(--tq-anil)', c: 'var(--tq-cielo)', o: 'var(--tq-anil-gris)', p: 'var(--tq-traje)' };
  var COMAL = { t: 'var(--tq-comal)', c: 'var(--tq-comal-claro)', o: 'var(--tq-naranja)', p: 'var(--tq-traje)', largo: true };
  function cuadro(k, ropa) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 6, ropa.o, 'opacity=".85"');                                        // brazo de atrás
    s += R(6 + p[0], 21, 2, 6, ropa.p) + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, ropa.p) + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(4, 10 + b, 8, 12, ropa.t) + R(4, 10 + b, 1, 12, ropa.c) + R(11, 10 + b, 1, 12, ropa.o);  // torso con luz y sombra
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, 'var(--tq-cafe-oscuro)');
    s += ropa.largo ? R(4, 3 + b, 2, 8, 'var(--tq-cafe-oscuro)') : R(4, 3 + b, 1, 3, 'var(--tq-cafe-oscuro)');
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, ropa.t) + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');              // brazo de enfrente
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function persona(id, x, y, ropa, extra, espejo) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k, ropa);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    var cuerpo = '<g data-id="' + id + '-cuerpo">' + c + '</g>';
    if (espejo) cuerpo = '<g transform="translate(16 0) scale(-1 1)">' + cuerpo + '</g>';
    return P.g(id, x, y, sombra + cuerpo, extra);
  }
  function verCuadro(g, id, k) { g.qa('[data-id="' + id + '-cuerpo"] [data-f]').forEach(function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* caminar de x0 a x1: 3 unidades por cuadro, los pies no patinan; al llegar, frena y descansa */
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

  /* ---------- escena 1: el juzgado federal de noche, en una calle del sur de Manhattan ---------- */
  function juzgado() {
    var s = P.capa(0.25, cielo('c127-e1-c', -16, 56, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [94, 7], [132, 4], [170, 9], [-24, 6], [206, 5], [116, 12]]) +
      P.g('nube', 0, 0, R(16, 12, 28, 3, 'var(--tq-morado)') + R(22, 10, 14, 2, 'var(--tq-morado)') + R(124, 15, 24, 2, 'var(--tq-morado)')));
    var lejos = '';                                                         // rascacielos lejanos en un solo tono
    [[-70, 16, 30], [-52, 10, 40], [-40, 18, 22], [-20, 12, 34], [-6, 16, 26], [12, 10, 44], [24, 14, 20], [116, 12, 38],
      [130, 16, 24], [148, 10, 46], [160, 18, 30], [182, 12, 36], [198, 16, 22]]
      .forEach(function (e) { lejos += R(e[0], 50 - e[2], e[1], e[2] + 6, 'var(--tq-gris)'); });
    lejos += R(18, -2, 2, 8, 'var(--tq-gris)') + R(154, -4, 2, 10, 'var(--tq-gris)');                    // antenas
    s += P.capa(0.5, lejos);
    var m = '';                                                             // la torre del juzgado y su base de piedra
    m += R(54, -14, 52, 60, 'var(--tq-piedra-oscura)') + R(54, -14, 52, 1, 'var(--tq-piedra)') + R(54, -14, 1, 60, 'var(--tq-piedra)') + R(105, -14, 1, 60, 'var(--tq-sombra)');
    for (var y = -10; y < 40; y += 5) for (var x = 58; x < 102; x += 5) m += R(x, y, 3, 3, 'var(--tq-ventana-noche)', 'data-v="1"');
    m += R(38, 34, 84, 24, 'var(--tq-piedra)') + R(38, 34, 84, 1, 'var(--tq-arena)') + R(121, 34, 1, 24, 'var(--tq-sombra)');
    for (x = 42; x < 120; x += 8) m += R(x, 38, 3, 20, 'var(--tq-piedra-oscura)');                       // pilares
    m += R(66, 44, 28, 14, 'var(--tq-sombra)') + R(68, 46, 24, 12, 'var(--tq-noche)');
    m += P.g('puertaLuz', 0, 0, R(68, 46, 24, 12, 'var(--tq-luz)', 'opacity=".55"') + R(74, 46, 1, 12, 'var(--tq-oro)') + R(85, 46, 1, 12, 'var(--tq-oro)'), 'opacity="0"');
    m += R(-2, 30, 30, 28, 'var(--tq-ladrillo)') + R(-2, 30, 30, 1, 'var(--tq-salsa-clara)') + R(27, 30, 1, 28, 'var(--tq-ladrillo-oscuro)');
    m += R(132, 26, 34, 32, 'var(--tq-ladrillo)') + R(132, 26, 34, 1, 'var(--tq-salsa-clara)') + R(132, 26, 1, 32, 'var(--tq-ladrillo-oscuro)');
    [[3, 36], [12, 36], [3, 46], [12, 46], [20, 46], [137, 32], [146, 32], [155, 32], [137, 44], [146, 44], [155, 44]]
      .forEach(function (v) { m += R(v[0], v[1], 5, 5, 'var(--tq-ventana-noche)', 'data-c="1"'); });
    s += P.capa(0.8, m + R(-80, 56, 320, 3, 'var(--tq-anil-gris)'));
    var c = R(-80, 59, 320, 4, 'var(--tq-piedra)') + R(-80, 59, 320, 1, 'var(--tq-arena)') + R(-80, 63, 320, 3, 'var(--tq-piedra-oscura)');
    for (x = -76; x < 240; x += 12) c += R(x, 59, 1, 4, 'var(--tq-piedra-oscura)');
    c += R(-80, 66, 320, 26, 'var(--tq-suelo)') + R(-80, 66, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (x = -70; x < 240; x += 16) c += R(x, 78, 8, 1, 'var(--tq-papel-sombra)', 'opacity=".3"');
    c += R(116, 24, 2, 39, 'var(--tq-negro)') + R(113, 22, 8, 3, 'var(--tq-negro)') + R(114, 25, 6, 2, 'var(--tq-luz)');     // farol
    var cono = '';
    for (var k = 0; k < 7; k++) cono += R(113 - 2 * k, 27 + 5 * k, 8 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.2 - 0.02 * k).toFixed(3) + '"');
    c += P.g('cono', 0, 0, cono + R(100, 62, 34, 2, 'var(--tq-luz)', 'opacity=".2"'), 'pointer-events="none"');
    c += R(118, 63, 9, 1, 'var(--tq-negro)', 'opacity=".45"');
    c += persona('pasoA', -20, 35, ANIL) + persona('pasoB', 172, 37, COMAL, '', true);
    s += P.capa(1, c);
    var reja = function (x0, n) { var r = R(x0, 72, n * 4, 1, 'var(--tq-anil-gris)') + R(x0, 84, n * 4, 1, 'var(--tq-anil-gris)'); for (var j = 0; j < n; j++) r += R(x0 + j * 4, 69, 1, 23, 'var(--tq-anil-gris)') + R(x0 + j * 4, 68, 1, 1, 'var(--tq-gris)'); return r; };
    s += P.capa(1.35, reja(-74, 13) + reja(180, 14));
    return s;
  }

  /* ---------- escena 2: el despacho del juzgado, de noche ---------- */
  function despacho() {
    var s = P.capa(0.4, R(-60, -10, 280, 76, 'var(--tq-pared)'));
    var f = '', tonos = ['var(--tq-salsa)', 'var(--tq-anil-gris)', 'var(--tq-cafe)', 'var(--tq-morado)', 'var(--tq-ladrillo-oscuro)'];
    [[-40, 14], [124, 14], [124, 32], [-40, 32]].forEach(function (a, ai) {       // libreros con tomos encuadernados
      f += R(a[0], a[1] + 8, 40, 2, 'var(--tq-madera)') + R(a[0], a[1] + 8, 40, 1, 'var(--tq-madera-clara)');
      for (var i = 0; i < 9; i++) { var h = 6 + ((i + ai) % 3); f += R(a[0] + 2 + i * 4, a[1] + 8 - h, 3, h, tonos[(i + ai) % 5]) + R(a[0] + 2 + i * 4, a[1] + 9 - h, 3, 1, 'var(--tq-oro)', 'opacity=".7"'); }
    });
    f += R(14, 4, 30, 22, 'var(--tq-madera)') + R(16, 6, 26, 18, 'var(--tq-noche)') + R(28, 6, 1, 18, 'var(--tq-madera)') + R(16, 14, 26, 1, 'var(--tq-madera)');
    f += P.g('lluvia', 0, 0, [[18, 7], [24, 11], [33, 8], [38, 12], [21, 17], [35, 18], [30, 21]].map(function (l) { return R(l[0], l[1], 1, 2, 'var(--tq-vidrio)', 'opacity=".7"'); }).join(''));
    f += P.disco(130, 6, 5, 'var(--tq-crema)') + P.disco(130, 6, 4, 'var(--tq-papel)') + R(130, 3, 1, 3, 'var(--tq-tinta)') + P.g('aguja', 130, 6, R(0, 0, 3, 1, 'var(--tq-salsa)'));   // reloj
    s += P.capa(0.6, f);
    var m = '';
    var hojas = '';
    for (var j = 0; j < 4; j++) hojas += R(18 + j, 48 - j, 22, 14, j % 2 ? 'var(--tq-papel-sombra)' : 'var(--tq-papel)');
    for (j = 0; j < 4; j++) hojas += R(24, 49 + j * 3, j === 1 ? 10 : 14, 1, 'var(--tq-tinta)', 'opacity=".55"');
    m += P.hot('panA', 'Tocar el escrito: lo que dice el escrito', 12, 40, 36, 24, P.g('escrito', 0, 0, hojas));
    m += P.hot('panB', 'Tocar la carta de la aerolínea: lo que responde la aerolínea', 108, 40, 36, 24,
      P.g('carta', 0, 0, R(114, 46, 24, 14, 'var(--tq-manila)') + R(114, 46, 24, 1, 'var(--tq-manila-clara)') + R(137, 46, 1, 14, 'var(--tq-cafe)') +
        R(117, 49, 12, 1, 'var(--tq-tinta)', 'opacity=".5"') + R(117, 52, 16, 1, 'var(--tq-tinta)', 'opacity=".5"') + R(117, 55, 9, 1, 'var(--tq-tinta)', 'opacity=".5"')));
    m += P.g('hudA', 0, 0, marco(6, 8, 70, 28, 'EL ESCRITO') + T(41, 17, 'UNA CITA', 3.6, 'var(--tq-crema)') +
      T(42, 29, '925 F.3D 1339', 4.4, 'var(--tq-sombra)', 'middle') + T(41, 28, '925 F.3D 1339', 4.4, 'var(--tq-comal)', 'middle'), 'opacity="0" pointer-events="none"');
    m += P.g('hudB', 0, 0, marco(84, 8, 70, 28, 'LA AEROLINEA') + T(119, 17, 'NO LOCALIZADAS', 3.6, 'var(--tq-crema)') +
      T(120, 29, '0', 8, 'var(--tq-sombra)', 'middle', 'data-id="numB2"') + T(119, 28, '0', 8, 'var(--tq-anil)', 'middle', 'data-id="numB"'), 'opacity="0" pointer-events="none"');
    m += P.g('flecha', 0, 0, P.flecha(30, 38, false)) + P.g('flecha2', 0, 0, P.flecha(126, 38, false));
    m += persona('resp', 66, 34, ANIL, 'pointer-events="none"');
    m += R(-60, 62, 280, 34, 'var(--tq-madera)') + R(-60, 62, 280, 1, 'var(--tq-madera-clara)');                         // el escritorio
    for (var y = 66; y < 92; y += 5) m += R(-60, y, 280, 1, 'var(--tq-cafe)', 'opacity=".6"');
    m += R(88, 58, 12, 4, 'var(--tq-salsa)') + R(88, 58, 12, 1, 'var(--tq-salsa-clara)') + R(90, 56, 8, 2, 'var(--tq-anil-gris)');   // tomos sobre la mesa
    m += R(79, -10, 1, 12, 'var(--tq-negro)') + R(76, 2, 7, 3, 'var(--tq-oro)') + R(77, 5, 5, 1, 'var(--tq-luz)');         // la lámpara
    s += P.capa(1, m + velo('c127-e2-m'));
    s += P.capa(1.3, R(166, -10, 20, 106, 'var(--tq-madera)') + R(166, -10, 2, 106, 'var(--tq-madera-clara)') + R(-30, -10, 18, 106, 'var(--tq-madera)') + R(-14, -10, 2, 106, 'var(--tq-cafe-oscuro)'));
    return s;
  }

  window.CASO = {
    id: '12.7',
    transiciones: { 1: 'mosaico', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LAS CITAS DEL ESCRITO',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas qué harías antes de buscar las citas.', 'Firmas qué recomiendas hacer con las citas del escrito.'],
    fuentes: [
      { t: 'Tribunal de Distrito de EE. UU., Distrito Sur de Nueva York (22 de junio de 2023). Expediente 1:22-cv-01461 (PKC), documento 55', u: 'https://law.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/55/',
        n: 'El vuelo, la rodilla y el carrito de servicio.' },
      { t: 'Tribunal de Distrito de EE. UU., Distrito Sur de Nueva York (22 de junio de 2023). Expediente 1:22-cv-01461 (PKC), documento 54', u: 'https://law.justia.com/cases/federal/district-courts/new-york/nysdce/1:2022cv01461/575368/54',
        n: 'El escrito del 1 de marzo de 2023, la respuesta de la aerolínea del 15 de marzo, la multa y las cartas.' }
    ],
    escenas: [
      { alt: 'Una calle del sur de Manhattan de noche, con rascacielos lejanos. Al centro, la torre de piedra de un juzgado federal con una base de pilares y una entrada iluminada; a los lados, edificios de ladrillo y un farol encendido. Un hombre y una mujer cruzan la calle y las ventanas de la torre se van encendiendo.',
        camara: { x: 0, y: 0, w: 160 },
        arte: juzgado,
        montar: function (g) {
          var nube = g.q('nube'), cono = g.q('cono');
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(110, function () { if (Math.random() < 0.85) return; g.op(cono, 0.7); g.espera(110, function () { g.op(cono, 1); }); });
          }
          g.qa('[data-c]').forEach(function (v, i) { if (i % 3 !== 1) g.espera(g.reducir ? 0 : 500 + i * 140, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
        },
        lineas: [
          { t: 'Nueva York, marzo de 2023. Un juzgado federal recibe un escrito.', al: function (g) { g.portada('2023', 'NUEVA YORK', function () { g.archivo('encabezado-expediente-2023', { lado: 'centro' }); }); } },
          { t: 'Un pasajero demanda a una aerolínea: un carrito le golpeó la rodilla.', al: function (g) {
            g.quitarArchivo();
            g.camara(16, 6, 128, 2600, g.E.sua);
            g.qa('[data-v]').forEach(function (v, i) { if (i % 4 !== 2) g.espera(g.reducir ? 0 : 200 + i * 30, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'pasoA', -20, 44, 35);
            caminar(g, 'pasoB', 172, 104, 37);
          } },
          { t: 'Para que siga, sus abogados citan resoluciones de otros tribunales.', al: function (g) {
            g.aparecer(g.q('puertaLuz'), 900);
            g.camara(40, 20, 80, 2400, g.E.sua);
          } }
        ] },
      { alt: 'El despacho de un juzgado, de noche: libreros con tomos encuadernados, una ventana con lluvia, un reloj y una lámpara sobre el escritorio. Detrás del escritorio trabaja una persona. Sobre el escritorio están el escrito y una carta de la aerolínea. Al tocar cada uno aparece un marcador: el escrito muestra una cita con tomo y página, 925 F.3d 1339; la aerolínea, siete resoluciones que no pudo localizar.',
        interactiva: true,
        camara: { x: 8, y: 0, w: 144 },
        arte: despacho,
        montar: function (g) {
          var esc = g.q('c127-e2-m-esc'), hueco = g.q('c127-e2-m-hueco'), visto = {}, aguja = g.q('aguja'), lluvia = g.q('lluvia');
          g.pos(hueco, 80, 34); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4); reposo(g, 'resp');
          if (!g.reducir) {
            g.cada(1000, function (n) { aguja.setAttribute('transform', 'translate(130 6) rotate(' + ((n * 30) % 360) + ')'); });
            g.cada(120, function (n) { g.pos(lluvia, 0, n % 3); });
          }
          var DATO = { panA: ['hudA', null, 0, 'flecha', 'El escrito: cada cita trae nombre, tomo, página, tribunal y año.'],
            panB: ['hudB', ['numB', 'numB2'], 7, 'flecha2', 'La aerolínea: no pudo localizar siete de esas resoluciones.'] };
          g.enTocar(function (id) {
            var d = DATO[id]; if (!d || visto[id]) return; visto[id] = true;
            g.op(g.q(d[3]), 0);
            golpe(g, g.q(d[0]), function () { if (d[1]) d[1].forEach(function (n) { g.contar(g.q(n), 0, d[2], g.reducir ? 0 : 900, String, g.E.sal); }); });
            if (visto.panA && visto.panB) { g.decir(d[4] + ' Las dos hablan de las mismas citas.'); g.camara(0, 0, 160, 1200, g.E.sua); g.listo(); }
            else g.decir(d[4] + ' Falta la otra parte.');
          });
        },
        lineas: [
          { t: 'Marzo de 2023. El escrito llega al juzgado con sus citas.', al: function () {} },
          { t: 'Toca el escrito y la respuesta de la aerolínea.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '12.7',
        lineas: ['Quien firma un escrito responde por cada cita que trae.', 'Meses después hubo una multa y cartas obligatorias a otros jueces.', '¿Cómo comprobarías esas citas sin creerle a ninguna de las dos partes?']
      })
    ]
  };
})();
