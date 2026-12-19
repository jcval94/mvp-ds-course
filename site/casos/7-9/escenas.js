/* Caso 7.9 (E23 del temario, id provisional) · «La lista de ayuda extra» (Estados Unidos, estudio de 2019) — intro corta
   de 3 escenas (formato del costo del error). Solo la intro: gancho público. La apuesta, la gráfica, la lista del programa,
   el asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/algoritmo-salud-obermeyer-2019.json): Obermeyer, Powers, Vogeli y Mullainathan,
   «Dissecting racial bias in an algorithm used to manage the health of populations», Science 366:447-453, 25 oct 2019
   (encabezado redibujado como cita breve). Un hospital académico grande, pacientes de atención primaria de 2013 a 2015;
   el puntaje elige quién entra a un programa de atención para pacientes de alto riesgo y los del percentil 97 o más entran
   solos. En el percentil 97, los pacientes negros tenían en promedio 4.8 enfermedades crónicas y los blancos 3.8. Según
   estimaciones de la industria que cita el artículo, algoritmos así se aplican a unos 200 millones de personas al año en
   Estados Unidos. El artículo calcula que, sin el sesgo, entrarían muchos más pacientes negros a la lista.
   Prueba de spoiler: la intro no dice qué predice el puntaje ni por qué no cuadran los expedientes, y no nombra
   herramientas (herramientasOcultas). El encabezado del artículo dice «sesgo racial», que el aviso de contenido ya dice;
   no dice de dónde sale.
   Caso con daño a pacientes por raza: aviso en la ficha, sin humor, sin pacientes en pantalla (solo edificios, una
   coordinadora del programa y expedientes).
   Dirección de arte: cielo tramado al anochecer, 5 capas con parallax, farol con cono escalonado, una coordinadora que
   camina con 6 cuadros, respira y parpadea, expedientes que avanzan hacia la puerta del programa, oficina con foco y
   penumbra, cifras en marcos de HUD y golpes con anticipación. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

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
  /* luz del foco: velo de penumbra con un hueco escalonado que parpadea a pasos */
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
  function decimal(v) { return (v / 10).toFixed(1); }   /* g.contar cuenta enteros: décimas */

  /* ---------- la coordinadora del programa: 16 x 28 unidades, mira a la derecha, 6 cuadros de caminar ---------- */
  var PIERNAS = [[-2, 2], [-1, 1], [0, 0], [2, -2], [1, -1], [0, 0]], BOTE = [0, -1, 0, 0, -1, 0], BRAZO = [1, 1, 0, -1, -1, 0];
  function cuadro(k) {
    var p = PIERNAS[k], b = BOTE[k], a = BRAZO[k], s = '';
    s += R(4 - a, 11 + b, 2, 6, 'var(--tq-comal)', 'opacity=".85"');                                     // brazo de atrás
    s += R(6 + p[0], 21, 2, 6, 'var(--tq-traje)') + R(6 + p[0], 27, 3, 1, 'var(--tq-tinta)');
    s += R(8 + p[1], 21, 2, 6, 'var(--tq-traje)') + R(8 + p[1], 27, 3, 1, 'var(--tq-tinta)');
    s += R(4, 10 + b, 8, 12, 'var(--tq-comal)') + R(4, 10 + b, 1, 12, 'var(--tq-comal-claro)') + R(11, 10 + b, 1, 12, 'var(--tq-naranja)');   // blusa en comal
    s += R(6, 10 + b, 4, 2, 'var(--tq-crema)');                                                                  // cuello
    s += R(5, 2 + b, 6, 7, 'var(--tq-piel)') + R(4, 1 + b, 8, 3, 'var(--tq-cafe-oscuro)') + R(4, 3 + b, 2, 7, 'var(--tq-cafe-oscuro)');
    s += R(9, 5 + b, 1, 1, 'var(--tq-tinta)', 'data-ojo="1"');
    s += R(10 + a, 11 + b, 2, 6, 'var(--tq-comal)') + R(10 + a, 17 + b, 2, 1, 'var(--tq-piel)');                 // brazo de enfrente
    s += R(11 + a, 13 + b, 5, 6, 'var(--tq-madera)') + R(12 + a, 14 + b, 3, 4, 'var(--tq-papel)') + R(12 + a, 15 + b, 2, 1, 'var(--tq-papel-sombra)'); // tabla con hojas
    return '<g data-f="' + k + '"' + (k === 2 ? '' : ' visibility="hidden"') + '>' + s + '</g>';
  }
  function coordinadora(id, x, y, extra) {
    var c = '';
    for (var k = 0; k < 6; k++) c += cuadro(k);
    var sombra = R(3, 28, 10, 1, 'var(--tq-negro)', 'opacity=".35"') + R(5, 29, 6, 1, 'var(--tq-negro)', 'opacity=".2"');
    return P.g(id, x, y, sombra + '<g data-id="' + id + '-cuerpo">' + c + '</g>', extra);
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

  /* ---------- escena 1: el hospital al anochecer y la puerta del programa ---------- */
  /* Expedientes con su puntaje (percentil). Los de 97 o más entran solos por la puerta del programa; los demás se quedan. */
  var FILA = [41, 97, 63, 99, 88, 98];
  function expediente(i, pct) {
    var c = pct >= 97 ? 'var(--tq-oro)' : 'var(--tq-manila)';
    return P.g('ex' + i, 0, 0,
      R(-5, -9, 10, 2, 'var(--tq-panel)') + T(0, -6.4, String(pct), 3.6, 'var(--tq-crema)') +
      R(-4, -4, 8, 6, c) + R(-4, -4, 3, 1, 'var(--tq-manila-clara)') + R(-4, 1, 8, 1, 'var(--tq-papel-sombra)'), 'opacity="0"');
  }
  function hospital() {
    var s = P.capa(0.25, cielo('c79-e1-c', -16, 58, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[8, 4], [30, 10], [58, 3], [94, 7], [132, 4], [170, 9], [-24, 6], [206, 5], [116, 12]]) +
      P.g('nube', 0, 0, R(16, 12, 28, 3, 'var(--tq-morado)') + R(22, 10, 14, 2, 'var(--tq-morado)') + R(124, 15, 24, 2, 'var(--tq-morado)')));
    var lejos = '';                                                                     // ciudad lejana en un solo tono
    [[-70, 16, 14], [-52, 10, 22], [-40, 18, 12], [-20, 12, 26], [-6, 16, 16], [12, 8, 20], [22, 18, 10], [42, 12, 24], [56, 16, 14],
      [74, 10, 28], [86, 18, 16], [106, 12, 20], [120, 16, 12], [138, 10, 24], [150, 18, 14], [170, 12, 22], [184, 16, 12], [202, 14, 20]]
      .forEach(function (e) { lejos += R(e[0], 50 - e[2], e[1], e[2] + 6, 'var(--tq-gris)'); });
    s += P.capa(0.5, lejos);
    /* el hospital: piedra con canto de luz y de sombra, ventanas que se encienden, letrero y la puerta del programa */
    var m = R(20, 12, 96, 44, 'var(--tq-piedra-oscura)') + R(20, 12, 1, 44, 'var(--tq-piedra)') + R(115, 12, 1, 44, 'var(--tq-sombra)') +
      R(18, 10, 100, 3, 'var(--tq-sombra)');
    for (var y = 18; y < 46; y += 7) for (var x = 25; x < 110; x += 8) m += R(x, y, 4, 4, 'var(--tq-ventana-noche)', 'data-v="1"');
    m += R(46, 2, 44, 7, 'var(--tq-panel)') + T(68, 7, 'HOSPITAL', 3.6, 'var(--tq-crema)');
    m += R(48, 5, 3, 1, 'var(--tq-salsa)') + R(49, 4, 1, 3, 'var(--tq-salsa)');                 // cruz chica en el letrero
    m += R(120, 30, 30, 26, 'var(--tq-ladrillo)') + R(120, 30, 1, 26, 'var(--tq-salsa-clara)') + R(149, 30, 1, 26, 'var(--tq-ladrillo-oscuro)'); // anexo
    m += R(122, 24, 26, 6, 'var(--tq-papel)') + T(135, 28.4, 'PROGRAMA', 3.6, 'var(--tq-tinta)');
    m += P.g('puerta', 0, 0, R(129, 40, 12, 16, 'var(--tq-cafe-oscuro)') + R(139, 48, 1, 1, 'var(--tq-oro)'));
    m += P.g('luzpuerta', 0, 0, R(130, 41, 10, 15, 'var(--tq-luz)', 'opacity=".85"'), 'opacity="0" pointer-events="none"');
    s += P.capa(0.8, m + R(-80, 56, 320, 3, 'var(--tq-anil-gris)'));
    var c = R(-80, 59, 320, 4, 'var(--tq-piedra)') + R(-80, 59, 320, 1, 'var(--tq-arena)') + R(-80, 63, 320, 3, 'var(--tq-piedra-oscura)');
    for (x = -76; x < 240; x += 12) c += R(x, 59, 1, 4, 'var(--tq-piedra-oscura)');
    c += R(-80, 66, 320, 26, 'var(--tq-suelo)') + R(-80, 66, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (x = -70; x < 240; x += 16) c += R(x, 78, 8, 1, 'var(--tq-papel-sombra)', 'opacity=".3"');
    c += R(96, 24, 2, 39, 'var(--tq-negro)') + R(93, 22, 8, 3, 'var(--tq-negro)') + R(94, 25, 6, 2, 'var(--tq-luz)');       // farol
    var cono = '';
    for (var k = 0; k < 7; k++) cono += R(93 - 2 * k, 27 + 5 * k, 8 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.2 - 0.02 * k).toFixed(3) + '"');
    c += P.g('cono', 0, 0, cono + R(80, 62, 34, 2, 'var(--tq-luz)', 'opacity=".2"'), 'pointer-events="none"');
    c += R(98, 63, 9, 1, 'var(--tq-negro)', 'opacity=".45"');
    c += R(40, 64, 86, 2, 'var(--tq-madera)') + R(40, 66, 86, 1, 'var(--tq-cafe-oscuro)');                                  // la banda de la fila
    c += P.g('fila', 0, 0, FILA.map(function (p, i) { return expediente(i, p); }).join(''));
    c += coordinadora('coord', -20, 35);
    s += P.capa(1, c);
    var reja = function (x0, n) { var r = R(x0, 72, n * 4, 1, 'var(--tq-anil-gris)') + R(x0, 84, n * 4, 1, 'var(--tq-anil-gris)'); for (var j = 0; j < n; j++) r += R(x0 + j * 4, 69, 1, 23, 'var(--tq-anil-gris)') + R(x0 + j * 4, 68, 1, 1, 'var(--tq-gris)'); return r; };
    s += P.capa(1.35, reja(-74, 13) + reja(180, 14));
    return s;
  }
  /* la fila de expedientes avanza; los de 97 o más cruzan la puerta iluminada, los demás se quedan en la banda */
  function avanzar(g) {
    var puerta = g.q('luzpuerta');
    g.op(puerta, 1);
    FILA.forEach(function (p, i) {
      var el = g.q('ex' + i), x0 = 46 + i * 7, y0 = 62, entra = p >= 97;
      g.pos(el, x0, y0); g.op(el, 1);
      var espera = g.reducir ? 0 : 300 + i * 380;
      g.espera(espera, function () {
        var xf = entra ? 135 : 46 + i * 7, yf = entra ? 54 : 62;
        if (!entra) { g.pos(el, xf, yf); return; }
        g.mover(el, Math.round(xf), yf, g.reducir ? 0 : 900, g.E.sua, function () {
          g.op(el, 0); g.sfx('pop');
          g.chispas(135, 50, { n: 6, color: 'var(--tq-oro)', v: 10, g: 4, vida: 300 });
        });
      });
    });
  }

  /* ---------- escena 2: la oficina con dos expedientes del mismo puntaje ---------- */
  function oficina() {
    var s = P.capa(0.4, R(-60, -10, 280, 76, 'var(--tq-pared)'));
    var fondo = '';                                                                 // archiveros al fondo
    for (var x = -50; x < 230; x += 22) {
      if (x > 6 && x < 150) continue;
      fondo += R(x, 22, 16, 38, 'var(--tq-gris)') + R(x, 22, 1, 38, 'var(--tq-piedra)') + R(x + 15, 22, 1, 38, 'var(--tq-sombra)');
      for (var y = 26; y < 58; y += 10) fondo += R(x + 2, y, 12, 7, 'var(--tq-piedra-oscura)') + R(x + 6, y + 3, 4, 1, 'var(--tq-oro)');
    }
    s += P.capa(0.6, fondo);
    var m = R(10, 0, 140, 50, 'var(--tq-negro)') + R(12, 2, 136, 46, 'var(--tq-sombra)') + R(10, 0, 140, 1, 'var(--tq-piedra)');   // pizarrón
    m += T(80, 8.5, 'PUNTAJE: PERCENTIL 97', 3.6, 'var(--tq-oro)');
    m += P.hot('expA', 'Abrir el expediente de los pacientes blancos con puntaje 97', 16, 12, 62, 34,
      P.g('expA-frente', 0, 0, marco(18, 16, 58, 26, 'BLANCOS')));
    m += P.hot('expB', 'Abrir el expediente de los pacientes negros con puntaje 97', 82, 12, 62, 34,
      P.g('expB-frente', 0, 0, marco(84, 16, 58, 26, 'NEGROS')));
    m += P.g('hudA', 0, 0, T(47, 32, '0.0', 7, 'var(--tq-anil)', 'middle', 'data-id="numA"') + T(47, 38.5, 'ENF. CRONICAS', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    m += P.g('hudB', 0, 0, T(113, 32, '0.0', 7, 'var(--tq-comal)', 'middle', 'data-id="numB"') + T(113, 38.5, 'ENF. CRONICAS', 3.6, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    m += P.g('flecha', 0, 0, P.flecha(47, 46, true)) + P.g('flecha2', 0, 0, P.flecha(113, 46, true));
    m += coordinadora('coord2', 72, 40, 'pointer-events="none"');
    m += R(-60, 62, 280, 34, 'var(--tq-madera)') + R(-60, 62, 280, 1, 'var(--tq-madera-clara)');                       // escritorio
    for (y = 66; y < 92; y += 5) m += R(-60, y, 280, 1, 'var(--tq-cafe)', 'opacity=".6"');
    m += R(30, 56, 26, 7, 'var(--tq-manila)') + R(30, 56, 9, 2, 'var(--tq-manila-clara)') + R(104, 56, 26, 7, 'var(--tq-manila)') + R(104, 56, 9, 2, 'var(--tq-manila-clara)'); // carpetas en la mesa
    m += R(79, -10, 1, 9, 'var(--tq-negro)') + R(76, -1, 7, 3, 'var(--tq-oro)') + R(77, 2, 5, 1, 'var(--tq-luz)');       // el foco, arriba del letrero
    s += P.capa(1, m + velo('c79-e2-m'));
    s += P.capa(1.3, R(166, -10, 20, 106, 'var(--tq-madera)') + R(166, -10, 2, 106, 'var(--tq-madera-clara)') + R(-30, -10, 18, 106, 'var(--tq-madera)') + R(-14, -10, 2, 106, 'var(--tq-cafe-oscuro)'));
    return s;
  }

  window.CASO = {
    id: '7.9',
    transiciones: { 1: 'iris', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'LA LISTA DE AYUDA EXTRA',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'Caso de salud: trata de un daño a pacientes negros en la atención médica de Estados Unidos. No es consejo médico.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas qué revisarías primero en el puntaje.', 'Firmas qué harías con el puntaje antes de saber qué pasó.'],
    fuentes: [
      { t: 'Obermeyer, Z., Powers, B., Vogeli, C. y Mullainathan, S. (25 de octubre de 2019). Dissecting racial bias in an algorithm used to manage the health of populations. Science 366(6464): 447-453', u: 'https://doi.org/10.1126/science.aax2342',
        n: 'El encabezado de la primera escena, el percentil 97 con 4.8 y 3.8 enfermedades crónicas y los unos 200 millones de personas al año.' },
      { t: 'PubMed: ficha del artículo (PMID 31649194)', u: 'https://pubmed.ncbi.nlm.nih.gov/31649194/',
        n: 'La cita completa del artículo.' }
    ],
    escenas: [
      { alt: 'Una calle al anochecer con una ciudad lejana. Al centro, un hospital de piedra con letrero HOSPITAL y, a su lado, un anexo de ladrillo con letrero PROGRAMA y una puerta. Una coordinadora con una tabla de hojas camina hacia la puerta. En una banda frente al hospital hay seis expedientes, cada uno con un número encima: 41, 97, 63, 99, 88 y 98. Los de 97 o más entran por la puerta iluminada; los demás se quedan.',
        camara: { x: 0, y: 0, w: 160 },
        arte: hospital,
        montar: function (g) {
          var nube = g.q('nube'), cono = g.q('cono');
          if (!g.reducir) {
            g.cada(160, function (n) { g.pos(nube, Math.round((n / 3) % 40) - 20, 0); });
            g.cada(110, function () { if (Math.random() < 0.85) return; g.op(cono, 0.7); g.espera(110, function () { g.op(cono, 1); }); });
          }
        },
        lineas: [
          { t: 'Un hospital grande de Estados Unidos. Miles de pacientes cada año.', al: function (g) { g.portada('2013 A 2015', 'ESTADOS UNIDOS', function () { g.archivo('encabezado-science-2019', { lado: 'centro' }); }); } },
          { t: 'Un algoritmo le da a cada paciente un puntaje de riesgo.', al: function (g) {
            g.quitarArchivo();
            g.camara(0, 6, 112, 2400, g.E.sua);
            g.qa('[data-v]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 150 + i * 40, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
            caminar(g, 'coord', -20, 106, 35);
          } },
          { t: 'Los de puntaje más alto entran solos a un programa de ayuda extra.', al: function (g) {
            g.camara(40, 8, 112, 2000, g.E.sua);
            avanzar(g);
          } }
        ] },
      { alt: 'Una oficina bajo un foco. En un pizarrón dice puntaje: percentil 97, y hay dos expedientes en marcos: pacientes blancos y pacientes negros. Una coordinadora está de pie frente al escritorio. Al abrir cada expediente aparece el promedio de enfermedades crónicas: 3.8 para los pacientes blancos y 4.8 para los pacientes negros.',
        interactiva: true,
        camara: { x: 8, y: 0, w: 144 },
        arte: oficina,
        montar: function (g) {
          var esc = g.q('c79-e2-m-esc'), hueco = g.q('c79-e2-m-hueco'), visto = {};
          g.pos(hueco, 80, 30); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4); reposo(g, 'coord2');
          var DATO = { expA: ['hudA', 'numA', 38, 'flecha', 'Pacientes blancos con puntaje 97: 3.8 enfermedades crónicas en promedio.'],
            expB: ['hudB', 'numB', 48, 'flecha2', 'Pacientes negros con puntaje 97: 4.8 enfermedades crónicas en promedio.'] };
          g.enTocar(function (id) {
            var d = DATO[id]; if (!d || visto[id]) return; visto[id] = true;
            g.op(g.q(d[3]), 0);
            g.mover(g.q(id + '-frente'), 0, 1, 200, g.E.sal);
            golpe(g, g.q(d[0]), function () { g.contar(g.q(d[1]), 0, d[2], g.reducir ? 0 : 1100, decimal, g.E.sal); });
            if (visto.expA && visto.expB) { g.decir(d[4] + ' Mismo puntaje, una enfermedad crónica de diferencia.'); g.camara(0, 0, 160, 1200, g.E.sua); g.listo(); }
            else g.decir(d[4] + ' Falta el otro expediente.');
          });
        },
        lineas: [
          { t: 'Dos grupos de pacientes con el mismo puntaje: el percentil 97.', al: function () {} },
          { t: 'Abre los dos expedientes.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '7.9',
        lineas: ['Según la industria, algoritmos así califican a unos 200 millones al año.', 'Y en la lista de ayuda extra faltaban pacientes que la necesitaban.', '¿Qué le preguntarías a un puntaje antes de confiar en él?']
      })
    ]
  };
})();
