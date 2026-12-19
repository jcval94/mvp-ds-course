/* Caso 7.1 · «Menos de 40 millones» (Oakland, invierno de 2001) — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. La apuesta, la tabla de la liga, el informe del asistente y la revelación viven en
   caso.html. Hechos verificados (casos/staging/moneyball-oakland-2002.json): después de 2001, Jason Giambi firma con los
   Yankees de Nueva York, Johnny Damon con Boston y Jason Isringhausen con San Luis (Lahman Baseball Database); nómina del
   día inaugural de 2002: Oakland 39.7 millones de dólares (lugar 28 de 30) y Nueva York 125.9 millones, la más alta
   (Associated Press, 3 de abril de 2002); en 2001 Oakland ganó 102 de 162 partidos (Lahman; Hakes y Sauer, 2006, tabla 4).
   Prueba de spoiler: la intro no dice qué número miró Oakland ni qué pasó en 2002, no nombra el libro ni la película, no
   muestra ninguna estadística de bateo y no nombra las herramientas del caso (herramientasOcultas). Sin víctimas.
   Dirección de arte: cielo tramado, capas con parallax, jugadores de 6 cuadros con sombra y reposo, una fuente de luz
   con penumbra por escena, marcos de HUD, golpes con anticipación y una pantalla VS. */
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
    for (i = 0; i < n; i++) s += R(-40, y0 + Math.round(i * h), 240, Math.ceil(h) + 1, 'url(#' + pre + i + ')');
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
  /* torre de luz del estadio: poste, cabeza de focos y halo */
  function torre(x) {
    return R(x - 9, -4, 20, 12, 'var(--tq-luz)', 'opacity=".12"') + R(x, 4, 2, 44, 'var(--tq-anil-gris)') + R(x, 4, 1, 44, 'var(--tq-gris)', 'opacity=".5"') +
      R(x - 4, 0, 10, 5, 'var(--tq-panel)') + R(x - 3, 1, 8, 3, 'var(--tq-luz)');
  }

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  var JUGADOR = { camisa: 'var(--tq-crema)', luz: 'var(--tq-blanco)', pantalon: 'var(--tq-papel-sombra)', pelo: 'var(--tq-cafe-oscuro)', gorra: 'var(--tq-oro)', maleta: true };
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(4, 9 + b, 8, 10, p.camisa) + R(4, 9 + b, 1, 9, p.luz) + R(11, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(4, 17 + b, 8, 1, 'var(--tq-tinta)', 'opacity=".5"');
    s += R(3, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(4, 3 + b, 1, 4, p.pelo) + R(11, 3 + b, 1, 2, p.pelo);
    if (p.gorra) s += R(4, 1 + b, 8, 2, p.gorra) + R(4, 1 + b, 3, 1, 'var(--tq-luz)') + R(10, 3 + b, 4, 1, 'var(--tq-cafe-oscuro)');
    else s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 2, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(12 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    if (p.maleta) s += R(11 + BRAZO[k], 17 + b, 6, 4, 'var(--tq-cafe)') + R(11 + BRAZO[k], 17 + b, 6, 1, 'var(--tq-madera-clara)') + R(13 + BRAZO[k], 16 + b, 2, 1, 'var(--tq-cafe-oscuro)');
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function persona(id, x, y, p, extra) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p || JUGADOR);
    return P.g(id, x, y, s, extra);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo */
  function caminar(g, el, x2, fin, fase) {
    var x = el._x, y = el._y, k = 0;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    var id = g.cada(110, function () {
      x += 3; k = (k + 1) % 6;
      if (x >= x2) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); reposo(g, el, fase); if (fin) fin(); }); return; }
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
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".6" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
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

  /* ---------- escena 1: el estacionamiento del estadio, de noche ---------- */
  var DESTINO = ['NUEVA YORK', 'BOSTON', 'SAN LUIS'], LLEGA = [36, 72, 108];
  function estadio() {
    var s = P.capa(0.25, cielo('c71-e1-c', -14, 46, 'var(--tq-noche)', 'var(--tq-ventana-noche)') +
      P.estrellas([[4, 4], [18, 12], [44, 6], [70, 3], [96, 9], [150, 5], [172, 11], [-16, 7]]) + P.luna(58, 9));
    var sil = '';
    [[-40, 30, 8], [-14, 26, 12], [12, 34, 7], [58, 30, 10], [104, 40, 8], [146, 36, 12], [180, 30, 9]].forEach(function (c) {
      sil += R(c[0], 46 - c[2], c[1], c[2] + 4, 'var(--tq-morado)') + R(c[0] + 3, 44 - c[2], c[1] - 6, 2, 'var(--tq-morado)');
    });
    var est = R(34, 24, 92, 24, 'var(--tq-piedra-oscura)') + R(38, 20, 84, 5, 'var(--tq-piedra)') + R(38, 20, 84, 1, 'var(--tq-gris)');
    for (var x = 40; x < 120; x += 6) est += R(x, 27, 3, 1, 'var(--tq-luz)', 'opacity=".55"') + R(x, 33, 3, 1, 'var(--tq-luz)', 'opacity=".3"');
    est += R(76, 38, 8, 10, 'var(--tq-sombra)') + R(77, 39, 6, 9, 'var(--tq-ventana)', 'opacity=".6"');
    s += P.capa(0.5, sil + est + torre(28) + torre(130));
    var cerca = '';
    for (x = -36; x < 220; x += 8) cerca += R(x, 48, 1, 8, 'var(--tq-anil-gris)');
    cerca += R(-40, 49, 260, 1, 'var(--tq-anil-gris)') + R(-40, 53, 260, 1, 'var(--tq-anil-gris)', 'opacity=".7"');
    cerca += R(136, 40, 22, 8, 'var(--tq-panel)') + R(136, 40, 22, 1, 'var(--tq-piedra)') + T(147, 45.6, 'SALIDA', 3.6, 'var(--tq-luz)');
    s += P.capa(0.8, cerca);
    var piso = R(-40, 56, 260, 40, 'var(--tq-suelo)') + R(-40, 56, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    for (x = -34; x < 220; x += 18) piso += R(x, 72, 10, 1, 'var(--tq-papel-sombra)', 'opacity=".5"');
    LLEGA.forEach(function (x, i) {
      var et = P.g('d' + i, 0, 0, R(-6, -11, 28, 8, 'var(--tq-panel)') + R(-6, -11, 28, 1, 'var(--tq-piedra)') + T(8, -5.4, DESTINO[i], 3.6, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"');
      piso += P.g('m' + i, -20 - i * 14, 28, P.hot('p' + i, 'Tocar al jugador ' + (i + 1) + ' que se va', -2, -2, 20, 34, persona('j' + i, 0, 0)) + et);
    });
    s += P.capa(1, piso + velo('c71-e1-m', 40));
    var farol = function (x) { return R(x + 3, 30, 2, 60, 'var(--tq-anil-gris)') + R(x, 26, 8, 4, 'var(--tq-anil-gris)') + R(x + 1, 30, 6, 1, 'var(--tq-luz)') + R(x + 3, 30, 1, 60, 'var(--tq-gris)', 'opacity=".5"'); };
    s += P.capa(1.35, farol(-16) + farol(170));
    return s;
  }

  /* ---------- escena 2: las nóminas, en pantalla VS ---------- */
  var NOM = [{ id: 'oak', x: 34, millones: 39.7, cartucho: 'OAKLAND' }, { id: 'nya', x: 110, millones: 125.9, cartucho: 'NUEVA YORK' }];
  var MONEDA = 5;   // cada moneda son 5 millones; la última se dibuja parcial
  function nomina() {
    var s = P.capa(0.25, cielo('c71-e2-c', -10, 96, 'var(--tq-noche)', 'var(--tq-morado)'));
    var vs = R(-40, -10, 120, 110, 'var(--tq-panel)', 'opacity=".55"');
    for (var y = -10; y < 100; y += 5) vs += R(78 + Math.round((45 - y) / 8), y, 5, 5, 'var(--tq-oro)', 'opacity=".5"');
    s += P.capa(0.5, vs);
    var m = R(-40, 74, 260, 30, 'var(--tq-madera)') + R(-40, 74, 260, 1, 'var(--tq-madera-clara)');
    NOM.forEach(function (n) {
      var pila = '', llenas = Math.floor(n.millones / MONEDA), parcial = n.millones / MONEDA - llenas;
      for (var i = 0; i < llenas; i++) pila += P.g(n.id + 'c' + i, 0, 0, R(n.x, 72 - i * 2, 14, 2, i % 2 ? 'var(--tq-oro)' : 'var(--tq-comal)') + R(n.x, 72 - i * 2, 14, 1, 'var(--tq-luz)', 'opacity=".5"'), 'opacity="0"');
      if (parcial > 0.05) pila += P.g(n.id + 'c' + llenas, 0, 0, R(n.x, 72 - llenas * 2, Math.max(1, Math.round(14 * parcial)), 2, 'var(--tq-oro)'), 'opacity="0"');
      var hud = P.g(n.id + '-hud', 0, 0, marco(n.x - 9, 78, 32, 10, n.cartucho) + T(n.x + 7, 85.4, '?', 4.4, 'var(--tq-luz)', 'middle', 'data-id="' + n.id + '-cifra"'));
      m += P.hot(n.id, 'Tocar la columna de monedas de ' + (n.id === 'oak' ? 'Oakland' : 'Nueva York'), n.x - 10, 16, 34, 60, R(n.x - 2, 74, 18, 2, 'var(--tq-sombra)', 'opacity=".6"') + pila) +
        P.flecha(n.x + 7, 62) + hud;
    });
    m += P.g('vs', 0, 0, R(68, 36, 24, 14, 'var(--tq-salsa)') + R(68, 36, 24, 1, 'var(--tq-salsa-clara)') + R(69, 49, 24, 1, 'var(--tq-tinta)') +
      T(80.8, 46.4, 'VS', 6, 'var(--tq-tinta)') + T(80, 45.6, 'VS', 6, 'var(--tq-crema)'), 'opacity="0"');
    s += P.capa(1, m + velo('c71-e2-m', 46));
    s += P.capa(0, T(80, 8, 'NOMINA 2002 · MILLONES DE DOLARES', 3.6, 'var(--tq-crema)'));
    return s;
  }
  function subirPila(g, n, fin) {
    var llenas = Math.floor(n.millones / MONEDA), total = llenas + (n.millones / MONEDA - llenas > 0.05 ? 1 : 0), cifra = g.q(n.id + '-cifra');
    g.contar(cifra, 0, Math.round(n.millones * 10), g.reducir ? 0 : 1400, function (v) { return '$' + (v / 10).toFixed(1) + ' M'; }, g.E.sal);
    if (g.reducir) { for (var i = 0; i < total; i++) g.op(g.q(n.id + 'c' + i), 1); if (fin) fin(); return; }
    var k = 0, id = g.cada(Math.round(1400 / total), function () {
      if (k >= total) { clearInterval(id); if (fin) fin(); return; }
      g.op(g.q(n.id + 'c' + k), 1); if (k % 3 === 0) g.sfx('moneda'); k++;
    });
  }

  /* ---------- escena 3: la oficina, de noche ---------- */
  function oficina() {
    var s = P.capa(0.5, R(-40, -10, 260, 70, 'var(--tq-pared)') + R(-40, 56, 260, 4, 'var(--tq-piedra)', 'opacity=".5"'));
    var band = '', cols = ['var(--tq-salsa)', 'var(--tq-anil)', 'var(--tq-comal)', 'var(--tq-oro)', 'var(--tq-morado-claro)'];
    for (var i = 0; i < 30; i++) {
      var bx = -6 + (i % 15) * 12, by = 6 + Math.floor(i / 15) * 14;
      band += R(bx, by, 1, 10, 'var(--tq-cafe-oscuro)') + R(bx + 1, by, 8, 3, cols[i % 5]) + R(bx + 1, by + 3, 6, 2, cols[i % 5]) + R(bx + 1, by + 5, 4, 2, cols[i % 5]) + R(bx + 1, by + 7, 2, 1, cols[i % 5]);
    }
    s += P.capa(0.8, band);
    var d = R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += persona('ana', 34, 38, { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', gorra: false });
    d += R(20, 58, 112, 5, 'var(--tq-madera)') + R(20, 58, 112, 1, 'var(--tq-madera-clara)') + R(24, 63, 4, 9, 'var(--tq-cafe-oscuro)') + R(124, 63, 4, 9, 'var(--tq-cafe-oscuro)');
    d += R(60, 46, 2, 12, 'var(--tq-piedra-oscura)') + R(56, 43, 10, 4, 'var(--tq-oro)') + R(58, 47, 6, 1, 'var(--tq-luz)');
    var imp = R(92, 48, 26, 10, 'var(--tq-piedra)') + R(92, 48, 26, 1, 'var(--tq-gris)') + R(96, 46, 18, 2, 'var(--tq-papel)') + R(114, 52, 2, 2, 'var(--tq-salsa-clara)');
    var hoja = R(97, 58, 16, 1, 'var(--tq-papel)');
    for (var f = 0; f < 9; f++) hoja += P.g('fila' + f, 0, 0, R(97, 59 + f * 3, 16, 3, 'var(--tq-papel)') + R(99, 60 + f * 3, 4, 1, 'var(--tq-piedra-oscura)') + R(105, 60 + f * 3, 6, 1, 'var(--tq-piedra)'), 'opacity="0"');
    d += P.hot('impresora', 'Tocar la impresora', 88, 42, 34, 20, imp) + P.flecha(105, 38) + hoja;
    s += P.capa(1, d + velo('c71-e3-m', 32));
    s += P.capa(0, P.g('hud', 0, 0, marco(124, 8, 32, 14, 'LIGA') + T(140, 18, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="equipos"')));
    return s;
  }

  /* ---------- escena 4: el marcador del estadio ---------- */
  function marcador() {
    var s = P.capa(0.25, cielo('c71-e4-c', -12, 40, 'var(--tq-noche)', 'var(--tq-ventana-noche)') + P.estrellas([[10, 6], [36, 2], [120, 4], [150, 10], [-10, 8]]));
    var gradas = R(-40, 34, 260, 20, 'var(--tq-piedra-oscura)') + R(-40, 34, 260, 1, 'var(--tq-piedra)');
    for (var x = -36; x < 220; x += 4) gradas += R(x, 38 + (x % 3), 2, 2, 'var(--tq-papel-sombra)', 'opacity=".35"');
    s += P.capa(0.5, gradas + torre(6) + torre(152));
    var campo = R(-40, 54, 260, 40, 'var(--tq-piedra-oscura)') + R(-40, 54, 260, 1, 'var(--tq-blanco)', 'opacity=".5"');
    campo += R(40, 66, 80, 28, 'var(--tq-arena)') + R(40, 66, 80, 1, 'var(--tq-crema-suave)') + R(76, 72, 8, 3, 'var(--tq-crema)') + R(78, 88, 4, 2, 'var(--tq-blanco)');
    s += P.capa(0.8, campo);
    var tab = marco(36, 6, 88, 40, 'VICTORIAS 2001') + T(80, 20, 'OAKLAND', 4, 'var(--tq-crema)');
    for (var k = 0; k < 3; k++) tab += R(58 + k * 15, 24, 13, 14, 'var(--tq-sombra)') + R(58 + k * 15, 24, 13, 1, 'var(--tq-piedra)');
    tab += T(80, 35.4, '000', 9, 'var(--tq-oro)', 'middle', 'data-id="gan" letter-spacing="2.2"') + T(80, 43, 'DE 162 PARTIDOS', 3.6, 'var(--tq-papel-sombra)');
    s += P.capa(1, P.hot('tablero', 'Tocar el marcador', 34, 2, 92, 46, tab) + P.flecha(80, 50, true) + velo('c71-e4-m', 44));
    return s;
  }

  window.CASO = {
    id: '7.1',
    transiciones: { 1: 'mosaico', 2: 'barrido', 3: { tipo: 'iris', x: 80, y: 30 }, 4: 'titulo' },
    titulo: 'MENOS DE 40 MILLONES',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    despues: ['Abres el expediente aquí mismo, en la página.', 'Apuestas antes de abrir la tabla de la liga.', 'Firmas qué número mirar antes de saber qué pasó en 2002.'],
    fuentes: [
      { t: 'Associated Press en ESPN.com (3 de abril de 2002). Study show salaries break $2 billion mark', u: 'https://www.espn.com/mlb/news/2002/0403/1362817.html',
        n: 'Las nóminas del día inaugural de 2002: Oakland, 39.7 millones de dólares (lugar 28 de 30); Yankees de Nueva York, 125.9 millones, la más alta.' },
      { t: 'Lahman Baseball Database (SABR), tablas Teams y Batting', u: 'https://sabr.org/lahman-database/',
        n: 'Los 102 partidos ganados por Oakland en 2001 y los equipos con los que jugaron Giambi, Damon e Isringhausen en 2002.' }
    ],
    escenas: [
      { alt: 'De noche, el estacionamiento de un estadio con dos torres de luz encendidas. Tres jugadores con maleta caminan hacia la salida. Al tocar a cada uno aparece adónde se va: Nueva York, Boston y San Luis.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: estadio,
        montar: function (g) {
          var vistos = {};
          luz(g, 'c71-e1-m', 130, 2, 2);
          g.enTocar(function (id) {
            if (!/^p\d$/.test(id) || vistos[id]) return;
            var i = +id.slice(1); vistos[id] = true;
            golpe(g, g.q('d' + i));
            var n = Object.keys(vistos).length;
            if (n < 3) { g.decir(['Firmó con Nueva York.', 'Firmó con Boston.', 'Firmó con San Luis.'][i]); return; }
            g.decir('Tres huecos en el equipo y poco dinero para llenarlos.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Oakland, California, invierno de 2001.', al: function (g) { g.portada('2001', 'OAKLAND'); } },
          { t: 'Tres jugadores importantes se van a equipos con más dinero.', al: function (g) {
            g.camara(16, 8, 128, 2600, g.E.sua);
            LLEGA.forEach(function (x, i) { caminar(g, g.q('m' + i), x, null, i); });
          } },
          { t: 'Toca a cada uno para ver adónde se va.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Pantalla de juego dividida en dos: a la izquierda Oakland, a la derecha Nueva York, cada uno con una columna de monedas vacía. Al tocarlas, las monedas suben: 39.7 millones de dólares para Oakland y 125.9 millones para Nueva York, y entre las dos cae un letrero VS.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: nomina,
        montar: function (g) {
          var hechas = {};
          luz(g, 'c71-e2-m', 80, 40, 2.4);
          g.enTocar(function (id) {
            var n = NOM.filter(function (x) { return x.id === id; })[0];
            if (!n || hechas[id]) return; hechas[id] = true;
            subirPila(g, n, function () {
              if (Object.keys(hechas).length < 2 || hechas.fin) { if (!hechas.fin) g.decir(id === 'oak' ? 'Oakland: 39.7 millones. Falta la otra columna.' : 'Nueva York: 125.9 millones. Falta la otra columna.'); return; }
              hechas.fin = true;
              golpe(g, g.q('vs'), function () { g.decir('Nueva York paga más de tres veces lo que paga Oakland.'); g.listo(); });
            });
          });
        },
        lineas: [
          { t: 'Abril de 2002: lo que paga cada equipo a sus jugadores.', al: function (g) { g.archivo('titular-ap-2002', { lado: 'centro', ms: 3600 }); } },
          { t: 'Toca cada columna de monedas.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una oficina de noche con banderines de los 30 equipos en la pared. Una persona del equipo trabaja junto a una lámpara. Al tocar la impresora, sale una hoja larga con renglones de números y un marcador cuenta hasta 30 equipos.',
        interactiva: true,
        camara: { x: 8, y: 6, w: 144 },
        arte: oficina,
        montar: function (g) {
          var visto = false;
          luz(g, 'c71-e3-m', 61, 46, 2);
          reposo(g, g.q('ana'), 1);
          g.enTocar(function (id) {
            if (id !== 'impresora' || visto) return; visto = true;
            var f = 0;
            function fin() { g.contar(g.q('equipos'), 0, 30, g.reducir ? 0 : 700); golpe(g, g.q('hud'), function () { g.decir('Treinta equipos, una temporada y decenas de números por equipo.'); g.listo(); }); }
            if (g.reducir) { for (var k = 0; k < 9; k++) g.op(g.q('fila' + k), 1); fin(); return; }
            var id2 = g.cada(120, function () { if (f >= 9) { clearInterval(id2); fin(); return; } g.op(g.q('fila' + f), 1); g.sfx('tic'); f++; });
          });
        },
        lineas: [
          { t: 'En la oficina, la impresora suelta la tabla de toda la liga.', al: function (g) { g.camara(24, 12, 112, 2400, g.E.sua); } },
          { t: 'Toca la impresora.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'El estadio de noche, con las gradas, el diamante de tierra y un marcador grande. Al tocarlo, los dígitos giran hasta 102 victorias de 162 partidos en 2001.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: marcador,
        montar: function (g) {
          var visto = false, gan = g.q('gan');
          luz(g, 'c71-e4-m', 80, 26, 2.2);
          g.enTocar(function (id) {
            if (id !== 'tablero' || visto) return; visto = true;
            g.contar(gan, 0, 102, g.reducir ? 0 : 1500, function (v) { return ('00' + v).slice(-3); }, g.E.sal);
            g.espera(g.reducir ? 0 : 1550, function () {
              g.chispas(80, 30, { n: 14, color: ['var(--tq-oro)', 'var(--tq-luz)'], v: 20, g: 20, vida: 600 });
              g.decir('Ahora hay que repetirlo sin ellos.'); g.listo();
            });
          });
        },
        lineas: [
          { t: 'En 2001, con ellos en el equipo, Oakland ganó 102 de 162 partidos.', al: function (g) { g.camara(16, 0, 128, 2400, g.E.sua); } },
          { t: 'Toca el marcador.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '7.1',
        lineas: ['La tabla de la liga queda sobre la mesa, completa y sin leer.', 'Cada número de esa tabla tiene un precio en el mercado.', '¿En qué número de esa tabla apostarías tu poco dinero?']
      })
    ]
  };
})();
