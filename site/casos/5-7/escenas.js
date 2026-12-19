/* Caso 5.7 (S06, ID provisional) · «320 de 506» (Progresa, México, 1997) — intro de 5 escenas (formato completo).
   Solo la intro: gancho público. La apuesta, el sorteo, el informe del asistente y la revelación viven en caso.html.
   Hechos verificados (casos/staging/progresa-evaluacion.json): en 1997 México crea Progresa (primera fase en agosto); el
   dinero va a las madres, ligado a que los hijos vayan a la escuela y a visitas a la clínica; los hogares se eligen con
   datos levantados a todos los hogares de la comunidad (Skoufias, IFPRI RR 139, 2005); la evaluación usa 506 comunidades
   elegibles en siete estados: 320 entran primero y 186 cerca de 18 meses después (Skoufias, 2005; Behrman y Todd; J-PAL).
   Prueba de spoiler: la intro no dice cómo se eligió a las 320, no nombra el sorteo ni las herramientas
   (herramientasOcultas) y no dice qué pasó en las escuelas. Sin víctimas. Dirección de arte: cielo tramado, capas con
   parallax, personas de 6 cuadros con sombra y reposo, una fuente de luz con penumbra por escena, marcos de HUD y golpes
   con anticipación. */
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
  /* cerro escalonado de un solo tono (lejos) con canto de luz a la izquierda */
  function cerro(cx, top, base, ancho, c, luz) {
    var s = '', n = Math.max(1, Math.round((base - top) / 3));
    for (var k = 0; k < n; k++) {
      var w = Math.round(ancho * (k + 1) / n), y = top + k * 3;
      s += R(cx - Math.round(w / 2), y, w, base - y + 1, c);
      if (luz) s += R(cx - Math.round(w / 2), y, 1, 3, luz, 'opacity=".5"');
    }
    return s;
  }
  /* casa de adobe con techo de teja: muro con canto de luz, puerta y ventana */
  function casa(x, y, w, h, tono) {
    var s = R(x, y, w, h, tono || 'var(--tq-arena)') + R(x, y, 1, h, 'var(--tq-manila-clara)', 'opacity=".7"') + R(x + w - 1, y, 1, h, 'var(--tq-cafe)', 'opacity=".5"');
    s += R(x - 2, y - 4, w + 4, 4, 'var(--tq-ladrillo)') + R(x - 2, y - 4, w + 4, 1, 'var(--tq-salsa-clara)', 'opacity=".5"') + R(x - 2, y - 1, w + 4, 1, 'var(--tq-ladrillo-oscuro)');
    s += R(x + 2, y + h - 7, 4, 7, 'var(--tq-cafe-oscuro)') + R(x + w - 7, y + 3, 4, 3, 'var(--tq-ventana-noche)');
    return s;
  }

  /* ---------- la gente: 16 x 28, por piezas, 6 cuadros de caminar ---------- */
  var PIE = [3, 4, 6, 8, 7, 5], PIE2 = [8, 7, 5, 3, 4, 6], BRAZO = [0, 1, 1, 0, -1, -1], SUBE = [0, -1, 0, 0, -1, 0];
  function cuadro(k, p) {
    var b = SUBE[k], s = '';
    s += R(PIE[k], 26, 3, 2, 'var(--tq-negro)') + R(PIE2[k], 26, 3, 2, 'var(--tq-cafe-oscuro)');
    if (p.falda) s += R(4, 17 + b, 8, 9 - b, p.falda) + R(4, 17 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".4"');
    else s += R(5, 18 + b, 6, 8 - b, p.pantalon) + R(5, 18 + b, 1, 8 - b, 'var(--tq-gris)', 'opacity=".5"');
    s += R(4, 9 + b, 8, 9, p.camisa) + R(4, 9 + b, 1, 8, p.luz) + R(11, 9 + b, 1, 9, 'var(--tq-sombra)', 'opacity=".35"');
    s += R(3, 10 + b, 1, 7, p.luz);
    s += R(7, 8 + b, 2, 1, 'var(--tq-piel)') + R(5, 3 + b, 6, 5, 'var(--tq-piel)') + R(10, 4 + b, 1, 4, 'var(--tq-rosa-oscuro)', 'opacity=".35"');
    s += R(5, 1 + b, 6, 2, p.pelo) + R(4, 2 + b, 1, p.largo ? 8 : 3, p.pelo) + R(11, 2 + b, 1, 2, p.pelo);
    if (p.sombrero) s += R(3, 1 + b, 10, 1, 'var(--tq-manila)') + R(5, -1 + b, 6, 2, 'var(--tq-manila)') + R(5, -1 + b, 6, 1, 'var(--tq-manila-clara)');
    s += '<g data-ojos="1">' + R(7, 5 + b, 1, 1, 'var(--tq-tinta)') + R(9, 5 + b, 1, 1, 'var(--tq-tinta)') + '</g>';
    s += R(12 + BRAZO[k], 10 + b, 1, 6, p.camisa) + R(12 + BRAZO[k], 16 + b, 1, 1, 'var(--tq-piel)');
    if (p.tabla) s += R(12 + BRAZO[k], 12 + b, 4, 5, 'var(--tq-papel)') + R(12 + BRAZO[k], 12 + b, 4, 1, 'var(--tq-cafe)');
    return '<g data-f="' + k + '"' + (k ? ' visibility="hidden"' : '') + '>' + s + '</g>';
  }
  function persona(id, x, y, p, extra) {
    var s = R(3, 28, 10, 1, 'var(--tq-sombra)', 'opacity=".55"') + R(5, 29, 6, 1, 'var(--tq-sombra)', 'opacity=".35"');
    for (var k = 0; k < 6; k++) s += cuadro(k, p);
    s = '<g data-id="' + id + '-cuerpo">' + s + '</g>';
    if (p.escala) s = '<g transform="translate(0 ' + Math.round(30 * (1 - p.escala)) + ') scale(' + p.escala + ')">' + s + '</g>';
    return P.g(id, x, y, s, extra);
  }
  function verCuadro(el, k) { [].forEach.call(el.querySelectorAll('[data-f]'), function (f) { f.setAttribute('visibility', +f.getAttribute('data-f') === k ? 'visible' : 'hidden'); }); }
  /* camina hasta x2 a 3 unidades por cuadro (los pies no patinan), frena y queda en reposo; hacia la izquierda se voltea */
  function caminar(g, el, x2, fin) {
    var x = el._x, y = el._y, k = 0, dir = x2 >= x ? 1 : -1, cuerpo = el.querySelector('[data-id$="-cuerpo"]');
    cuerpo.setAttribute('transform', dir < 0 ? 'translate(16 0) scale(-1 1)' : '');
    if (g.reducir) { g.pos(el, x2, y); verCuadro(el, 0); if (fin) fin(); return; }
    if (el._cam) clearInterval(el._cam);
    el._andando = true;
    var id = el._cam = g.cada(110, function () {
      x += 3 * dir; k = (k + 1) % 6;
      if ((x2 - x) * dir <= 0) { clearInterval(id); el._cam = null; g.pos(el, x2, y); verCuadro(el, 3); g.espera(140, function () { el._andando = false; verCuadro(el, 0); reposo(g, el); if (fin) fin(); }); return; }
      g.pos(el, Math.round(x), y); verCuadro(el, k);
    });
  }
  /* reposo: respira (sube 1 unidad cada 2 s) y parpadea cada 3 a 5 s, con fase propia */
  function reposo(g, el, fase) {
    if (g.reducir || el._reposo) return;
    el._reposo = true;
    var n = fase || 0, ojos = el.querySelectorAll('[data-ojos]'), sig = 3 + (n % 3);
    g.cada(1000, function () {
      n++;
      if (el._andando) return;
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
  function velo(pre, r, alfa) {
    r = r || 34;
    var hueco = P.disco(0, 0, r, 'var(--tq-gris)') + P.disco(0, 0, Math.round(r * 0.74), 'var(--tq-pared)') + P.disco(0, 0, Math.round(r * 0.5), 'var(--tq-negro)');
    return '<defs><mask id="' + pre + '" maskUnits="userSpaceOnUse" x="-60" y="-40" width="280" height="170">' +
      R(-60, -40, 280, 170, 'var(--tq-blanco)') + P.g(pre + '-hueco', 0, 0, '<g data-id="' + pre + '-esc">' + hueco + '</g>') + '</mask></defs>' +
      R(-60, -40, 280, 170, 'var(--tq-noche)', 'opacity="' + (alfa || 0.55) + '" mask="url(#' + pre + ')" style="mix-blend-mode:multiply" pointer-events="none"');
  }
  function parpadeo(g, esc, base) {
    if (g.reducir) return;
    var niv = [1, 1, 0.97, 1, 1, 0.94, 1, 0.98, 1, 1, 0.93, 1];
    g.cada(110, function (n) { if (Math.random() < 0.7) return; esc.setAttribute('transform', 'scale(' + (base * niv[n % niv.length]).toFixed(3) + ')'); });
  }
  var MADRE = { camisa: 'var(--tq-comal)', luz: 'var(--tq-comal-claro)', falda: 'var(--tq-morado)', pelo: 'var(--tq-negro)', largo: true };
  var ENCUESTA = { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-cafe-oscuro)', sombrero: true, tabla: true };

  /* ---------- escena 1: un pueblo del campo al amanecer, la escuela y la clínica ---------- */
  function pueblo() {
    var s = P.capa(0.25, cielo('c57-e1-c', -12, 50, 'var(--tq-cielo-bajo)', 'var(--tq-comal-claro)') + P.disco(18, 12, 7, 'var(--tq-luz)') + P.disco(18, 12, 5, 'var(--tq-crema)'));
    var cerros = '';
    [[-24, 30, 70], [30, 22, 90], [92, 28, 80], [150, 24, 90], [196, 30, 70]].forEach(function (c) { cerros += cerro(c[0], c[1], 56, c[2], 'var(--tq-morado)', 'var(--tq-morado-claro)'); });
    s += P.capa(0.5, cerros);
    var medio = R(-40, 54, 260, 10, 'var(--tq-cafe)') + R(-40, 54, 260, 1, 'var(--tq-madera-clara)', 'opacity=".5"');
    medio += casa(-30, 44, 16, 11) + casa(-8, 46, 14, 9, 'var(--tq-manila)') + casa(140, 45, 16, 10) + casa(166, 44, 14, 11, 'var(--tq-manila)');
    s += P.capa(0.8, medio);
    // escuela (izquierda) y clínica (derecha), sobre el camino de tierra
    var d = R(-40, 62, 260, 30, 'var(--tq-cafe)') + R(-40, 62, 260, 1, 'var(--tq-arena)', 'opacity=".6"') + R(-40, 68, 260, 8, 'var(--tq-madera)');
    for (var x = -36; x < 220; x += 11) d += R(x, 70 + (x % 3), 3, 1, 'var(--tq-arena)', 'opacity=".5"');
    var esc = casa(14, 36, 44, 26, 'var(--tq-crema-suave)') + R(26, 28, 20, 7, 'var(--tq-panel)') + R(26, 28, 20, 1, 'var(--tq-piedra)') +
      T(36, 33.4, 'ESCUELA', 3.6, 'var(--tq-luz)') + R(35, 22, 2, 6, 'var(--tq-piedra-oscura)');
    esc += P.g('campana', 0, 0, '<g data-id="campana-in">' + R(33, 19, 6, 4, 'var(--tq-oro)') + R(33, 19, 6, 1, 'var(--tq-luz)') + R(35, 23, 2, 1, 'var(--tq-cafe-oscuro)') + '</g>');
    esc += P.g('luz-esc', 0, 0, R(20, 41, 5, 4, 'var(--tq-luz)') + R(47, 41, 5, 4, 'var(--tq-luz)'), 'opacity="0"');
    d += P.hot('escuela', 'Tocar la escuela', 12, 16, 48, 48, esc) + P.flecha(36, 12);
    var cli = casa(104, 40, 34, 22, 'var(--tq-blanco)') + R(110, 32, 22, 7, 'var(--tq-panel)') + R(110, 32, 22, 1, 'var(--tq-piedra)') +
      T(121, 37.4, 'CLINICA', 3.6, 'var(--tq-luz)');
    cli += P.g('luz-cli', 0, 0, R(127, 45, 5, 4, 'var(--tq-luz)') + R(118, 60, 10, 2, 'var(--tq-luz)', 'opacity=".4"'), 'opacity="0"');
    d += P.hot('clinica', 'Tocar la clínica', 102, 28, 38, 36, cli) + P.flecha(121, 24);
    d += persona('madre', -24, 40, MADRE, 'pointer-events="none"');
    d += persona('hijo', -40, 40, { camisa: 'var(--tq-anil)', luz: 'var(--tq-cielo)', pantalon: 'var(--tq-tinta)', pelo: 'var(--tq-negro)', escala: 0.75 }, 'pointer-events="none"');
    s += P.capa(1, d + velo('c57-e1-m', 34, 0.35));
    var orilla = function (xx) { return R(xx, 70, 10, 22, 'var(--tq-anil-gris)') + R(xx + 2, 62, 2, 10, 'var(--tq-anil-gris)') + R(xx + 6, 64, 2, 8, 'var(--tq-anil-gris)') + R(xx, 70, 10, 1, 'var(--tq-gris)', 'opacity=".5"'); };
    s += P.capa(1.35, orilla(-18) + orilla(168));
    return s;
  }

  /* ---------- escena 2: la encuesta, casa por casa ---------- */
  function encuesta() {
    var s = P.capa(0.25, cielo('c57-e2-c', -12, 46, 'var(--tq-anil-gris)', 'var(--tq-crema-suave)'));
    var nubes = P.g('nube1', 10, 0, R(0, 8, 22, 3, 'var(--tq-crema-suave)') + R(4, 6, 12, 2, 'var(--tq-crema-suave)')) +
      P.g('nube2', 100, 0, R(0, 14, 18, 3, 'var(--tq-crema-suave)') + R(3, 12, 9, 2, 'var(--tq-crema-suave)'));
    s += P.capa(0.35, nubes);
    var cerros = '';
    for (var k = 0; k < 6; k++) cerros += cerro(-30 + k * 44, 26 + (k % 3) * 4, 58, 70, 'var(--tq-gris)', 'var(--tq-anil-gris)');
    var campo = R(-40, 52, 260, 14, 'var(--tq-madera)') + R(-40, 52, 260, 1, 'var(--tq-madera-clara)', 'opacity=".5"');
    for (var sx = -38; sx < 220; sx += 7) campo += R(sx, 56 + (sx % 3), 4, 1, 'var(--tq-cafe)', 'opacity=".6"');
    s += P.capa(0.5, cerros) + P.capa(0.8, campo);
    var d = R(-40, 64, 260, 30, 'var(--tq-cafe)') + R(-40, 64, 260, 1, 'var(--tq-arena)', 'opacity=".6"');
    for (var xx = -36; xx < 220; xx += 9) d += R(xx, 70 + (xx % 4), 2, 1, 'var(--tq-arena)', 'opacity=".45"');
    var xs = [10, 46, 82, 118];
    xs.forEach(function (x, i) {
      var c = casa(x, 44, 26, 20, i % 2 ? 'var(--tq-manila)' : 'var(--tq-arena)');
      var marca = P.g('ok' + i, 0, 0, R(x + 7, 28, 12, 9, 'var(--tq-papel)') + R(x + 7, 36, 12, 1, 'var(--tq-papel-sombra)') +
        R(x + 10, 33, 2, 2, 'var(--tq-anil)') + R(x + 12, 34, 2, 1, 'var(--tq-anil)') + R(x + 14, 31, 2, 3, 'var(--tq-anil)') + R(x + 16, 29, 1, 2, 'var(--tq-anil)'), 'opacity="0" pointer-events="none"');
      d += P.hot('casa' + i, 'Tocar la casa ' + (i + 1), x - 2, 38, 30, 28, c) + marca + P.g('fl' + i, 0, 0, P.flecha(x + 13, 34), '');
    });
    d += persona('enc', -24, 40, ENCUESTA, 'pointer-events="none"');
    s += P.capa(1, d + velo('c57-e2-m', 34, 0.3));
    s += P.capa(1.3, R(-40, 82, 260, 10, 'var(--tq-cafe)') + R(-40, 82, 260, 1, 'var(--tq-madera-clara)', 'opacity=".5"'));
    s += P.capa(0, P.g('hud', 0, 0, marco(110, 6, 46, 14, 'HOGARES') + T(133, 16, '0', 5, 'var(--tq-luz)', 'middle', 'data-id="cuenta"')));
    return s;
  }

  /* ---------- escena 3: el mapa de las 506 comunidades ---------- */
  var ESTADOS = ['GRO', 'HGO', 'MICH', 'PUE', 'QRO', 'SLP', 'VER'];
  function mapa() {
    var s = P.capa(0.25, R(-40, -20, 240, 130, 'var(--tq-noche)') + P.estrellas([[8, 6], [30, 14], [150, 8], [170, 20], [-12, 22], [120, 4]]));
    var mesa = R(-40, 60, 260, 40, 'var(--tq-madera)') + R(-40, 60, 260, 1, 'var(--tq-madera-clara)');
    for (var x = -36; x < 220; x += 16) mesa += R(x, 66, 12, 1, 'var(--tq-cafe)', 'opacity=".5"');
    s += P.capa(0.6, mesa);
    // el mapa: papel con rejilla y 506 puntos (22 x 23), que aparecen al tocar
    var m = R(16, 8, 92, 70, 'var(--tq-papel)') + R(16, 8, 92, 1, 'var(--tq-blanco)') + R(16, 77, 92, 1, 'var(--tq-papel-sombra)') + R(107, 8, 1, 70, 'var(--tq-papel-sombra)');
    for (var gx = 20; gx < 106; gx += 8) m += R(gx, 10, 1, 66, 'var(--tq-papel-pliegue)');
    var pts = '';
    for (var i = 0; i < 506; i++) {
      var c = i % 23, f = Math.floor(i / 23);
      pts += R(22 + c * 3.6, 12 + f * 2.9, 2, 2, 'var(--tq-ladrillo)', 'data-p="' + f + '"');
    }
    m += '<g data-id="puntos">' + pts + '</g>';
    s += P.capa(1, P.hot('mapa', 'Tocar el mapa para contar las comunidades', 14, 6, 96, 74, m) + P.g('mapa-fl', 0, 0, P.flecha(62, 4)) + velo('c57-e3-m', 34, 0.45));
    var hud = marco(114, 12, 42, 18, 'COMUNIDADES') + T(135, 25, '0', 6.4, 'var(--tq-luz)', 'middle', 'data-id="n506"');
    hud += marco(114, 40, 42, 40, 'ESTADOS');
    ESTADOS.forEach(function (e, j) { hud += T(j < 4 ? 125 : 146, 49 + (j % 4) * 8, e, 3.6, 'var(--tq-crema)', 'middle', 'data-est="' + j + '" opacity="0"'); });
    s += P.capa(0, P.g('hud', 0, 0, hud));
    return s;
  }

  /* ---------- escena 4: la camioneta del programa y los dos marcadores ---------- */
  function fases() {
    var s = P.capa(0.25, cielo('c57-e4-c', -12, 48, 'var(--tq-anil-gris)', 'var(--tq-comal-claro)'));
    var cerros = '';
    for (var k = 0; k < 6; k++) cerros += cerro(-30 + k * 46, 22 + (k % 2) * 6, 54, 76, 'var(--tq-morado)', 'var(--tq-morado-claro)');
    s += P.capa(0.5, cerros);
    var camino = R(-40, 52, 260, 40, 'var(--tq-cafe)') + R(-40, 52, 260, 1, 'var(--tq-arena)', 'opacity=".6"');
    for (var x = -36; x < 220; x += 14) camino += R(x, 60, 7, 1, 'var(--tq-papel-sombra)', 'opacity=".6"');
    camino += casa(150, 40, 18, 12) + casa(-28, 41, 16, 11, 'var(--tq-manila)') + casa(70, 44, 12, 8) + casa(88, 45, 10, 7, 'var(--tq-manila)') + casa(16, 45, 10, 7);
    s += P.capa(0.8, camino);
    var van = R(0, 6, 30, 12, 'var(--tq-crema)') + R(0, 6, 30, 1, 'var(--tq-blanco)') + R(30, 10, 9, 8, 'var(--tq-crema)') + R(32, 11, 5, 3, 'var(--tq-vidrio)') +
      R(0, 17, 39, 1, 'var(--tq-papel-sombra)') + R(3, 12, 24, 3, 'var(--tq-anil)') + R(4, 18, 6, 4, 'var(--tq-negro)') + R(28, 18, 6, 4, 'var(--tq-negro)') +
      R(6, 19, 2, 2, 'var(--tq-piedra)') + R(30, 19, 2, 2, 'var(--tq-piedra)') + R(39, 14, 2, 2, 'var(--tq-luz)') + R(0, 22, 40, 1, 'var(--tq-sombra)', 'opacity=".5"');
    s += P.capa(1, P.g('van', -60, 36, van, 'pointer-events="none"') + velo('c57-e4-m', 34, 0.25));
    var izq = marco(8, 8, 56, 30, 'PRIMERO') + T(36, 26, '?', 7, 'var(--tq-luz)', 'middle', 'data-id="nA"') + T(36, 33.5, 'COMUNIDADES', 3.6, 'var(--tq-papel-sombra)');
    var der = marco(96, 8, 56, 30, 'DESPUES') + T(124, 26, '?', 7, 'var(--tq-comal)', 'middle', 'data-id="nB"') + T(124, 33.5, '~18 MESES', 3.6, 'var(--tq-papel-sombra)');
    s += P.capa(0, P.hot('mA', 'Tocar el marcador de las que entran primero', 6, 4, 60, 36, P.g('hudA', 0, 0, izq)) + P.flecha(36, 41, true) +
      P.hot('mB', 'Tocar el marcador de las que entran después', 94, 4, 60, 36, P.g('hudB', 0, 0, der)) + P.flecha(124, 41, true));
    return s;
  }

  window.CASO = {
    id: '5.7',
    transiciones: { 1: 'iris', 2: 'mosaico', 3: 'barrido', 4: 'titulo' }, /* cómo se entra a cada escena (motor.js, TRANS) */
    titulo: '320 DE 506',
    volver: '../../index.html',
    resolver: 'caso.html',
    duracionIntro: '~1 min',
    duracionCaso: '~45 min',
    medios: 'medios.json',
    herramientasOcultas: 3,
    despues: ['Abres el expediente aquí mismo, sin cambiar de página.', 'Decides quién entra primero antes de ver un solo dato.', 'Firmas tu recomendación antes de saber qué pasó.'],
    fuentes: [
      { t: 'Skoufias, E. (2005). IFPRI, Research Report 139 (informe sobre Progresa)', u: 'https://ageconsearch.umn.edu/record/37891/files/rr139.pdf',
        n: 'El programa de 1997, a quién llega el dinero y con qué condiciones, cómo se eligen los hogares, las 506 comunidades de siete estados y el reparto de 320 y 186.' },
      { t: 'J-PAL: resumen del estudio de Gertler, Martínez y Rubio-Codina (2012)', u: 'https://www.povertyactionlab.org/es/evaluation/invirtiendo-en-transferencias-monetarias-para-mejorar-la-calidad-de-vida-en-el-largo',
        n: 'Las comunidades que esperaron recibieron el programa unos 18 meses después.' },
      { t: 'Cuestionario de la encuesta a los hogares de 1997 (UK Data Service ReShare, colección 852305, CC BY 4.0)', u: 'https://reshare.ukdataservice.ac.uk/852305/',
        n: 'El encabezado que aparece en la escena 2.' }
    ],
    escenas: [
      { alt: 'Un pueblo del campo mexicano al amanecer, con cerros al fondo, casas de adobe con techo de teja, una escuela con campana y una clínica. Una madre y su hijo caminan por el camino de tierra. Al tocar la escuela suena la campana y se encienden sus ventanas; al tocar la clínica, también.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: pueblo,
        montar: function (g) {
          var vistos = {}, hueco = g.q('c57-e1-m-hueco'), esc = g.q('c57-e1-m-esc');
          g.pos(hueco, 72, 44); esc.setAttribute('transform', 'scale(2.2)');
          parpadeo(g, esc, 2.2);
          g.enTocar(function (id) {
            if ((id !== 'escuela' && id !== 'clinica') || vistos[id]) return;
            vistos[id] = true;
            if (id === 'escuela') {
              g.op(g.q('luz-esc'), 1); g.sfx('ok');
              if (!g.reducir) g.vaiven(g.q('campana-in'), 1, 180, 0);
            } else { g.op(g.q('luz-cli'), 1); g.sfx('pop'); }
            if (Object.keys(vistos).length < 2) { g.decir(id === 'escuela' ? 'La escuela: los hijos tienen que inscribirse y asistir.' : 'La clínica: la familia tiene que ir a sus revisiones.'); return; }
            g.decir('Escuela y clínica: las dos condiciones para recibir el apoyo.');
            g.listo();
          });
        },
        lineas: [
          { t: 'México, 1997. Un programa nuevo para las familias pobres del campo.', al: function (g) { g.portada('1997', 'MEXICO RURAL'); } },
          { t: 'El dinero va a las madres.', al: function (g) {
            g.camara(0, 10, 128, 2600, g.E.sua);
            caminar(g, g.q('madre'), 64);
            caminar(g, g.q('hijo'), 52);
          } },
          { t: 'A cambio, los hijos van a la escuela y la familia, a la clínica.', al: function (g) { g.camara(0, 0, 160, 2000, g.E.sua); } },
          { t: 'Toca la escuela y la clínica.', al: function (g) { g.sfx('pop'); } }
        ] },
      { alt: 'Una calle de casas de adobe bajo un cielo con nubes. Una persona encuestadora con sombrero y una tabla de papeles camina de casa en casa. Al tocar cada casa aparece una hoja con una palomita y un marcador cuenta los hogares encuestados.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: encuesta,
        montar: function (g) {
          var tocadas = {}, cuenta = g.q('cuenta'), enc = g.q('enc'), hueco = g.q('c57-e2-m-hueco'), esc = g.q('c57-e2-m-esc');
          g.pos(hueco, 80, 46); esc.setAttribute('transform', 'scale(2.2)');
          if (!g.reducir) {
            g.mover(g.q('nube1'), 60, 0, 30000, g.E.lin);
            g.mover(g.q('nube2'), 150, 0, 30000, g.E.lin);
          }
          g.enTocar(function (id) {
            var i = +String(id).slice(4);
            if (!/^casa\d$/.test(id) || tocadas[i]) return;
            tocadas[i] = true;
            g.op(g.q('fl' + i), 0);
            caminar(g, enc, [16, 52, 88, 124][i]);
            g.pop(g.q('ok' + i), 300);
            var n = Object.keys(tocadas).length;
            cuenta.textContent = String(n);
            if (n < 4) { g.sfx('tic'); return; }
            golpe(g, g.q('hud'));
            g.decir('Cuatro hogares encuestados. En la evaluación serían miles.');
            g.listo();
          });
        },
        lineas: [
          { t: 'Antes, alguien encuesta a todos los hogares de cada comunidad.', al: function (g) {
            g.archivo('encaseh-1997', { lado: 'der', ms: 4200 });
            caminar(g, g.q('enc'), 4);
          } },
          { t: 'Con esos datos se decide qué familias pueden recibir el apoyo.', al: function (g) { g.camara(8, 8, 144, 2200, g.E.sua); } },
          { t: 'Toca cada casa para encuestarla.', al: function (g) { g.quitarArchivo(); g.camara(0, 0, 160, 1200, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Un mapa de papel sobre una mesa de madera, de noche, bajo una lámpara. Al tocarlo aparecen en cascada 506 puntos, uno por comunidad, un contador llega a 506 y se encienden las siglas de siete estados: Guerrero, Hidalgo, Michoacán, Puebla, Querétaro, San Luis Potosí y Veracruz.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: mapa,
        montar: function (g) {
          var visto = false, puntos = g.qa('[data-p]'), n = g.q('n506'), hueco = g.q('c57-e3-m-hueco'), esc = g.q('c57-e3-m-esc');
          g.pos(hueco, 62, 42); esc.setAttribute('transform', 'scale(1.8)');
          parpadeo(g, esc, 1.8);
          puntos.forEach(function (p) { p.setAttribute('opacity', 0); });
          g.enTocar(function (id) {
            if (id !== 'mapa' || visto) return;
            visto = true;
            g.op(g.q('mapa-fl'), 0);
            function fin() {
              puntos.forEach(function (p) { p.setAttribute('opacity', 1); });
              n.textContent = '506';
              g.qa('[data-est]').forEach(function (e) { e.setAttribute('opacity', 1); });
              golpe(g, g.q('hud'), function () { g.decir('506 comunidades rurales, todas elegibles para el programa.'); g.listo(); });
            }
            if (g.reducir) { fin(); return; }
            g.sfx('whoosh');
            var f0 = -1;
            g.anim(1600, function (t) {
              var f = Math.floor(t * 22.99);
              n.textContent = String(Math.round(t * 506));
              if (f === f0) return;
              f0 = f;
              puntos.forEach(function (p) { if (+p.getAttribute('data-p') <= f) p.setAttribute('opacity', 1); });
              var e = g.q('hud').querySelector('[data-est="' + Math.min(6, Math.floor(t * 7)) + '"]'); if (e) e.setAttribute('opacity', 1);
              g.tono(200 + f * 18, 0.03);
            }, g.E.lin, fin);
          });
        },
        lineas: [
          { t: 'Para saber si sirve, se eligen 506 comunidades en siete estados.', al: function (g) { g.camara(4, 2, 144, 2400, g.E.sua); } },
          { t: 'Toca el mapa para contarlas.', al: function (g) { g.camara(0, 0, 160, 1200, g.E.sua); g.sfx('pop'); } }
        ] },
      { alt: 'Un camino de tierra entre cerros. Una camioneta del programa cruza la escena. Arriba hay dos marcadores con signo de interrogación: «primero» y «después, cerca de 18 meses». Al tocarlos, uno cuenta hasta 320 comunidades y el otro hasta 186.',
        interactiva: true,
        camara: { x: 0, y: 0, w: 160 },
        arte: fases,
        montar: function (g) {
          var hechos = {}, hueco = g.q('c57-e4-m-hueco'), esc = g.q('c57-e4-m-esc');
          g.pos(hueco, 80, 40); esc.setAttribute('transform', 'scale(2.4)');
          (function pasa() { var v = g.q('van'); g.pos(v, -60, 36); g.mover(v, 200, 36, g.reducir ? 0 : 6000, g.E.lin, function () { if (!g.reducir) g.espera(2200, pasa); }); })();
          g.enTocar(function (id) {
            if ((id !== 'mA' && id !== 'mB') || hechos[id]) return;
            hechos[id] = true;
            var el = g.q(id === 'mA' ? 'nA' : 'nB'), meta = id === 'mA' ? 320 : 186;
            g.contar(el, 0, meta, g.reducir ? 0 : 1000, function (v) { return String(Math.round(v)); }, g.E.sal);
            g.espera(g.reducir ? 0 : 1050, function () {
              golpe(g, g.q(id === 'mA' ? 'hudA' : 'hudB'), function () {
                if (Object.keys(hechos).length < 2) { g.decir(id === 'mA' ? '320 comunidades entran primero.' : '186 esperan cerca de año y medio.'); return; }
                g.decir('320 primero, 186 después. Falta decidir cuáles son cuáles.');
                g.listo();
              });
            });
          });
        },
        lineas: [
          { t: 'Pero el programa no puede llegar a todas a la vez.', al: function (g) { g.camara(10, 20, 128, 2400, g.E.sua); } },
          { t: 'Unas entrarán primero; las otras, cerca de año y medio después.', al: function (g) { g.camara(0, 0, 160, 2000, g.E.sua); } },
          { t: 'Toca los dos marcadores.', al: function (g) { g.sfx('pop'); } }
        ] },
      C.final({
        codigo: '5.7',
        lineas: ['El expediente de las 506 queda abierto sobre la mesa.', 'Alguien tiene que decidir cuáles 320 van primero.', '¿Cuáles eliges, y cómo sabrás después si el programa funcionó?']
      })
    ]
  };
})();
