/* Caso 3.3 · «¿Dónde buscar?» (la búsqueda del vuelo 447 de Air France, 2009-2011) — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. La apuesta, el mapa, las cuentas y lo que pasó viven en caso.html.
   Hechos verificados (casos/staging/af447-busqueda.json): 1 de junio de 2009, Río de Janeiro a París, 228 personas a bordo;
   última posición a las 02:10 UTC (2.98 N, 30.59 W); círculo de 40 millas náuticas; seis días de búsqueda en superficie y
   las primeras piezas unas 38 millas al norte; escucha de las balizas desde el 10 de junio, 31 días, sin señal; sonar en
   agosto de 2009 y en abril y mayo de 2010 (6,300 km² sin éxito); en julio de 2010 el BEA pide un nuevo análisis.
   Prueba de spoiler: la intro no dice dónde ni cuándo apareció el avión, no muestra un mapa con números ni nombra la
   herramienta. Caso con víctimas: una sola mención de las 228 personas, sin el accidente, sin restos a la vista, sin
   sonido ni destello en las cifras. Dirección de arte: cielo tramado, capas con parallax, un marinero de 6 cuadros con
   sombra y reposo, el reflector del barco como fuente de luz con penumbra, marcos de HUD y golpes con anticipación. */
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
  function degradado(pre, y0, y1, a, b, n) {
    var s = '<defs>', h = (y1 - y0) / n, i;
    for (i = 0; i < n; i++) s += tramado(pre + i, a, b, (i + 0.5) / n);
    s += '</defs>';
    for (i = 0; i < n; i++) s += R(-60, y0 + Math.round(i * h), 280, Math.ceil(h) + 1, 'url(#' + pre + i + ')');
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
  /* olas que brillan a pasos: tres grupos que se turnan */
  function olas(pre, y0, y1, n) {
    var s = '';
    for (var i = 0; i < 3; i++) {
      var o = '';
      for (var k = 0; k < n; k++) {
        var x = -50 + ((k * 37 + i * 23) % 260), y = y0 + ((k * 13 + i * 7) % Math.max(1, y1 - y0));
        o += R(x, y, 4 + (k % 3) * 2, 1, 'var(--tq-vidrio)', 'opacity="' + (0.25 + 0.15 * (k % 3)) + '"');
      }
      s += P.g(pre + i, 0, 0, o);
    }
    return s;
  }
  function brillarOlas(g, pre) {
    var gs = [0, 1, 2].map(function (i) { return g.q(pre + i); });
    if (g.reducir) return;
    g.cada(520, function (n) { gs.forEach(function (o, i) { g.op(o, (n + i) % 3 ? 1 : 0.25); }); });
  }
  /* golpe sin destello ni sonido (cifras de un caso con víctimas): anticipación, caída, aplastar, polvo y rebote */
  function golpe(g, el, fin) {
    var bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height, base = el.getAttribute('transform') || '';
    var tr = function (dy, sx, sy) { el.setAttribute('transform', base + ' translate(' + cx + ' ' + (cy + dy) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); };
    var listo = function () { if (base) el.setAttribute('transform', base); else el.removeAttribute('transform'); el.setAttribute('opacity', 1); if (fin) fin(); };
    if (g.reducir) { listo(); return; }
    el.setAttribute('opacity', 1);
    g.anim(90, function (t) { tr(-3 * t, 1 - 0.12 * t, 1 - 0.12 * t); }, g.E.sal, function () {
      g.anim(120, function (t) { tr(-14 + 14 * t, 0.88 + 0.12 * t, 0.88 + 0.12 * t); }, g.E.ent, function () {
        g.chispas(cx, cy, { n: 8, color: 'var(--tq-crema-suave)', v: 14, g: 6, vida: 380, ang: Math.PI, abre: Math.PI });
        g.sacudir();
        g.anim(160, function (t) { var k = Math.sin(t * Math.PI) * Math.pow(1 - t, 2); tr(0, 1 + 0.18 * k, 1 - 0.18 * k); }, g.E.lin, listo);
      });
    });
  }
  /* penumbra azulada con un hueco escalonado (la luz) que se puede mover */
  function velo(pre, r) {
    var hueco = P.disco(0, 0, r, 'var(--tq-gris)') + P.disco(0, 0, Math.round(r * 0.72), 'var(--tq-pared)') + P.disco(0, 0, Math.round(r * 0.48), 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity=".62" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }

  /* ---------- el marinero: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  function cuadro(k) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-traje)');                  // botas
    s += R(PIE[k], 19 + b, 3, 7 - b, 'var(--tq-traje)') + R(PIE2[k], 19 + b, 3, 7 - b, 'var(--tq-gris)');      // piernas
    s += R(4, 9 + b, 8, 11, 'var(--tq-comal)') + R(4, 9 + b, 1, 10, 'var(--tq-comal-claro)') + R(11, 10 + b, 1, 9, 'var(--tq-naranja)'); // chamarra
    s += R(4, 15 + b, 8, 1, 'var(--tq-crema-suave)');                                                      // franja reflejante
    s += R(3 + BRAZO[k], 10 + b, 1, 7, 'var(--tq-naranja)') + R(12 - BRAZO[k], 10 + b, 1, 7, 'var(--tq-naranja)');
    s += R(5, 3 + b, 6, 6, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(4, 1 + b, 8, 3, 'var(--tq-anil-gris)') + R(4, 1 + b, 8, 1, 'var(--tq-vidrio)');               // gorro
    s += R(3, 4 + b, 2, 3, 'var(--tq-traje)') + R(11, 4 + b, 2, 3, 'var(--tq-traje)') + R(4, 0 + b, 8, 1, 'var(--tq-traje)'); // audífonos
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function marinero(id, x, y) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k);
    s += '<g data-id="' + id + '-int" opacity="0">' + R(7, -9, 2, 5, 'var(--tq-comal)') + R(7, -3, 2, 2, 'var(--tq-comal)') + '</g>';
    return P.g(id, x, y, s);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  function reposo(g, el) {
    if (g.reducir) return;
    var n = 0;
    g.cada(1000, function () {
      n++;
      verCuadro(el, n % 2 ? 1 : 0);
      if (n % 4 === 3) {
        [].forEach.call(el.querySelectorAll('[data-ojos]'), function (o) { o.setAttribute('opacity', 0); });
        g.espera(130, function () { [].forEach.call(el.querySelectorAll('[data-ojos]'), function (o) { o.setAttribute('opacity', 1); }); });
      }
    });
  }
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

  /* ---------- escena 1: el último punto ---------- */
  var RUTA = [[6, 84], [150, 6]], LKP = [70, 49];
  function punto(t) { return [Math.round(RUTA[0][0] + (RUTA[1][0] - RUTA[0][0]) * t), Math.round(RUTA[0][1] + (RUTA[1][1] - RUTA[0][1]) * t)]; }
  function ultimo() {
    var s = P.capa(0.25, degradado('c33-e1-c', -20, 30, 'var(--tq-noche)', 'var(--tq-cielo-bajo)', 5) +
      P.estrellas([[8, 4], [30, 10], [52, 3], [76, 8], [104, 2], [126, 11], [150, 5], [178, 9], [-14, 6]]) + P.luna(136, 10));
    var lejos = R(-60, 28, 280, 6, 'var(--tq-ventana-noche)') + R(-60, 28, 280, 1, 'var(--tq-anil-gris)', 'opacity=".5"');
    [[-20, 22, 30], [40, 20, 24], [100, 23, 34], [160, 21, 26]].forEach(function (n) { lejos += R(n[0], n[1], n[2], 2, 'var(--tq-vacio)') + R(n[0] + 4, n[1] - 1, n[2] - 10, 1, 'var(--tq-vacio)'); });
    s += P.capa(0.5, lejos);
    s += P.capa(0.8, R(-60, 34, 280, 70, 'var(--tq-ventana-noche)') + olas('c33-e1-o', 36, 96, 26));
    // la carta: costa de Brasil abajo a la izquierda, la ruta punteada y el último punto
    var carta = R(-40, 70, 50, 30, 'var(--tq-suelo)') + R(-40, 64, 38, 6, 'var(--tq-suelo)') + R(-40, 60, 26, 4, 'var(--tq-suelo)') +
      R(-40, 60, 26, 1, 'var(--tq-piedra-oscura)') + R(-14, 64, 1, 6, 'var(--tq-piedra-oscura)') + R(-2, 70, 12, 1, 'var(--tq-piedra-oscura)');
    carta += T(2, 80, 'RIO', 3.8, 'var(--tq-crema-suave)', 'start');
    var hecho = '', falta = '';
    for (var k = 0; k <= 40; k++) {
      var t = k / 40, p = punto(t), dentro = (p[0] <= LKP[0]);
      if (k % 2) continue;
      if (dentro) hecho += R(p[0], p[1], 1, 1, 'var(--tq-crema-suave)');
      else falta += R(p[0], p[1], 1, 1, 'var(--tq-vacio)');
    }
    carta += P.g('ruta', 0, 0, hecho) + P.g('falta', 0, 0, falta);
    carta += T(150, 14, 'PARIS', 3.8, 'var(--tq-crema-suave)', 'end');
    var avion = R(0, 2, 7, 1, 'var(--tq-crema)') + R(2, 0, 2, 5, 'var(--tq-crema)') + R(0, 1, 1, 3, 'var(--tq-crema)') + R(6, 1, 1, 3, 'var(--tq-papel-sombra)');
    carta += P.g('avion', RUTA[0][0] - 3, RUTA[0][1] - 2, avion);
    var aro = '';
    for (var a = 0; a < 48; a++) { var an = a * Math.PI / 24; aro += R(Math.round(14 * Math.cos(an)), Math.round(14 * Math.sin(an)), 1, 1, 'var(--tq-comal)'); }
    carta += P.g('aro', LKP[0], LKP[1], '<g data-id="aro-esc">' + aro + '</g>', 'opacity="0"');
    carta += P.g('radio', 0, 0, R(LKP[0], LKP[1], 14, 1, 'var(--tq-comal)', 'opacity=".6"') + T(LKP[0] + 8, LKP[1] - 2, '40 MN', 3.6, 'var(--tq-comal)'), 'opacity="0"');
    carta += P.hot('lkp', 'Tocar el último punto conocido', LKP[0] - 6, LKP[1] - 6, 12, 12,
      R(LKP[0] - 2, LKP[1], 5, 1, 'var(--tq-salsa)') + R(LKP[0], LKP[1] - 2, 1, 5, 'var(--tq-salsa)') + R(LKP[0], LKP[1], 1, 1, 'var(--tq-crema)'));
    carta += '<g data-id="flecha1" opacity="0">' + P.flecha(LKP[0], LKP[1] - 10) + '</g>';
    carta += P.g('hud1', 0, 0, marco(84, 54, 70, 22, 'ULTIMA POSICION') + T(119, 63, '02:10 UTC', 4.2, 'var(--tq-comal)') +
      T(119, 71, '2.98 N  30.59 W', 3.8, 'var(--tq-crema)'), 'opacity="0"');
    s += P.capa(1, carta);
    return s;
  }

  /* ---------- escena 2: seis días en la superficie ---------- */
  function superficie() {
    var s = P.capa(0.25, degradado('c33-e2-c', -20, 44, 'var(--tq-noche)', 'var(--tq-cielo-bajo)', 6) +
      P.estrellas([[12, 6], [40, 12], [64, 4], [98, 9], [130, 3], [168, 7], [-10, 10]]));
    s += P.capa(0.35, P.g('patrulla', -30, 0, R(0, 14, 12, 2, 'var(--tq-gris)') + R(4, 11, 3, 8, 'var(--tq-gris)') + R(10, 12, 2, 3, 'var(--tq-gris)') + R(1, 15, 1, 1, 'var(--tq-salsa)')));
    var lejos = R(-60, 44, 280, 4, 'var(--tq-ventana-noche)');
    [[6, 40], [92, 41], [150, 40]].forEach(function (b) { lejos += R(b[0], b[1] + 2, 14, 2, 'var(--tq-morado)') + R(b[0] + 4, b[1], 6, 2, 'var(--tq-morado)') + R(b[0] + 6, b[1] - 3, 1, 3, 'var(--tq-morado)') + R(b[0] + 6, b[1] - 4, 1, 1, 'var(--tq-luz)'); });
    s += P.capa(0.55, lejos);
    s += P.capa(0.8, R(-60, 48, 280, 50, 'var(--tq-ventana-noche)') + olas('c33-e2-o', 50, 92, 30));
    // el barco: casco gris con luz arriba a la izquierda, puente, mástil y reflector
    var b = R(6, 56, 64, 8, 'var(--tq-gris)') + R(8, 64, 60, 2, 'var(--tq-traje)') + R(6, 56, 64, 1, 'var(--tq-crema-suave)') + R(6, 56, 1, 8, 'var(--tq-crema-suave)') +
      R(24, 48, 24, 8, 'var(--tq-anil-gris)') + R(24, 48, 24, 1, 'var(--tq-vidrio)') + R(28, 51, 3, 2, 'var(--tq-ventana)') + R(34, 51, 3, 2, 'var(--tq-ventana)') + R(40, 51, 3, 2, 'var(--tq-ventana)') +
      R(54, 36, 1, 20, 'var(--tq-crema-suave)') + R(52, 36, 5, 3, 'var(--tq-piedra)') + R(56, 37, 1, 1, 'var(--tq-luz)') + R(4, 66, 70, 1, 'var(--tq-vidrio)', 'opacity=".5"');
    var haz = '';
    for (var i = 0; i < 10; i++) haz += R(58 + i * 8, 37 - Math.round(i * 0.4), 8, 3 + i * 2, 'var(--tq-luz)', 'opacity="' + (0.32 - i * 0.025).toFixed(3) + '"');
    b += P.g('haz', 0, 0, '<g data-id="haz-giro">' + haz + '</g>');
    var mar = P.g('marca', 0, 0, R(126, 58, 6, 1, 'var(--tq-crema)') + R(128, 56, 2, 5, 'var(--tq-crema)'), 'opacity="0"');
    s += P.capa(1, mar + P.hot('barco', 'Tocar el barco para barrer el mar con su reflector', 4, 34, 70, 34, b) + P.flecha(36, 42) + velo('c33-e2-m', 26));
    s += P.g('hud2', 0, 0, marco(108, 8, 46, 20, 'DIA') + T(131, 21, '1', 7, 'var(--tq-comal)', 'middle', 'data-id="dia"'));
    s += P.g('hud2b', 0, 0, marco(98, 72, 58, 12, '') + T(127, 80, '38 MN AL NORTE', 3.8, 'var(--tq-crema)'), 'opacity="0"');
    return s;
  }

  /* ---------- escena 3: escuchar el fondo ---------- */
  function escucha() {
    var s = P.capa(0.25, degradado('c33-e3-c', -30, 34, 'var(--tq-noche)', 'var(--tq-cielo-bajo)', 5) + P.estrellas([[10, 4], [44, 10], [80, 2], [118, 8], [150, 3]]));
    s += P.capa(0.5, R(120, 30, 22, 3, 'var(--tq-morado)') + R(126, 26, 8, 4, 'var(--tq-morado)') + R(-40, 33, 30, 2, 'var(--tq-morado)'));
    // el agua se oscurece con la profundidad
    s += P.capa(0.8, degradado('c33-e3-a', 46, 130, 'var(--tq-ventana-noche)', 'var(--tq-sombra)', 6) + olas('c33-e3-o', 47, 52, 14));
    var barco = R(-20, 40, 110, 8, 'var(--tq-gris)') + R(-20, 48, 106, 2, 'var(--tq-traje)') + R(-20, 40, 110, 1, 'var(--tq-crema-suave)') +
      R(-6, 24, 30, 16, 'var(--tq-anil-gris)') + R(-6, 24, 30, 1, 'var(--tq-vidrio)') + R(0, 28, 4, 3, 'var(--tq-ventana)') + R(8, 28, 4, 3, 'var(--tq-ventana)') +
      R(30, 14, 1, 26, 'var(--tq-crema-suave)') + R(28, 14, 5, 2, 'var(--tq-piedra)') + R(30, 13, 1, 1, 'var(--tq-luz)') +
      R(86, 34, 3, 6, 'var(--tq-piedra-oscura)') + R(84, 33, 7, 2, 'var(--tq-piedra)');                               // el torno
    var cable = '';
    for (var y = 36; y < 84; y += 2) cable += R(Math.round(88 + (y - 36) * 0.55), y, 1, 2, 'var(--tq-crema-suave)', 'opacity=".7"');
    var hidro = R(114, 82, 8, 3, 'var(--tq-piedra)') + R(114, 82, 8, 1, 'var(--tq-crema)') + R(122, 83, 2, 1, 'var(--tq-piedra-oscura)');
    var ondas = '';
    for (var r = 0; r < 3; r++) ondas += '<g data-id="onda' + r + '" opacity="0">' + R(108 - r * 6, 76 - r * 4, 2, 12 + r * 8, 'var(--tq-vidrio)') + R(126 + r * 6, 76 - r * 4, 2, 12 + r * 8, 'var(--tq-vidrio)') + '</g>';
    s += P.capa(1, barco + cable + ondas + P.hot('hidrofono', 'Tocar el hidrófono para escuchar', 106, 76, 22, 14, hidro) + marinero('mar', -2, 12) + '<g data-id="flecha3" opacity="0">' + P.flecha(118, 72) + '</g>');
    s += P.g('hud3', 0, 0, marco(110, 6, 46, 18, 'DIAS') + T(133, 19, '0', 7, 'var(--tq-comal)', 'middle', 'data-id="dias"'));
    s += P.g('hud3b', 0, 0, marco(110, 32, 46, 14, 'SENALES') + T(133, 42, '0', 6, 'var(--tq-crema)', 'middle', 'data-id="senales"'), 'opacity="0"');
    return s;
  }

  /* ---------- escena 4: el sonar barre el fondo ---------- */
  function sonar() {
    var s = P.capa(0.6, degradado('c33-e4-f', -30, 120, 'var(--tq-suelo)', 'var(--tq-pared)', 6));
    var crestas = '';
    [[10, 12, 30], [60, 30, 44], [-10, 52, 36], [96, 64, 50], [40, 80, 40], [120, 18, 30]].forEach(function (c) {
      crestas += R(c[0], c[1], c[2], 2, 'var(--tq-gris)') + R(c[0] + 2, c[1] - 1, c[2] - 6, 1, 'var(--tq-piedra-oscura)', 'opacity=".55"') + R(c[0], c[1] + 2, c[2], 1, 'var(--tq-sombra)', 'opacity=".5"');
    });
    s += P.capa(0.8, crestas);
    var franjas = '';
    for (var i = 0; i < 6; i++) franjas += '<g data-id="franja' + i + '" opacity="0">' + R(14 + i * 20, 10, 18, 66, 'var(--tq-anil)', 'opacity=".3"') + R(14 + i * 20, 10, 1, 66, 'var(--tq-vidrio)', 'opacity=".6"') + '</g>';
    var zona = R(13, 9, 122, 1, 'var(--tq-comal)') + R(13, 76, 122, 1, 'var(--tq-comal)') + R(13, 9, 1, 68, 'var(--tq-comal)') + R(134, 9, 1, 68, 'var(--tq-comal)');
    var pez = R(0, 0, 8, 3, 'var(--tq-crema)') + R(0, 0, 8, 1, 'var(--tq-papel)') + R(8, 1, 2, 1, 'var(--tq-salsa)') + R(-6, 1, 6, 1, 'var(--tq-crema-suave)', 'opacity=".6"');
    s += P.capa(1, franjas + zona + P.g('pez', 18, 4, P.hot('sonar', 'Tocar el sonar para barrer el fondo', -4, -4, 18, 11, pez)) + '<g data-id="flecha4">' + P.flecha(22, -2) + '</g>');
    var nieve = '';
    for (var k = 0; k < 18; k++) nieve += R((k * 29) % 170 - 5, (k * 17) % 90, 1, 1, 'var(--tq-crema-suave)', 'opacity=".5"');
    s += P.capa(1.35, P.g('nieve', 0, 0, nieve));
    s += P.g('hud4', 0, 0, marco(6, 80, 70, 8, '') + T(41, 86, 'BUSQUEDAS  4', 4, 'var(--tq-crema)'));
    s += P.g('hud4b', 0, 0, marco(84, 80, 70, 8, '') + T(119, 86, 'HALLAZGOS  0', 4, 'var(--tq-comal)'), 'opacity="0"');
    s += P.g('hud4c', 0, 0, marco(102, 22, 50, 12, '2010') + T(127, 30, '6,300 KM2', 4, 'var(--tq-crema)'), 'opacity="0"');
    return s;
  }

  window.CASO = {
    id: '3.3',
    transiciones: { 1: 'agua', 2: 'iris', 3: 'mosaico', 4: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: 'DONDE BUSCAR',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    aviso: 'El caso trata de un accidente aéreo real en el que nadie sobrevivió. No mostramos el accidente ni a las personas: solo la búsqueda.',
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Apuestas antes de ver el mapa.', 'Firmas dónde empezar a buscar antes de saber qué pasó.'],
    fuentes: [
      { t: 'Stone, Keller, Kratzke y Strumpfer (2014). Search for the Wreckage of Air France Flight AF 447. Statistical Science 29 (1)', u: 'https://arxiv.org/abs/1405.4720',
        n: 'La última posición, el círculo de 40 millas, las piezas a 38 millas al norte, la escucha de 31 días, los sonares de 2009 y 2010 y el pedido de julio de 2010.' },
      { t: 'BEA (2012). Informe final sobre el accidente del vuelo AF 447 (copia de la FAA)', u: 'https://www.faa.gov/sites/faa.gov/files/f-cp090601.en_.pdf',
        n: 'La ruta de Río de Janeiro a París, las personas a bordo y los 6,300 km² que cubrió el sonar en 2010.' }
    ],
    escenas: [
      { alt: 'Una carta náutica de noche sobre el Atlántico: la costa de Brasil abajo a la izquierda y una ruta punteada hacia París. Un avión pequeño avanza por la ruta y se borra a mitad del océano. Al tocar ese último punto, un círculo de 40 millas náuticas se abre alrededor.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: ultimo,
        montar: function (g) {
          var visto = false, aro = g.q('aro'), esc = g.q('aro-esc');
          brillarOlas(g, 'c33-e1-o');
          g.op(g.q('ruta'), 0); g.op(g.q('avion'), 0);
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(g.q('flecha1'), 0);
            g.op(aro, 1);
            if (g.reducir) esc.removeAttribute('transform');
            else g.anim(900, function (t) { esc.setAttribute('transform', 'scale(' + (Math.round(t * 8) / 8).toFixed(3) + ')'); }, g.E.sal);
            g.espera(g.reducir ? 0 : 700, function () { g.aparecer(g.q('radio'), 300); });
            g.decir('Alrededor del último punto, un círculo de 40 millas náuticas: ahí empieza la búsqueda.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Atlántico, 1 de junio de 2009, de noche.', al: function (g) { g.portada('2009', 'ATLANTICO', function () { g.archivo('informe-metron', { lado: 'der', ms: 4200 }); }); } },
          { t: 'El vuelo 447 de Air France va de Río de Janeiro a París, con 228 personas a bordo.', al: function (g) {
            var av = g.q('avion'), ruta = g.q('ruta'), x0 = 6, y0 = 84, x1 = 70, y1 = 49;
            g.op(av, 1); g.aparecer(ruta, 2400);
            g.anim(2600, function (t) { g.pos(av, x0 - 3 + (x1 - x0) * t, y0 - 2 + (y1 - y0) * t); }, g.E.sua);
          } },
          { t: 'A las 02:10 UTC manda su posición. Después, nada más.', al: function (g) {
            var av = g.q('avion');
            g.anim(g.reducir ? 0 : 900, function (t) { g.op(av, (Math.round((1 - t) * 4) / 4).toFixed(2)); }, g.E.lin, function () { g.op(av, 0); });
            g.aparecer(g.q('hud1'), 400);
          } },
          { t: 'Toca el último punto conocido.', al: function (g) { g.op(g.q('flecha1'), 1); g.sfx('pop'); } }
        ] },
      { alt: 'Un barco gris de búsqueda en el mar, de noche, con su reflector encendido; a lo lejos, otros barcos y un avión de patrulla. Al tocar el barco, el reflector barre el agua y un marcador avanza de día en día hasta el sexto.',
        interactiva: true,
        camara: { x: 8, y: 8, w: 128 },
        arte: superficie,
        montar: function (g) {
          var visto = false, giro = g.q('haz-giro'), hueco = g.q('c33-e2-m-hueco'), dia = g.q('dia');
          brillarOlas(g, 'c33-e2-o');
          g.pos(hueco, 92, 50);
          g.mover(g.q('patrulla'), 190, 0, g.reducir ? 0 : 14000, g.E.lin);
          if (!g.reducir) g.cada(140, function () { if (Math.random() < 0.7) return; g.op(g.q('c33-e2-m-esc'), Math.random() < 0.5 ? 0.92 : 1); });
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.camara(0, 0, 160, 1200, g.E.sua);
            var barrer = function (t) { var a = Math.round(-8 + 16 * t); giro.setAttribute('transform', 'rotate(' + a + ' 56 37)'); g.pos(hueco, 92 + Math.round(30 * t), 50 + Math.round(6 * t)); };
            g.contar(dia, 1, 6, g.reducir ? 0 : 2400, function (v) { return String(v); }, g.E.lin);
            g.anim(g.reducir ? 0 : 2400, barrer, g.E.sua, function () {
              barrer(1);
              g.op(g.q('marca'), 1);
              golpe(g, g.q('hud2b'), function () {
                g.decir('Día 6: aparecen las primeras piezas del avión, unas 38 millas al norte del último punto.');
                g.listo();
              });
            });
          });
        },
        lineas: [
          { t: 'Barcos y aviones buscan en la superficie, día y noche.', al: function () {} },
          { t: 'Toca el barco para barrer el mar con su reflector.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Corte del mar: arriba, la cubierta de un barco donde camina un marinero con chamarra naranja y audífonos; un cable baja hasta un hidrófono en el agua oscura. Al tocarlo, un contador de días sube hasta 31 y el de señales se queda en cero.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 112 },
        arte: escucha,
        montar: function (g) {
          var visto = false, mar = g.q('mar');
          brillarOlas(g, 'c33-e3-o');
          caminar(g, mar, 64, function () { g.op(g.q('flecha3'), 1); });
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(g.q('flecha3'), 0);
            g.camara(0, 0, 160, 1400, g.E.sua);
            if (!g.reducir) g.cada(500, function (n) { for (var r = 0; r < 3; r++) g.op(g.q('onda' + r), (n % 3) === r ? 0.7 : 0); });
            g.contar(g.q('dias'), 0, 31, g.reducir ? 0 : 3000, function (v) { return String(v); }, g.E.sal);
            g.espera(g.reducir ? 0 : 3100, function () {
              for (var r = 0; r < 3; r++) g.op(g.q('onda' + r), 0);
              golpe(g, g.q('hud3b'), function () {
                var i = g.q('mar-int'); g.op(i, 1); g.pop(i, 300);
                g.decir('31 días con el oído en el agua. Ni una señal de las balizas.');
                g.listo();
              });
            });
          });
        },
        lineas: [
          { t: 'Las cajas negras llevan balizas que suenan bajo el agua unas semanas.', al: function () {} },
          { t: 'Desde el 10 de junio, barcos con hidrófonos escuchan el fondo.', al: function () {} },
          { t: 'Toca el hidrófono para escuchar.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'El fondo del mar visto desde arriba, con crestas de roca y una zona marcada. Un sonar remolcado avanza en franjas de ida y vuelta y las deja pintadas; los marcadores dicen cuatro búsquedas y cero hallazgos.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: sonar,
        montar: function (g) {
          var visto = false, pez = g.q('pez'), nieve = g.q('nieve');
          if (!g.reducir) g.cada(90, function (n) { g.pos(nieve, 0, n % 90); });
          g.enTocar(function () {
            if (visto) return; visto = true;
            g.op(g.q('flecha4'), 0);
            var i = 0;
            (function franja() {
              if (i >= 6) {
                g.aparecer(g.q('hud4c'), 300);
                golpe(g, g.q('hud4b'), function () { g.decir('Cuatro búsquedas. En el fondo, ni rastro.'); g.listo(); });
                return;
              }
              var x = 18 + i * 20, baja = i % 2 === 0;
              g.op(g.q('franja' + i), 1);
              g.mover(pez, x, baja ? 74 : 4, g.reducir ? 0 : 420, g.E.lin, function () { i++; franja(); });
            })();
          });
        },
        lineas: [
          { t: 'Agosto de 2009 y abril de 2010: sonares remolcados barren el fondo.', al: function () {} },
          { t: 'En 2010 cubren 6,300 km² sin encontrar nada.', al: function () {} },
          { t: 'Toca el sonar para barrer el fondo.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '3.3',
        lineas: ['Julio de 2010: cuatro búsquedas y ningún rastro en el fondo.', 'Los investigadores piden un mapa para buscar en 2011.', '¿Qué sabes de un lugar donde ya buscaste y no encontraste nada?']
      })
    ]
  };
})();
