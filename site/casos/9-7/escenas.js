/* Caso 9.7 (S21 del temario; id provisional) · «246 tareas y una moneda» (METR, principios de 2025) — intro de 5
   escenas (formato completo). Solo la intro: gancho público. La apuesta, el registro, el informe del agente, la firma
   y la revelación viven en caso.html.
   Hechos verificados (casos/staging/metr-desarrolladores-ia-2025.json): Becker, Rush, Barnes y Rein (METR), arXiv
   2507.09089 (julio de 2025, CC BY 4.0) y la publicación de METR del 10 jul 2025: 16 desarrolladores experimentados
   de código abierto, proyectos de cerca de 1,100,000 líneas en promedio, unos 5 años de cada uno en su proyecto, 246
   tareas reales, 150 dólares por hora, pantallas grabadas; antes del sorteo cada quien estimó cuánto tardaría con IA y
   sin IA; una moneda simulada asignó 136 tareas con IA permitida y 110 sin IA; en conjunto pronosticaron 24 % menos
   tiempo con IA.
   Prueba de spoiler: la intro no dice lo que se midió ni lo que creyeron al terminar; el encabezado del artículo va con
   el resumen tapado; el título del artículo es neutro («Measuring the Impact…») y la pieza trae su traducción en el pie.
   No nombra la herramienta del caso (herramientasOcultas). Sin víctimas.
   Dirección de arte: cielo tramado, cuatro o cinco capas con parallax, programadores de 6 cuadros con sombra y reposo,
   una fuente de luz con penumbra por escena, marcos de HUD, golpes con anticipación e impacto. Sin verde. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var miles = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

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
    for (i = 0; i < n; i++) s += R(-40, y0 + Math.round(i * h), 260, Math.ceil(h) + 1, 'url(#' + pre + i + ')');
    return s;
  }
  /* marco de HUD con bisel (luz arriba a la izquierda), remaches, scanlines y cartucho */
  function marco(x, y, w, h, cartucho) {
    var s = R(x, y, w, h, 'var(--tq-panel)') + R(x, y, w, 1, 'var(--tq-piedra)') + R(x, y, 1, h, 'var(--tq-piedra)') +
      R(x, y + h - 1, w, 1, 'var(--tq-sombra)') + R(x + w - 1, y, 1, h, 'var(--tq-sombra)');
    [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]].forEach(function (p) { s += R(p[0], p[1], 1, 1, 'var(--tq-oro)'); });
    for (var yy = y + 3; yy < y + h - 2; yy += 2) s += R(x + 2, yy, w - 4, 1, 'var(--tq-tinta)', 'opacity=".5"');
    if (cartucho) s += R(x + 3, y - 4, cartucho.length * 3 + 6, 5, 'var(--tq-comal)') + T(x + 6, y - 0.6, cartucho, 3.6, 'var(--tq-comal-texto)', 'start');
    return s;
  }
  /* edificios lejanos en un solo tono, con ventanas encendidas al azar (semilla fija) */
  function ciudad(y0) {
    var s = '', sd = 29, cols = [[-40, 26, 18], [-20, 18, 14], [-4, 30, 16], [14, 14, 12], [28, 24, 18], [48, 10, 14], [64, 22, 20],
      [86, 16, 12], [100, 28, 16], [118, 20, 14], [134, 26, 18], [154, 16, 16], [172, 24, 20], [194, 20, 18]];
    cols.forEach(function (b) {
      s += R(b[0], y0 + b[1], b[2], 80 - b[1], 'var(--tq-vacio)') + R(b[0], y0 + b[1], b[2], 1, 'var(--tq-anil-gris)', 'opacity=".5"');
      for (var yy = y0 + b[1] + 3; yy < y0 + 62; yy += 5) {
        for (var xx = b[0] + 2; xx < b[0] + b[2] - 2; xx += 4) {
          sd = (sd * 1103515245 + 12345) >>> 0;
          if ((sd >>> 16) % 10 < 3) s += R(xx, yy, 1, 2, 'var(--tq-ventana)', 'opacity=".6"');
        }
      }
    });
    return s;
  }
  /* pared de la habitación con una ventana (hueco de x0 a x1, de y0 a y1) y su marco de madera */
  function pared(x0, x1, y0, y1, piso) {
    var s = R(-40, -30, 260, y0 + 30, 'var(--tq-pared)') + R(-40, y0, x0 + 40, piso - y0, 'var(--tq-pared)') +
      R(x1, y0, 220 - x1, piso - y0, 'var(--tq-pared)') + R(x0, y1, x1 - x0, piso - y1, 'var(--tq-pared)');
    for (var x = -36; x < 220; x += 12) s += R(x, -30, 1, piso + 30, 'var(--tq-piedra)', 'opacity=".08"');
    s += R(x0 - 2, y0 - 2, x1 - x0 + 4, 2, 'var(--tq-madera-clara)') + R(x0 - 2, y1, x1 - x0 + 4, 3, 'var(--tq-madera)') +
      R(x0 - 2, y0, 2, y1 - y0, 'var(--tq-madera-clara)') + R(x1, y0, 2, y1 - y0, 'var(--tq-madera)') +
      R(Math.round((x0 + x1) / 2) - 1, y0, 2, y1 - y0, 'var(--tq-madera)');
    return s;
  }

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  var DEV = [
    { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)', lentes: true },
    { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', pantalon: 'var(--tq-vacio)', pelo: 'var(--tq-negro)' },
    { camisa: 'var(--tq-morado-claro)', luz: 'var(--tq-rosa)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe)', lentes: true },
    { camisa: 'var(--tq-salsa)', luz: 'var(--tq-salsa-clara)', pantalon: 'var(--tq-vacio)', pelo: 'var(--tq-cafe-oscuro)' }];
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(3, 9 + b, 10, 10, p.camisa) + R(3, 9 + b, 1, 9, p.luz) + R(12, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(3, 17 + b, 10, 1, 'var(--tq-tinta)', 'opacity=".5"') + R(2, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 3, p.pelo) + R(11, 3 + b, 1, 2, p.pelo);
    if (p.lentes) s += R(6, 5 + b, 5, 1, 'var(--tq-tinta)', 'opacity=".6"');
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    s += R(13 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(13 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function persona(id, x, y, p, espejo) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    var c = ''; for (var k = 0; k < 6; k++) c += cuadro(k, p);
    s += espejo ? '<g transform="translate(16 0) scale(-1 1)">' + c + '</g>' : c;
    return P.g(id, x, y, s);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo */
  function caminar(g, el, x2, fin, fase) {
    var x = el._x, y = el._y, k = 0, dir = x2 >= x ? 1 : -1;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    var id = g.cada(110, function () {
      x += 3 * dir; k = (k + 1) % 6;
      if ((x - x2) * dir >= 0) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); reposo(g, el, fase); if (fin) fin(); }); return; }
      g.pos(el, x, y); verCuadro(el, k);
    });
  }
  /* reposo: respira cada 2 s y parpadea cada 3 a 5 s, con fase propia */
  function reposo(g, el, fase) {
    if (g.reducir) return;
    var n = fase || 0, ojos = el.querySelectorAll('[data-ojos]'), sig = 3 + (n % 3);
    g.cada(1000, function () {
      n++;
      verCuadro(el, n % 2 ? 1 : 0);
      if (--sig <= 0) {
        sig = 3 + Math.floor(Math.random() * 3);
        [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 0); });
        g.espera(130, function () { [].forEach.call(ojos, function (o) { o.setAttribute('opacity', 1); }); });
      }
    });
  }
  /* golpe: anticipación, caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
  function golpe(g, el, fin, polvo) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.chispas(cx, cy, { n: 10, color: polvo || 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir(); g.destello('var(--tq-blanco)', 0.35); g.sfx('golpe');
        g.anim(100, function () {}, g.E.lin, function () {
          g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
        });
      });
    });
  }
  /* luz con penumbra: velo azulado con un hueco escalonado sobre la fuente de luz */
  function velo(pre, r) {
    r = r || 34;
    var hueco = P.disco(0, 0, r, 'var(--tq-gris)') + P.disco(0, 0, Math.round(r * 0.74), 'var(--tq-pared)') + P.disco(0, 0, Math.round(r * 0.5), 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".55" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }
  function luz(g, pre, x, y, escala) {
    var hueco = g.q(pre + '-hueco'), esc = g.q(pre + '-esc');
    g.pos(hueco, x, y); esc.setAttribute('transform', 'scale(' + escala + ')'); parpadeo(g, esc, escala);
  }
  /* una nota adhesiva de 6 x 5 con dos renglones */
  function nota(x, y, c) {
    return R(x, y, 6, 5, c) + R(x, y, 6, 1, 'var(--tq-blanco)', 'opacity=".35"') + R(x + 1, y + 2, 4, 1, 'var(--tq-piedra-oscura)') +
      R(x + 1, y + 3, 3, 1, 'var(--tq-piedra-oscura)') + R(x + 5, y + 4, 1, 1, 'var(--tq-sombra)', 'opacity=".3"');
  }
  var NOTAS = ['var(--tq-papel)', 'var(--tq-comal-claro)', 'var(--tq-crema)', 'var(--tq-rosa)', 'var(--tq-cielo)'];

  /* ---------- escena 1: de noche, el escritorio y el proyecto ---------- */
  function cuarto() {
    var s = P.capa(0.25, cielo('c97-e1-c', -20, 56, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[6, 4], [24, 10], [44, 3], [58, 14], [76, 6], [96, 2], [118, 9], [-12, 8]]) + P.luna(66, 14));
    s += P.capa(0.5, ciudad(10));
    s += P.capa(0.8, pared(10, 90, 4, 50, 74) + R(18, 51, 64, 2, 'var(--tq-papel-sombra)', 'opacity=".4"'));
    var d = R(-40, 70, 260, 30, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var y = 76; y < 100; y += 7) d += R(-40, y, 260, 1, 'var(--tq-piedra)', 'opacity=".18"');
    // escritorio, teclado y lámpara
    d += R(100, 56, 54, 3, 'var(--tq-madera)') + R(100, 56, 54, 1, 'var(--tq-madera-clara)') + R(103, 59, 3, 11, 'var(--tq-cafe-oscuro)') + R(148, 59, 3, 11, 'var(--tq-cafe-oscuro)');
    d += R(112, 54, 20, 2, 'var(--tq-gris)') + R(112, 54, 20, 1, 'var(--tq-papel-sombra)', 'opacity=".6"');
    d += R(146, 44, 2, 12, 'var(--tq-piedra-oscura)') + R(141, 41, 10, 4, 'var(--tq-oro)') + R(143, 45, 6, 1, 'var(--tq-luz)') + R(144, 55, 6, 1, 'var(--tq-piedra-oscura)');
    // el monitor: tocable; renglones de código que se encienden
    var mon = R(106, 30, 34, 20, 'var(--tq-panel)') + R(106, 30, 34, 1, 'var(--tq-piedra)') + R(108, 32, 30, 16, 'var(--tq-noche)') + R(121, 50, 4, 4, 'var(--tq-piedra-oscura)');
    var cols = ['var(--tq-cielo)', 'var(--tq-comal)', 'var(--tq-anil)', 'var(--tq-papel-sombra)', 'var(--tq-salsa-clara)', 'var(--tq-cielo)'];
    for (var k = 0; k < 6; k++) mon += P.g('cod' + k, 0, 0, R(110 + (k % 3) * 2, 34 + k * 2, 6 + (k * 7) % 16, 1, cols[k]), 'opacity=".25"');
    d += P.hot('pantalla', 'Tocar la pantalla', 104, 28, 38, 24, mon) + P.flecha(123, 24);
    d += persona('dev', -20, 42, DEV[0]);
    d += P.g('hud', 0, 0, marco(54, 26, 46, 14, 'CODIGO') + T(77, 35.6, '0', 4.4, 'var(--tq-luz)', 'middle', 'data-id="lineas"') +
      T(77, 38.8, 'LINEAS', 3, 'var(--tq-papel-sombra)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c97-e1-m', 36));
    // primer plano en los bordes: el respaldo de una silla y una taza
    s += P.capa(1.35, R(-40, 60, 14, 40, 'var(--tq-cafe-oscuro)') + R(-40, 60, 14, 2, 'var(--tq-madera)') + R(-30, 66, 2, 30, 'var(--tq-madera)', 'opacity=".5"') +
      R(190, 72, 8, 10, 'var(--tq-papel)') + R(198, 74, 2, 5, 'var(--tq-papel)') + R(190, 72, 8, 1, 'var(--tq-blanco)'));
    return s;
  }

  /* ---------- escena 2: el tablero de tareas ---------- */
  var HUECOS = [];
  (function () { for (var f = 0; f < 5; f++) for (var c = 0; c < 9; c++) HUECOS.push([44 + c * 8, 12 + f * 7]); })();
  function tablero() {
    var s = P.capa(0.25, cielo('c97-e2-c', -20, 40, 'var(--tq-noche)', 'var(--tq-tinta)'));
    var estantes = '';
    for (var r = 0; r < 3; r++) {
      estantes += R(-40, 6 + r * 14, 260, 2, 'var(--tq-panel)');
      for (var i = 0; i < 60; i++) estantes += R(-38 + i * 4, 6 + r * 14 - 8 - (i % 3), 3, 8 + (i % 3), NOTAS[(i + r) % 5], 'opacity=".18"');
    }
    s += P.capa(0.5, R(-40, -20, 260, 70, 'var(--tq-noche)') + estantes);
    // el tablero de corcho, con marco de madera y textura
    var t = R(-40, -20, 260, 94, 'var(--tq-pared)') + R(38, 6, 84, 44, 'var(--tq-madera)') + R(38, 6, 84, 1, 'var(--tq-madera-clara)') +
      R(40, 8, 80, 40, 'var(--tq-cafe)'), sd = 5;
    for (var n = 0; n < 90; n++) { sd = (sd * 1664525 + 1013904223) >>> 0; t += R(40 + (sd >>> 8) % 80, 8 + (sd >>> 20) % 40, 1, 1, 'var(--tq-cafe-oscuro)', 'opacity=".5"'); }
    var notas = '';
    HUECOS.forEach(function (h, j) { notas += P.g('n' + j, 0, 0, nota(h[0], h[1], NOTAS[j % 5]), 'opacity="0"'); });
    t += P.hot('tablero', 'Tocar el tablero de tareas', 38, 4, 84, 48, notas) + P.flecha(80, 1);
    s += P.capa(0.8, t);
    var d = R(-40, 70, 260, 30, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var y = 76; y < 100; y += 7) d += R(-40, y, 260, 1, 'var(--tq-piedra)', 'opacity=".18"');
    d += persona('d1', 170, 42, DEV[1], true) + persona('d2', 186, 43, DEV[2], true) + persona('d3', -24, 42, DEV[3]);
    d += P.g('hud', 0, 0, marco(124, 14, 26, 16, 'TAREAS') + T(137, 25.4, '0', 6, 'var(--tq-luz)', 'middle', 'data-id="cuenta"'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c97-e2-m', 44));
    s += P.capa(1.35, R(-40, 74, 22, 26, 'var(--tq-panel)') + R(-40, 74, 22, 1, 'var(--tq-piedra)') + R(188, 50, 6, 50, 'var(--tq-anil-gris)'));
    return s;
  }

  /* ---------- escena 3: la moneda ---------- */
  function moneda() {
    var s = P.capa(0.25, cielo('c97-e3-c', -10, 96, 'var(--tq-noche)', 'var(--tq-morado)'));
    var franjas = '';
    for (var y = -10; y < 100; y += 6) franjas += R(78 + Math.round((45 - y) / 6), y, 4, 6, 'var(--tq-oro)', 'opacity=".22"');
    s += P.capa(0.5, franjas);
    // dos mesas: con IA (anil) a la izquierda, sin IA (comal) a la derecha
    var m = R(-40, 70, 260, 30, 'var(--tq-vacio)') + R(-40, 70, 260, 1, 'var(--tq-anil-gris)', 'opacity=".6"');
    m += R(6, 64, 44, 4, 'var(--tq-anil)') + R(6, 64, 44, 1, 'var(--tq-cielo)') + R(10, 68, 3, 4, 'var(--tq-tinta)') + R(43, 68, 3, 4, 'var(--tq-tinta)');
    m += R(110, 64, 44, 4, 'var(--tq-comal)') + R(110, 64, 44, 1, 'var(--tq-comal-claro)') + R(114, 68, 3, 4, 'var(--tq-tinta)') + R(147, 68, 3, 4, 'var(--tq-tinta)');
    s += P.capa(0.8, m);
    var d = marco(6, 18, 44, 16, 'CON IA') + T(28, 29.4, '0', 6, 'var(--tq-cielo)', 'middle', 'data-id="n-con"');
    d += marco(110, 18, 44, 16, 'SIN IA') + T(132, 29.4, '0', 6, 'var(--tq-comal)', 'middle', 'data-id="n-sin"');
    d += P.g('pila-con', 0, 0, '') + P.g('pila-sin', 0, 0, '');
    // la moneda: tocable; la cara gira con una escala horizontal en un <g> interior
    var cara = P.disco(0, 0, 12, 'var(--tq-oro)') + P.disco(-1, -1, 10, 'var(--tq-luz)', 'opacity=".35"') + P.disco(0, 0, 9, 'var(--tq-oro)') +
      T(0, 2.4, '?', 8, 'var(--tq-cafe-oscuro)', 'middle', 'data-id="cara"');
    d += P.hot('moneda', 'Lanzar la moneda', 64, 32, 32, 32, P.g('mon', 80, 48, '<g data-id="giro">' + cara + '</g>') +
      R(70, 64, 20, 2, 'var(--tq-sombra)', 'opacity=".5"')) + P.flecha(80, 28);
    d += P.g('lanzar', 0, 0, marco(62, 70, 36, 9, '') + T(80, 76.4, 'LANZAR', 3.8, 'var(--tq-luz)'), 'pointer-events="none"');
    d += P.g('vuela', 0, 0, nota(77, 44, 'var(--tq-papel)'), 'opacity="0"');
    d += P.g('total', 0, 0, marco(50, 6, 60, 10, '') + T(80, 12.8, '246 TAREAS', 4, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c97-e3-m', 46));
    return s;
  }

  /* ---------- escena 4: lo que esperaban ---------- */
  function pronostico() {
    var s = P.capa(0.25, cielo('c97-e4-c', -20, 56, 'var(--tq-noche)', 'var(--tq-morado)') + P.estrellas([[10, 6], [30, 14], [52, 4], [70, 10], [-10, 12]]));
    s += P.capa(0.5, ciudad(14));
    s += P.capa(0.8, pared(-4, 56, 6, 46, 74));
    var d = R(-40, 70, 260, 30, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var y = 76; y < 100; y += 7) d += R(-40, y, 260, 1, 'var(--tq-piedra)', 'opacity=".18"');
    d += persona('dev', 26, 42, DEV[0]);
    // la nube de lo que piensa: tocable
    var nube = R(36, 20, 26, 12, 'var(--tq-papel)') + R(38, 18, 20, 2, 'var(--tq-papel)') + R(34, 22, 2, 8, 'var(--tq-papel)') + R(62, 22, 2, 8, 'var(--tq-papel)') +
      R(38, 32, 22, 1, 'var(--tq-papel-sombra)') + R(36, 34, 3, 2, 'var(--tq-papel)') + R(34, 37, 2, 2, 'var(--tq-papel)') +
      T(49, 28.4, '? MIN', 4, 'var(--tq-comal-texto)', 'middle', 'data-id="piensa"');
    d += P.hot('nube', 'Tocar la nube de lo que piensa', 32, 14, 34, 28, nube) + P.flecha(49, 10);
    // el pronóstico en barras con escala fija de 0 a 100 minutos
    var x0 = 82, w = 70;
    var hud = marco(76, 14, 80, 46, 'PRONOSTICO');
    hud += T(x0, 24, 'SIN IA', 3.6, 'var(--tq-comal)', 'start') + R(x0, 26, w, 6, 'var(--tq-comal)') + R(x0, 26, w, 1, 'var(--tq-comal-claro)');
    hud += T(x0 + w, 24, '100', 3.6, 'var(--tq-papel-sombra)', 'end');
    hud += T(x0, 40, 'CON IA', 3.6, 'var(--tq-cielo)', 'start') + R(x0, 42, w, 6, 'var(--tq-vacio)') + P.g('barra', 0, 0, R(x0, 42, w, 6, 'var(--tq-anil)'));
    hud += T(x0 + w, 40, '?', 3.6, 'var(--tq-papel-sombra)', 'end', 'data-id="min-ia"');
    hud += T(x0 + w / 2, 56, 'MINUTOS POR CADA 100', 3, 'var(--tq-papel-sombra)');
    d += hud + P.g('menos', 0, 0, R(118, 62, 34, 10, 'var(--tq-salsa)') + R(118, 62, 34, 1, 'var(--tq-salsa-clara)') +
      T(135.6, 69.4, '-24%', 5, 'var(--tq-tinta)') + T(135, 68.8, '-24%', 5, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c97-e4-m', 40));
    s += P.capa(1.35, R(-40, 66, 18, 34, 'var(--tq-cafe-oscuro)') + R(-40, 66, 18, 1, 'var(--tq-madera)') + R(186, 40, 8, 60, 'var(--tq-anil-gris)'));
    return s;
  }

  window.CASO = {
    id: '9.7',
    transiciones: { 1: 'mosaico', 2: { tipo: 'iris', x: 80, y: 48 }, 3: 'barrido', 4: 'titulo' },
    titulo: '246 TAREAS Y UNA MONEDA',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    despues: ['Abres el expediente aquí mismo, en la página.', 'Anotas tu propio número antes de abrir el registro.', 'Firmas qué le recomiendas a un comité antes de saber qué pasó.'],
    fuentes: [
      { t: 'Becker, Rush, Barnes y Rein (METR, 2025). arXiv:2507.09089 (CC BY 4.0)', u: 'https://arxiv.org/abs/2507.09089',
        n: 'Dieciséis desarrolladores experimentados de código abierto, 246 tareas reales, la estimación de cada tarea antes del sorteo, la moneda que asignó 136 tareas con IA y 110 sin IA, y el pronóstico conjunto de 24 % menos tiempo.' },
      { t: 'METR (10 de julio de 2025): publicación del estudio', u: 'https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/',
        n: 'Proyectos de más de un millón de líneas en promedio, el pago de 150 dólares por hora y las pantallas grabadas.' }
    ],
    escenas: [
      { alt: 'De noche, una habitación con una ventana a la ciudad iluminada. Una persona entra caminando hasta un escritorio con una lámpara y un monitor con renglones de código. Al tocar la pantalla, un marcador cuenta hasta un millón cien mil líneas de código.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: cuarto,
        montar: function (g) {
          var visto = false;
          luz(g, 'c97-e1-m', 146, 44, 2);
          if (!g.reducir) g.cada(380, function (n) { g.op(g.q('cod' + (n % 6)), n % 12 < 6 ? 0.95 : 0.25); });
          else for (var k = 0; k < 6; k++) g.op(g.q('cod' + k), 0.95);
          caminar(g, g.q('dev'), 86, null, 1);
          g.enTocar(function (id) {
            if (id !== 'pantalla' || visto) return; visto = true;
            g.quitarArchivo();
            g.contar(g.q('lineas'), 0, 1100000, g.reducir ? 0 : 1300, miles);
            golpe(g, g.q('hud'), function () { g.decir('Proyectos de más de un millón de líneas en promedio, y unos cinco años de cada quien en el suyo.'); g.listo(); });
          });
        },
        lineas: [
          { t: 'Principios de 2025. Dieciséis programadores de código abierto.', al: function (g) {
            g.portada('2025', 'CODIGO ABIERTO', function () { g.archivo('encabezado-arxiv-2025', { lado: 'centro', ms: 4200 }); });
          } },
          { t: 'Cada uno conoce su proyecto casi de memoria: lleva años ahí.', al: function (g) { g.camara(52, 20, 96, 2800, g.E.sua); } },
          { t: 'Toca la pantalla.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Un tablero de corcho en la pared, con estantes al fondo. Tres programadores caminan hasta quedar frente a él. Al tocar el tablero, se llena de notas adhesivas de colores y un marcador cuenta hasta 246 tareas.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: tablero,
        montar: function (g) {
          var visto = false;
          luz(g, 'c97-e2-m', 80, 6, 2.6);
          caminar(g, g.q('d1'), 104, null, 2); caminar(g, g.q('d2'), 122, null, 0); caminar(g, g.q('d3'), 24, null, 1);
          g.enTocar(function (id) {
            if (id !== 'tablero' || visto) return; visto = true;
            function fin() {
              g.contar(g.q('cuenta'), 0, 246, g.reducir ? 0 : 1200);
              golpe(g, g.q('hud'), function () { g.decir('246 tareas en total, cada una con sus dos estimaciones de minutos.'); g.listo(); });
            }
            if (g.reducir) { HUECOS.forEach(function (h, j) { g.op(g.q('n' + j), 1); }); fin(); return; }
            var j = 0, id2 = g.cada(40, function () {
              if (j >= HUECOS.length) { clearInterval(id2); fin(); return; }
              g.pop(g.q('n' + j), 220); if (j % 5 === 0) g.sfx('tic'); j++;
            });
          });
        },
        lineas: [
          { t: 'Cada quien trajo tareas reales de su proyecto: errores y mejoras.', al: function (g) { g.camara(8, 2, 144, 2400, g.E.sua); } },
          { t: 'Antes de empezar cada una, anotó dos números: sin IA y con IA.', al: function () {} },
          { t: 'Toca el tablero.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una pantalla de juego con dos mesas: CON IA a la izquierda, en azul, y SIN IA a la derecha, en naranja. En el centro, una moneda dorada. Al pulsar LANZAR, la moneda gira, las notas vuelan a una mesa o a la otra y los marcadores llegan a 136 y 110.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: moneda,
        montar: function (g) {
          var visto = false;
          luz(g, 'c97-e3-m', 80, 40, 2.4);
          g.enTocar(function (id) {
            if (id !== 'moneda' || visto) return; visto = true;
            g.op(g.q('lanzar'), 0);
            var giro = g.q('giro'), cara = g.q('cara'), vuela = g.q('vuela'), con = 0, sin = 0;
            function apilar(lado) {
              var pila = g.q(lado === 'con' ? 'pila-con' : 'pila-sin'), n = lado === 'con' ? con : sin, x = lado === 'con' ? 10 : 114;
              if (n % 12 === 0 && n < 132) pila.insertAdjacentHTML('beforeend', nota(x + (n / 12 % 6) * 6, 58 - Math.floor(n / 72) * 6, lado === 'con' ? 'var(--tq-cielo)' : 'var(--tq-comal-claro)'));
            }
            function fin() {
              g.q('n-con').textContent = '136'; g.q('n-sin').textContent = '110'; cara.textContent = '?';
              giro.removeAttribute('transform'); g.op(vuela, 0);
              golpe(g, g.q('total'), function () { g.decir('136 tareas con IA permitida y 110 sin IA. La moneda, no ellos, decidió cuál.'); g.listo(); });
            }
            if (g.reducir) {
              for (con = 0; con < 136; con++) apilar('con');
              for (sin = 0; sin < 110; sin++) apilar('sin');
              fin(); return;
            }
            // 246 lanzamientos en ~2.5 s: la moneda gira y cada nota vuela a su mesa
            var orden = [], sd = 17, k = 0;
            for (var i = 0; i < 136; i++) orden.push('con');
            for (i = 0; i < 110; i++) orden.push('sin');
            for (i = orden.length - 1; i > 0; i--) { sd = (sd * 1664525 + 1013904223) >>> 0; var j = sd % (i + 1), t = orden[i]; orden[i] = orden[j]; orden[j] = t; }
            var id2 = g.cada(10, function (n) {
              if (k >= orden.length) { clearInterval(id2); fin(); return; }
              var lado = orden[k]; k++;
              giro.setAttribute('transform', 'scale(' + Math.cos(n * 0.9).toFixed(2) + ' 1)');
              cara.textContent = lado === 'con' ? 'IA' : 'X';
              if (lado === 'con') { apilar('con'); con++; g.q('n-con').textContent = String(con); }
              else { apilar('sin'); sin++; g.q('n-sin').textContent = String(sin); }
              if (k % 6 === 0) { g.op(vuela, 1); g.pos(vuela, 0, 0); g.mover(vuela, lado === 'con' ? -52 : 52, 12, 120, g.E.sal); }
              if (k % 20 === 0) g.sfx('moneda');
            });
          });
        },
        lineas: [
          { t: 'Después, una moneda decidía cada tarea: con IA permitida o sin IA.', al: function () {} },
          { t: 'Cobraban 150 dólares la hora, anotaban sus minutos y grababan su pantalla.', al: function () {} },
          { t: 'Pulsa LANZAR.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Junto a una ventana, de noche, un programador con una nube de pensamiento que dice signo de interrogación minutos. A la derecha, un marcador de pronóstico con dos barras en minutos por cada 100: sin IA, 100. Al tocar la nube, la barra con IA se encoge hasta 76 y cae un letrero de menos 24 por ciento.',
        interactiva: true,
        camara: { x: 8, y: 4, w: 144 },
        arte: pronostico,
        montar: function (g) {
          var visto = false;
          luz(g, 'c97-e4-m', 50, 18, 2.2);
          reposo(g, g.q('dev'), 2);
          g.enTocar(function (id) {
            if (id !== 'nube' || visto) return; visto = true;
            var barra = g.q('barra'), bb = 82;
            function fin() {
              g.q('min-ia').textContent = '76'; g.q('piensa').textContent = '76 MIN';
              golpe(g, g.q('menos'), function () { g.decir('Su pronóstico: con IA, 24 % menos tiempo. Una tarea de 100 minutos sin IA les tomaría 76 con IA.'); g.listo(); });
            }
            if (g.reducir) { barra.setAttribute('transform', 'translate(' + bb + ' 0) scale(0.76 1) translate(' + (-bb) + ' 0)'); fin(); return; }
            g.anim(900, function (t) { var e = 1 - 0.24 * t; barra.setAttribute('transform', 'translate(' + bb + ' 0) scale(' + e.toFixed(3) + ' 1) translate(' + (-bb) + ' 0)'); g.q('min-ia').textContent = String(Math.round(100 * e)); }, g.E.sua, fin);
            g.sfx('whoosh');
          });
        },
        lineas: [
          { t: 'Antes de empezar, también dijeron cuánto creían que la IA les ayudaría.', al: function (g) { g.camara(14, 6, 144, 2400, g.E.sua); } },
          { t: 'Toca la nube de lo que piensa.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '9.7',
        lineas: ['246 tareas terminadas, cada una con sus minutos anotados.', 'Antes de abrir el registro, falta un número: el tuyo.', '¿Cómo sabrías cuánto tiempo les cambió la IA, de verdad?']
      })
    ]
  };
})();
