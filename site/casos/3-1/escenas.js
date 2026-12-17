/* Caso 3.1 · «Uno en 73 millones» (Chester, 1999) — intro corta de 3 escenas (formato del costo del error).
   Solo la intro: gancho público. La apuesta, las cuentas, las dos explicaciones y la revelación viven en caso.html.
   Hechos verificados (casos/staging/sally-clark.json): el 9 de noviembre de 1999, en el tribunal de Chester, un jurado
   declaró culpable a una madre, por mayoría de 10 contra 2, de la muerte de sus dos bebés (R v Clark [2003] EWCA Crim
   1020, párr. 1); un médico experto dijo al jurado que la probabilidad de dos muertes súbitas en una familia así era de
   «aproximadamente 1 en 73 millones» (párr. 96); la cifra llegó a la prensa (Royal Statistical Society, 23 oct 2001);
   pasó tres años en prisión (BMJ, 2007).
   Prueba de spoiler: la intro no dice cómo se hizo la cuenta, no muestra el 1 en 8,543, no nombra herramientas ni dice
   que la condena se anuló. Caso con víctimas (docs/GUIA_CASOS.md): sin nombres, sin la familia ni sus fotos, sin
   sonido ni destello en la cifra. Dirección de arte: cielo tramado al anochecer, 5 capas con parallax, transeúntes de
   6 cuadros con sombra y reposo, farol con cono escalonado, sala con haz de luz y penumbra, cifra en marco de HUD con
   odómetro y golpe sin destello. */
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
  function cielo(pre, y0, y1, a, b, x, w) {
    var s = '<defs>', n = 5, h = (y1 - y0) / n; x = x == null ? -80 : x; w = w || 320;
    for (var i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(x, y0 + Math.round(i * h), w, Math.min(Math.ceil(h) + 1, y1 - y0 - Math.round(i * h)), 'url(#' + pre + i + ')');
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
  /* golpe sin destello ni sonido (la cifra de un caso con víctimas): anticipación, caída, aplastar, polvo y rebote */
  function golpe(g, el, fin) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.chispas(cx, cy, { n: 10, color: 'var(--tq-papel-sombra)', v: 16, g: 6, vida: 420, ang: Math.PI, abre: Math.PI });
        g.sacudir();
        g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
      });
    });
  }
  /* penumbra: velo con un hueco escalonado sobre el punto de interés, que parpadea a pasos */
  function velo(pre) {
    var hueco = P.disco(0, 0, 34, 'var(--tq-gris)') + P.disco(0, 0, 25, 'var(--tq-pared)') + P.disco(0, 0, 17, 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".6" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.96, 1, 1, 0.92, 1, 0.98, 1, 1, 0.9, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  function ojos(el, v) { [].forEach.call(el.querySelectorAll('[data-ojos]'), function (o) { o.setAttribute('opacity', v); }); }
  /* reposo: respira (alterna los cuadros 0 y 1, el cuerpo sube 1 unidad) cada ~2 s y parpadea cada 3 a 5 s */
  function reposo(g, el, desfase) {
    if (g.reducir) return;
    var n = desfase || 0, sig = 3 + (n % 3);
    g.cada(1000, function () {
      n++;
      if (el.querySelector('[data-f="1"]')) verCuadro(el, n % 2 ? 1 : 0);
      if (n >= sig) { sig = n + 3 + Math.floor(Math.random() * 3); ojos(el, 0); g.espera(130, function () { ojos(el, 1); }); }
    });
  }

  /* ---------- transeúnte: 8 x 15, por piezas, 6 cuadros de caminar (escala de la plaza) ---------- */
  var PA = [1, 2, 3, 4, 3, 2], PB = [4, 3, 2, 1, 2, 3], BR = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  function paso(k, abrigo, luz) {
    var b = SUBE[k], s = '';
    s += R(PB[k], 10 + b, 1, 4 - b, 'var(--tq-sombra)') + R(PB[k], 14, 2, 1, 'var(--tq-negro)');        // pierna de atrás
    s += R(PA[k], 10 + b, 1, 4 - b, 'var(--tq-traje)') + R(PA[k], 14, 2, 1, 'var(--tq-negro)');         // pierna de adelante
    s += R(2, 5 + b, 4, 6, abrigo) + R(2, 5 + b, 1, 6, luz);                                            // abrigo con luz a la izquierda
    s += R(3 + BR[k], 6 + b, 1, 4, 'var(--tq-sombra)', 'opacity=".55"');                                 // brazo que oscila
    s += R(3, 1 + b, 3, 4, 'var(--tq-piel)') + R(3, 1 + b, 3, 1, 'var(--tq-cafe-oscuro)') + R(3, 2 + b, 1, 1, 'var(--tq-cafe-oscuro)');
    s += '<g data-ojos="1">' + R(5, 2 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function transeunte(id, x, y, abrigo, luz, espejo) {
    var cuerpo = '';
    for (var k = 0; k < 6; k++) cuerpo += paso(k, abrigo, luz);
    return P.g(id, x, y, R(1, 15, 6, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(2, 16, 4, 1, 'var(--tq-sombra)', 'opacity=".3"') +
      '<g' + (espejo ? ' transform="translate(8 0) scale(-1 1)"' : '') + '>' + cuerpo + '</g>');
  }
  /* camina hasta x2 a 1 unidad por cuadro (con esta pierna los pies no patinan); al llegar frena y queda en reposo */
  function caminar(g, el, x2, fin) {
    var x = el._x, y = el._y, dir = x2 > x ? 1 : -1, k = 0;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    var id = g.cada(110, function () {
      x += dir; k = (k + 1) % 6;
      if ((x2 - x) * dir <= 0) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); if (fin) fin(); }); return; }
      g.pos(el, x, y); verCuadro(el, k);
    });
  }

  /* ---------- escena 1: el tribunal de Chester al anochecer ---------- */
  function columnas(x0, n, paso, y0, y1) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var x = x0 + i * paso;
      s += R(x, y0, 4, y1 - y0, 'var(--tq-piedra)') + R(x, y0, 1, y1 - y0, 'var(--tq-arena)') + R(x + 3, y0, 1, y1 - y0, 'var(--tq-papel-sombra)');
      s += R(x - 1, y0, 6, 2, 'var(--tq-arena)') + R(x - 1, y1 - 2, 6, 2, 'var(--tq-piedra-oscura)');                // capitel y basa
    }
    return s;
  }
  function tribunal() {
    var s = P.capa(0.25, cielo('c31-e1-c', -12, 48, 'var(--tq-noche)', 'var(--tq-morado-claro)') +
      P.estrellas([[6, 4], [28, 9], [52, 3], [118, 6], [146, 3], [174, 8], [-18, 6]]) + P.luna(136, 10));
    var muro = '';                                                         // la muralla y las torres, lejanas y en un solo tono
    for (var x = -70; x < 250; x += 6) muro += R(x, 36, 4, 2, 'var(--tq-morado)');
    muro += R(-70, 38, 320, 14, 'var(--tq-morado)');
    [[-40, 10], [8, 12], [150, 10], [196, 12]].forEach(function (t) { muro += R(t[0], 38 - t[1], 10, t[1], 'var(--tq-morado)') + R(t[0] - 1, 36 - t[1], 3, 2, 'var(--tq-morado)') + R(t[0] + 4, 36 - t[1], 3, 2, 'var(--tq-morado)') + R(t[0] + 8, 36 - t[1], 3, 2, 'var(--tq-morado)'); });
    s += P.capa(0.5, muro);
    var medio = '';                                                        // casas a los lados de la plaza
    [[-60, 26], [-28, 30], [148, 28], [178, 24]].forEach(function (c, i) {
      medio += R(c[0], 62 - c[1], 30, c[1], i % 2 ? 'var(--tq-ladrillo-oscuro)' : 'var(--tq-pared)') + R(c[0], 62 - c[1], 30, 1, 'var(--tq-piedra-oscura)') + R(c[0], 62 - c[1], 1, c[1], 'var(--tq-ladrillo)');
      for (var v = 0; v < 3; v++) medio += R(c[0] + 4 + v * 9, 66 - c[1], 4, 5, 'var(--tq-ventana-noche)', 'data-v="' + (i * 3 + v) + '"');
    });
    s += P.capa(0.8, medio + R(-80, 60, 320, 4, 'var(--tq-piedra-oscura)', 'opacity=".5"'));
    // el edificio: alas, pórtico de seis columnas, frontón escalonado y escalinata; luz arriba a la izquierda
    var e = R(-80, 64, 320, 30, 'var(--tq-suelo)') + R(-80, 64, 320, 1, 'var(--tq-piedra-oscura)', 'opacity=".6"');
    for (x = -70; x < 240; x += 12) e += R(x, 72 + (x % 24 ? 0 : 6), 7, 1, 'var(--tq-papel-sombra)', 'opacity=".3"');
    [[16, 40], [108, 40]].forEach(function (a, i) {
      e += R(a[0], 30, a[1] - 4, 34, 'var(--tq-piedra-oscura)') + R(a[0], 30, a[1] - 4, 2, 'var(--tq-arena)') + R(a[0], 30, 1, 34, 'var(--tq-arena)');
      e += R(a[0], 52, a[1] - 4, 1, 'var(--tq-papel-sombra)');
      for (var f = 0; f < 2; f++) for (var c = 0; c < 3; c++) e += R(a[0] + 4 + c * 11, 35 + f * 15, 5, 8, 'var(--tq-ventana-noche)', 'data-c="' + (i * 6 + f * 3 + c) + '"') + R(a[0] + 3 + c * 11, 43 + f * 15, 7, 1, 'var(--tq-arena)');
    });
    e += R(52, 26, 56, 38, 'var(--tq-papel-sombra)');                    // muro del fondo del pórtico, en sombra
    e += R(76, 38, 8, 18, 'var(--tq-cafe-oscuro)') + R(76, 38, 8, 1, 'var(--tq-madera)') + R(76, 38, 1, 18, 'var(--tq-madera)') + R(82, 47, 1, 1, 'var(--tq-oro)');
    e += P.g('puertaLuz', 0, 0, R(77, 39, 6, 17, 'var(--tq-luz)', 'opacity=".55"'), 'opacity="0"');
    e += R(52, 22, 56, 4, 'var(--tq-arena)') + R(52, 25, 56, 1, 'var(--tq-piedra-oscura)');   // entablamento
    for (var p = 0; p < 4; p++) e += R(54 + p * 6, 18 - p * 2, 52 - p * 12, 2, p % 2 ? 'var(--tq-piedra)' : 'var(--tq-arena)');   // frontón
    e += R(76, 12, 8, 2, 'var(--tq-arena)');
    e += columnas(58, 6, 8, 26, 56);
    for (p = 0; p < 3; p++) e += R(54 - p * 3, 56 + p * 3, 52 + p * 6, 3, p % 2 ? 'var(--tq-piedra)' : 'var(--tq-arena)') + R(54 - p * 3, 58 + p * 3, 52 + p * 6, 1, 'var(--tq-piedra-oscura)');
    // el farol: poste, cono escalonado y charco de luz que parpadea
    e += R(40, 34, 2, 30, 'var(--tq-negro)') + R(37, 32, 8, 3, 'var(--tq-negro)') + R(38, 35, 6, 2, 'var(--tq-luz)');
    var cono = '';
    for (var k = 0; k < 6; k++) cono += R(37 - 2 * k, 37 + 5 * k, 8 + 4 * k, 5, 'var(--tq-luz)', 'opacity="' + (0.22 - 0.025 * k).toFixed(3) + '"');
    e += P.g('cono', 0, 0, cono + R(26, 64, 30, 2, 'var(--tq-luz)', 'opacity=".22"') + R(22, 66, 38, 2, 'var(--tq-luz)', 'opacity=".1"'), 'pointer-events="none"');
    e += R(43, 64, 8, 1, 'var(--tq-negro)', 'opacity=".45"');               // sombra dura del poste
    e += transeunte('pasoA', -16, 50, 'var(--tq-gris)', 'var(--tq-anil-gris)', false);
    e += transeunte('pasoB', 172, 52, 'var(--tq-cafe)', 'var(--tq-madera)', true);
    s += P.capa(1, e);
    var reja = function (x0, n) { var r = R(x0, 70, n * 4, 1, 'var(--tq-anil-gris)') + R(x0, 84, n * 4, 1, 'var(--tq-anil-gris)'); for (var j = 0; j < n; j++) r += R(x0 + j * 4, 68, 1, 26, 'var(--tq-anil-gris)') + R(x0 + j * 4, 67, 1, 1, 'var(--tq-gris)'); return r; };
    s += P.capa(1.35, reja(-74, 16) + reja(160, 20));
    return s;
  }

  /* ---------- escena 2: la sala ---------- */
  function jurado(x, y, i) {                                                // una persona sentada, de hombros para arriba
    var tonos = ['var(--tq-traje)', 'var(--tq-gris)', 'var(--tq-cafe)', 'var(--tq-anil-gris)'];
    var pelo = ['var(--tq-cafe-oscuro)', 'var(--tq-negro)', 'var(--tq-papel-sombra)', 'var(--tq-cafe)'];
    var b = function (d) { return R(0, 6 + d, 7, 5, tonos[i % 4]) + R(0, 6 + d, 1, 5, 'var(--tq-piedra-oscura)', 'opacity=".35"') +
      R(2, 1 + d, 4, 5, 'var(--tq-piel)') + R(2, 1 + d, 4, 1, pelo[(i * 3) % 4]) + R(2, 2 + d, 1, 1, pelo[(i * 3) % 4]) +
      '<g data-ojos="1">' + R(4, 3 + d, 1, 1, 'var(--tq-tinta)') + '</g>'; };
    return P.g('j' + i, x, y, '<g data-f="0">' + b(0) + '</g><g data-f="1" visibility="hidden">' + b(-1) + '</g>');
  }
  function experto() {                                                      // de pie en el estrado: 16 x 28, por piezas
    var c = function (d) {
      var s = R(4, 9 + d, 8, 10, 'var(--tq-traje)') + R(4, 9 + d, 1, 10, 'var(--tq-gris)') + R(7, 9 + d, 2, 4, 'var(--tq-papel)') + R(7, 10 + d, 2, 1, 'var(--tq-salsa)');
      s += R(3, 10 + d, 1, 8, 'var(--tq-gris)') + R(12, 10 + d, 1, 6, 'var(--tq-traje)');
      s += R(5, 2 + d, 6, 6, 'var(--tq-piel)') + R(10, 3 + d, 1, 5, 'var(--tq-rosa-oscuro)', 'opacity=".35"') + R(5, 1 + d, 6, 2, 'var(--tq-papel-sombra)') + R(4, 2 + d, 1, 3, 'var(--tq-papel-sombra)');
      s += '<g data-ojos="1">' + R(6, 4 + d, 1, 1, 'var(--tq-tinta)') + R(9, 4 + d, 1, 1, 'var(--tq-tinta)') + '</g>';
      return s;
    };
    return P.g('experto', 91, 20, R(2, 27, 12, 1, 'var(--tq-sombra)', 'opacity=".5"') + '<g data-f="0">' + c(0) + '</g><g data-f="1" visibility="hidden">' + c(-1) + '</g>');
  }
  function sala() {
    var s = '', x;
    var fondo = R(-60, -10, 280, 70, 'var(--tq-cafe)');                    // paneles de madera de la pared
    for (x = -56; x < 220; x += 14) fondo += R(x, 4, 12, 40, 'var(--tq-madera)') + R(x, 4, 12, 1, 'var(--tq-madera-clara)') + R(x, 4, 1, 40, 'var(--tq-madera-clara)') + R(x + 11, 4, 1, 40, 'var(--tq-cafe-oscuro)');
    fondo += R(-4, -8, 22, 26, 'var(--tq-piedra-oscura)') + cielo('c31-e2-c', -6, 16, 'var(--tq-noche)', 'var(--tq-ventana-noche)', -2, 18) + R(6, -6, 2, 22, 'var(--tq-piedra-oscura)') + R(-2, 4, 18, 1, 'var(--tq-piedra-oscura)');
    s += P.capa(0.4, fondo);
    var publico = R(-60, 40, 280, 6, 'var(--tq-cafe-oscuro)');             // la galería del público, en penumbra
    for (x = 128; x < 210; x += 7) publico += R(x, 33 + (x % 2), 4, 4, 'var(--tq-gris)') + R(x - 1, 37, 6, 4, 'var(--tq-gris)');
    s += P.capa(0.6, publico);
    var m = R(-60, 60, 280, 40, 'var(--tq-madera)') + R(-60, 60, 280, 1, 'var(--tq-madera-clara)');
    for (var y = 64; y < 96; y += 5) m += R(-60, y, 280, 1, 'var(--tq-cafe)', 'opacity=".6"');
    // el haz de la ventana: escalonado, de arriba a la izquierda hacia el estrado
    var haz = '';
    for (var k = 0; k < 7; k++) haz += R(8 + k * 12, -6 + k * 8, 18 + k * 2, 8, 'var(--tq-luz)', 'opacity="' + (0.16 - 0.015 * k).toFixed(3) + '"');
    m += P.g('haz', 0, 0, haz, 'pointer-events="none"');
    // el jurado: dos filas de seis
    m += R(0, 36, 58, 10, 'var(--tq-cafe-oscuro)');                       // la grada de atrás, más alta
    for (var i = 0; i < 6; i++) m += jurado(5 + i * 9, 29, i);
    m += R(0, 38, 58, 2, 'var(--tq-madera-clara)') + R(0, 40, 58, 4, 'var(--tq-madera)');
    for (i = 6; i < 12; i++) m += jurado(1 + (i - 6) * 9, 39, i);
    m += R(0, 48, 58, 2, 'var(--tq-madera-clara)') + R(0, 50, 58, 12, 'var(--tq-madera)') + R(0, 50, 1, 12, 'var(--tq-madera-clara)') + R(57, 38, 1, 24, 'var(--tq-cafe-oscuro)');
    for (var x2 = 6; x2 < 56; x2 += 10) m += R(x2, 53, 6, 6, 'var(--tq-cafe)');
    m += R(4, 62, 54, 1, 'var(--tq-sombra)', 'opacity=".5"');
    // el estrado del testigo, con la tarjeta tocable
    m += experto();
    m += R(92, 40, 28, 3, 'var(--tq-madera-clara)') + R(92, 43, 28, 18, 'var(--tq-madera)') + R(92, 43, 1, 18, 'var(--tq-madera-clara)') + R(119, 40, 1, 21, 'var(--tq-cafe-oscuro)');
    for (x = 95; x < 118; x += 5) m += R(x, 46, 3, 12, 'var(--tq-cafe)');
    m += R(94, 61, 28, 1, 'var(--tq-sombra)', 'opacity=".5"');
    m += P.hot('tarjeta', 'Tocar la tarjeta del experto', 104, 31, 20, 12,
      P.g('tarjetaPapel', 0, 0, R(107, 34, 14, 6, 'var(--tq-papel)') + R(107, 39, 14, 1, 'var(--tq-papel-sombra)') + R(108, 35, 1, 1, 'var(--tq-blanco)') +
        R(109, 36, 9, 1, 'var(--tq-papel-sombra)') + R(109, 38, 6, 1, 'var(--tq-papel-sombra)')));
    m += P.g('flecha', 0, 0, P.flecha(114, 27));
    // la mesa del juez, al fondo a la derecha
    m += R(130, 30, 40, 4, 'var(--tq-madera-clara)') + R(130, 34, 40, 26, 'var(--tq-cafe-oscuro)') + R(130, 34, 1, 26, 'var(--tq-madera)');
    s += P.capa(1, m + velo('c31-e2-m'));
    s += P.g('hud', 0, 0, marco(28, 4, 64, 22, 'LA CIFRA') +
      T(40, 16, '1 EN', 4, 'var(--tq-crema)', 'middle') +
      T(67, 19, '0', 9, 'var(--tq-sombra)', 'middle', 'data-id="cifraSombra"') + T(66, 18, '0', 9, 'var(--tq-comal)', 'middle', 'data-id="cifra"') +
      T(60, 24, 'MILLONES', 3.6, 'var(--tq-crema)'), 'opacity="0"');
    s += P.capa(1.3, R(-40, 0, 20, 100, 'var(--tq-cafe-oscuro)') + R(-22, 0, 2, 100, 'var(--tq-madera)') + R(172, 0, 20, 100, 'var(--tq-cafe-oscuro)') + R(172, 0, 2, 100, 'var(--tq-madera)'));
    return s;
  }

  window.CASO = {
    id: '3.1',
    transiciones: { 1: 'puerta', 2: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'UNO EN 73 MILLONES',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~40 s',
    duracionCaso: '~25 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    aviso: 'El caso trata de la muerte de dos bebés y del juicio a su madre. No mostramos a la familia ni sus fotos.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas antes de ver cómo se hizo la cuenta.', 'Firmas tu decisión antes de saber qué pasó.'],
    fuentes: [
      { t: 'R v Clark [2003] EWCA Crim 1020 (sentencia de apelación, 11 de abril de 2003)', u: 'https://www.marcellodibello.com/mathtrial/resources/SallyClarkSecondAppeal2003.pdf',
        n: 'El veredicto de noviembre de 1999 por 10 votos contra 2 y la cifra de 1 en 73 millones que oyó el jurado.' },
      { t: 'Royal Statistical Society (23 de octubre de 2001). Declaración sobre el caso Sally Clark', u: 'https://rss.org.uk/RSS/media/File-library/Membership/Sections/2020/Sally-Clark-RSS-statement-2001.pdf',
        n: 'La cifra de 1 en 73 millones y cómo se difundió.' },
      { t: 'Dyer, C. (2007). Falsely convicted Sally Clark dies suddenly. BMJ 334: 602-603', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1832002',
        n: 'Los tres años que pasó en prisión.' }
    ],
    escenas: [
      { alt: 'Chester al anochecer: la muralla y sus torres al fondo, casas a los lados de una plaza y, al centro, un tribunal de piedra con seis columnas, frontón y escalinata, junto a un farol encendido. Dos personas cruzan la plaza y las ventanas se van encendiendo.',
        camara: { x: 0, y: 0, w: 160 },
        arte: tribunal,
        montar: function (g) {
          var cono = g.q('cono'), a = g.q('pasoA'), b = g.q('pasoB');
          g.pos(a, -16, 50); g.pos(b, 172, 52);
          if (!g.reducir) g.cada(110, function () { if (Math.random() < 0.8) return; g.op(cono, Math.random() < 0.5 ? 0.75 : 1); g.espera(110, function () { g.op(cono, 1); }); });
          g.qa('[data-v]').forEach(function (v, i) { if (i % 3 !== 1) g.espera(g.reducir ? 0 : 500 + i * 120, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
          g.espera(g.reducir ? 0 : 600, function () {
            caminar(g, a, 30, function () { reposo(g, a, 0); });
            caminar(g, b, -20);
          });
        },
        lineas: [
          { t: 'Chester, Inglaterra, noviembre de 1999.', al: function (g) { g.portada('1999', 'CHESTER', function () { g.archivo('tribunal-chester', { lado: 'centro' }); }); } },
          { t: 'En este tribunal, un jurado escucha un juicio.', al: function (g) {
            g.quitarArchivo();
            g.camara(24, 10, 112, 2600, g.E.sua);
            g.aparecer(g.q('puertaLuz'), 900);
            g.qa('[data-c]').forEach(function (v, i) { g.espera(g.reducir ? 0 : 700 + i * 180, function () { v.setAttribute('fill', 'var(--tq-ventana)'); }); });
          } },
          { t: 'Una madre está acusada de la muerte de sus dos bebés.', al: function () {} },
          { t: 'Los dos murieron de repente, con poco más de un año de diferencia.', al: function (g) { g.camara(32, 14, 96, 2400, g.E.sua); } }
        ] },
      { alt: 'La sala del tribunal: paneles de madera, una ventana alta de la que baja un haz de luz, el jurado de doce personas sentado a la izquierda y un médico de pie en el estrado. Al tocar su tarjeta, arriba aparece un marcador que cuenta hasta 1 en 73 millones.',
        interactiva: true,
        camara: { x: 8, y: 4, w: 144 },
        arte: sala,
        montar: function (g) {
          var esc = g.q('c31-e2-m-esc'), hueco = g.q('c31-e2-m-hueco'), visto = false;
          g.pos(hueco, 106, 32); esc.setAttribute('transform', 'scale(2.4)');
          parpadeo(g, esc, 2.4);
          for (var i = 0; i < 12; i++) reposo(g, g.q('j' + i), i);
          reposo(g, g.q('experto'), 1);
          g.enTocar(function (id) {
            if (id !== 'tarjeta' || visto) return; visto = true;
            g.op(g.q('flecha'), 0);
            g.mover(g.q('tarjetaPapel'), -24, -18, 420, g.E.sal, function () { g.op(g.q('tarjetaPapel'), 0); });
            g.camara(0, 0, 160, 1200, g.E.sua);
            golpe(g, g.q('hud'), function () {
              g.contar(g.q('cifra'), 0, 73, g.reducir ? 0 : 1400, function (v) { return String(v); }, g.E.sal);
              g.contar(g.q('cifraSombra'), 0, 73, g.reducir ? 0 : 1400, function (v) { return String(v); }, g.E.sal);
            });
            g.decir('Que dos bebés de una familia así mueran de repente: 1 en 73 millones.');
            g.listo();
          });
        },
        lineas: [
          { t: 'En el juicio, un médico experto le da al jurado una cifra.', al: function (g) { g.camara(40, 10, 112, 2000, g.E.sua); } },
          { t: 'Toca su tarjeta.', al: function () {} }
        ] },
      C.final({
        codigo: '3.1',
        lineas: ['El jurado la declaró culpable por 10 votos contra 2.', 'Fue a prisión, y la cifra llegó a la prensa.', '¿Qué le preguntarías a ese número antes de creerle?']
      })
    ]
  };
})();
