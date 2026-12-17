/* Caso 6.3 · «$5.05 la hora» (el salario mínimo de Nueva Jersey, 1992) — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. La apuesta, las cuentas, el informe del asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/salario-minimo-nj-1992.json): el 1 de abril de 1992 el salario mínimo de Nueva Jersey
   sube de $4.25 a $5.05 la hora; en febrero y marzo de 1992 se entrevista por teléfono a cientos de restaurantes de comida
   rápida (410 en total) y en noviembre y diciembre se vuelve a llamar a las mismas tiendas; en la primera ronda, las tiendas
   de Nueva Jersey tienen en promedio 20.44 empleos equivalentes de tiempo completo (tiempo completo cuenta 1, medio tiempo
   cuenta 1/2). Card y Krueger (AER 1994), tabla 3.
   Prueba de spoiler: la intro no dice qué pasó en noviembre, no muestra con qué se compara Nueva Jersey ni nombra a los
   autores, al estado vecino ni las herramientas del caso. Sin víctimas. Dirección de arte: cielo tramado, capas con parallax,
   empleados de 6 cuadros con sombra y reposo, una fuente de luz con penumbra por escena, marcos de HUD y golpes con
   anticipación. */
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
  /* ladrillo aparejado en un <pattern>: hiladas de 3 y juntas alternas */
  function ladrillo(id) {
    return '<defs><pattern id="' + id + '" width="8" height="8" patternUnits="userSpaceOnUse">' +
      R(0, 0, 8, 8, 'var(--tq-ladrillo)') + R(0, 0, 8, 1, 'var(--tq-salsa-clara)', 'opacity=".25"') +
      R(0, 3, 8, 1, 'var(--tq-ladrillo-oscuro)') + R(0, 7, 8, 1, 'var(--tq-ladrillo-oscuro)') +
      R(3, 0, 1, 3, 'var(--tq-ladrillo-oscuro)') + R(7, 4, 1, 3, 'var(--tq-ladrillo-oscuro)') + '</pattern></defs>';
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

  /* ---------- la gente de la tienda: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  var UNIFORME = { camisa: 'var(--tq-salsa)', luz: 'var(--tq-salsa-clara)', pantalon: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe-oscuro)', gorra: true };
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');               // pies
    s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');      // piernas
    s += R(4, 9 + b, 8, 10, p.camisa) + R(4, 9 + b, 1, 9, p.luz) + R(11, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(4, 17 + b, 8, 1, 'var(--tq-tinta)', 'opacity=".5"');                                              // cinturón
    s += R(3, 10 + b, 1, 7, p.luz);                                                                          // brazo de atrás
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(4, 3 + b, 1, 4, p.pelo) + R(11, 3 + b, 1, 2, p.pelo);
    if (p.gorra) s += R(4, 1 + b, 8, 2, p.camisa) + R(4, 1 + b, 3, 1, p.luz) + R(10, 3 + b, 4, 1, 'var(--tq-ladrillo-oscuro)');
    else s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 2, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(12 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');         // brazo de enfrente
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function persona(id, x, y, p, extra) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p || UNIFORME);
    s += '<g data-id="' + id + '-exc" opacity="0" pointer-events="none">' + R(6, -10, 4, 1, 'var(--tq-comal)') + R(9, -9, 1, 2, 'var(--tq-comal)') +
      R(7, -7, 2, 1, 'var(--tq-comal)') + R(7, -6, 1, 1, 'var(--tq-comal)') + R(7, -4, 1, 1, 'var(--tq-comal)') + '</g>';
    return P.g(id, x, y, s, extra);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo */
  function caminar(g, el, x2, fin) {
    var x = el._x, y = el._y, k = 0;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    var id = g.cada(110, function () {
      x += 3; k = (k + 1) % 6;
      if (x >= x2) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); reposo(g, el); if (fin) fin(); }); return; }
      g.pos(el, x, y); verCuadro(el, k);
    });
  }
  /* reposo: respira (sube 1 unidad cada 2 s) y parpadea cada 3 a 5 s, con fase propia para que no se muevan a la vez */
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
  /* golpe: anticipación (sube y se encoge), caída, congelar, aplastar y estirar, polvo, sacudida y rebote */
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
  /* luz con penumbra: velo azulado con un hueco escalonado que se coloca sobre la fuente de luz */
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

  /* ---------- escena 1: un restaurante de comida rápida, de noche ---------- */
  function calle() {
    var s = P.capa(0.25, cielo('c63-e1-c', -12, 52, 'var(--tq-noche)', 'var(--tq-ventana-noche)') +
      P.estrellas([[6, 6], [22, 12], [40, 4], [62, 10], [88, 5], [112, 9], [170, 7], [-14, 9]]) + P.luna(138, 11));
    var sil = '';                                                         // pueblo lejano, en un solo tono
    [[-30, 14, 10], [-12, 18, 8], [10, 12, 12], [26, 20, 9], [50, 14, 11], [70, 22, 8], [96, 16, 10], [118, 20, 12], [146, 14, 9], [170, 18, 10]].forEach(function (c) {
      sil += R(c[0], 52 - c[2], c[1], c[2] + 4, 'var(--tq-morado)') + R(c[0] + 2, 50 - c[2], c[1] - 4, 2, 'var(--tq-morado)');
    });
    sil += R(84, 26, 2, 22, 'var(--tq-morado)') + R(92, 26, 2, 22, 'var(--tq-morado)') + R(80, 20, 18, 7, 'var(--tq-morado)') + R(82, 18, 14, 2, 'var(--tq-morado)');
    s += P.capa(0.5, sil + R(-40, 54, 260, 2, 'var(--tq-morado)'));
    var via = R(-40, 56, 260, 9, 'var(--tq-piedra-oscura)') + R(-40, 56, 260, 1, 'var(--tq-gris)', 'opacity=".5"');
    for (var x = -36; x < 220; x += 14) via += R(x, 60, 6, 1, 'var(--tq-papel-sombra)', 'opacity=".6"');
    via += P.g('auto', -40, 0, R(0, 57, 16, 4, 'var(--tq-anil)') + R(3, 54, 9, 3, 'var(--tq-anil)') + R(4, 55, 3, 2, 'var(--tq-vidrio)') + R(8, 55, 3, 2, 'var(--tq-vidrio)') +
      R(2, 61, 3, 2, 'var(--tq-negro)') + R(11, 61, 3, 2, 'var(--tq-negro)') + R(16, 58, 1, 1, 'var(--tq-luz)') + R(17, 57, 8, 3, 'var(--tq-luz)', 'opacity=".25"'));
    s += P.capa(0.8, via);
    // el restaurante: muro de ladrillo con techo y franja salsa, ventanal con luz, puerta y letrero
    var h = ladrillo('c63-e1-lad') + R(-40, 65, 260, 30, 'var(--tq-suelo)') + R(-40, 65, 260, 1, 'var(--tq-piedra)', 'opacity=".6"');
    for (x = -36; x < 220; x += 12) h += R(x, 66, 1, 24, 'var(--tq-piedra-oscura)', 'opacity=".5"');
    h += R(50, 32, 90, 34, 'url(#c63-e1-lad)') + R(50, 32, 2, 34, 'var(--tq-salsa-clara)', 'opacity=".4"') + R(138, 32, 2, 34, 'var(--tq-ladrillo-oscuro)');
    h += R(46, 26, 98, 7, 'var(--tq-salsa)') + R(46, 26, 98, 1, 'var(--tq-salsa-clara)') + R(46, 32, 98, 1, 'var(--tq-ladrillo-oscuro)') + R(46, 29, 98, 1, 'var(--tq-crema)', 'opacity=".7"');
    h += R(74, 18, 42, 8, 'var(--tq-panel)') + R(74, 18, 42, 1, 'var(--tq-piedra)') + T(95, 24, 'COMIDA RAPIDA', 3.8, 'var(--tq-luz)');
    h += R(56, 37, 46, 22, 'var(--tq-ventana)') + R(56, 37, 46, 1, 'var(--tq-piedra)') + R(78, 37, 2, 22, 'var(--tq-piedra-oscura)') + R(56, 58, 46, 2, 'var(--tq-piedra)');
    h += R(58, 39, 3, 6, 'var(--tq-luz)', 'opacity=".6"') + R(82, 39, 3, 6, 'var(--tq-luz)', 'opacity=".6"');
    h += R(110, 40, 16, 26, 'var(--tq-piedra-oscura)') + R(112, 42, 12, 24, 'var(--tq-ventana)', 'data-id="puerta"') + R(112, 42, 1, 24, 'var(--tq-luz)', 'opacity=".5"') + R(121, 53, 2, 2, 'var(--tq-piedra)');
    h += R(54, 66, 50, 3, 'var(--tq-luz)', 'opacity=".3"') + R(110, 66, 16, 2, 'var(--tq-luz)', 'opacity=".3"');
    var viejo = R(84, 41, 16, 12, 'var(--tq-papel)') + R(84, 52, 16, 1, 'var(--tq-papel-sombra)') + T(92, 47, '$4.25', 4, 'var(--tq-comal-texto)') + T(92, 51.5, 'LA HORA', 3.6, 'var(--tq-comal-texto)');
    var nuevo = P.g('nuevo', 0, 0, R(83, 40, 18, 14, 'var(--tq-crema)') + R(83, 40, 18, 1, 'var(--tq-blanco)') + R(83, 53, 18, 1, 'var(--tq-papel-sombra)') +
      T(92, 47, '$5.05', 4.4, 'var(--tq-salsa)') + T(92, 51.5, 'LA HORA', 3.6, 'var(--tq-comal-texto)'), 'opacity="0"');
    h += P.hot('cartel', 'Tocar el cartel de la ventana', 81, 38, 22, 18, P.g('viejo', 0, 0, viejo) + nuevo);
    h += P.flecha(92, 34);
    s += P.capa(1, h + persona('emp', -24, 38, null, 'pointer-events="none"') + velo('c63-e1-m'));
    var farol = function (x) { return R(x + 3, 30, 2, 60, 'var(--tq-anil-gris)') + R(x, 26, 8, 4, 'var(--tq-anil-gris)') + R(x + 1, 30, 6, 1, 'var(--tq-luz)') + R(x + 3, 30, 1, 60, 'var(--tq-gris)', 'opacity=".5"'); };
    s += P.capa(1.35, farol(-14) + farol(166));
    return s;
  }

  /* ---------- escena 2: la cocina a la hora de la comida ---------- */
  var JORNADA = [1, 0.5, 1, 0.5];
  function cocina() {
    var s = P.capa(0.5, (function () {
      var a = R(-40, -10, 260, 64, 'var(--tq-pared)');
      for (var y = -6; y < 54; y += 6) a += R(-40, y, 260, 1, 'var(--tq-crema-suave)', 'opacity=".25"');
      for (var x = -36; x < 220; x += 6) a += R(x, -10, 1, 64, 'var(--tq-crema-suave)', 'opacity=".2"');
      return a;
    })());
    var m = R(10, 4, 70, 10, 'var(--tq-piedra)') + R(10, 4, 70, 1, 'var(--tq-papel-sombra)') + R(14, 14, 62, 3, 'var(--tq-piedra-oscura)');
    m += R(100, 6, 48, 22, 'var(--tq-tinta)') + R(100, 6, 48, 1, 'var(--tq-piedra)');
    for (var l = 0; l < 4; l++) m += R(104, 10 + l * 4, 26, 1, 'var(--tq-crema)', 'opacity=".6"') + R(136, 10 + l * 4, 8, 1, 'var(--tq-oro)', 'opacity=".8"');
    s += P.capa(0.8, m);
    var c = R(-40, 64, 260, 30, 'var(--tq-suelo)');
    for (var x = -40; x < 220; x += 8) c += R(x, 64, 4, 30, 'var(--tq-piedra)', 'opacity=".25"');
    c += R(-40, 50, 260, 8, 'var(--tq-piedra-oscura)') + R(-40, 50, 260, 1, 'var(--tq-gris)') + R(14, 47, 60, 3, 'var(--tq-comal)') + R(14, 47, 60, 1, 'var(--tq-oro)');
    [20, 34, 48, 62].forEach(function (x) { c += R(x, 45, 7, 2, 'var(--tq-cafe)') + R(x, 45, 7, 1, 'var(--tq-madera-clara)'); });
    var xs = [16, 50, 84, 118];
    xs.forEach(function (x, i) {
      var et = P.g('et' + i, 0, 0, R(x - 1, 22, 18, 7, 'var(--tq-panel)') + R(x - 1, 22, 18, 1, 'var(--tq-piedra)') +
        T(x + 8, 27.4, JORNADA[i] === 1 ? '1' : '1/2', 4.2, JORNADA[i] === 1 ? 'var(--tq-luz)' : 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
      c += P.hot('p' + i, 'Tocar a la persona ' + (i + 1) + ' de la cocina', x - 2, 29, 20, 38, persona('t' + i, x, 37, i % 2 ? { camisa: 'var(--tq-salsa)', luz: 'var(--tq-salsa-clara)', pantalon: 'var(--tq-anil-gris)', pelo: 'var(--tq-negro)', gorra: false } : UNIFORME)) + et;
      c += P.g('fl' + i, 0, 0, P.flecha(x + 8, 24), '');
    });
    s += P.capa(1, c + velo('c63-e2-m', 40));
    s += P.capa(1.3, R(-40, 78, 260, 14, 'var(--tq-madera)') + R(-40, 78, 260, 1, 'var(--tq-madera-clara)') + R(-40, 79, 260, 1, 'var(--tq-cafe)', 'opacity=".6"'));
    s += P.capa(0, P.g('hud', 0, 0, marco(98, 8, 42, 14, 'EQUIVALENTES') + T(119, 18, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="suma"')));
    return s;
  }

  /* ---------- escena 3: la oficina del gerente ---------- */
  function oficina() {
    var s = P.capa(0.5, R(-40, -10, 260, 66, 'var(--tq-pared)') + R(-40, 52, 260, 4, 'var(--tq-piedra)', 'opacity=".5"') +
      R(8, 10, 34, 24, 'var(--tq-madera)') + R(9, 11, 32, 22, 'var(--tq-cafe)') + R(12, 14, 9, 7, 'var(--tq-papel)') + R(24, 13, 10, 8, 'var(--tq-papel-sombra)') + R(15, 24, 12, 6, 'var(--tq-papel)'));
    var turnos = R(112, 8, 38, 30, 'var(--tq-papel)') + R(112, 37, 38, 1, 'var(--tq-papel-sombra)') + T(131, 14, 'TURNOS', 3.6, 'var(--tq-comal-texto)');
    for (var f = 0; f < 5; f++) turnos += R(116, 17 + f * 4, 4, 2, 'var(--tq-piedra)') + R(122, 17 + f * 4, 8 + (f * 7) % 18, 2, 'var(--tq-anil)');
    s += P.capa(0.8, turnos);
    var d = R(-40, 70, 260, 24, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += persona('ger', 74, 40, { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)', gorra: false });
    d += R(30, 58, 100, 5, 'var(--tq-madera)') + R(30, 58, 100, 1, 'var(--tq-madera-clara)') + R(34, 63, 4, 9, 'var(--tq-cafe-oscuro)') + R(122, 63, 4, 9, 'var(--tq-cafe-oscuro)');
    d += R(42, 46, 2, 12, 'var(--tq-piedra-oscura)') + R(38, 43, 10, 4, 'var(--tq-oro)') + R(40, 47, 6, 1, 'var(--tq-luz)');
    d += R(98, 53, 16, 5, 'var(--tq-papel)') + R(99, 54, 14, 1, 'var(--tq-papel-sombra)');
    var calc = R(56, 46, 20, 12, 'var(--tq-tinta)') + R(56, 46, 20, 1, 'var(--tq-piedra)') + R(58, 48, 16, 5, 'var(--tq-vidrio)') +
      T(73.5, 52, '4.25', 3.8, 'var(--tq-tinta)', 'end', 'data-id="pantalla"');
    for (var b = 0; b < 4; b++) calc += R(58 + b * 4, 55, 3, 2, 'var(--tq-piedra)');
    d += P.hot('calc', 'Tocar la calculadora del gerente', 54, 44, 24, 16, calc) + P.flecha(66, 40);
    s += P.capa(1, d + velo('c63-e3-m', 30));
    s += P.capa(0, P.g('hud', 0, 0, marco(4, 44, 46, 14, 'POR HORA') + T(27, 54, '+$0.80', 5, 'var(--tq-comal)', 'middle')));
    return s;
  }

  /* ---------- escena 4: el teléfono y el calendario ---------- */
  function llamadas() {
    var s = P.capa(0.25, cielo('c63-e4-c', -10, 40, 'var(--tq-cielo)', 'var(--tq-cielo-bajo)'));
    s += P.capa(0.5, R(-40, -10, 64, 70, 'var(--tq-pared)') + R(66, -10, 140, 70, 'var(--tq-pared)') + R(24, 40, 42, 20, 'var(--tq-pared)') +
      R(24, 6, 42, 2, 'var(--tq-piedra)') + R(44, 8, 2, 32, 'var(--tq-piedra)') + R(24, 22, 42, 1, 'var(--tq-piedra)') +
      R(-6, 40, 30, 3, 'var(--tq-morado)', 'opacity=".4"'));
    var cal = R(104, 4, 30, 30, 'var(--tq-papel)') + R(104, 4, 30, 7, 'var(--tq-salsa)') + R(104, 33, 30, 1, 'var(--tq-papel-sombra)') +
      T(119, 9.5, 'FEB', 4.2, 'var(--tq-crema)', 'middle', 'data-id="mescal"') + T(119, 16, '1992', 3.6, 'var(--tq-comal-texto)');
    for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) cal += R(107 + c * 4, 19 + r * 4, 2, 2, 'var(--tq-piedra)');
    cal += P.g('hojacal', 0, 0, R(104, 4, 30, 30, 'var(--tq-papel-pliegue)'), 'opacity="0"');
    var m = P.hot('calendario', 'Tocar el calendario para pasar a noviembre', 102, 2, 34, 34, cal) + P.flecha(119, 36, true);
    s += P.capa(0.8, m);
    var d = R(-40, 70, 260, 24, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += persona('eco1', 20, 40, { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', gorra: false });
    d += persona('eco2', 64, 40, { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', pantalon: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe-oscuro)', gorra: false });
    d += R(6, 58, 74, 5, 'var(--tq-madera)') + R(6, 58, 74, 1, 'var(--tq-madera-clara)') + R(10, 63, 4, 9, 'var(--tq-cafe-oscuro)') + R(72, 63, 4, 9, 'var(--tq-cafe-oscuro)');
    d += R(14, 50, 22, 8, 'var(--tq-papel)') + R(14, 50, 22, 1, 'var(--tq-blanco)');
    for (var l = 0; l < 3; l++) d += R(16, 52 + l * 2, 18, 1, 'var(--tq-piedra)', 'opacity=".6"');
    d += R(46, 53, 14, 5, 'var(--tq-tinta)') + R(46, 53, 14, 1, 'var(--tq-piedra)') + P.g('auricular', 0, 0, R(45, 50, 16, 3, 'var(--tq-tinta)') + R(45, 50, 3, 4, 'var(--tq-tinta)') + R(58, 50, 3, 4, 'var(--tq-tinta)'));
    s += P.capa(1, d + velo('c63-e4-m', 36));
    s += P.capa(0, P.g('hud', 0, 0, marco(84, 50, 56, 26, 'NUEVA JERSEY') +
      T(112, 59, 'FEB 1992', 3.8, 'var(--tq-crema)', 'middle', 'data-id="mes"') +
      T(112, 67.5, '', 6, 'var(--tq-luz)', 'middle', 'data-id="cifra"') + T(112, 73, 'POR TIENDA', 3.6, 'var(--tq-papel-sombra)')));
    return s;
  }

  window.CASO = {
    id: '6.3',
    transiciones: { 1: 'puerta', 2: 'barrido', 3: 'mosaico', 4: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: '$5.05 LA HORA',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas antes de hacer una sola resta.', 'Firmas tu recomendación antes de saber qué pasó.'],
    fuentes: [
      { t: 'Card, D. y Krueger, A. B. (1994). Minimum Wages and Employment: A Case Study of the Fast-Food Industry… American Economic Review 84(4)', u: 'https://fairmodel.econ.yale.edu/ec438/card1.pdf',
        n: 'El aumento del 1 de abril de 1992 ($4.25 a $5.05), la encuesta por teléfono a restaurantes de comida rápida, cómo se cuentan los empleos equivalentes y el promedio de febrero y marzo de 1992 (20.44 por tienda en Nueva Jersey).' },
      { t: 'Card, D. y Krueger, A. B. (1993). NBER Working Paper 4509', u: 'https://www.nber.org/papers/w4509',
        n: 'La versión de trabajo del mismo estudio, con las mismas fechas de las dos rondas de llamadas.' }
    ],
    escenas: [
      { alt: 'De noche, en una calle de Nueva Jersey, un restaurante de comida rápida con muro de ladrillo y un ventanal encendido. Un empleado con gorra llega caminando. En la ventana hay un cartel que dice 4.25 dólares la hora; al tocarlo, cae uno nuevo que dice 5.05.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: calle,
        montar: function (g) {
          var visto = false, hueco = g.q('c63-e1-m-hueco'), esc = g.q('c63-e1-m-esc');
          g.pos(hueco, 82, 50); esc.setAttribute('transform', 'scale(1.6)');
          parpadeo(g, esc, 1.6);
          (function pasa() { var a = g.q('auto'); g.pos(a, -40, 0); g.mover(a, 200, 0, g.reducir ? 0 : 7000, g.E.lin, function () { if (!g.reducir) g.espera(2500, pasa); }); })();
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(g.q('viejo'), 0);
            golpe(g, g.q('nuevo'), function () {
              g.decir('Ochenta centavos más por cada hora: casi 19 % más.');
              g.listo();
            });
          });
        },
        lineas: [
          { t: 'Nueva Jersey, Estados Unidos, 1 de abril de 1992.', al: function (g) { g.portada('1992', 'NUEVA JERSEY', function () { g.archivo('puente-trenton', { lado: 'izq', ms: 4200 }); }); } },
          { t: 'El salario mínimo del estado sube de $4.25 a $5.05 la hora.', al: function (g) {
            g.camara(28, 12, 112, 2600, g.E.sua);
            var emp = g.q('emp');
            caminar(g, emp, 106, function () { g.anim(400, function (t) { g.op(emp, 1 - t); }, g.E.lin); });
          } },
          { t: 'Toca el cartel de la ventana.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'La cocina del restaurante, con la plancha encendida y cuatro empleados. Al tocar a cada uno aparece cuánto cuenta: 1 si trabaja tiempo completo y 1/2 si trabaja medio tiempo. Un marcador suma 3 empleos equivalentes.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: cocina,
        montar: function (g) {
          var tocados = {}, suma = 0, sumaEl = g.q('suma'), hueco = g.q('c63-e2-m-hueco'), esc = g.q('c63-e2-m-esc');
          g.pos(hueco, 66, 34); esc.setAttribute('transform', 'scale(2.2)');
          parpadeo(g, esc, 2.2);
          [0, 1, 2, 3].forEach(function (i) { reposo(g, g.q('t' + i), i); });
          g.cada(700, function (n) { if (n % 2) g.chispas(24 + (n % 4) * 12, 45, { n: 3, color: 'var(--tq-papel-sombra)', v: 6, g: -10, vida: 900, ang: -Math.PI / 2, abre: 0.8 }); });
          g.enTocar(function (id) {
            var i = +String(id).slice(1);
            if (!/^p\d$/.test(id) || tocados[i]) return;
            tocados[i] = true; suma += JORNADA[i];
            g.op(g.q('fl' + i), 0);
            g.pop(g.q('et' + i), 300);
            sumaEl.textContent = suma.toFixed(1);
            var n = Object.keys(tocados).length;
            if (n < 4) { g.decir(JORNADA[i] === 1 ? 'Tiempo completo: cuenta 1.' : 'Medio tiempo: cuenta 1/2.'); return; }
            golpe(g, g.q('hud'));
            g.decir('Dos de tiempo completo y dos de medio tiempo: 3 empleos equivalentes.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Adentro, la cocina a la hora de la comida.', al: function (g) { g.camara(10, 6, 144, 2400, g.E.sua); } },
          { t: 'Toca a cada persona: tiempo completo cuenta 1; medio tiempo, 1/2.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'La oficina del gerente, con un tablero de turnos en la pared y una lámpara sobre el escritorio. Al tocar la calculadora, la pantalla pasa de 4.25 a 5.05 y sobre el gerente aparece un signo de interrogación.',
        interactiva: true,
        camara: { x: 16, y: 10, w: 128 },
        arte: oficina,
        montar: function (g) {
          var visto = false, hueco = g.q('c63-e3-m-hueco'), esc = g.q('c63-e3-m-esc'), pant = g.q('pantalla'), hud = g.q('hud');
          g.pos(hueco, 43, 48); esc.setAttribute('transform', 'scale(2)');
          parpadeo(g, esc, 2);
          reposo(g, g.q('ger'), 1);
          g.op(hud, 0);
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.contar(pant, 425, 505, g.reducir ? 0 : 900, function (v) { return (v / 100).toFixed(2); }, g.E.sal);
            g.espera(g.reducir ? 0 : 1000, function () {
              golpe(g, hud, function () {
                var exc = g.q('ger-exc'); g.op(exc, 1); g.pop(exc, 300);
                g.decir('Cada hora de cada persona cuesta 80 centavos más. ¿Recortará turnos?');
                g.listo();
              });
            });
          });
        },
        lineas: [
          { t: 'En el libro de texto, si la hora cuesta más, se contrata menos.', al: function (g) { g.camara(24, 16, 112, 2400, g.E.sua); } },
          { t: 'Toca la calculadora del gerente.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una oficina con ventana de día. Dos personas junto a un escritorio con un teléfono y una lista de restaurantes. Un marcador dice: febrero de 1992, 20.4 empleos equivalentes por tienda en Nueva Jersey. Al tocar el calendario, sus hojas pasan hasta noviembre, el teléfono suena y el marcador queda en signo de interrogación.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: llamadas,
        montar: function (g) {
          var visto = false, hueco = g.q('c63-e4-m-hueco'), esc = g.q('c63-e4-m-esc'), cifra = g.q('cifra'), mes = g.q('mes'), mescal = g.q('mescal'), hoja = g.q('hojacal');
          g.pos(hueco, 40, 40); esc.setAttribute('transform', 'scale(2.4)');
          reposo(g, g.q('eco1'), 0); reposo(g, g.q('eco2'), 2);
          g.enTocar(function () {
            if (visto) return; visto = true;
            var meses = ['MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV'], i = 0;
            function fin() {
              cifra.setAttribute('data-fin', '1'); mescal.textContent = 'NOV'; mes.textContent = 'NOV 1992'; g.op(hoja, 0); cifra.textContent = '?';
              golpe(g, cifra, function () {
                var a = g.q('auricular'); g.pos(a, 0, 0);
                g.vaiven(a, 1, 160, 0);
                g.decir('Noviembre: vuelven a llamar a las mismas tiendas.');
                g.listo();
              });
            }
            if (g.reducir) { fin(); return; }
            var id = g.cada(160, function () {
              if (i >= meses.length) { clearInterval(id); fin(); return; }
              mescal.textContent = meses[i++]; g.op(hoja, i % 2 ? 1 : 0); g.sfx('tic');
            });
          });
        },
        lineas: [
          { t: 'Antes del aumento, dos economistas llaman a cientos de restaurantes.', al: function (g) { g.camara(0, 4, 144, 2400, g.E.sua); } },
          { t: 'Febrero de 1992: en promedio, 20.4 empleos equivalentes por tienda.', al: function (g) {
            var cifra = g.q('cifra');
            if (cifra.getAttribute('data-fin')) return;
            g.contar(cifra, 0, 204, g.reducir ? 0 : 1200, function (v) { return (v / 10).toFixed(1); }, g.E.sal);
          } },
          { t: 'Toca el calendario para pasar a noviembre.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '6.3',
        lineas: ['Las respuestas de noviembre llegan al expediente.', 'Durante años, los economistas discuten qué significan.', '¿Qué le hizo el aumento a esos empleos?']
      })
    ]
  };
})();
