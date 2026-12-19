/* Caso 7.10 (D04 del temario) · «A dos yardas» (NFL, temporadas 1998 a 2000) — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. La apuesta, las cuentas, el informe del asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/cuarta-oportunidad-nfl.json, Romer 2006, Journal of Political Economy 114(2)):
   datos jugada por jugada de las temporadas regulares 1998, 1999 y 2000 (p. 346), 732 primeros cuartos (p. 360); en
   cuarta y gol desde la yarda 2 del rival, un gol de campo es casi seguro y vale 3 puntos (p. 342); un touchdown con su
   punto extra se cuenta como cerca de 7 (6.984, p. 346) y desde la 2 sale cerca de 45 de cada 100 veces (p. 359).
   Reglas: cuatro oportunidades para avanzar 10 yardas (glosario de la NFL).
   Prueba de spoiler: la intro no dice qué hacían los equipos ni qué conviene, no muestra el título del artículo (el
   encabezado va con el título tapado) y no nombra las herramientas del caso (herramientasOcultas). Sin víctimas.
   Dirección de arte: cielo tramado, cuatro o cinco capas con parallax, jugadores de 6 cuadros con sombra y reposo, una
   fuente de luz con penumbra por escena, marcos de HUD, golpes con anticipación y una pantalla VS. Sin verde: el campo
   va en tonos de noche con franjas y líneas blancas. */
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
    return R(x - 9, -4, 20, 12, 'var(--tq-luz)', 'opacity=".12"') + R(x, 4, 2, 40, 'var(--tq-anil-gris)') + R(x, 4, 1, 40, 'var(--tq-gris)', 'opacity=".5"') +
      R(x - 4, 0, 10, 5, 'var(--tq-panel)') + R(x - 3, 1, 8, 3, 'var(--tq-luz)');
  }
  /* gradas lejanas con público: puntos de colores que se repiten con semilla */
  function gradas(y, h, densidad) {
    var s = R(-40, y, 260, h, 'var(--tq-pared)') + R(-40, y, 260, 1, 'var(--tq-gris)', 'opacity=".8"');
    var cols = ['var(--tq-papel-sombra)', 'var(--tq-salsa-clara)', 'var(--tq-cielo)', 'var(--tq-oro)'], sd = 11;
    for (var x = -38; x < 218; x += 3) {
      for (var yy = y + 2; yy < y + h - 1; yy += 3) {
        sd = (sd * 1103515245 + 12345) >>> 0;
        if ((sd >>> 16) % 10 < densidad) s += R(x + ((sd >>> 8) % 2), yy, 1, 1, cols[(sd >>> 4) % 4], 'opacity=".55"');
      }
    }
    return s;
  }

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  var LOCAL = { camisa: 'var(--tq-salsa)', luz: 'var(--tq-salsa-clara)', pantalon: 'var(--tq-crema)', pelo: 'var(--tq-cafe-oscuro)', casco: 'var(--tq-salsa)', numero: 'var(--tq-crema)' };
  var PATEADOR = { camisa: 'var(--tq-salsa)', luz: 'var(--tq-salsa-clara)', pantalon: 'var(--tq-crema)', pelo: 'var(--tq-cafe-oscuro)', casco: 'var(--tq-salsa)', numero: 'var(--tq-oro)' };
  var ENTRENADOR = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', audifonos: true };
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(3, 9 + b, 10, 10, p.camisa) + R(3, 9 + b, 1, 9, p.luz) + R(12, 9 + b, 1, 10, 'var(--tq-sombra)', 'opacity=".35"');
    if (p.numero) s += R(6, 12 + b, 1, 4, p.numero) + R(8, 12 + b, 2, 1, p.numero) + R(9, 13 + b, 1, 3, p.numero);
    s += R(3, 17 + b, 10, 1, 'var(--tq-tinta)', 'opacity=".5"');
    s += R(2, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    if (p.casco) s += R(4, 1 + b, 8, 4, p.casco) + R(4, 1 + b, 3, 1, 'var(--tq-luz)', 'opacity=".7"') + R(11, 4 + b, 3, 1, 'var(--tq-gris)') + R(13, 4 + b, 1, 3, 'var(--tq-gris)') + R(4, 5 + b, 1, 3, p.casco);
    else s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, 3, p.pelo) + R(11, 3 + b, 1, 2, p.pelo);
    if (p.audifonos) s += R(4, 0 + b, 8, 1, 'var(--tq-negro)') + R(3, 3 + b, 2, 3, 'var(--tq-negro)') + R(11, 6 + b, 2, 1, 'var(--tq-negro)');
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
  /* el balón: ovalado, con costura */
  function balon(x, y) {
    return R(x + 1, y, 6, 1, 'var(--tq-cafe)') + R(x, y + 1, 8, 2, 'var(--tq-cafe)') + R(x + 1, y + 3, 6, 1, 'var(--tq-cafe-oscuro)') +
      R(x + 2, y + 1, 4, 1, 'var(--tq-blanco)', 'opacity=".8"') + R(x + 1, y + 1, 1, 1, 'var(--tq-madera-clara)');
  }
  /* poste de gol de campo, en oro */
  function poste(x, y, alto) {
    return R(x, y, 2, alto, 'var(--tq-oro)') + R(x, y, 1, alto, 'var(--tq-luz)', 'opacity=".5"') + R(x - 10, y, 22, 2, 'var(--tq-oro)') +
      R(x - 10, y - 18, 2, 18, 'var(--tq-oro)') + R(x + 10, y - 18, 2, 18, 'var(--tq-oro)') + R(x - 10, y - 18, 1, 18, 'var(--tq-luz)', 'opacity=".5"');
  }

  /* ---------- escena 1: el estadio y el balón en la yarda 2 ---------- */
  var GOL = 128, YD = 2, BALON = GOL - 2 * YD;   // la línea de gol en x = 128; cada yarda son 2 unidades
  function estadio() {
    var s = P.capa(0.25, cielo('c710-e1-c', -14, 30, 'var(--tq-noche)', 'var(--tq-morado)') +
      P.estrellas([[6, 4], [30, 9], [52, 3], [88, 6], [118, 2], [150, 8], [176, 5], [-14, 6]]));
    s += P.capa(0.5, gradas(16, 18, 6) + torre(20) + torre(140) + torre(-30) + torre(190));
    var muro = R(-40, 34, 260, 6, 'var(--tq-panel)') + R(-40, 34, 260, 1, 'var(--tq-piedra)');
    for (var x = -36; x < 220; x += 24) muro += R(x, 36, 14, 2, 'var(--tq-salsa)', 'opacity=".6"');
    s += P.capa(0.8, muro);
    var campo = R(-40, 40, 260, 56, 'var(--tq-vacio)');
    for (var c = GOL - 20; c >= -40; c -= 20) campo += R(c, 40, 10, 56, 'var(--tq-suelo)');
    for (var l = GOL - 10; l >= -40; l -= 10) campo += R(l, 40, 1, 56, 'var(--tq-blanco)', 'opacity=".55"');
    campo += T(GOL - 20, 88, '10', 5, 'var(--tq-blanco)', 'middle', 'opacity=".5"') + T(GOL - 40, 88, '20', 5, 'var(--tq-blanco)', 'middle', 'opacity=".5"');
    campo += R(GOL, 40, 20, 56, 'var(--tq-anil-gris)', 'opacity=".55"') + R(GOL, 40, 2, 56, 'var(--tq-blanco)') + R(GOL + 20, 40, 1, 56, 'var(--tq-blanco)', 'opacity=".7"');
    campo += T(GOL + 11, 70, 'GOL', 4, 'var(--tq-crema)', 'middle', 'opacity=".7"');
    campo += poste(GOL + 19, 30, 26);
    campo += P.hot('balon', 'Tocar el balón', BALON - 6, 54, 20, 16, R(BALON - 1, 66, 10, 1, 'var(--tq-sombra)', 'opacity=".6"') + balon(BALON, 62)) + P.flecha(BALON + 4, 56);
    campo += P.g('marca', 0, 0, marco(BALON - 26, 46, 32, 12, '4A Y GOL') + T(BALON - 10, 54.4, 'YARDA 2', 4, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, campo + velo('c710-e1-m', 38));
    var cerca = R(-40, 82, 6, 14, 'var(--tq-naranja)') + R(-40, 82, 6, 2, 'var(--tq-crema)') + R(196, 80, 4, 16, 'var(--tq-naranja)') + R(196, 80, 4, 2, 'var(--tq-blanco)');
    s += P.capa(1.35, cerca);
    return s;
  }

  /* ---------- escena 2: la banca y el equipo ---------- */
  function banca() {
    var s = P.capa(0.25, cielo('c710-e2-c', -10, 26, 'var(--tq-noche)', 'var(--tq-morado)'));
    s += P.capa(0.5, gradas(10, 24, 7) + torre(70));
    var muro = R(-40, 34, 260, 8, 'var(--tq-panel)') + R(-40, 34, 260, 1, 'var(--tq-piedra)');
    for (var x = -30; x < 220; x += 40) muro += R(x, 36, 20, 4, 'var(--tq-salsa)', 'opacity=".7"') + R(x + 2, 37, 16, 1, 'var(--tq-crema)', 'opacity=".5"');
    s += P.capa(0.8, muro);
    var d = R(-40, 42, 260, 54, 'var(--tq-vacio)') + R(-40, 42, 260, 1, 'var(--tq-gris)', 'opacity=".5"') + R(-40, 60, 260, 1, 'var(--tq-blanco)', 'opacity=".7"');
    for (var y = 66; y < 96; y += 12) d += R(-40, y, 260, 6, 'var(--tq-suelo)');
    // la red de práctica del pateador
    d += R(4, 36, 2, 24, 'var(--tq-anil-gris)') + R(28, 36, 2, 24, 'var(--tq-anil-gris)') + R(4, 36, 26, 1, 'var(--tq-anil-gris)');
    for (var n = 6; n < 28; n += 3) d += R(n, 37, 1, 22, 'var(--tq-papel-sombra)', 'opacity=".35"');
    d += P.hot('pateador', 'Tocar al pateador', 30, 28, 24, 36, persona('pat', -20, 32, PATEADOR)) + P.flecha(46, 26);
    d += P.g('et-pat', 0, 0, marco(28, 18, 32, 8, '') + T(44, 24, 'PATEAR', 3.8, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"');
    d += persona('coach', 76, 34, ENTRENADOR);
    var corro = persona('j0', 100, 58, LOCAL) + persona('j1', 114, 56, LOCAL, true) + persona('j2', 126, 60, LOCAL, true);
    d += P.hot('corro', 'Tocar al equipo reunido en el campo', 96, 52, 50, 38, corro) + P.flecha(122, 50);
    d += P.g('et-ir', 0, 0, marco(104, 40, 36, 8, '') + T(122, 46, 'IR', 3.8, 'var(--tq-luz)'), 'opacity="0" pointer-events="none"');
    s += P.capa(1, d + velo('c710-e2-m', 44));
    var frente = R(-40, 84, 70, 6, 'var(--tq-madera)') + R(-40, 84, 70, 1, 'var(--tq-madera-clara)') + R(-30, 90, 3, 6, 'var(--tq-cafe-oscuro)') + R(20, 90, 3, 6, 'var(--tq-cafe-oscuro)');
    frente += R(178, 76, 8, 20, 'var(--tq-anil-gris)') + R(176, 74, 12, 3, 'var(--tq-gris)');
    s += P.capa(1.35, frente);
    return s;
  }

  /* ---------- escena 3: las dos opciones, en pantalla VS ---------- */
  function versus() {
    var s = P.capa(0.25, cielo('c710-e3-c', -10, 96, 'var(--tq-noche)', 'var(--tq-morado)'));
    var vs = R(-40, -10, 120, 110, 'var(--tq-panel)', 'opacity=".55"');
    for (var y = -10; y < 100; y += 5) vs += R(78 + Math.round((45 - y) / 8), y, 5, 5, 'var(--tq-oro)', 'opacity=".45"');
    s += P.capa(0.5, vs);
    var m = R(-40, 86, 260, 20, 'var(--tq-vacio)') + R(-40, 86, 260, 1, 'var(--tq-blanco)', 'opacity=".5"');
    // izquierda: patear
    var izq = marco(8, 22, 60, 30, 'PATEAR') + T(38, 44, '0', 16, 'var(--tq-oro)', 'middle', 'data-id="pts-pat"') + T(38, 50, 'PUNTOS', 3.6, 'var(--tq-papel-sombra)');
    izq += P.g('seguro', 0, 0, marco(10, 54, 56, 11, '') + T(38, 61.6, 'CASI SEGURO', 4, 'var(--tq-luz)'), 'opacity="0"');
    izq += poste(37, 86, 4);
    m += P.hot('lado-pat', 'Tocar el lado de patear', 4, 14, 68, 64, izq) + P.flecha(38, 12);
    // derecha: ir
    var der = marco(92, 22, 60, 30, 'IR') + T(122, 44, '0', 16, 'var(--tq-oro)', 'middle', 'data-id="pts-ir"') + T(122, 50, 'PUNTOS', 3.6, 'var(--tq-papel-sombra)');
    der += P.g('rej', 0, 0, '<g transform="translate(96 54) scale(0.6)">' + P.rejilla(0, 0, 'ir', { n: 45, base: 'var(--tq-sombra)', marca: 'var(--tq-salsa)', conMarca: true, semilla: 13 }) + '</g>', 'opacity="0"');
    m += P.hot('lado-ir', 'Tocar el lado de ir por el touchdown', 88, 14, 68, 76, der) + P.flecha(122, 12);
    m += P.g('cuantos', 0, 0, marco(128, 56, 28, 17, '') + T(142, 64, '0', 4.4, 'var(--tq-luz)', 'middle', 'data-id="cuantos-t"') + T(142, 70, 'DE 100', 3.6, 'var(--tq-papel-sombra)'), 'opacity="0" pointer-events="none"');
    m += P.g('vs', 0, 0, R(68, 28, 24, 14, 'var(--tq-salsa)') + R(68, 28, 24, 1, 'var(--tq-salsa-clara)') + R(69, 41, 24, 1, 'var(--tq-tinta)') +
      T(80.8, 38.4, 'VS', 6, 'var(--tq-tinta)') + T(80, 37.6, 'VS', 6, 'var(--tq-crema)'), 'opacity="0"');
    s += P.capa(1, m + velo('c710-e3-m', 50));
    s += P.capa(0, T(80, 8, 'CUARTA Y GOL EN LA YARDA 2', 3.8, 'var(--tq-crema)'));
    return s;
  }

  /* ---------- escena 4: la oficina del economista, de noche ---------- */
  function oficina() {
    var s = P.capa(0.25, R(-40, -10, 260, 70, 'var(--tq-noche)') + R(96, 6, 46, 30, 'var(--tq-ventana-noche)') +
      P.estrellas([[102, 12], [120, 9], [134, 20], [110, 27]]) + R(118, 6, 2, 30, 'var(--tq-noche)') + R(96, 20, 46, 2, 'var(--tq-noche)'));
    var libros = '', cols = ['var(--tq-salsa)', 'var(--tq-anil)', 'var(--tq-comal)', 'var(--tq-oro)', 'var(--tq-morado-claro)', 'var(--tq-papel-sombra)'];
    for (var r = 0; r < 3; r++) {
      libros += R(-36, 8 + r * 14, 120, 2, 'var(--tq-madera)');
      for (var i = 0; i < 28; i++) libros += R(-34 + i * 4, 8 + r * 14 - 9 - (i % 3), 3, 9 + (i % 3), cols[(i + r) % 6], 'opacity=".75"');
    }
    s += P.capa(0.5, R(-40, -10, 130, 54, 'var(--tq-pared)') + libros);
    s += P.capa(0.8, R(-40, 44, 260, 26, 'var(--tq-pared)', 'opacity=".9"') + R(-40, 44, 260, 1, 'var(--tq-piedra)', 'opacity=".4"'));
    var d = R(-40, 70, 260, 26, 'var(--tq-suelo)') + R(-40, 70, 260, 1, 'var(--tq-piedra)', 'opacity=".5"');
    d += R(14, 58, 124, 5, 'var(--tq-madera)') + R(14, 58, 124, 1, 'var(--tq-madera-clara)') + R(18, 63, 4, 9, 'var(--tq-cafe-oscuro)') + R(130, 63, 4, 9, 'var(--tq-cafe-oscuro)');
    d += R(30, 46, 2, 12, 'var(--tq-piedra-oscura)') + R(26, 43, 10, 4, 'var(--tq-oro)') + R(28, 47, 6, 1, 'var(--tq-luz)');
    d += R(46, 40, 30, 18, 'var(--tq-panel)') + R(48, 42, 26, 13, 'var(--tq-noche)') + R(58, 56, 6, 2, 'var(--tq-piedra-oscura)');
    for (var k = 0; k < 4; k++) d += P.g('lin' + k, 0, 0, R(50, 44 + k * 3, 6 + (k * 5) % 14, 1, 'var(--tq-cielo)'), 'opacity=".2"');
    var pila = '';
    for (var h = 0; h < 7; h++) pila += R(94 + (h % 2), 54 - h * 2, 22, 2, h % 2 ? 'var(--tq-papel)' : 'var(--tq-papel-sombra)');
    d += P.hot('pila', 'Tocar la pila de hojas', 88, 36, 34, 24, pila) + P.flecha(105, 32);
    for (var f = 0; f < 6; f++) d += P.g('hoja' + f, 0, 0, R(100, 50, 10, 6, 'var(--tq-papel)') + R(101, 52, 6, 1, 'var(--tq-piedra-oscura)'), 'opacity="0"');
    s += P.capa(1, d + velo('c710-e4-m', 34));
    s += P.capa(1.35, R(-40, 78, 30, 18, 'var(--tq-cafe-oscuro)') + R(-40, 78, 30, 1, 'var(--tq-madera-clara)') + R(186, 30, 6, 66, 'var(--tq-cafe-oscuro)'));
    s += P.capa(0, P.g('hud', 0, 0, marco(118, 8, 38, 14, 'MUESTRA') + T(137, 18, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="cuartos"')));
    return s;
  }

  window.CASO = {
    id: '7.10',
    transiciones: { 1: 'mosaico', 2: 'barrido', 3: { tipo: 'iris', x: 105, y: 46 }, 4: 'titulo' },
    titulo: 'A DOS YARDAS',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    despues: ['Abres el expediente aquí mismo, en la página.', 'Apuestas antes de ver las cifras de esas temporadas.', 'Firmas qué harías en la yarda 2 antes de saber qué pasó.'],
    fuentes: [
      { t: 'Romer, D. (2006). Journal of Political Economy 114(2): 340-365 (versión del autor)', u: 'https://eml.berkeley.edu/~dromer/papers/JPE_April06.pdf',
        n: 'Las temporadas 1998 a 2000 jugada por jugada, los 732 primeros cuartos y, en cuarta y gol desde la yarda 2, el gol de campo casi seguro de 3 puntos, el touchdown contado como cerca de 7 y la jugada que sale cerca de 45 de cada 100 veces.' },
      { t: 'NFL Football Operations: glosario de términos', u: 'https://operations.nfl.com/learn-the-game/nfl-basics/terms-glossary/',
        n: 'Cuatro oportunidades para avanzar 10 yardas; touchdown de 6 puntos, punto extra de 1 y gol de campo de 3.' }
    ],
    escenas: [
      { alt: 'De noche, un estadio de futbol americano con torres de luz y las gradas llenas. El campo tiene líneas blancas y al fondo, la zona de anotación con su poste dorado. El balón está a dos yardas de la línea de gol; al tocarlo aparece un marcador: cuarta y gol, yarda 2.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: estadio,
        montar: function (g) {
          var visto = false;
          luz(g, 'c710-e1-m', BALON + 4, 30, 2);
          g.enTocar(function (id) {
            if (id !== 'balon' || visto) return; visto = true;
            golpe(g, g.q('marca'), function () { g.decir('Cuarta oportunidad y gol: si la jugada no sale, el balón pasa al rival.'); g.listo(); });
          });
        },
        lineas: [
          { t: 'Un estadio de la NFL, en las temporadas 1998 a 2000.', al: function (g) { g.portada('1998-2000', 'NFL'); } },
          { t: 'Primer cuarto. El balón quedó a dos yardas de la zona de anotación.', al: function (g) {
            g.camara(56, 18, 96, 2800, g.E.sua);
          } },
          { t: 'Toca el balón.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'La banca del equipo junto al campo. Un pateador camina hacia la red de práctica; el entrenador, con audífonos, mira el campo; tres jugadores con casco esperan reunidos. Al tocar al pateador aparece PATEAR y al tocar al grupo aparece IR.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: banca,
        montar: function (g) {
          var vistos = {};
          luz(g, 'c710-e2-m', 72, 4, 2.4);
          reposo(g, g.q('coach'), 2);
          ['j0', 'j1', 'j2'].forEach(function (j, i) { reposo(g, g.q(j), i); });
          caminar(g, g.q('pat'), 34, null, 1);
          g.enTocar(function (id) {
            if ((id !== 'pateador' && id !== 'corro') || vistos[id]) return; vistos[id] = true;
            golpe(g, g.q(id === 'pateador' ? 'et-pat' : 'et-ir'));
            if (Object.keys(vistos).length < 2) {
              g.decir(id === 'pateador' ? 'Patear: un gol de campo desde muy cerca.' : 'Ir: una sola jugada para llegar a la zona de anotación.');
              return;
            }
            g.decir('Dos caminos, y quien decide tiene unos segundos.'); g.listo();
          });
        },
        lineas: [
          { t: 'Es la cuarta oportunidad: la última para avanzar en esta serie.', al: function (g) { g.camara(8, 4, 144, 2400, g.E.sua); } },
          { t: 'En la banca calienta el pateador. En el campo, el equipo espera.', al: function () {} },
          { t: 'Toca a cada uno.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Pantalla de juego dividida en dos. A la izquierda, PATEAR: un marcador sube a 3 puntos y aparece casi seguro. A la derecha, IR: un marcador sube a 7 puntos y en una rejilla de 100 cuadros se encienden 45. Entre los dos cae un letrero VS.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: versus,
        montar: function (g) {
          var hechos = {};
          luz(g, 'c710-e3-m', 80, 40, 2.4);
          function ambos() {
            if (Object.keys(hechos).length < 2 || hechos.fin) return;
            hechos.fin = true;
            golpe(g, g.q('vs'), function () { g.decir('Uno casi no falla. El otro da más del doble cuando sale.'); g.listo(); });
          }
          g.enTocar(function (id) {
            if ((id !== 'lado-pat' && id !== 'lado-ir') || hechos[id]) return; hechos[id] = true;
            if (id === 'lado-pat') {
              g.contar(g.q('pts-pat'), 0, 3, g.reducir ? 0 : 700);
              g.espera(g.reducir ? 0 : 720, function () { golpe(g, g.q('seguro'), function () { if (!hechos['lado-ir']) g.decir('Patear: 3 puntos, casi nunca falla desde ahí. Falta el otro lado.'); ambos(); }); });
              return;
            }
            g.contar(g.q('pts-ir'), 0, 7, g.reducir ? 0 : 900);
            g.op(g.q('rej'), 1); g.op(g.q('cuantos'), 1);
            var celdas = g.qa('[data-r="ir"]'), t = g.q('cuantos-t'), k = 0;
            if (g.reducir) { [].forEach.call(celdas, function (c) { c.style.opacity = 1; }); t.textContent = '45'; if (!hechos['lado-pat']) g.decir('Ir: 7 puntos si sale, y sale cerca de 45 de cada 100 veces. Falta el otro lado.'); ambos(); return; }
            var id2 = g.cada(40, function () {
              if (k >= celdas.length) { clearInterval(id2); if (!hechos['lado-pat']) g.decir('Ir: 7 puntos si sale, y sale cerca de 45 de cada 100 veces. Falta el otro lado.'); ambos(); return; }
              celdas[k].style.opacity = 1; k++; t.textContent = String(k); if (k % 5 === 0) g.sfx('tic');
            });
          });
        },
        lineas: [
          { t: 'Desde ahí, un gol de campo casi nunca falla: 3 puntos.', al: function () {} },
          { t: 'Un touchdown con su punto extra suma cerca de 7 puntos.', al: function () {} },
          { t: 'Toca cada lado de la pantalla.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una oficina de noche con libreros y una ventana con estrellas. En el escritorio hay una lámpara, una computadora con renglones que se encienden y una pila de hojas. Al tocar la pila, las hojas se reparten y un marcador cuenta hasta 732.',
        interactiva: true,
        camara: { x: 8, y: 6, w: 144 },
        arte: oficina,
        montar: function (g) {
          var visto = false;
          luz(g, 'c710-e4-m', 31, 46, 2);
          if (!g.reducir) g.cada(500, function (n) { g.op(g.q('lin' + (n % 4)), n % 8 < 4 ? 0.9 : 0.2); });
          g.enTocar(function (id) {
            if (id !== 'pila' || visto) return; visto = true;
            g.quitarArchivo();
            var f = 0;
            function fin() {
              g.contar(g.q('cuartos'), 0, 732, g.reducir ? 0 : 1300);
              golpe(g, g.q('hud'), function () { g.decir('732 primeros cuartos de partido, con cada cuarta oportunidad anotada.'); g.listo(); });
            }
            if (g.reducir) { for (var k = 0; k < 6; k++) { g.op(g.q('hoja' + k), 1); g.pos(g.q('hoja' + k), -60 + k * 10, -6 + (k % 2) * 4); } fin(); return; }
            var id2 = g.cada(130, function () {
              if (f >= 6) { clearInterval(id2); fin(); return; }
              var h = g.q('hoja' + f); g.op(h, 1); g.mover(h, -60 + f * 10, -6 + (f % 2) * 4, 420, g.E.sal); g.sfx('tic'); f++;
            });
          });
        },
        lineas: [
          { t: 'Años después, un economista revisó esas temporadas jugada por jugada.', al: function (g) {
            g.archivo('encabezado-jpe-2006', { lado: 'centro', ms: 4200 });
            g.camara(20, 10, 112, 2600, g.E.sua);
          } },
          { t: 'Toca la pila de hojas.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '7.10',
        lineas: ['En la banca, el reloj de la jugada ya corre.', 'Patear o ir: con estas cifras, alguien tiene que decidir.', '¿Qué le dirías al entrenador, y qué dato te haría cambiar de opinión?']
      })
    ]
  };
})();
