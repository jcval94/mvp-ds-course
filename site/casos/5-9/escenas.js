/* Caso 5.9 · «Seis cartas» (las cartas del fisco británico, 2011) — intro de 5 escenas (formato completo).
   ID PROVISIONAL: es el caso S09 del temario (clase 10). Solo la intro: gancho público. La apuesta, las cuentas, el informe
   del asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/hmrc-cartas-2011.json; Hallsworth, List, Metcalfe y Vlaev, Journal of Public
   Economics 148, 2017): 101,471 personas de Inglaterra, Gales e Irlanda del Norte no habían pagado al 31 de julio de 2011
   lo que debían (deudas de 400 a 100,000 libras; en promedio, unas 2,800); las cartas salieron del 16 al 22 de agosto de
   2011 en seis versiones (la de siempre y cinco con una frase de prueba), asignadas por sorteo: 17,038 · 17,026 · 16,926 ·
   16,515 · 16,807 · 17,159; la siguiente carta no podía llegar antes de 23 días; con la carta de siempre, el 35.8 % pagó en
   esos 23 días.
   Prueba de spoiler: la intro no muestra las frases ni dice cuál funcionó, cuánto, ni cómo se comparan los montones; no
   nombra a los autores en la narración ni las herramientas. El encabezado del artículo va con el subtítulo y el resumen
   tapados. Sin víctimas. Dirección de arte: cielo tramado, capas con parallax, personajes de 6 cuadros con sombra y
   reposo, una fuente de luz con penumbra por escena, marcos de HUD y golpes con anticipación. */
(function () {
  'use strict';
  var P = window.Px, R = P.R, T = P.texto, C = window.Comun;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var MONTONES = [17038, 17026, 16926, 16515, 16807, 17159];
  var miles = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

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

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  var OFICINISTA = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)', gorra: false };
  var CARTERO = { camisa: 'var(--tq-anil-gris)', luz: 'var(--tq-vidrio)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', gorra: true, visera: 'var(--tq-salsa)' };
  var EMPLEADA = { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', pantalon: 'var(--tq-anil-gris)', pelo: 'var(--tq-cafe)', gorra: false };
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');               // pies
    s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');      // piernas
    s += R(4, 9 + b, 8, 10, p.camisa) + R(4, 9 + b, 1, 9, p.luz) + R(11, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(4, 17 + b, 8, 1, 'var(--tq-tinta)', 'opacity=".5"');                                              // cinturón
    s += R(3, 10 + b, 1, 7, p.luz);                                                                          // brazo de atrás
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(4, 3 + b, 1, 4, p.pelo) + R(11, 3 + b, 1, 2, p.pelo);
    if (p.gorra) s += R(4, 1 + b, 8, 2, p.camisa) + R(4, 1 + b, 3, 1, p.luz) + R(10, 3 + b, 4, 1, p.visera || 'var(--tq-ladrillo-oscuro)');
    else s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 2, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(12 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');         // brazo de enfrente
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function persona(id, x, y, p, extra) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p);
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
  /* reposo: respira (sube 1 unidad cada 2 s) y parpadea cada 3 a 5 s, con fase propia */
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
  function luzPrendida(g, pre, x, y, escala) {
    var hueco = g.q(pre + '-hueco'), esc = g.q(pre + '-esc');
    g.pos(hueco, x, y); esc.setAttribute('transform', 'scale(' + escala + ')');
    parpadeo(g, esc, escala);
  }
  /* sobre de 6 x 4 */
  function sobre(id, x, y, extra) {
    return P.g(id, x, y, R(0, 0, 6, 4, 'var(--tq-papel)') + R(0, 0, 6, 1, 'var(--tq-papel-sombra)') + R(1, 1, 2, 1, 'var(--tq-papel-pliegue)') +
      R(3, 1, 2, 1, 'var(--tq-papel-pliegue)') + R(5, 3, 1, 1, 'var(--tq-papel-sombra)'), extra || 'opacity="0" pointer-events="none"');
  }

  /* ---------- escena 1: la oficina del fisco, de noche ---------- */
  function oficina() {
    var s = P.capa(0.25, cielo('c59-e1-c', -12, 46, 'var(--tq-noche)', 'var(--tq-ventana-noche)') +
      P.estrellas([[100, 10], [112, 16], [128, 6], [146, 12], [160, 8], [176, 14], [90, 4]]) + P.luna(142, 14));
    var sil = '';                                                          // la ciudad lejana, en un solo tono
    [[82, 10, 16], [94, 12, 10], [108, 8, 20], [118, 14, 12], [134, 10, 18], [146, 12, 9], [160, 14, 15], [176, 10, 11]].forEach(function (c) {
      sil += R(c[0], 46 - c[2], c[1], c[2] + 4, 'var(--tq-morado)');
      for (var v = 0; v < c[2] - 4; v += 4) if ((c[0] + v) % 3 === 0) sil += R(c[0] + 2, 46 - c[2] + 2 + v, 2, 1, 'var(--tq-ventana)', 'opacity=".55"');
    });
    sil += R(124, 12, 6, 34, 'var(--tq-morado)') + R(123, 10, 8, 3, 'var(--tq-morado)') + R(125, 6, 4, 4, 'var(--tq-morado)') +
      P.disco(127, 17, 2, 'var(--tq-luz)', 'opacity=".8"');
    s += P.capa(0.5, sil);
    var m = R(-40, -12, 136, 82, 'var(--tq-pared)') + R(150, -12, 60, 82, 'var(--tq-pared)') + R(96, -12, 54, 20, 'var(--tq-pared)') + R(96, 40, 54, 30, 'var(--tq-pared)');
    for (var y = -8; y < 66; y += 6) m += R(-40, y, 250, 1, 'var(--tq-crema-suave)', 'opacity=".12"');
    m += R(94, 6, 58, 2, 'var(--tq-piedra-oscura)') + R(94, 40, 58, 2, 'var(--tq-piedra)') + R(94, 6, 2, 36, 'var(--tq-piedra-oscura)') +
      R(150, 6, 2, 36, 'var(--tq-piedra-oscura)') + R(122, 8, 2, 32, 'var(--tq-piedra-oscura)') + R(96, 22, 54, 1, 'var(--tq-piedra-oscura)');
    // estantes con cajas de expedientes
    [12, 24, 36].forEach(function (yb, f) {
      m += R(4, yb, 58, 2, 'var(--tq-madera)') + R(4, yb, 58, 1, 'var(--tq-madera-clara)');
      var x = 6;
      [7, 5, 9, 6, 8, 5, 7].forEach(function (w, i) {
        var h = 8 + ((i + f) % 3), col = ['var(--tq-manila)', 'var(--tq-oro)', 'var(--tq-piedra-oscura)'][(i + f) % 3];
        if (x + w > 60) return;
        m += R(x, yb - h, w, h, col) + R(x, yb - h, 1, h, 'var(--tq-papel)', 'opacity=".35"') + R(x + w - 1, yb - h, 1, h, 'var(--tq-cafe)', 'opacity=".3"') + R(x + 2, yb - h + 2, w - 4, 1, 'var(--tq-papel)', 'opacity=".6"');
        x += w + 1;
      });
    });
    s += P.capa(0.8, m);
    var d = R(-40, 62, 260, 32, 'var(--tq-suelo)') + R(-40, 62, 260, 1, 'var(--tq-piedra)', 'opacity=".4"');
    for (var x = -36; x < 220; x += 12) d += R(x, 63, 1, 30, 'var(--tq-piedra-oscura)', 'opacity=".35"');
    d += persona('ofi', 104, 34, OFICINISTA, 'pointer-events="none"');
    d += R(28, 54, 104, 4, 'var(--tq-madera)') + R(28, 54, 104, 1, 'var(--tq-madera-clara)') + R(36, 58, 88, 6, 'var(--tq-cafe)') +
      R(32, 58, 4, 12, 'var(--tq-cafe-oscuro)') + R(124, 58, 4, 12, 'var(--tq-cafe-oscuro)') + R(30, 70, 100, 1, 'var(--tq-sombra)', 'opacity=".5"');
    // lámpara de escritorio (la fuente de luz)
    d += R(40, 52, 10, 2, 'var(--tq-anil-gris)') + R(44, 40, 2, 12, 'var(--tq-anil-gris)') + R(38, 34, 14, 6, 'var(--tq-comal)') +
      R(38, 34, 14, 1, 'var(--tq-comal-claro)') + R(40, 40, 10, 1, 'var(--tq-luz)') + R(38, 41, 14, 1, 'var(--tq-luz)', 'opacity=".35"');
    // la pila de expedientes (tocable)
    var pila = '';
    for (var i = 0; i < 7; i++) {
      var dx = (i * 5) % 3 - 1;
      pila += R(60 + dx, 51 - i * 3, 24, 3, i % 2 ? 'var(--tq-oro)' : 'var(--tq-manila)') + R(60 + dx, 51 - i * 3, 24, 1, 'var(--tq-manila-clara)') +
        R(83 + dx, 51 - i * 3, 1, 3, 'var(--tq-cafe)', 'opacity=".4"');
    }
    pila += R(64, 29, 10, 2, 'var(--tq-papel)') + R(72, 28, 8, 2, 'var(--tq-papel)');
    d += P.hot('pila', 'Tocar la pila de expedientes', 56, 24, 32, 32, P.g('pila', 0, 0, pila)) + P.flecha(72, 20);
    d += R(90, 50, 10, 4, 'var(--tq-papel)') + R(91, 51, 8, 1, 'var(--tq-papel-sombra)');                     // una hoja suelta
    s += P.capa(1, d + velo('c59-e1-m', 40));
    s += P.capa(1.35, R(-16, 28, 18, 66, 'var(--tq-anil-gris)') + R(1, 28, 1, 66, 'var(--tq-gris)') + R(-14, 40, 14, 1, 'var(--tq-gris)') +
      R(-14, 56, 14, 1, 'var(--tq-gris)') + R(-6, 46, 4, 1, 'var(--tq-piedra)') + R(-6, 62, 4, 1, 'var(--tq-piedra)'));
    s += P.capa(0, P.g('hud', 0, 0, marco(98, 68, 58, 16, 'PERSONAS') + T(127, 79, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="cuenta"'), 'opacity="0"'));
    return s;
  }

  /* ---------- escena 2: una calle de casas iguales, al amanecer ---------- */
  var PUERTAS = [10, 48, 86, 124];
  function calle() {
    var s = P.capa(0.25, cielo('c59-e2-c', -12, 44, 'var(--tq-cielo)', 'var(--tq-morado-claro)') + P.estrellas([[8, 4], [40, 8], [96, 3], [150, 6]]));
    var sil = '';
    for (var x = -40; x < 210; x += 16) sil += R(x, 30, 14, 14, 'var(--tq-morado)') + R(x + 3, 26, 3, 4, 'var(--tq-morado)') + R(x + 9, 27, 2, 3, 'var(--tq-morado)');
    s += P.capa(0.5, sil + R(-40, 44, 260, 4, 'var(--tq-morado)'));
    var c = ladrillo('c59-e2-lad');
    [-28, 162].forEach(function (x0) {                                     // casas de las orillas, para que la cámara no vea hueco
      c += R(x0 - 4, 18, 36, 48, 'url(#c59-e2-lad)') + R(x0 - 5, 15, 38, 3, 'var(--tq-piedra-oscura)') + R(x0 + 16, 24, 12, 10, 'var(--tq-piedra)') +
        R(x0 + 17, 25, 10, 8, 'var(--tq-ventana-noche)') + R(x0, 42, 12, 24, 'var(--tq-piedra)') + R(x0 + 1, 43, 10, 23, 'var(--tq-anil-gris)');
    });
    PUERTAS.forEach(function (x0, i) {
      c += R(x0 - 4, 18, 36, 48, 'url(#c59-e2-lad)') + R(x0 - 5, 15, 38, 3, 'var(--tq-piedra-oscura)') + R(x0 - 5, 15, 38, 1, 'var(--tq-piedra)');
      c += R(x0 - 4, 18, 1, 48, 'var(--tq-salsa-clara)', 'opacity=".3"');
      [[x0, 24], [x0 + 16, 24], [x0 + 16, 42]].forEach(function (v, j) {
        c += R(v[0], v[1], 12, 10, 'var(--tq-piedra)') + R(v[0] + 1, v[1] + 1, 10, 8, (i + j) % 3 ? 'var(--tq-ventana-noche)' : 'var(--tq-ventana)') +
          R(v[0] + 6, v[1] + 1, 1, 8, 'var(--tq-piedra)') + R(v[0], v[1] + 10, 12, 1, 'var(--tq-papel-sombra)');
      });
      var col = ['var(--tq-anil)', 'var(--tq-salsa)', 'var(--tq-comal)', 'var(--tq-anil-gris)'][i];
      c += R(x0, 42, 12, 24, 'var(--tq-piedra)') + R(x0 + 1, 43, 10, 23, col) + R(x0 + 1, 43, 1, 23, 'var(--tq-blanco)', 'opacity=".2"') +
        R(x0 + 3, 52, 6, 1, 'var(--tq-negro)') + R(x0 + 9, 56, 1, 2, 'var(--tq-oro)') + R(x0 - 1, 66, 14, 2, 'var(--tq-piedra)');
      c += P.g('ranura' + i, 0, 0, R(x0 + 3, 51, 6, 3, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"');
    });
    s += P.capa(0.8, c);
    var d = R(-40, 66, 260, 8, 'var(--tq-piedra-oscura)') + R(-40, 66, 260, 1, 'var(--tq-piedra)');
    for (x = -36; x < 220; x += 10) d += R(x, 67, 1, 7, 'var(--tq-suelo)', 'opacity=".5"');
    d += R(-40, 74, 260, 2, 'var(--tq-piedra)') + R(-40, 76, 260, 18, 'var(--tq-suelo)');
    for (x = -34; x < 220; x += 18) d += R(x, 84, 8, 1, 'var(--tq-papel-sombra)', 'opacity=".4"');
    d += persona('cartero', -24, 38, CARTERO, 'pointer-events="none"');
    var buzon = R(140, 48, 10, 20, 'var(--tq-salsa)') + R(139, 45, 12, 4, 'var(--tq-salsa)') + R(141, 43, 8, 2, 'var(--tq-salsa)') +
      R(141, 49, 1, 18, 'var(--tq-salsa-clara)') + R(148, 48, 2, 20, 'var(--tq-ladrillo-oscuro)') + R(142, 52, 6, 1, 'var(--tq-negro)') +
      R(142, 56, 6, 4, 'var(--tq-oro)') + R(143, 57, 4, 1, 'var(--tq-cafe)') + R(139, 68, 12, 2, 'var(--tq-negro)') + R(138, 70, 14, 1, 'var(--tq-sombra)', 'opacity=".5"');
    d += P.hot('buzon', 'Tocar el buzón para mandar las cartas', 135, 40, 20, 33, buzon) + P.flecha(145, 37);
    for (var k = 0; k < 4; k++) d += sobre('s' + k, 142, 50);
    s += P.capa(1, d + velo('c59-e2-m', 36));
    var farol = function (x) { return R(x + 3, 30, 2, 60, 'var(--tq-anil-gris)') + R(x, 26, 8, 4, 'var(--tq-anil-gris)') + R(x + 1, 30, 6, 1, 'var(--tq-luz)') + R(x + 3, 30, 1, 60, 'var(--tq-gris)', 'opacity=".5"'); };
    s += P.capa(1.35, farol(-14) + farol(166));
    s += P.capa(0, P.g('hud', 0, 0, marco(4, 6, 62, 16, 'CARTAS') + T(35, 17, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="cartas"'), 'opacity="0"'));
    return s;
  }

  /* ---------- escena 3: cien personas con la carta de siempre ---------- */
  var REJ_X = 55, REJ_Y = 22;
  function cien() {
    var s = P.capa(0.5, R(-40, -12, 260, 82, 'var(--tq-pared)') + (function () {
      var a = ''; for (var y = -8; y < 68; y += 6) a += R(-40, y, 260, 1, 'var(--tq-crema-suave)', 'opacity=".12"'); return a;
    })());
    var cal = R(8, 10, 26, 26, 'var(--tq-papel)') + R(8, 10, 26, 7, 'var(--tq-salsa)') + R(8, 35, 26, 1, 'var(--tq-papel-sombra)') +
      T(21, 15.6, 'AGO', 4.2, 'var(--tq-crema)') + T(21, 22, '2011', 3.6, 'var(--tq-comal-texto)');
    for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) cal += R(11 + c * 4, 25 + r * 3, 2, 2, (r * 5 + c) % 7 === 2 ? 'var(--tq-salsa)' : 'var(--tq-piedra)');
    s += P.capa(0.8, cal + R(122, 6, 2, 8, 'var(--tq-anil-gris)') + R(116, 2, 14, 4, 'var(--tq-anil-gris)'));
    var d = R(-40, 68, 260, 26, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".4"');
    d += marco(48, 14, 64, 64, 'CARTA DE SIEMPRE');
    // cien personitas de 4 x 4 (cabeza y cuerpo); las que pagan se encienden después, en orden de una semilla fija
    var orden = [], k, sd = 11;
    for (k = 0; k < 100; k++) orden.push(k);
    for (k = 99; k > 0; k--) { sd = (sd * 1664525 + 1013904223) >>> 0; var j = sd % (k + 1), t = orden[k]; orden[k] = orden[j]; orden[j] = t; }
    for (k = 0; k < 100; k++) {
      var x = REJ_X + (k % 10) * 5, y = REJ_Y + (9 - Math.floor(k / 10)) * 5;
      d += '<g data-b="1" data-f="' + Math.floor(k / 10) + '">' + R(x + 1, y, 2, 2, 'var(--tq-gris)') + R(x, y + 2, 4, 2, 'var(--tq-vacio)') + '</g>';
    }
    for (var q = 0; q < 36; q++) {
      var kk = orden[q], xx = REJ_X + (kk % 10) * 5, yy = REJ_Y + (9 - Math.floor(kk / 10)) * 5, w = q < 35 ? 4 : 3;
      d += '<g data-p="' + q + '" data-x="' + xx + '" data-y="' + yy + '" opacity="0">' + R(xx + 1, yy, 2, 2, 'var(--tq-crema)') + R(xx, yy + 2, w, 2, 'var(--tq-anil)') + '</g>';
    }
    d += T(80, 85, '', 4.4, 'var(--tq-luz)', 'middle', 'data-id="cuantos"');
    d += persona('emp', 126, 40, EMPLEADA, 'pointer-events="none"') + persona('ofi3', 18, 40, OFICINISTA, 'pointer-events="none"');
    s += P.capa(1, d + velo('c59-e3-m', 44));
    s += P.capa(1.3, R(-20, -2, 200, 3, 'var(--tq-sombra)', 'opacity=".5"') + R(79, -2, 2, 3, 'var(--tq-anil-gris)') + R(73, 1, 14, 3, 'var(--tq-comal)') + R(73, 1, 14, 1, 'var(--tq-comal-claro)') + R(75, 4, 10, 1, 'var(--tq-luz)'));
    return s;
  }

  /* ---------- escena 4: la máquina del sorteo y los seis montones ---------- */
  var BANDEJAS = [4, 30, 56, 82, 108, 134];
  function sorteo() {
    var s = P.capa(0.25, cielo('c59-e4-c', -12, 30, 'var(--tq-cielo-bajo)', 'var(--tq-ventana-noche)') + P.estrellas([[24, 6], [50, 10], [118, 4], [140, 9]]));
    s += P.capa(0.5, (function () { var a = ''; for (var x = -30; x < 200; x += 22) a += R(x, 16, 18, 14, 'var(--tq-morado)') + R(x + 4, 12, 3, 4, 'var(--tq-morado)'); return a; })());
    var m = R(-40, -12, 50, 80, 'var(--tq-pared)') + R(40, -12, 80, 80, 'var(--tq-pared)') + R(150, -12, 60, 80, 'var(--tq-pared)') +
      R(10, -12, 30, 16, 'var(--tq-pared)') + R(10, 26, 30, 42, 'var(--tq-pared)') + R(120, -12, 30, 16, 'var(--tq-pared)') + R(120, 26, 30, 42, 'var(--tq-pared)');
    [10, 120].forEach(function (x) { m += R(x - 1, 3, 32, 1, 'var(--tq-piedra-oscura)') + R(x - 1, 26, 32, 2, 'var(--tq-piedra)') + R(x + 14, 4, 2, 22, 'var(--tq-piedra-oscura)'); });
    m += R(-40, 40, 260, 2, 'var(--tq-anil-gris)') + R(-40, 41, 260, 1, 'var(--tq-gris)');                   // tubo de la pared
    s += P.capa(0.8, m);
    var d = R(-40, 68, 260, 26, 'var(--tq-suelo)') + R(-40, 68, 260, 1, 'var(--tq-piedra)', 'opacity=".4"');
    d += persona('opera', -20, 40, EMPLEADA, 'pointer-events="none"');
    var maq = R(66, 6, 28, 4, 'var(--tq-anil-gris)') + R(68, 10, 24, 4, 'var(--tq-anil-gris)') + R(70, 14, 20, 4, 'var(--tq-anil-gris)') +
      R(66, 6, 28, 1, 'var(--tq-vidrio)') + R(68, 18, 24, 18, 'var(--tq-piedra-oscura)') + R(68, 18, 1, 18, 'var(--tq-piedra)') +
      R(91, 18, 1, 18, 'var(--tq-sombra)', 'opacity=".5"') + R(74, 24, 12, 6, 'var(--tq-tinta)') + R(76, 26, 8, 2, 'var(--tq-luz)', 'data-id="foco"') +
      R(76, 36, 8, 3, 'var(--tq-tinta)') + R(70, 8, 4, 2, 'var(--tq-papel)') + R(80, 7, 5, 2, 'var(--tq-papel)') + R(86, 9, 4, 2, 'var(--tq-papel)');
    maq += P.g('manivela', 0, 0, R(92, 26, 6, 1, 'var(--tq-gris)') + R(97, 24, 1, 4, 'var(--tq-gris)') + R(96, 23, 3, 2, 'var(--tq-salsa)'));
    d += P.hot('maquina', 'Tocar la máquina del sorteo', 62, 2, 40, 40, maq) + P.flecha(80, 44, true);
    BANDEJAS.forEach(function (x, i) {
      d += R(x, 62, 22, 6, 'var(--tq-madera)') + R(x, 62, 22, 1, 'var(--tq-madera-clara)') + R(x + 21, 62, 1, 6, 'var(--tq-cafe-oscuro)');
      d += P.g('monton' + i, 0, 0, R(x + 3, 54, 16, 8, 'var(--tq-papel)') + R(x + 3, 54, 16, 1, 'var(--tq-blanco)') + R(x + 3, 57, 16, 1, 'var(--tq-papel-sombra)') + R(x + 3, 60, 16, 1, 'var(--tq-papel-sombra)'), 'opacity="0"');
    });
    for (var k = 0; k < 12; k++) d += sobre('v' + k, 77, 38);
    s += P.capa(1, d + velo('c59-e4-m', 38));
    s += P.capa(1.35, R(-18, 72, 22, 22, 'var(--tq-anil-gris)') + R(-18, 72, 22, 1, 'var(--tq-vidrio)') + R(-12, 76, 10, 2, 'var(--tq-papel)') +
      R(158, 74, 20, 20, 'var(--tq-anil-gris)') + R(158, 74, 20, 1, 'var(--tq-vidrio)'));
    var hud = marco(2, 72, 156, 14, 'CARTAS POR MONTON');
    BANDEJAS.forEach(function (x, i) { hud += T(x + 11, 81.5, '0', 3.6, 'var(--tq-luz)', 'middle', 'data-id="n' + i + '"'); });
    s += P.capa(0, P.g('hud', 0, 0, hud));
    return s;
  }

  window.CASO = {
    id: '5.9',
    transiciones: { 1: 'sobres', 2: 'mosaico', 3: 'barrido', 4: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'SEIS CARTAS',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 2,
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas por una de las cartas antes de ver un solo pago.', 'Firmas qué carta mandarías al año siguiente antes de saber qué pasó.'],
    fuentes: [
      { t: 'Hallsworth, M., List, J. A., Metcalfe, R. D. y Vlaev, I. (2017). The behavioralist as tax collector… Journal of Public Economics 148: 14-31', u: 'https://doi.org/10.1016/j.jpubeco.2017.02.003',
        n: 'Quiénes debían y cuánto (de 400 a 100,000 libras), las fechas de las cartas (16 al 22 de agosto de 2011), las 101,471 personas, los seis montones y lo que pagó la carta de siempre en 23 días.' },
      { t: 'Versión aceptada del mismo artículo, en el repositorio de la Universidad de Warwick', u: 'https://wrap.warwick.ac.uk/88777/',
        n: 'La copia abierta que se leyó para verificar las cifras.' }
    ],
    escenas: [
      { alt: 'De noche, una oficina del fisco británico con estantes llenos de cajas de expedientes y una ventana a la ciudad. Bajo una lámpara de escritorio hay una pila de carpetas; al tocarla, cae de golpe y un marcador cuenta 101,471 personas.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: oficina,
        montar: function (g) {
          var visto = false;
          luzPrendida(g, 'c59-e1-m', 45, 44, 1.6);
          reposo(g, g.q('ofi'), 1);
          g.enTocar(function () {
            if (visto) return; visto = true;
            golpe(g, g.q('pila'), function () {
              var hud = g.q('hud'), cuenta = g.q('cuenta');
              g.op(hud, 1);
              g.contar(cuenta, 0, 101471, g.reducir ? 0 : 1300, miles, g.E.sal);
              g.espera(g.reducir ? 0 : 1350, function () {
                golpe(g, hud);
                g.decir('101,471 personas que no pagaron lo que debían al 31 de julio.');
                g.listo();
              });
            }, 'var(--tq-manila)');
          });
        },
        lineas: [
          { t: 'Gran Bretaña, agosto de 2011. Una oficina del fisco, de noche.', al: function (g) { g.portada('2011', 'GRAN BRETANA', function () { g.archivo('encabezado-jpube-2017', { lado: 'der', ms: 4200 }); }); } },
          { t: 'Más de cien mil personas no pagaron su impuesto a tiempo.', al: function (g) { g.camara(24, 14, 112, 2600, g.E.sua); } },
          { t: 'Toca la pila de expedientes.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Al amanecer, una calle de casas de ladrillo, todas iguales, con puertas de colores. Un cartero llega caminando junto a un buzón rojo. Al tocar el buzón, salen cartas hacia cada puerta y un marcador cuenta 101,471 cartas.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: calle,
        montar: function (g) {
          var visto = false;
          luzPrendida(g, 'c59-e2-m', 145, 30, 1.8);
          var car = g.q('cartero');
          caminar(g, car, 116);
          g.enTocar(function () {
            if (visto) return; visto = true;
            var hud = g.q('hud'), cartas = g.q('cartas'), llegadas = 0;
            g.op(hud, 1);
            g.contar(cartas, 0, 101471, g.reducir ? 0 : 1600, miles, g.E.sal);
            PUERTAS.forEach(function (x0, i) {
              var s = g.q('s' + i), ranura = g.q('ranura' + i), x1 = x0 + 3, y1 = 51;
              g.pos(s, 142, 50); g.op(s, 1);
              g.espera(g.reducir ? 0 : i * 200, function () {
                g.anim(700, function (t) { g.pos(s, 142 + (x1 - 142) * t, 50 + (y1 - 50) * t - Math.sin(t * Math.PI) * (16 + i * 2)); }, g.E.sua, function () {
                  g.op(s, 0); g.op(ranura, 1); g.sfx('tic');
                  g.espera(g.reducir ? 0 : 260, function () { g.op(ranura, 0); });
                  if (++llegadas === PUERTAS.length) {
                    golpe(g, hud);
                    g.decir('Las cartas salen del 16 al 22 de agosto, todas en el mismo sobre.');
                    g.listo();
                  }
                });
              });
            });
          });
        },
        lineas: [
          { t: 'Deben entre 400 y 100,000 libras; en promedio, unas 2,800.', al: function (g) { g.archivo('oficinas-hmrc-nottingham', { lado: 'izq', ms: 3800 }); g.camara(8, 4, 144, 2400, g.E.sua); } },
          { t: 'A cada una de esas personas le toca una carta de aviso.', al: function (g) { g.camara(16, 8, 144, 1600, g.E.sua); } },
          { t: 'Toca el buzón para mandar las cartas.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Un tablero con cien personitas en una rejilla de diez por diez, bajo una lámpara. Al pulsar CONTAR se encienden 35 y casi una más: casi 36 de cada 100 pagaron en 23 días con la carta de siempre.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: cien,
        montar: function (g) {
          luzPrendida(g, 'c59-e3-m', 80, 40, 2.1);
          reposo(g, g.q('emp'), 2); reposo(g, g.q('ofi3'), 0);
          var b = g.qa('[data-b]');
          if (!g.reducir) {
            b.forEach(function (r) { r.setAttribute('opacity', 0); });
            g.anim(900, function (t) { var f = Math.floor(t * 10.999); b.forEach(function (r) { r.setAttribute('opacity', +r.getAttribute('data-f') < f ? 1 : 0); }); }, g.E.lin,
              function () { b.forEach(function (r) { r.setAttribute('opacity', 1); }); });
          }
        },
        lineas: [
          { t: 'Veintitrés días: lo que tarda en poder llegar la siguiente carta.', al: function (g) { g.camara(8, 2, 144, 2200, g.E.sua); } },
          { t: 'Cada cuadro es una persona que recibió la carta de siempre.', al: function () {} },
          { t: 'Pulsa CONTAR.', al: function (g) {
            g.sfx('pop');
            var b = g.boton('CONTAR', function () {
              b.disabled = true;
              var ps = g.qa('[data-p]').sort(function (a, c) { return +a.getAttribute('data-p') - +c.getAttribute('data-p'); }), i = 0;
              var cuantos = g.q('cuantos');
              g.anim(1700, function (t) {
                var n = Math.round(t * ps.length);
                while (i < n) {
                  var p = ps[i++]; p.setAttribute('opacity', 1);
                  g.chispas(+p.getAttribute('data-x') + 2, +p.getAttribute('data-y') + 1, { n: 2, color: 'var(--tq-luz)', v: 14, vida: 400, g: 20 });
                  if (i % 3 === 0) g.tono(240 + i * 9, 0.04);
                }
              }, g.E.sua, function () {
                ps.forEach(function (p) { p.setAttribute('opacity', 1); });
                cuantos.textContent = 'CASI 36 DE 100';
                golpe(g, cuantos);
                g.decir('Casi 36 de cada 100 pagaron en esos 23 días. Los demás, todavía no.');
                g.listo();
              });
            });
          } }
        ] },
      { alt: 'Una sala de correo con una máquina de sorteo y seis bandejas. Al tocar la máquina, las cartas caen al azar en las seis bandejas y un marcador cuenta cuántas tiene cada una: 17,038, 17,026, 16,926, 16,515, 16,807 y 17,159.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: sorteo,
        montar: function (g) {
          var visto = false;
          luzPrendida(g, 'c59-e4-m', 80, 22, 2);
          caminar(g, g.q('opera'), 40);
          g.enTocar(function () {
            if (visto) return; visto = true;
            var foco = g.q('foco'), man = g.q('manivela'), pool = [], k;
            for (k = 0; k < 12; k++) pool.push(g.q('v' + k));
            MONTONES.forEach(function (n, i) {
              g.contar(g.q('n' + i), 0, n, g.reducir ? 0 : 1800 + i * 60, miles, g.E.sal);
              var mon = g.q('monton' + i);
              g.espera(g.reducir ? 0 : 300 + i * 120, function () { g.aparecer(mon, 500); });
            });
            if (!g.reducir) {
              g.cada(120, function (n) { foco.setAttribute('opacity', n % 2 ? 0.4 : 1); g.pos(man, 0, n % 2); });
              var lanz = 0;
              var id = g.cada(90, function () {
                if (lanz >= 20) { clearInterval(id); return; }
                var s = pool[lanz % pool.length], dest = BANDEJAS[Math.floor(Math.random() * 6)] + 8;
                lanz++;
                g.pos(s, 77, 38); g.op(s, 1);
                g.anim(520, function (t) { g.pos(s, 77 + (dest - 77) * t, 38 + 16 * t * t - Math.sin(t * Math.PI) * 6); }, g.E.lin, function () { g.op(s, 0); g.sfx('tic'); });
              });
            }
            g.espera(g.reducir ? 0 : 2100, function () {
              golpe(g, g.q('hud'));
              g.decir('Seis montones casi del mismo tamaño. Solo cambia una frase.');
              g.listo();
            });
          });
        },
        lineas: [
          { t: 'Alguien propone algo barato: cambiar una sola frase de la carta.', al: function (g) { g.camara(16, 0, 128, 2400, g.E.sua); } },
          { t: 'Seis versiones: la de siempre y cinco con una frase distinta.', al: function (g) { g.camara(0, 0, 160, 1800, g.E.sua); } },
          { t: 'Toca la máquina: un sorteo decide qué carta le toca a cada quien.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '5.9',
        lineas: ['Veintitrés días después, el fisco cuenta quién pagó con cada carta.', 'Seis montones, seis cuentas que hay que leer con cuidado.', '¿Qué carta mandarías el agosto siguiente, y cómo lo sabrías?']
      })
    ]
  };
})();
