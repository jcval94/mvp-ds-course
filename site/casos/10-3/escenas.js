/* Caso 10.3 · «Google Flu Trends» — intro de 3 escenas (formato corto, caso de «el costo del error» de la clase 18).
   Solo la intro: gancho público. El caso es mixto: expediente, apuesta, la curva del CDC en dos inviernos y la regla de
   hace dos semanas viven en caso.html; la comparación semana por semana, la cuenta del asistente, la firma y la revelación,
   en un cuaderno corto de Colab (backend).
   Hechos verificados (casos/staging/google-flu-trends.json): Google lanzó su sistema en 2008 (Butler, 2013); su estimado
   salía con un día de atraso y el del CDC con una o dos semanas (Ginsberg y otros, 2009); la temporada 2012-13 empezó
   hacia noviembre y tuvo su pico hacia Navidad, y el estimado de Google para el pico fue casi el doble que el del CDC
   (Butler, 2013); pico del CDC: 6.06 % de las consultas (ILINet, semana del 23 dic 2012); del 21 ago 2011 al 1 sep 2013
   Google marcó de más en 100 de 108 semanas (Lazer y otros, 2014); en agosto de 2015 Google dejó de publicar sus
   estimados (blog de Google Research).
   La serie semanal de Google no se dibuja: no se puede repartir (casos/data/google-flu-trends/README.md). El termómetro de
   Google ilustra «casi el doble», la cifra publicada, sin un número propio.
   Prueba de spoiler: la intro no dice con qué se debió comparar a Google ni por qué falló, y la ficha oculta las
   herramientas. Sin víctimas.
   Dirección de arte: cielo tramado, capas con parallax, gente de 6 cuadros con sombra y reposo, una luz con penumbra por
   escena, marcos de HUD y golpes con anticipación. */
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
  /* estrella de calificación, 5 x 5 */
  function estrella(x, y, c) {
    return R(x + 2, y, 1, 1, c) + R(x, y + 1, 5, 1, c) + R(x + 1, y + 2, 3, 1, c) + R(x + 1, y + 3, 1, 1, c) + R(x + 3, y + 3, 1, 1, c) +
      R(x, y + 4, 1, 1, c) + R(x + 4, y + 4, 1, 1, c);
  }

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    if (p.falda) s += R(5, 18 + b, 6, 8 - b, 'var(--tq-piel)') + R(4, 17 + b, 8, 5, p.falda);
    else s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(4, 9 + b, 8, 10, p.camisa) + R(4, 9 + b, 1, 9, p.luz) + R(11, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(3, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(4, 3 + b, 1, 4, p.pelo) + R(11, 3 + b, 1, 2, p.pelo) + R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 2, p.pelo);
    if (p.gorra) s += R(4, 0 + b, 8, 2, p.gorra) + R(11, 1 + b, 3, 1, p.gorra);
    if (p.largo) s += R(3, 3 + b, 2, 7, p.pelo) + R(11, 3 + b, 2, 6, p.pelo);
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    if (p.bolsa) s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(11 + BRAZO[k], 15 + b, 5, 5, p.bolsa) + R(12 + BRAZO[k], 14 + b, 3, 1, 'var(--tq-cafe)');
    else s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(12 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    var vis = k ? ' visibility="hidden"' : ' visibility="visible"';
    return '<g data-f="' + k + '"' + vis + '>' + s + '</g>';
  }
  function persona(id, x, y, p, extra) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p);
    return P.g(id, x, y, s, extra);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo */
  function caminar(g, el, x2, fin) {
    var x = el._x, y = el._y, k = 0;
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    if (el._pausa) { clearInterval(el._pausa); el._pausa = null; }
    var id = g.cada(110, function () {
      x += 3; k = (k + 1) % 6;
      if (x >= x2) { clearInterval(id); g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { verCuadro(el, 0); reposo(g, el); if (fin) fin(); }); return; }
      g.pos(el, x, y); verCuadro(el, k);
    });
  }
  /* reposo: respira cada 2 s y parpadea cada 3 a 5 s, con fase propia */
  function reposo(g, el, fase) {
    if (g.reducir) return;
    var n = fase || 0, ojos = el.querySelectorAll('[data-ojos]'), sig = 3 + (n % 3);
    el._pausa = g.cada(1000, function () {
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
  function luz(g, pre, x, y, escala) {
    var hueco = g.q(pre + '-hueco'), esc = g.q(pre + '-esc');
    g.pos(hueco, x, y); esc.setAttribute('transform', 'scale(' + escala + ')');
    parpadeo(g, esc, escala);
  }

  /* ---------- escena 1: la ciudad de noche, un edificio con cuatro ventanas que buscan ---------- */
  var PEATON = { camisa: 'var(--tq-salsa)', luz: 'var(--tq-salsa-clara)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)' };
  var VENTANAS = [[50, 30], [80, 30], [50, 48], [80, 48]];   // esquina de cada ventana (14 x 10)
  function lupa(x, y, c) {
    return R(x + 1, y, 3, 1, c) + R(x, y + 1, 1, 3, c) + R(x + 4, y + 1, 1, 3, c) + R(x + 1, y + 4, 3, 1, c) + R(x + 4, y + 5, 1, 1, c) + R(x + 5, y + 6, 1, 1, c);
  }
  function ciudad() {
    var s = P.capa(0.25, cielo('c103-e1-c', -12, 50, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[8, 6], [26, 14], [44, 4], [70, 11], [98, 5], [118, 13], [152, 6], [176, 10], [-16, 9]]) + P.luna(140, 10));
    var sil = '';
    [[-44, 30, 22], [-12, 22, 30], [12, 26, 18], [118, 24, 26], [144, 28, 20], [174, 30, 28]].forEach(function (c, i) {
      sil += R(c[0], 52 - c[2], c[1], c[2] + 4, 'var(--tq-morado-claro)', 'opacity=".55"');
      for (var k = 0; k < 3; k++) if ((i + k) % 2) sil += R(c[0] + 4 + k * 7, 56 - c[2] + k * 5, 3, 3, 'var(--tq-luz)', 'opacity=".4"');
    });
    s += P.capa(0.5, sil);
    var via = R(-40, 74, 260, 22, 'var(--tq-piedra-oscura)') + R(-40, 74, 260, 1, 'var(--tq-gris)', 'opacity=".5"');
    for (var x = -38; x < 220; x += 12) via += R(x, 74, 1, 22, 'var(--tq-gris)', 'opacity=".35"');
    s += P.capa(0.8, R(-40, 66, 260, 8, 'var(--tq-suelo)') + via);
    // el edificio (sujeto): ladrillo aparejado, cornisa con luz, cuatro ventanas que se pueden tocar
    var h = R(40, 20, 70, 46, 'var(--tq-ladrillo)') + R(40, 20, 2, 46, 'var(--tq-ladrillo-oscuro)') + R(108, 20, 2, 46, 'var(--tq-sombra)', 'opacity=".5"');
    for (var f = 0; f < 11; f++) for (var b = 0; b < 9; b++) {
      if ((f * 7 + b * 3) % 5 === 0) h += R(42 + b * 7 + (f % 2) * 3, 22 + f * 4, 5, 1, 'var(--tq-ladrillo-oscuro)', 'opacity=".6"');
    }
    h += R(38, 17, 74, 3, 'var(--tq-piedra)') + R(38, 17, 74, 1, 'var(--tq-crema)', 'opacity=".5"') + R(68, 56, 14, 10, 'var(--tq-madera)') + R(68, 56, 14, 1, 'var(--tq-madera-clara)');
    VENTANAS.forEach(function (v, i) {
      var x = v[0], y = v[1];
      var vid = R(x, y, 14, 10, 'var(--tq-ventana-noche)') + R(x, y, 14, 1, 'var(--tq-piedra)') + R(x, y + 10, 14, 1, 'var(--tq-piedra-oscura)') +
        P.g('vl' + i, 0, 0, R(x + 1, y + 1, 12, 9, 'var(--tq-luz)', 'opacity=".85"') + R(x + 3, y + 6, 8, 3, 'var(--tq-vidrio)'), 'opacity="0"');
      h += P.hot('v' + i, 'Tocar la ventana ' + (i + 1), x - 1, y - 1, 16, 12, vid) + P.g('fv' + i, 0, 0, P.flecha(x + 7, y - 5));
      // la búsqueda: un globo con una lupa y puntos suspensivos (Google nunca publicó qué 45 búsquedas usaba)
      var gx = i % 2 ? x + 16 : x - 18, gy = y + 1;
      h += P.g('gb' + i, 0, 0, R(gx, gy, 16, 8, 'var(--tq-crema)') + R(gx, gy + 7, 16, 1, 'var(--tq-papel-sombra)') + R(i % 2 ? gx - 2 : gx + 16, gy + 3, 2, 2, 'var(--tq-crema)') +
        lupa(gx + 2, gy + 1, 'var(--tq-anil)') + R(gx + 10, gy + 4, 1, 1, 'var(--tq-tinta)') + R(gx + 12, gy + 4, 1, 1, 'var(--tq-tinta)') + R(gx + 14, gy + 4, 1, 1, 'var(--tq-tinta)'),
        'opacity="0" pointer-events="none"');
    });
    // el farol de la izquierda, fuente de luz de la escena
    h += R(22, 30, 2, 44, 'var(--tq-anil-gris)') + R(18, 26, 10, 4, 'var(--tq-anil-gris)') + R(20, 30, 6, 2, 'var(--tq-luz)');
    // los dos relojes del atraso (marcos de HUD)
    h += P.g('rel', 0, 0, marco(4, 6, 70, 9, 'GOOGLE') + T(39, 12.6, '1 DIA DE ATRASO', 3.8, 'var(--tq-luz)') +
      marco(86, 6, 70, 9, 'CDC') + T(121, 12.6, '1 A 2 SEMANAS', 3.8, 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, h + persona('peaton', -24, 46, PEATON, 'pointer-events="none"') + velo('c103-e1-m', 34));
    var reja = '';
    for (var r = 0; r < 6; r++) reja += R(-32 + r * 5, 72, 2, 24, 'var(--tq-anil-gris)') + R(150 + r * 5, 72, 2, 24, 'var(--tq-anil-gris)');
    s += P.capa(1.35, reja + R(-32, 76, 28, 2, 'var(--tq-anil-gris)') + R(150, 76, 30, 2, 'var(--tq-anil-gris)'));
    return s;
  }

  /* ---------- escena 2: una oficina en diciembre de 2012 y dos termómetros ---------- */
  var ANALISTA = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', falda: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', largo: true };
  var Y0 = 62, U = 4;           // base de los termómetros y unidades por punto porcentual (escala fija de 0 a 12)
  function termometro(id, x, etq, color) {
    var s = marco(x, 6, 34, 64, etq);
    s += R(x + 13, Y0 - 12 * U, 8, 12 * U, 'var(--tq-tinta)') + R(x + 13, Y0 - 12 * U, 8, 1, 'var(--tq-piedra)');
    for (var k = 0; k <= 12; k += 2) s += R(x + 22, Y0 - k * U, k % 4 ? 2 : 3, 1, 'var(--tq-papel-sombra)');
    s += P.disco(x + 17, Y0 + 3, 5, color);
    s += P.g(id + '-col', 0, 0, R(x + 14, Y0 - 1, 6, 1, color));
    return P.hot(id, 'Tocar el termómetro de ' + (etq === 'CDC' ? 'el CDC' : 'Google'), x, 6, 34, 64, s) + P.g('f' + id, 0, 0, P.flecha(x + 17, 0));
  }
  function invierno() {
    var s = P.capa(0.3, R(-40, -12, 260, 84, 'var(--tq-pared)') + R(-40, 54, 260, 2, 'var(--tq-gris)', 'opacity=".5"'));
    var fondo = R(124, 8, 32, 30, 'var(--tq-ventana-noche)') + R(124, 8, 32, 1, 'var(--tq-piedra)') + R(139, 8, 2, 30, 'var(--tq-piedra-oscura)') +
      R(4, 4, 26, 20, 'var(--tq-papel)') + R(4, 4, 26, 5, 'var(--tq-salsa)') + T(17, 8, 'DIC', 3.8, 'var(--tq-crema)') + T(17, 19, '2012', 5, 'var(--tq-tinta)');
    for (var k = 0; k < 6; k++) fondo += P.g('nieve' + k, 0, (k * 7) % 28, R(126 + (k * 5) % 28, 9, 1, 1, 'var(--tq-blanco)'));
    s += P.capa(0.55, fondo);
    var piso = R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    for (var j = 0; j < 18; j++) piso += R(-36 + j * 14, 78 + (j % 3) * 5, 8, 1, 'var(--tq-gris)', 'opacity=".5"');
    s += P.capa(0.8, piso);
    var d = termometro('tcdc', 44, 'CDC', 'var(--tq-anil)') + termometro('tgoo', 86, 'GOOGLE', 'var(--tq-salsa)');
    d += P.g('lcdc', 0, 0, R(44, 72, 34, 10, 'var(--tq-panel)') + T(61, 79, '6 DE 100', 4, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"');
    d += P.g('lgoo', 0, 0, R(86, 72, 34, 14, 'var(--tq-salsa)') + R(86, 72, 34, 1, 'var(--tq-salsa-clara)') +
      T(103.5, 78.5, 'CASI', 3.8, 'var(--tq-sombra)') + T(103, 78, 'CASI', 3.8, 'var(--tq-crema)') +
      T(103.5, 84.5, 'EL DOBLE', 3.8, 'var(--tq-sombra)') + T(103, 84, 'EL DOBLE', 3.8, 'var(--tq-crema)'), 'opacity="0" pointer-events="none"');
    d += persona('ana', 12, 42, ANALISTA, 'pointer-events="none"') + P.g('ex', 0, 0, T(20, 38, '!', 6, 'var(--tq-comal)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c103-e2-m', 44));
    s += P.capa(1.35, R(-40, 86, 260, 10, 'var(--tq-piedra-oscura)') + R(-40, 86, 260, 1, 'var(--tq-gris)', 'opacity=".6"') +
      R(-38, 58, 12, 28, 'var(--tq-madera)') + R(-38, 58, 12, 1, 'var(--tq-madera-clara)') + R(184, 58, 12, 28, 'var(--tq-madera)') + R(184, 58, 12, 1, 'var(--tq-madera-clara)'));
    return s;
  }

  window.CASO = {
    id: '10.3',
    transiciones: { 1: { tipo: 'iris', x: 104, y: 40 }, 2: 'titulo' }, /* motor.js, TRANS */
    titulo: 'GOOGLE FLU TRENDS',
    volver: '../../index.html',
    resolver: 'caso.html', mixto: true,
    duracionIntro: '~40 s',
    duracionCaso: '~15 min aquí y ~20 min en Colab',
    medios: 'medios.json',
    herramientasOcultas: 2,
    despues: ['Abres el expediente aquí mismo y apuestas antes de ver datos.', 'Comparas dos inviernos con la curva real del CDC.',
      { t: 'Terminas en un cuaderno corto de Google Colab, donde firmas con qué planear.', u: '../../colab.html', n: 'Cómo empezar en Colab' }],
    fuentes: [
      { t: 'Ginsberg, J. y otros (2009). Detecting influenza epidemics using search engine query data. Nature 457: 1012-1014', u: 'https://doi.org/10.1038/nature07634',
        n: 'El estimado de Google con un día de atraso y el del CDC con una o dos semanas. Su encabezado es el de la escena 1.' },
      { t: 'Butler, D. (2013). When Google got flu wrong. Nature 494: 155-156', u: 'https://doi.org/10.1038/494155a',
        n: 'Lanzamiento en 2008, la temporada 2012-13 (de noviembre al pico de Navidad) y el estimado de Google, casi el doble. Su titular es el de la escena 2.' },
      { t: 'Lazer, D., Kennedy, R., King, G. y Vespignani, A. (2014). Science 343(6176): 1203-1205', u: 'https://doi.org/10.1126/science.1248506',
        n: 'Las 100 de 108 semanas, del 21 de agosto de 2011 al 1 de septiembre de 2013.' },
      { t: 'CDC, ILINet (FluView), vía el paquete público us-flu-activity de DataHub', u: 'https://github.com/datasets/us-flu-activity',
        n: 'El pico de 2012-13: 6.06 de cada 100 consultas, la semana del 23 de diciembre de 2012.' },
      { t: 'Google Research (20 de agosto de 2015). The Next Chapter for Flu Trends', u: 'https://research.google/blog/the-next-chapter-for-flu-trends/',
        n: 'Google deja de publicar sus estimados.' }
    ],
    escenas: [
      { alt: 'Una calle de noche con un edificio de ladrillo de cuatro ventanas oscuras y un farol encendido. Una persona pasa caminando. Arriba aparecen dos letreros: Google, un día de atraso; CDC, de una a dos semanas. Al tocar cada ventana, se enciende y sale un globo con una lupa: alguien está buscando algo.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: ciudad,
        montar: function (g) {
          var tocados = {};
          luz(g, 'c103-e1-m', 75, 38, 1.9);
          g.enTocar(function (id) {
            if (!/^v\d$/.test(id)) return;
            var i = +id.slice(1);
            if (tocados[i]) return;
            tocados[i] = true; g.op(g.q('fv' + i), 0);
            g.aparecer(g.q('vl' + i), 250);
            var gb = g.q('gb' + i); g.op(gb, 1); g.pop(gb, 300); g.sfx('tic');
            var n = Object.keys(tocados).length;
            if (n < 4) return;
            g.espera(g.reducir ? 0 : 500, function () {
              g.decir('Cada búsqueda queda contada, semana por semana.');
              g.listo();
            });
          });
        },
        lineas: [
          { t: '2008. Google estrena un mapa de la gripe hecho con búsquedas.', al: function (g) {
            g.portada('2008', 'GOOGLE', function () { g.archivo('encabezado-nature-2009', { lado: 'centro' }); });
          } },
          { t: 'La idea: cuando llega la gripe, mucha gente busca sus síntomas.', al: function (g) {
            g.quitarArchivo();
            g.camara(16, 6, 128, 2400, g.E.sua);
            var p = g.q('peaton');
            caminar(g, p, 118, function () { g.anim(g.reducir ? 0 : 400, function (t) { g.op(p, 1 - t); }, g.E.lin); });
          } },
          { t: 'Su estimado sale en un día; el del CDC tarda una o dos semanas.', al: function (g) {
            g.camara(0, 0, 160, 1600, g.E.sua);
            golpe(g, g.q('rel'), null, 'var(--tq-luz)');
          } },
          { t: 'Toca las ventanas.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una oficina en diciembre de 2012, con nieve en la ventana. Una analista mira dos termómetros en la pared: el del CDC y el de Google, con la misma escala. Al tocarlos, el del CDC sube hasta seis de cada cien consultas y el de Google sube casi al doble. Luego aparece el titular de Nature: When Google got flu wrong.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: invierno,
        montar: function (g) {
          var hecho = {};
          luz(g, 'c103-e2-m', 84, 4, 2.4);
          reposo(g, g.q('ana'), 1);
          if (!g.reducir) g.cada(160, function (n) {
            for (var k = 0; k < 6; k++) g.pos(g.q('nieve' + k), 0, (n * (1 + k % 3) + k * 7) % 28);
          });
          function subir(id, hasta, fin) {
            var col = g.q(id + '-col').firstChild;
            g.anim(g.reducir ? 0 : 1100, function (t) {
              var h = Math.max(1, Math.round(hasta * U * t));
              col.setAttribute('y', Y0 - h); col.setAttribute('height', h);
            }, g.E.sal, fin);
          }
          g.enTocar(function (id) {
            if ((id !== 'tcdc' && id !== 'tgoo') || hecho[id]) return;
            hecho[id] = true; g.op(g.q('f' + id), 0); g.sfx('tic');
            if (id === 'tcdc') subir('tcdc', 6.06, function () { golpe(g, g.q('lcdc'), null, 'var(--tq-anil)'); });
            else subir('tgoo', 11.5, function () {
              golpe(g, g.q('lgoo'), null, 'var(--tq-salsa-clara)');
              var ex = g.q('ex'); g.op(ex, 1); g.pop(ex, 260);
            });
            if (!(hecho.tcdc && hecho.tgoo)) return;
            g.espera(g.reducir ? 0 : 1600, function () {
              g.archivo('titular-nature-2013', { lado: 'centro', ms: 4600 });
              g.decir('Nature lo publica: el estimado de Google, casi el doble.');
              g.listo();
            });
          });
        },
        lineas: [
          { t: 'Invierno de 2012-13. La gripe sube desde noviembre.', al: function (g) { g.camara(24, 8, 112, 2200, g.E.sua); } },
          { t: 'Hacia Navidad llega al pico: unas 6 de cada 100 consultas.', al: function (g) { g.camara(16, 0, 128, 1800, g.E.sua); } },
          { t: 'Toca los dos termómetros.', al: function (g) { g.camara(0, 0, 160, 900, g.E.sua); g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '10.3',
        lineas: ['De 2011 a 2013, Google marcó de más en 100 de 108 semanas.',
          'En agosto de 2015, Google dejó de publicar sus estimados.',
          '¿Con qué planearías el invierno siguiente?']
      })
    ]
  };
})();
